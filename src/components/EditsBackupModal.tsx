import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileArchive,
  FileCode2,
  FileDown,
  History,
  Save,
  Upload,
  X,
} from 'lucide-react';
import type { BuildState, EditsSlice } from '../types/cyoa';
import { loadOfflineBundleHtml, OFFLINE_BUNDLE_FILENAME } from '../utils/offlineBundle';
import { generateDataFilesWithEdits } from '../utils/dataFileTemplates';
import type { ExportedDataFile } from '../utils/exportDataFiles';
import { createZipBytes } from '../utils/zipArchive';
import {
  formatBackupDateStamp,
  slugifyFilenamePart,
  triggerBlobDownload,
} from '../utils/download';
import {
  computeSummaryCounts,
  createBackupEnvelope,
  extractBuildPayload,
  parseBackupJsonText,
  type BackupExportScope,
  type ParsedBackupResult,
} from '../utils/backupEngine';
import {
  deleteSnapshot,
  estimateBackupStorage,
  listRecoveryPayloads,
  listSnapshots,
  readLastBackupMeta,
  removeRecoveryPayload,
  saveSnapshot,
  updateSnapshotMeta,
  writeLastBackupMeta,
  type BackupSnapshotRecord,
  type LastBackupMeta,
  type RecoveryRecord,
  type StorageQuotaInfo,
} from '../utils/backupSnapshotStore';
import { DEFAULT_BUILD_STATE } from '../hooks/useBuildPersistence';
import { ModalShell } from './ModalShell';
import { BackupRestoreTab } from './backup/BackupRestoreTab';
import { BackupSnapshotsTab } from './backup/BackupSnapshotsTab';

export type BackupModalTab = 'backup' | 'restore' | 'snapshots' | 'export';

interface EditsBackupModalProps {
  isOpen: boolean;
  slice: EditsSlice;
  buildState?: BuildState;
  onImport: (slice: EditsSlice) => void;
  onApplyBackup?: (nextState: BuildState, summaryText: string) => void;
  onClose: () => void;
}

function formatFileSummary(file: ExportedDataFile): string {
  const parts: string[] = [];
  if (file.overrideCount > 0) parts.push(`${file.overrideCount} override${file.overrideCount === 1 ? '' : 's'}`);
  const forged = file.forgedGroupCount + file.forgedEntryCount;
  if (forged > 0) parts.push(`${forged} forged`);
  if (file.tombstoneCount > 0) parts.push(`${file.tombstoneCount} deleted`);
  return parts.length > 0 ? parts.join(' · ') : 'clean';
}

function buildFallbackState(slice: EditsSlice): BuildState {
  return {
    ...DEFAULT_BUILD_STATE,
    entryOverrides: slice.entryOverrides ?? {},
    customGroups: slice.customGroups,
    customSectionEntries: slice.customSectionEntries,
    deletedIds: slice.deletedIds ?? [],
  };
}

/**
 * Unified Backup, Restore & Diff, IndexedDB Snapshot History, and
 * TypeScript/Offline Export modal.
 */
