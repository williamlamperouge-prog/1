import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EditsBackupModal } from './EditsBackupModal';
import * as offlineBundle from '../utils/offlineBundle';
import { clearMemorySnapshotsForTests, saveRecoveryPayload } from '../utils/backupSnapshotStore';
import { DOWNLOAD_REVOKE_DELAY_MS } from '../utils/download';

const emptySlice = {
  entryOverrides: {},
  customGroups: [],
  customSectionEntries: [],
  deletedIds: [],
};

describe('EditsBackupModal', () => {
  beforeEach(() => {
    localStorage.clear();
    clearMemorySnapshotsForTests();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
    clearMemorySnapshotsForTests();
  });

  it('downloads the self-contained offline HTML and defers URL revocation', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const sampleHtml =
      '<!doctype html><html><body><div id="root"></div><script type="module">console.log(1)</script></body></html>';
    const loadSpy = vi
      .spyOn(offlineBundle, 'loadOfflineBundleHtml')
      .mockResolvedValue(sampleHtml);
    const createObjectUrl = vi.fn(() => 'blob:offline-test');
    const revokeObjectUrl = vi.fn();
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: createObjectUrl,
      revokeObjectURL: revokeObjectUrl,
    });
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    render(
      <EditsBackupModal
        isOpen={true}
        slice={emptySlice}
        onImport={() => {}}
        onClose={() => {}}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Download Offline App/i }));

    await waitFor(() => {
      expect(loadSpy).toHaveBeenCalledTimes(1);
      expect(clickSpy).toHaveBeenCalledTimes(1);
    });
    expect(createObjectUrl).toHaveBeenCalledTimes(1);
    expect(revokeObjectUrl).not.toHaveBeenCalled();

    vi.advanceTimersByTime(DOWNLOAD_REVOKE_DELAY_MS + 20);
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:offline-test');
  });

  it('shows an error alert if loading the offline HTML fails', async () => {
    vi.spyOn(offlineBundle, 'loadOfflineBundleHtml').mockRejectedValue(
      new Error('Offline bundle unavailable')
    );

    render(
      <EditsBackupModal
        isOpen={true}
        slice={emptySlice}
        onImport={() => {}}
        onClose={() => {}}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Download Offline App/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('Offline bundle unavailable');
    });
  });

  it('opens Export Data (.ts) tab, lists all 5 data files, and downloads both .zip and individual .ts files', () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const createObjectUrl = vi.fn(() => 'blob:data-ts-test');
    const revokeObjectUrl = vi.fn();
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: createObjectUrl,
      revokeObjectURL: revokeObjectUrl,
    });
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    render(
      <EditsBackupModal
        isOpen={true}
        slice={{
          entryOverrides: {
            'wheel-of-time-1': { title: 'Custom Origin Override' },
          },
          customGroups: [],
          customSectionEntries: [],
          deletedIds: ['removed-entry-1'],
        }}
        onImport={() => {}}
        onClose={() => {}}
      />
    );

    fireEvent.click(screen.getByRole('tab', { name: /Export Data \(\.ts\)/i }));

    for (const name of [
      'constants.ts',
      'cyoaGroups.ts',
      'franchiseOrigins.ts',
      'powersAndSetting.ts',
      'sectionsCatalog.ts',
    ]) {
      expect(screen.getByText(name)).toBeTruthy();
    }

    fireEvent.click(screen.getByRole('button', { name: /Download All \(\.zip\)/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Download franchiseOrigins.ts' }));

    expect(clickSpy).toHaveBeenCalledTimes(2);
    expect(createObjectUrl).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(DOWNLOAD_REVOKE_DELAY_MS + 20);
    expect(revokeObjectUrl).toHaveBeenCalledTimes(2);
  });

  it('shows tombstone and header override counts on Backup tab and previews diff on paste import', async () => {
    const onApplyBackup = vi.fn();
    render(
      <EditsBackupModal
        isOpen={true}
        slice={{
          entryOverrides: {
            'perk-a': { title: 'Local Title' },
            'meta-section:perks': { title: 'My Perks' },
          },
          customGroups: [],
          customSectionEntries: [],
          deletedIds: ['dead-1', 'dead-2'],
        }}
        onImport={() => {}}
        onApplyBackup={onApplyBackup}
        onClose={() => {}}
      />
    );

    expect(screen.getByText('Deleted tombstones')).toBeTruthy();
    expect(screen.getByText('Header overrides')).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: /Restore & Diff/i }));
    const pasteBox = screen.getByLabelText(/Or Paste Backup JSON/i);
    fireEvent.change(pasteBox, {
      target: {
        value: JSON.stringify({
          kind: 'multiverse-codex-persisted-edits',
          schemaVersion: 3,
          entryOverrides: {
            'perk-a': { title: 'Incoming Title' },
            'perk-new': { title: 'Brand New' },
          },
          customGroups: [],
          customSectionEntries: [],
          deletedIds: ['dead-3'],
        }),
      },
    });
    fireEvent.click(screen.getByRole('button', { name: /Preview Diff/i }));

    await waitFor(() => {
      expect(screen.getByText(/Scopes & Diff Summary/i)).toBeTruthy();
    });
    expect(screen.getByText(/\+1 new · 1 conflict/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Apply Import/i }));
    expect(onApplyBackup).toHaveBeenCalledTimes(1);
    const appliedState = onApplyBackup.mock.calls[0][0];
    // Default is merge-keep-local: local perk-a wins, perk-new is added, tombstones merge.
    expect(appliedState.entryOverrides['perk-a'].title).toBe('Local Title');
    expect(appliedState.entryOverrides['perk-new'].title).toBe('Brand New');
    expect(appliedState.deletedIds).toEqual(['dead-1', 'dead-2', 'dead-3']);
  });

  it('surfaces preserved corrupt recovery payloads in Snapshots tab', async () => {
    saveRecoveryPayload('corrupt', '{not valid json');
    render(
      <EditsBackupModal
        isOpen={true}
        slice={emptySlice}
        onImport={() => {}}
        onClose={() => {}}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/1 recovery backup available/i)).toBeTruthy();
    });
    fireEvent.click(screen.getByRole('button', { name: /1 recovery backup available/i }));
    expect(screen.getByText(/Preserved Recovery Backups/i)).toBeTruthy();
    expect(screen.getByText('Corrupt payload')).toBeTruthy();
  });
});
