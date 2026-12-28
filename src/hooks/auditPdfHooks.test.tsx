import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { useRef, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ExportSheetModal } from '../components/ExportSheetModal';
import type { BuildState } from '../types/cyoa';
import { StorageKeys } from '../utils/storage';
import * as snapshotStore from '../utils/backupSnapshotStore';
import { useBuildHandlers } from './useBuildHandlers';
import { DEFAULT_BUILD_STATE, useBuildPersistence } from './useBuildPersistence';
import { useEditsHistory } from './useEditsHistory';

const flushPromises = () => new Promise<void>((resolve) => queueMicrotask(resolve));

function makeState(overrides: Partial<BuildState> = {}): BuildState {
  return {
    ...DEFAULT_BUILD_STATE,
    customGroups: [],
    customSectionEntries: [],
    entryOverrides: {},
    selectedOptionIds: [],
    selectedPowerIds: [],
    selectedSettingModifierIds: [],
    selectedScenarioId: null,
    deletedIds: [],
    ...overrides,
  };
}

describe('M3 & M4: useEditsHistory shortcut guard and deferred image deletion', () => {
  it('ignores Ctrl+Z inside text inputs and handles it outside inputs', () => {
    const notice = vi.fn();
    const { result } = renderHook(() => {
      const [buildState, setBuildState] = useState<BuildState>(() => makeState());
      const buildStateRef = useRef(buildState);
      buildStateRef.current = buildState;
      const history = useEditsHistory({
        buildState,
        buildStateRef,
        setBuildState,
        setTransientNotice: notice,
      });
      return { buildState, setBuildState, ...history };
    });

    act(() => {
      result.current.setBuildState((prev) => ({
        ...prev,
        entryOverrides: { 'diff-standard': { title: 'Changed' } },
      }));
    });

    const input = document.createElement('input');
    document.body.appendChild(input);
    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }));
    });
    expect(result.current.buildState.entryOverrides?.['diff-standard']?.title).toBe('Changed');

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }));
    });
    expect(result.current.buildState.entryOverrides?.['diff-standard']).toBeUndefined();
    input.remove();
  });

  it('defers image deletion while undoable, cancels on undo, and flushes on pagehide when still deleted', () => {
    const onDeleteImage = vi.fn();
    const entry = {
      id: 'custom-img-entry',
      section: 'powers' as const,
      categoryLabel: 'Custom',
      title: 'Image Power',
      cpDelta: -10,
      description: 'Has an image.',
    };
    const { result } = renderHook(() => {
      const [buildState, setBuildState] = useState<BuildState>(() =>
        makeState({ customSectionEntries: [entry] })
      );
      const buildStateRef = useRef(buildState);
      buildStateRef.current = buildState;
      const history = useEditsHistory({
        buildState,
        buildStateRef,
        setBuildState,
        setTransientNotice: vi.fn(),
        onDeleteImage,
      });
      return { buildState, setBuildState, ...history };
    });

    // Delete and undo -> image must NOT be deleted.
    act(() => {
      result.current.deferDeleteImage(entry.id);
      result.current.setBuildState((prev) => ({
        ...prev,
        customSectionEntries: [],
      }));
    });
    expect(onDeleteImage).not.toHaveBeenCalled();

    act(() => {
      result.current.handleUndo();
    });
    expect(onDeleteImage).not.toHaveBeenCalled();

    // Delete again and fire pagehide -> deferred delete persists to PENDING_IMAGE_DELETES
    // instead of firing an async IndexedDB delete mid-unload (C4).
    act(() => {
      result.current.deferDeleteImage(entry.id);
      result.current.setBuildState((prev) => ({
        ...prev,
        customSectionEntries: [],
      }));
    });
    expect(onDeleteImage).not.toHaveBeenCalled();

    act(() => {
      window.dispatchEvent(new Event('pagehide'));
    });
    expect(onDeleteImage).not.toHaveBeenCalled();
    const pending = JSON.parse(
      localStorage.getItem(StorageKeys.PENDING_IMAGE_DELETES) ?? '[]'
    ) as string[];
    expect(pending).toContain(entry.id);
    localStorage.removeItem(StorageKeys.PENDING_IMAGE_DELETES);
  });
});

describe('M5: handleResetBuild awaits snapshot and warns when not persisted', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('warns instead of claiming safety snapshot saved when saveSnapshot rejects', async () => {
    vi.spyOn(snapshotStore, 'saveSnapshot').mockRejectedValue(new Error('IDB blocked'));
    const setTransientNotice = vi.fn();
    const { result } = renderHook(() => {
      const [buildState, setBuildState] = useState<BuildState>(() => makeState());
      return useBuildHandlers({ buildState, setBuildState, setTransientNotice });
    });

    await act(async () => {
      await result.current.handleResetBuild();
    });

    expect(setTransientNotice).toHaveBeenCalledWith(
      expect.stringContaining('Warning: could not save safety snapshot')
    );
  });
});

describe('M7 & L8: storage event conflict banner state and dev-mode retry backoff', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('raises a tab conflict when another tab writes a different build to localStorage', () => {
    const { result } = renderHook(() =>
      useBuildPersistence({ setTransientNotice: vi.fn(), setStickyNotice: vi.fn() })
    );
    const otherTabState = {
      schemaVersion: 3,
      ...makeState({ characterName: 'Other Tab Hero' }),
    };

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: StorageKeys.BUILD_STATE,
          newValue: JSON.stringify(otherTabState),
        })
      );
    });

    expect(result.current.pendingConflict?.source).toBe('tab');
    act(() => {
      result.current.resolveConflictKeep();
    });
    expect(result.current.pendingConflict).toBeNull();
  });

  it('retries a failed dev-mode /__codex-save with exponential backoff', async () => {
    vi.useFakeTimers();
    vi.stubEnv('DEV', true);
    let saveAttempts = 0;
    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      if (String(input).includes('/__codex-save')) {
        saveAttempts += 1;
        if (saveAttempts === 1) {
          return Promise.resolve(new Response('{"error":"busy"}', { status: 500 }));
        }
        return Promise.resolve(new Response('{"ok":true}', { status: 200 }));
      }
      return Promise.resolve(new Response('{}', { status: 200 }));
    });
    vi.stubGlobal('fetch', fetchMock);

    const setStickyNotice = vi.fn();
    const { result } = renderHook(() =>
      useBuildPersistence({ setTransientNotice: vi.fn(), setStickyNotice })
    );

    act(() => {
      result.current.setBuildState((prev) => ({
        ...prev,
        entryOverrides: {
          ...prev.entryOverrides,
          'diff-standard': { title: 'Retry Test' },
        },
      }));
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
      await flushPromises();
    });
    expect(saveAttempts).toBe(1);
    expect(setStickyNotice).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1100);
      await flushPromises();
    });
    expect(saveAttempts).toBe(2);
    expect(setStickyNotice).not.toHaveBeenCalled();
  });
});

describe('L7: ExportSheetModal alerts on clipboard failure', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows an error alert when navigator.clipboard.writeText rejects', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('Clipboard denied'));
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(
      <ExportSheetModal
        isOpen
        state={makeState()}
        groups={[]}
        franchises={[]}
        onClose={vi.fn()}
        onImportState={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /copy markdown/i }));
    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toMatch(/could not copy automatically/i);
    });
  });
});
