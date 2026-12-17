import React, { useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, FileArchive, FileCode2, FileDown, Upload, X } from 'lucide-react';
import type { EditsSlice } from '../types/cyoa';
import {
  shapeDeletedIds,
  shapeGroupList,
  shapeOverrideMap,
  shapeSectionEntryList,
} from '../utils/persistedEditsSchema';
import { loadOfflineBundleHtml, OFFLINE_BUNDLE_FILENAME } from '../utils/offlineBundle';
import { generateDataFilesWithEdits } from '../utils/dataFileTemplates';
import type { ExportedDataFile } from '../utils/exportDataFiles';
import { createZipBytes } from '../utils/zipArchive';

interface EditsBackupModalProps {
  isOpen: boolean;
  slice: EditsSlice;
  onImport: (slice: EditsSlice) => void;
  onClose: () => void;
}

const BACKUP_KIND = 'multiverse-codex-persisted-edits';
const BACKUP_SCHEMA_VERSION = 3;

function formatFileSummary(file: ExportedDataFile): string {
  const parts: string[] = [];
  if (file.overrideCount > 0) parts.push(`${file.overrideCount} override${file.overrideCount === 1 ? '' : 's'}`);
  const forged = file.forgedGroupCount + file.forgedEntryCount;
  if (forged > 0) parts.push(`${forged} forged`);
  if (file.tombstoneCount > 0) parts.push(`${file.tombstoneCount} deleted`);
  return parts.length > 0 ? parts.join(' · ') : 'clean';
}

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
  const [showDataExport, setShowDataExport] = useState(false);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportedFiles = useMemo(
    () => (isOpen && showDataExport ? generateDataFilesWithEdits(slice) : []),
    [isOpen, showDataExport, slice]
  );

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

  const handleDownloadDataZip = () => {
    setError(null);
    const zipBytes = createZipBytes(
      exportedFiles.map((file) => ({ path: file.repoPath, content: file.content }))
    );
    triggerDownload(new Blob([zipBytes], { type: 'application/zip' }), 'multiverse-codex-data-ts.zip');
  };

  const handleDownloadAllDataFiles = () => {
    setError(null);
    exportedFiles.forEach((file, index) => {
      const downloadOne = () =>
        triggerDownload(
          new Blob([file.content], { type: 'text/typescript;charset=utf-8' }),
          file.filename
        );
      if (index === 0) {
        downloadOne();
      } else {
        window.setTimeout(downloadOne, index * 160);
      }
    });
  };

  const handleDownloadSingleDataFile = (file: ExportedDataFile) => {
    setError(null);
    triggerDownload(
      new Blob([file.content], { type: 'text/typescript;charset=utf-8' }),
      file.filename
    );
  };

  const handleCopyDataFile = async (file: ExportedDataFile) => {
    setError(null);
    try {
      await navigator.clipboard.writeText(file.content);
      setCopiedFile(file.filename);
      window.setTimeout(() => {
        setCopiedFile((current) => (current === file.filename ? null : current));
      }, 1500);
    } catch {
      setError(`Could not copy ${file.filename} to the clipboard.`);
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
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-md border border-[#856414] bg-[#060910] p-6">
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
          <button
            type="button"
            aria-expanded={showDataExport}
            onClick={() => setShowDataExport((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded border px-4 py-2 text-xs font-medium transition-colors ${
              showDataExport
                ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                : 'border-[#856414] bg-black text-[#EAB308] hover:border-[#FACC15]'
            }`}
          >
            <FileCode2 className="h-4 w-4" aria-hidden="true" /> Export Data (.ts)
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

        {showDataExport && (
          <section
            aria-label="Export TypeScript data files"
            className="mt-4 rounded border border-[#856414]/80 bg-black p-3"
          >
            <p className="text-xs text-[#CBD5E1]">
              Outputs updated <code className="font-mono text-[#FACC15]">src/data/*.ts</code> files
              with current edits applied to each <code className="font-mono text-[#FACC15]">PERSISTED_EDITS</code> block.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadDataZip}
                className="inline-flex items-center gap-1.5 rounded border border-[#FACC15] bg-[#1B2B5C] px-3 py-1.5 text-xs font-semibold text-[#FACC15] hover:bg-[#1E3A8A]"
              >
                <FileArchive className="h-3.5 w-3.5" aria-hidden="true" /> Download All (.zip)
              </button>
              <button
                type="button"
                onClick={handleDownloadAllDataFiles}
                className="inline-flex items-center gap-1.5 rounded border border-[#856414] bg-[#060910] px-3 py-1.5 text-xs font-medium text-[#EAB308] hover:border-[#FACC15]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download 5 .ts Files
              </button>
            </div>
            <ul className="mt-3 space-y-1.5">
              {exportedFiles.map((file) => {
                const isCopied = copiedFile === file.filename;
                return (
                  <li
                    key={file.key}
                    className="flex flex-col gap-2 rounded border border-[#856414]/50 bg-[#060910] px-2.5 py-2 text-xs sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="break-all font-mono text-[#F3F4F6] sm:truncate">{file.filename}</div>
                      <div className="text-[11px] text-[#CA8A04]">{formatFileSummary(file)}</div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={`Copy ${file.filename}`}
                        onClick={() => void handleCopyDataFile(file)}
                        className="inline-flex items-center gap-1 rounded border border-[#856414] bg-black px-2 py-1 text-[11px] text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15]"
                      >
                        {isCopied ? (
                          <Check className="h-3 w-3 text-[#FACC15]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3 w-3" aria-hidden="true" />
                        )}
                        {isCopied ? 'Copied' : 'Copy'}
                      </button>
                      <button
                        type="button"
                        aria-label={`Download ${file.filename}`}
                        onClick={() => handleDownloadSingleDataFile(file)}
                        className="inline-flex items-center gap-1 rounded border border-[#856414] bg-black px-2 py-1 text-[11px] text-[#EAB308] hover:border-[#FACC15] hover:text-[#FACC15]"
                      >
                        <Download className="h-3 w-3" aria-hidden="true" /> Download
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
};
