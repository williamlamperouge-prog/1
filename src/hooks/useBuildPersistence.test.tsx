import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useBuildPersistence } from './useBuildPersistence';

const flushPromises = () => new Promise<void>((resolve) => queueMicrotask(resolve));

describe('useBuildPersistence disconnect and recovery', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.stubEnv('DEV', false);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('shows a sticky notice when /__codex-save fails with a network error and retries after /__codex-ping recovers', async () => {
    let saveAttempts = 0;
    const fetchMock = vi.fn((input: RequestInfo | URL, _init?: RequestInit) => {
      const url = String(input);
      if (url.includes('codex-edits.json')) {
        return Promise.resolve(new Response('null', { status: 200 }));
      }
      if (url.includes('/__codex-save')) {
        saveAttempts += 1;
        if (saveAttempts === 1) {
          return Promise.reject(new TypeError('Failed to fetch'));
        }
        return Promise.resolve(new Response('{"ok":true}', { status: 200 }));
      }
      if (url.includes('/__codex-ping')) {
        return Promise.resolve(new Response('{"ok":true}', { status: 200 }));
      }
      return Promise.resolve(new Response('{}', { status: 200 }));
    });
    vi.stubGlobal('fetch', fetchMock);

    const setTransientNotice = vi.fn();
    const setStickyNotice = vi.fn();
    const { result } = renderHook(() =>
      useBuildPersistence({ setTransientNotice, setStickyNotice })
    );

    act(() => {
      result.current.setBuildState((prev) => ({
        ...prev,
        entryOverrides: {
          ...prev.entryOverrides,
          'diff-standard': { title: 'Edited Title' },
        },
      }));
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
      await flushPromises();
    });

    expect(saveAttempts).toBe(1);
    expect(setStickyNotice).toHaveBeenCalledWith(
      expect.stringContaining('Failed to fetch')
    );

    // Advance past the 2s heartbeat; ping succeeds and flushes the pending edit.
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000);
      await flushPromises();
    });

    expect(saveAttempts).toBe(2);
    const secondSaveCall = fetchMock.mock.calls.filter((c) =>
      String(c[0]).includes('/__codex-save')
    )[1];
    expect(secondSaveCall).toBeDefined();
    const body = JSON.parse(String((secondSaveCall[1] as RequestInit | undefined)?.body));
    expect(body.entryOverrides['diff-standard']).toEqual({ title: 'Edited Title' });
  });
});