export const EditsBackupModal: React.FC<EditsBackupModalProps> = ({
  isOpen,
  slice,
  buildState,
  onImport,
  onApplyBackup,
  onClose,
}) => {
  const activeState = buildState ?? buildFallbackState(slice);
  const [activeTab, setActiveTab] = useState<BackupModalTab>('backup');
  const [exportScope, setExportScope] = useState<BackupExportScope>('full');
  const [minifyJson, setMinifyJson] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [downloadingOffline, setDownloadingOffline] = useState(false);
  const [lastBackup, setLastBackup] = useState<LastBackupMeta | null>(null);
  const [parsedImport, setParsedImport] = useState<ParsedBackupResult | null>(null);

  // Snapshot history state
  const [snapshots, setSnapshots] = useState<BackupSnapshotRecord[]>([]);
  const [snapshotsPersistent, setSnapshotsPersistent] = useState(true);
  const [snapshotsLoading, setSnapshotsLoading] = useState(false);
  const [quota, setQuota] = useState<StorageQuotaInfo | null>(null);
  const [recoveryPayloads, setRecoveryPayloads] = useState<RecoveryRecord[]>([]);

  const refreshHistory = useCallback(async () => {
    setSnapshotsLoading(true);
    try {
      const result = await listSnapshots();
      setSnapshots(result.snapshots);
      setSnapshotsPersistent(result.persistent);
      setQuota(await estimateBackupStorage(result.snapshots));
    } finally {
      setSnapshotsLoading(false);
    }
    setRecoveryPayloads(listRecoveryPayloads());
  }, []);

  // Reset transient error/status on open/close so stale errors never persist.
  useEffect(() => {
    if (!isOpen) {
      setError(null);
      setStatusMessage(null);
      return;
    }
    setError(null);
    setStatusMessage(null);
    setLastBackup(readLastBackupMeta());
    void refreshHistory();
  }, [isOpen, refreshHistory]);

  const counts = useMemo(
    () =>
      computeSummaryCounts(slice, buildState ? extractBuildPayload(activeState) : undefined),
    [slice, buildState, activeState]
  );

  const exportedFiles = useMemo(
    () => (isOpen && activeTab === 'export' ? generateDataFilesWithEdits(slice) : []),
    [isOpen, activeTab, slice]
  );

  if (!isOpen) return null;

  const showTempCopied = (key: string) => {
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1500);
  };

  const makeBackupFilename = (scope: BackupExportScope): string => {
    const stamp = formatBackupDateStamp();
    const charSlug = slugifyFilenamePart(activeState.characterName || 'codex', 'codex');
    if (scope === 'edits') return `multiverse-codex-edits-${stamp}.json`;
    if (scope === 'build') return `multiverse-codex-build-${charSlug}-${stamp}.json`;
    return `multiverse-codex-backup-${charSlug}-${stamp}.json`;
  };

  const handleExportJson = async () => {
    setError(null);
    setStatusMessage(null);
    try {
      const envelope = await createBackupEnvelope(activeState, exportScope);
      const payload = JSON.stringify(envelope, null, minifyJson ? undefined : 2);
      const filename = makeBackupFilename(exportScope);
      triggerBlobDownload(new Blob([payload], { type: 'application/json' }), filename);
      const meta: LastBackupMeta = {
        exportedAt: envelope.exportedAt,
        action: 'download',
        checksum: envelope.checksum,
      };
      writeLastBackupMeta(meta);
      setLastBackup(meta);
      setStatusMessage(`Downloaded ${filename}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export backup JSON.');
    }
  };

  const handleCopyBackupJson = async () => {
    setError(null);
    setStatusMessage(null);
    try {
      const envelope = await createBackupEnvelope(activeState, exportScope);
      const payload = JSON.stringify(envelope, null, minifyJson ? undefined : 2);
      await navigator.clipboard.writeText(payload);
      const meta: LastBackupMeta = {
        exportedAt: envelope.exportedAt,
        action: 'copy',
        checksum: envelope.checksum,
      };
      writeLastBackupMeta(meta);
      setLastBackup(meta);
      showTempCopied('backup-json');
    } catch {
      setError('Could not copy backup JSON to the clipboard.');
    }
  };

  const handleQuickSnapshot = async (label?: string) => {
    setError(null);
    setStatusMessage(null);
    try {
      const envelope = await createBackupEnvelope(activeState, 'full');
      const { record, deduplicated } = await saveSnapshot(envelope, {
        label: label || `Manual ${formatBackupDateStamp()}`,
        reason: 'manual',
        deduplicate: !label,
      });
      const meta: LastBackupMeta = {
        exportedAt: record.createdAt,
        action: 'snapshot',
        checksum: record.checksum,
      };
      writeLastBackupMeta(meta);
      setLastBackup(meta);
      await refreshHistory();
      setStatusMessage(
        deduplicated
          ? 'Current state matches the latest snapshot (no duplicate created).'
          : `Saved snapshot "${record.label}".`
      );
    } catch {
      setError('Could not save snapshot.');
    }
  };

  const handleApplyImport = (nextState: BuildState, summaryText: string) => {
    if (onApplyBackup) {
      onApplyBackup(nextState, summaryText);
    } else {
      onImport({
        entryOverrides: nextState.entryOverrides ?? {},
        customGroups: nextState.customGroups,
        customSectionEntries: nextState.customSectionEntries,
        deletedIds: nextState.deletedIds ?? [],
      });
    }
    onClose();
  };

  const handleRestoreSnapshot = async (snap: BackupSnapshotRecord) => {
    setError(null);
    const result = await parseBackupJsonText(JSON.stringify(snap.envelope));
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setParsedImport(result);
    setActiveTab('restore');
  };

  const handleInspectRecovery = async (rec: RecoveryRecord) => {
    setError(null);
    const result = await parseBackupJsonText(rec.rawText);
    if (!result.ok) {
      setError(`Recovery payload could not be parsed: ${result.error}`);
      return;
    }
    setParsedImport(result);
    setActiveTab('restore');
  };

  const handleDownloadOfflineApp = async () => {
    setError(null);
    setDownloadingOffline(true);
    try {
      const html = await loadOfflineBundleHtml();
      triggerBlobDownload(
        new Blob([html], { type: 'text/html;charset=utf-8' }),
        OFFLINE_BUNDLE_FILENAME
      );
      setStatusMessage(`Downloaded ${OFFLINE_BUNDLE_FILENAME}.`);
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
    try {
      const zipBytes = createZipBytes(
        exportedFiles.map((file) => ({ path: file.repoPath, content: file.content }))
      );
      triggerBlobDownload(new Blob([zipBytes], { type: 'application/zip' }), 'multiverse-codex-data-ts.zip');
      setStatusMessage('Downloaded multiverse-codex-data-ts.zip.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not build ZIP archive.');
    }
  };

  const handleDownloadAllDataFiles = () => {
    setError(null);
    exportedFiles.forEach((file, index) => {
      const downloadOne = () =>
        triggerBlobDownload(
          new Blob([file.content], { type: 'text/typescript;charset=utf-8' }),
          file.filename
        );
      if (index === 0) downloadOne();
      else window.setTimeout(downloadOne, index * 180);
    });
  };

  const handleDownloadSingleDataFile = (file: ExportedDataFile) => {
    setError(null);
    triggerBlobDownload(
      new Blob([file.content], { type: 'text/typescript;charset=utf-8' }),
      file.filename
    );
  };

  const handleCopyDataFile = async (file: ExportedDataFile) => {
    setError(null);
    try {
      await navigator.clipboard.writeText(file.content);
      showTempCopied(file.filename);
    } catch {
      setError(`Could not copy ${file.filename} to the clipboard.`);
    }
  };

  const tabs: { id: BackupModalTab; label: string }[] = [
    { id: 'backup', label: 'Backup' },
    { id: 'restore', label: 'Restore & Diff' },
    {
      id: 'snapshots',
      label: recoveryPayloads.length > 0 ? `Snapshots (${recoveryPayloads.length}!)` : 'Snapshots',
    },
    { id: 'export', label: 'Export Data (.ts)' },
  ];

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Persisted edits backup"
      panelClassName="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-md border border-[#856414] bg-[#060910]"
    >
      {/* Fixed header */}
      <div className="shrink-0 border-b border-[#856414]/50 px-6 pt-5 pb-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#FACC15]">
              Backup & Restore Hub
            </h2>
            <p className="mt-1 text-xs text-[#CBD5E1]">
              Unified v4 backup for edits, tombstones, and active build selections — plus local snapshot history.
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

        {/* Segmented tab navigation */}
        <div
          role="tablist"
          aria-label="Backup sections"
          className="mt-4 flex flex-wrap gap-1 border-b border-[#856414]/30 pb-0"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setError(null);
                  setStatusMessage(null);
                  setActiveTab(tab.id);
                }}
                className={`border-b-2 px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#FACC15] text-[#FACC15]'
                    : 'border-transparent text-[#CBD5E1] hover:text-[#FACC15]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-6 py-5">
        {error && (
          <p
            role="alert"
            className="mb-4 rounded border border-[#FB923C]/70 bg-[#1B2B5C] px-3 py-2 text-xs text-[#FB923C]"
          >
            {error}
          </p>
        )}
        {statusMessage && !error && (
          <p
            role="status"
            aria-live="polite"
            className="mb-4 rounded border border-[#CA8A04]/70 bg-[#1B2B5C]/50 px-3 py-2 text-xs text-[#FACC15]"
          >
            {statusMessage}
          </p>
        )}

        {activeTab === 'backup' && (
          <div className="space-y-5">
            {/* Live tabular counters */}
            <dl className="grid grid-cols-2 gap-2 text-center text-xs sm:grid-cols-3">
              <StatCell label="Entry overrides" value={counts.entryOverrides} />
              <StatCell label="Header overrides" value={counts.metaOverrides} />
              <StatCell label="Forged chapters" value={counts.customGroups} />
              <StatCell label="Forged entries" value={counts.customSectionEntries} />
              <StatCell label="Deleted tombstones" value={counts.deletedIds} />
              <StatCell
                label="Build selections"
                value={buildState ? counts.buildSelections : 0}
              />
            </dl>

            {/* Quiet last-backup metadata */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
              <span>
                {lastBackup
                  ? `Last backup (${lastBackup.action}): ${lastBackup.exportedAt.slice(0, 16).replace('T', ' ')}`
                  : 'No backup recorded yet in this browser'}
              </span>
              {recoveryPayloads.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('snapshots')}
                  className="font-medium text-[#FB923C] underline-offset-2 hover:underline whitespace-nowrap"
                >
                  {recoveryPayloads.length} recovery backup{recoveryPayloads.length === 1 ? '' : 's'} available
                </button>
              )}
            </div>

            {/* Scope selector */}
            <div className="border-t border-[#856414]/40 pt-4">
              <span className="block text-xs font-semibold text-[#CA8A04]">Export Scope</span>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(
                  [
                    { id: 'full', label: 'Full Bundle', desc: 'Edits, tombstones & active build' },
                    { id: 'edits', label: 'Edits Only', desc: 'Overrides, forged items & tombstones' },
                    { id: 'build', label: 'Build Only', desc: 'Selections, ranks & custom inputs' },
                  ] as const
                ).map((opt) => {
                  const active = exportScope === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setExportScope(opt.id)}
                      className={`rounded border px-3 py-2 text-left transition-colors ${
                        active
                          ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                          : 'border-[#856414]/70 bg-black text-[#CBD5E1] hover:border-[#CA8A04]'
                      }`}
                    >
                      <div className="text-xs font-semibold whitespace-nowrap">{opt.label}</div>
                      <div className="mt-0.5 text-[11px] text-[#94A3B8]">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
              <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-xs text-[#CBD5E1]">
                <input
                  type="checkbox"
                  checked={minifyJson}
                  onChange={(e) => setMinifyJson(e.target.checked)}
                  className="h-4 w-4 accent-[#FACC15]"
                />
                <span>Minify JSON (smaller file, less readable)</span>
              </label>
            </div>

            {/* Primary actions */}
            <div className="flex flex-wrap gap-2.5 border-t border-[#856414]/40 pt-4">
              <button
                type="button"
                onClick={() => void handleExportJson()}
                className="inline-flex items-center gap-2 rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-2 text-xs font-semibold text-[#FACC15] hover:bg-[#1E3A8A] whitespace-nowrap"
              >
                <Download className="h-4 w-4" aria-hidden="true" /> Download edits JSON
              </button>
              <button
                type="button"
                onClick={() => void handleCopyBackupJson()}
                className="inline-flex items-center gap-2 rounded border border-[#856414] bg-black px-4 py-2 text-xs font-medium text-[#EAB308] hover:border-[#FACC15] hover:text-[#FACC15] whitespace-nowrap"
              >
                {copiedKey === 'backup-json' ? (
                  <Check className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                {copiedKey === 'backup-json' ? 'Copied' : 'Copy JSON'}
              </button>
              <button
                type="button"
                onClick={() => void handleQuickSnapshot()}
                className="inline-flex items-center gap-2 rounded border border-[#CA8A04] bg-black px-4 py-2 text-xs font-medium text-[#FACC15] hover:border-[#FACC15] hover:bg-[#1B2B5C] whitespace-nowrap"
              >
                <Save className="h-4 w-4" aria-hidden="true" /> Save Snapshot
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('restore')}
                className="inline-flex items-center gap-2 rounded border border-[#856414] bg-black px-4 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15] whitespace-nowrap"
              >
                <Upload className="h-4 w-4" aria-hidden="true" /> Import edits JSON
              </button>
            </div>

            <div className="flex flex-wrap gap-2.5 border-t border-[#856414]/40 pt-4">
              <button
                type="button"
                onClick={() => void handleDownloadOfflineApp()}
                disabled={downloadingOffline}
                className="inline-flex items-center gap-2 rounded border border-[#CA8A04] bg-black px-4 py-2 text-xs font-medium text-[#FACC15] hover:border-[#FACC15] hover:bg-[#1B2B5C] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                {downloadingOffline ? 'Preparing Offline App...' : 'Download Offline App'}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('snapshots')}
                className="inline-flex items-center gap-2 rounded border border-[#856414] bg-black px-4 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15] whitespace-nowrap"
              >
                <History className="h-4 w-4" aria-hidden="true" />
                History ({snapshots.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('export')}
                className="inline-flex items-center gap-2 rounded border border-[#856414] bg-black px-4 py-2 text-xs font-medium text-[#EAB308] hover:border-[#FACC15] whitespace-nowrap"
              >
                <FileCode2 className="h-4 w-4" aria-hidden="true" /> Export Data (.ts)
              </button>
            </div>
          </div>
        )}

        {activeTab === 'restore' && (
          <BackupRestoreTab
            localState={activeState}
            parsed={parsedImport}
            onParsedChange={setParsedImport}
            onApply={handleApplyImport}
            onError={setError}
          />
        )}

        {activeTab === 'snapshots' && (
          <BackupSnapshotsTab
            snapshots={snapshots}
            persistent={snapshotsPersistent}
            loading={snapshotsLoading}
            quota={quota}
            recoveryPayloads={recoveryPayloads}
            onSaveSnapshot={async (label) => {
              await handleQuickSnapshot(label);
            }}
            onTogglePin={async (snap) => {
              await updateSnapshotMeta(snap.id, { pinned: !snap.pinned });
              await refreshHistory();
            }}
            onRename={async (snap, nextLabel) => {
              await updateSnapshotMeta(snap.id, { label: nextLabel });
              await refreshHistory();
            }}
            onDelete={async (snap) => {
              await deleteSnapshot(snap.id);
              await refreshHistory();
            }}
            onRestoreSnapshot={handleRestoreSnapshot}
            onInspectRecovery={handleInspectRecovery}
            onRemoveRecovery={(rec) => {
              removeRecoveryPayload(rec.storageKey);
              setRecoveryPayloads(listRecoveryPayloads());
            }}
          />
        )}

        {activeTab === 'export' && (
          <section aria-label="Export TypeScript data files" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[#CBD5E1]">
                Outputs updated <code className="font-mono text-[#FACC15]">src/data/*.ts</code> files
                with header overrides routed to their owning file.
              </p>
              <button
                type="button"
                onClick={() => void handleDownloadOfflineApp()}
                disabled={downloadingOffline}
                className="inline-flex items-center gap-1.5 rounded border border-[#CA8A04] bg-black px-3 py-1.5 text-xs font-medium text-[#FACC15] hover:border-[#FACC15] hover:bg-[#1B2B5C] disabled:opacity-60 whitespace-nowrap"
              >
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                {downloadingOffline ? 'Preparing...' : 'Download Offline App'}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadDataZip}
                className="inline-flex items-center gap-1.5 rounded border border-[#FACC15] bg-[#1B2B5C] px-3 py-1.5 text-xs font-semibold text-[#FACC15] hover:bg-[#1E3A8A] whitespace-nowrap"
              >
                <FileArchive className="h-3.5 w-3.5" aria-hidden="true" /> Download All (.zip)
              </button>
              <button
                type="button"
                onClick={handleDownloadAllDataFiles}
                className="inline-flex items-center gap-1.5 rounded border border-[#856414] bg-black px-3 py-1.5 text-xs font-medium text-[#EAB308] hover:border-[#FACC15] whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download 5 .ts Files
              </button>
            </div>
            <ul className="space-y-1.5">
              {exportedFiles.map((file) => {
                const isCopied = copiedKey === file.filename;
                return (
                  <li
                    key={file.key}
                    className="flex flex-col gap-2 rounded border border-[#856414]/50 bg-black px-2.5 py-2 text-xs sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="break-all font-mono text-[#F3F4F6] sm:truncate">
                        {file.filename}
                      </div>
                      <div className="text-[11px] text-[#CA8A04]">{formatFileSummary(file)}</div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={`Copy ${file.filename}`}
                        onClick={() => void handleCopyDataFile(file)}
                        className="inline-flex items-center gap-1 rounded border border-[#856414] bg-[#060910] px-2 py-1 text-[11px] text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15] whitespace-nowrap"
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
                        className="inline-flex items-center gap-1 rounded border border-[#856414] bg-[#060910] px-2 py-1 text-[11px] text-[#EAB308] hover:border-[#FACC15] hover:text-[#FACC15] whitespace-nowrap"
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
    </ModalShell>
  );
};

const StatCell: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="rounded border border-[#856414]/60 bg-black p-2">
    <dt className="text-[11px] text-[#CA8A04]">{label}</dt>
    <dd className="font-mono text-sm tabular-nums text-[#F3F4F6]">{value}</dd>
  </div>
);
