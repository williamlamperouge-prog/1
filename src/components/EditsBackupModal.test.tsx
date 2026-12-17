import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EditsBackupModal } from './EditsBackupModal';
import * as offlineBundle from '../utils/offlineBundle';

const emptySlice = {
  entryOverrides: {},
  customGroups: [],
  customSectionEntries: [],
  deletedIds: [],
};

describe('EditsBackupModal', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('downloads the self-contained offline HTML when clicking Download Offline App', async () => {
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
});
