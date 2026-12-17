import React, { useRef, useState } from 'react';
import { Download, FileDown, Upload, X } from 'lucide-react';
import type { EditsSlice } from '../types/cyoa';
import {
  shapeDeletedIds,
  shapeGroupList,
  shapeOverrideMap,
  shapeSectionEntryList,
} from '../utils/persistedEditsSchema';
import { loadOfflineBundleHtml, OFFLINE_BUNDLE_FILENAME } from '../utils/offlineBundle';

interface EditsBackupModalProps {
  isOpen: boolean;
  slice: EditsSlice;
  onImport: (slice: EditsSlice) => void;
  onClose: () => void;
}

const BACKUP_KIND = 'multiverse-codex-persisted-edits';
const BACKUP_SCHEMA_VERSION = 3;

/**
 * Export/import for the persisted-edits slice (entry overrides, forged
 * chapters and entries, tombstoned deletions). This is the production
 * persistence path for hosts where the /__codex-save endpoint does not exist
 * (static web deploys, file:// offline builds): download the edits JSON here
 * and import it on another machine or after a cache clear. Imported content is
 * validated with the same shared schemas used by the write-back sanitizers.
 */
export const EditsBackupModal: React.FC<EditsBackupModalProps> = ({
  isOpen,
  slice,
  onImport,
  onClose,
}) => {
  const [error, setError] = useState<string | null>(null);
  const [downloadingOffline, setDownloadingOffline] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  if (!isOpen) return null;

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleExport = () => {
    const payload = JSON.stringify(
      { kind: BACKUP_KIND, schemaVersion: BACKUP_SCHEMA_VERSION, ...slice },
      null,
      2
    );
    triggerDownload(new Blob([payload], { type: 'application/json' }), 'codex-persisted-edits.json');
  };

  const handleDownloadOfflineApp = async () => {
    setError(null);
    setDownloadingOffline(true);
    try {
      const html = await loadOfflineBundleHtml();
      triggerDownload(
        new Blob([html], { type: 'text/html;charset=utf-8' }),
        OFFLINE_BUNDLE_FILENAME
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not download the offline single-file app.'
      );
    } finally {
      setDownloadingOffline(false);
    }
  };

  const handleImportFile = async (file: File) => {
    setError(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(await file.text());
    } catch {
      setError('That file is not valid JSON.');
      return;
    }
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      setError('Unexpected backup format.');
      return;
    }
    const record = parsed as Record<string, unknown>;
    const hasKnownKey = [
      'entryOverrides',
      'customGroups',
      'customSectionEntries',
      'deletedIds',
    ].some((key) => key in record);
    if (!hasKnownKey) {
      setError('No persisted edits found in that file.');
      return;
    }
    onImport({
      entryOverrides: shapeOverrideMap(record.entryOverrides),
      customGroups: shapeGroupList(record.customGroups),
      customSectionEntries: shapeSectionEntryList(record.customSectionEntries),
      deletedIds: shapeDeletedIds(record.deletedIds),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Persisted edits backup"
    >
      <div className="w-full max-w-lg rounded-md border border-[#856414] bg-[#060910] p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#FACC15]">
              Persisted Edits Backup
            </h2>
            <p className="mt-1 text-xs text-[#CBD5E1]">
              Entry overrides, forged chapters and entries, and deleted-entry tombstones. On this
              host edits are saved to this browser; a backup file moves them anywhere else.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded border border-[#856414] p-1 text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded border border-[#856414]/60 bg-black p-2">
            <dt className="text-[#CA8A04]">Overrides</dt>
            <dd className="font-mono text-sm text-[#F3F4F6]">
              {Object.keys(slice.entryOverrides ?? {}).length}
            </dd>
          </div>
          <div className="rounded border border-[#856414]/60 bg-black p-2">
            <dt className="text-[#CA8A04]">Forged chapters</dt>
            <dd className="font-mono text-sm text-[#F3F4F6]">{slice.customGroups.length}</dd>
          </div>
          <div className="rounded border border-[#856414]/60 bg-black p-2">
            <dt className="text-[#CA8A04]">Forged entries</dt>
            <dd className="font-mono text-sm text-[#F3F4F6]">{slice.customSectionEntries.length}</dd>
          </div>
        </dl>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded border border-[#FB923C]/70 bg-[#1B2B5C] px-3 py-2 text-xs text-[#FB923C]"
          >
            {error}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-2 text-xs font-semibold text-[#FACC15] hover:bg-[#1E3A8A]"
          >
            <Download className="h-4 w-4" aria-hidden="true" /> Download edits JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded border border-[#856414] bg-black px-4 py-2 text-xs font-medium text-[#EAB308] hover:border-[#FACC15]"
          >
            <Upload className="h-4 w-4" aria-hidden="true" /> Import edits JSON
          </button>
          <button
            type="button"
            onClick={() => void handleDownloadOfflineApp()}
            disabled={downloadingOffline}
            className="inline-flex items-center gap-2 rounded border border-[#CA8A04] bg-black px-4 py-2 text-xs font-medium text-[#FACC15] hover:border-[#FACC15] hover:bg-[#1B2B5C] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            {downloadingOffline ? 'Preparing Offline App...' : 'Download Offline App'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) void handleImportFile(file);
            }}
          />
        </div>
      </div>
    </div>
  );
};
