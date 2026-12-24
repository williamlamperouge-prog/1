import React, { useState } from 'react';
import {
  AlertTriangle,
  Download,
  History,
  Pin,
  PinOff,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import type {
  BackupSnapshotRecord,
  RecoveryRecord,
  StorageQuotaInfo,
} from '../../utils/backupSnapshotStore';
import { formatBackupDateStamp, slugifyFilenamePart, triggerBlobDownload } from '../../utils/download';

interface BackupSnapshotsTabProps {
  snapshots: BackupSnapshotRecord[];
  persistent: boolean;
  loading: boolean;
  quota: StorageQuotaInfo | null;
  recoveryPayloads: RecoveryRecord[];
  onSaveSnapshot: (label: string) => Promise<void>;
  onTogglePin: (snapshot: BackupSnapshotRecord) => Promise<void>;
  onRename: (snapshot: BackupSnapshotRecord, nextLabel: string) => Promise<void>;
  onDelete: (snapshot: BackupSnapshotRecord) => Promise<void>;
  onRestoreSnapshot: (snapshot: BackupSnapshotRecord) => Promise<void>;
  onInspectRecovery: (record: RecoveryRecord) => Promise<void>;
  onRemoveRecovery: (record: RecoveryRecord) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatTimestamp(iso: string): string {
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return iso;
  return iso.slice(0, 16).replace('T', ' ');
}

function reasonLabel(reason: BackupSnapshotRecord['reason']): string {
  if (reason === 'pre-import') return 'Safety (pre-import)';
  if (reason === 'pre-reset') return 'Safety (pre-reset)';
  if (reason === 'auto') return 'Auto checkpoint';
  return 'Manual';
}

export const BackupSnapshotsTab: React.FC<BackupSnapshotsTabProps> = ({
  snapshots,
  persistent,
  loading,
  quota,
  recoveryPayloads,
  onSaveSnapshot,
  onTogglePin,
  onRename,
  onDelete,
  onRestoreSnapshot,
  onInspectRecovery,
  onRemoveRecovery,
}) => {
  const [labelInput, setLabelInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState('');

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveSnapshot(labelInput.trim() || `Snapshot ${formatBackupDateStamp()}`);
      setLabelInput('');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadSnapshot = (snap: BackupSnapshotRecord) => {
    const filename = `multiverse-codex-snapshot-${slugifyFilenamePart(snap.label)}.json`;
    const json = JSON.stringify(snap.envelope, null, 2);
    triggerBlobDownload(new Blob([json], { type: 'application/json' }), filename);
  };

  const handleDownloadRecovery = (rec: RecoveryRecord) => {
    const filename = `multiverse-codex-recovery-${rec.kind}.json`;
    triggerBlobDownload(new Blob([rec.rawText], { type: 'application/json' }), filename);
  };

  return (
    <div className="space-y-4">
      {/* Corrupt / Future recovery panel */}
      {recoveryPayloads.length > 0 && (
        <section
          aria-label="Recovered raw storage backups"
          className="rounded border border-[#FB923C]/70 bg-[#1B2B5C]/40 p-3"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-[#FB923C]">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Preserved Recovery Backups ({recoveryPayloads.length})</span>
          </div>
          <p className="mt-1 text-[11px] text-[#CBD5E1]">
            Browser storage kept these raw payloads after a corrupt read or newer schema version.
            Download them or try loading them into the diff inspector.
          </p>
          <ul className="mt-2 space-y-1.5">
            {recoveryPayloads.map((rec) => (
              <li
                key={rec.storageKey}
                className="flex flex-col gap-2 rounded border border-[#856414]/60 bg-black px-2.5 py-2 text-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="font-medium text-[#F3F4F6]">
                    {rec.kind === 'corrupt' ? 'Corrupt payload' : 'Newer version payload'}
                  </div>
                  <div className="font-mono text-[11px] tabular-nums text-[#94A3B8]">
                    {formatTimestamp(rec.timestamp)} · {formatBytes(rec.rawBytes)}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void onInspectRecovery(rec)}
                    className="rounded border border-[#CA8A04] bg-black px-2.5 py-1 text-[11px] text-[#FACC15] hover:border-[#FACC15] hover:bg-[#1B2B5C] whitespace-nowrap"
                  >
                    Try Restore
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadRecovery(rec)}
                    className="inline-flex items-center gap-1 rounded border border-[#856414] bg-black px-2 py-1 text-[11px] text-[#EAB308] hover:border-[#FACC15] whitespace-nowrap"
                  >
                    <Download className="h-3 w-3" aria-hidden="true" /> Raw
                  </button>
                  <button
                    type="button"
                    aria-label={`Dismiss ${rec.kind} backup`}
                    onClick={() => onRemoveRecovery(rec)}
                    className="rounded border border-[#856414]/60 bg-black p-1 text-[#94A3B8] hover:border-[#FB923C] hover:text-[#FB923C]"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Save new manual snapshot */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={labelInput}
          onChange={(e) => setLabelInput(e.target.value)}
          placeholder="Snapshot label (optional, e.g. Before rebalance)"
          aria-label="Snapshot label"
          className="min-w-0 flex-1 rounded border border-[#856414] bg-black px-3 py-2 text-xs text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !saving) void handleSave();
          }}
        />
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSave()}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-2 text-xs font-semibold text-[#FACC15] hover:bg-[#1E3A8A] disabled:opacity-60 whitespace-nowrap"
        >
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          {saving ? 'Saving...' : 'Save Snapshot'}
        </button>
      </div>

      {/* Storage metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
        <span>
          {persistent ? 'Stored in IndexedDB (keeps up to 20 unpinned + all pinned)' : 'In-memory fallback active (IndexedDB unavailable)'}
        </span>
        {quota && (
          <span className="font-mono tabular-nums">
            Snapshots: {formatBytes(quota.snapshotTotalBytes)}
            {quota.quotaBytes !== null && quota.usageBytes !== null
              ? ` · Browser: ${formatBytes(quota.usageBytes)} / ${formatBytes(quota.quotaBytes)}`
              : ''}
          </span>
        )}
      </div>

      {/* Snapshot list */}
      {loading ? (
        <div className="space-y-2">
          <div className="h-14 animate-pulse rounded border border-[#856414]/40 bg-black" />
          <div className="h-14 animate-pulse rounded border border-[#856414]/40 bg-black" />
        </div>
      ) : snapshots.length === 0 ? (
        <div className="rounded border border-[#856414]/50 bg-black px-4 py-8 text-center">
          <History className="mx-auto h-6 w-6 text-[#856414]" aria-hidden="true" />
          <p className="mt-2 text-sm text-[#CBD5E1]">No snapshots saved yet</p>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Manual milestones and automatic safety snapshots before imports or resets appear here.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {snapshots.map((snap) => {
            const isEditing = editingId === snap.id;
            return (
              <li
                key={snap.id}
                className="rounded border border-[#856414]/60 bg-black px-3 py-2.5 text-xs"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editingLabel}
                          onChange={(e) => setEditingLabel(e.target.value)}
                          className="min-w-0 flex-1 rounded border border-[#FACC15] bg-[#0B0F19] px-2 py-1 text-xs text-[#F3F4F6] focus:outline-none"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              void onRename(snap, editingLabel);
                              setEditingId(null);
                            } else if (e.key === 'Escape') {
                              setEditingId(null);
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            void onRename(snap, editingLabel);
                            setEditingId(null);
                          }}
                          className="rounded border border-[#FACC15] px-2 py-1 text-[11px] text-[#FACC15]"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onDoubleClick={() => {
                          setEditingId(snap.id);
                          setEditingLabel(snap.label);
                        }}
                        title="Double-click to rename"
                        className="truncate text-left font-medium text-[#F3F4F6] hover:text-[#FACC15]"
                      >
                        {snap.pinned ? 'Pinned · ' : ''}
                        {snap.label}
                      </button>
                    )}
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#94A3B8]">
                      <span>{reasonLabel(snap.reason)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{formatTimestamp(snap.createdAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{formatBytes(snap.byteSize)}</span>
                    </div>
                    <div className="mt-1 font-mono text-[11px] tabular-nums text-[#CA8A04]">
                      {snap.summary.entryOverrides + snap.summary.metaOverrides} overrides ·{' '}
                      {snap.summary.customGroups} ch · {snap.summary.customSectionEntries} forged ·{' '}
                      {snap.summary.deletedIds} deleted · {snap.summary.buildSelections} picks
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void onRestoreSnapshot(snap)}
                      className="inline-flex items-center gap-1 rounded border border-[#FACC15] bg-[#1B2B5C] px-2.5 py-1 text-[11px] font-semibold text-[#FACC15] hover:bg-[#1E3A8A] whitespace-nowrap"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" /> Restore
                    </button>
                    <button
                      type="button"
                      aria-label={snap.pinned ? `Unpin ${snap.label}` : `Pin ${snap.label}`}
                      onClick={() => void onTogglePin(snap)}
                      className="rounded border border-[#856414] bg-black p-1 text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15]"
                    >
                      {snap.pinned ? (
                        <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={`Download ${snap.label}`}
                      onClick={() => handleDownloadSnapshot(snap)}
                      className="rounded border border-[#856414] bg-black p-1 text-[#EAB308] hover:border-[#FACC15] hover:text-[#FACC15]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${snap.label}`}
                      onClick={() => void onDelete(snap)}
                      className="rounded border border-[#856414]/60 bg-black p-1 text-[#94A3B8] hover:border-[#FB923C] hover:text-[#FB923C]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
