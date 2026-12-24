import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileJson,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type { BuildState } from '../../types/cyoa';
import {
  applyBackupImport,
  computeBackupDiff,
  DEFAULT_SCOPE_SELECTION,
  MAX_BACKUP_FILE_BYTES,
  parseBackupJsonText,
  type BackupImportMode,
  type BackupScopeSelection,
  type FieldDiffItem,
  type ParsedBackupResult,
} from '../../utils/backupEngine';

interface BackupRestoreTabProps {
  localState: BuildState;
  parsed: ParsedBackupResult | null;
  onParsedChange: (next: ParsedBackupResult | null) => void;
  onApply: (nextState: BuildState, summaryText: string) => void;
  onError: (msg: string | null) => void;
}

function formatJsonPreview(val: unknown): string {
  try {
    return JSON.stringify(val, null, 2);
  } catch {
    return String(val);
  }
}

const DiffItemList: React.FC<{ title: string; items: FieldDiffItem[] }> = ({ title, items }) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  if (items.length === 0) return null;

  return (
    <div className="border-t border-[#856414]/40 pt-2">
      <h4 className="text-[11px] font-semibold text-[#CA8A04]">
        {title} ({items.length})
      </h4>
      <ul className="mt-1.5 max-h-48 space-y-1 overflow-y-auto pr-1">
        {items.slice(0, 60).map((item) => {
          const isOpen = Boolean(expanded[item.id]);
          const hasCompare = item.status === 'conflict';
          return (
            <li
              key={item.id}
              className="rounded border border-[#856414]/40 bg-black px-2.5 py-1.5 text-xs"
            >
              <button
                type="button"
                onClick={() =>
                  setExpanded((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                }
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-2 text-left"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#CA8A04]" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#CA8A04]" aria-hidden="true" />
                  )}
                  <span className="truncate text-[#F3F4F6]">{item.label}</span>
                  <span className="hidden truncate font-mono text-[11px] text-[#94A3B8] sm:inline">
                    {item.id}
                  </span>
                </span>
                <span
                  className={`shrink-0 text-[11px] font-medium ${
                    hasCompare ? 'text-[#FB923C]' : 'text-[#FACC15]'
                  }`}
                >
                  {hasCompare ? 'Conflict' : 'New'}
                </span>
              </button>
              {isOpen && (
                <div className="mt-2 grid gap-2 border-t border-[#856414]/30 pt-2 sm:grid-cols-2">
                  {hasCompare && (
                    <div>
                      <div className="text-[10px] font-medium text-[#94A3B8]">Local</div>
                      <pre className="mt-1 max-h-32 overflow-auto rounded bg-[#0B0F19] p-2 font-mono text-[10px] text-[#CBD5E1] whitespace-pre-wrap break-words">
                        {formatJsonPreview(item.local)}
                      </pre>
                    </div>
                  )}
                  <div className={hasCompare ? '' : 'sm:col-span-2'}>
                    <div className="text-[10px] font-medium text-[#FACC15]">Incoming</div>
                    <pre className="mt-1 max-h-32 overflow-auto rounded bg-[#0B0F19] p-2 font-mono text-[10px] text-[#E5E7EB] whitespace-pre-wrap break-words">
                      {formatJsonPreview(item.incoming)}
                    </pre>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {items.length > 60 && (
        <p className="mt-1 text-[11px] text-[#94A3B8]">
          Showing first 60 of {items.length} changed items.
        </p>
      )}
    </div>
  );
};

export const BackupRestoreTab: React.FC<BackupRestoreTabProps> = ({
  localState,
  parsed,
  onParsedChange,
  onApply,
  onError,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pasteText, setPasteText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [mode, setMode] = useState<BackupImportMode>('merge-keep-local');
  const [scopes, setScopes] = useState<BackupScopeSelection>(DEFAULT_SCOPE_SELECTION);

  const diff = useMemo(
    () => (parsed ? computeBackupDiff(localState, parsed) : null),
    [localState, parsed]
  );

  const analyzeText = async (rawText: string) => {
    onError(null);
    setAnalyzing(true);
    try {
      const result = await parseBackupJsonText(rawText);
      if (!result.ok) {
        onParsedChange(null);
        onError(result.error);
        return;
      }
      onParsedChange(result);
      setScopes({
        entryOverrides: result.hasEdits,
        metaOverrides: result.hasEdits,
        customGroups: result.hasEdits,
        customSectionEntries: result.hasEdits,
        deletedIds: result.hasEdits,
        build: result.hasBuild,
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFile = async (file: File) => {
    onError(null);
    if (file.size > MAX_BACKUP_FILE_BYTES) {
      onError('Backup file exceeds the 25 MB safety limit.');
      return;
    }
    try {
      const text = await file.text();
      await analyzeText(text);
    } catch {
      onError('Could not read the selected file.');
    }
  };

  const toggleScope = (key: keyof BackupScopeSelection) => {
    setScopes((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const nothingSelected =
    !parsed ||
    !(
      (parsed.hasEdits &&
        (scopes.entryOverrides ||
          scopes.metaOverrides ||
          scopes.customGroups ||
          scopes.customSectionEntries ||
          scopes.deletedIds)) ||
      (parsed.hasBuild && scopes.build)
    );

  const handleApply = () => {
    if (!parsed || nothingSelected) return;
    const result = applyBackupImport(localState, parsed, mode, scopes);
    onApply(result.nextState, result.summaryText);
    onParsedChange(null);
    setPasteText('');
  };

  return (
    <div className="space-y-4">
      {!parsed && (
        <>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) void handleFile(file);
            }}
            className={`rounded-md border border-dashed p-6 text-center transition-colors ${
              isDragging
                ? 'border-[#FACC15] bg-[#1B2B5C]/40'
                : 'border-[#856414] bg-black hover:border-[#CA8A04]'
            }`}
          >
            <Upload className="mx-auto h-6 w-6 text-[#CA8A04]" aria-hidden="true" />
            <p className="mt-2 text-sm text-[#F3F4F6]">
              Drop a backup JSON file here, or browse from disk
            </p>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Accepts v4 unified backups, legacy Edits JSON (v1–v3), and Build Sheet JSON (max 25 MB)
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={analyzing}
              className="mt-4 inline-flex items-center gap-2 rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-2 text-xs font-semibold text-[#FACC15] hover:bg-[#1E3A8A] disabled:opacity-60 whitespace-nowrap"
            >
              <FileJson className="h-4 w-4" aria-hidden="true" />
              {analyzing ? 'Analyzing...' : 'Choose Backup File'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (file) void handleFile(file);
              }}
            />
          </div>

          <div className="border-t border-[#856414]/40 pt-4">
            <label
              htmlFor="backup-paste-json"
              className="block text-xs font-semibold text-[#CA8A04]"
            >
              Or Paste Backup JSON
            </label>
            <textarea
              id="backup-paste-json"
              rows={4}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Paste exported JSON backup content here..."
              className="mt-2 w-full rounded border border-[#856414] bg-black p-3 font-mono text-xs text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
            />
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                disabled={analyzing || !pasteText.trim()}
                onClick={() => void analyzeText(pasteText)}
                className="inline-flex items-center gap-1.5 rounded border border-[#856414] bg-black px-4 py-2 text-xs font-medium text-[#EAB308] hover:border-[#FACC15] hover:text-[#FACC15] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
              >
                {analyzing ? 'Analyzing...' : 'Preview Diff'}
              </button>
            </div>
          </div>
        </>
      )}

      {parsed && diff && (
        <div className="space-y-4">
          {/* Validation summary header */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#856414] bg-black px-3 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#CBD5E1]">
              {parsed.checksumStatus === 'mismatch' ? (
                <span className="inline-flex items-center gap-1 font-medium text-[#FB923C]">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  Checksum mismatch
                </span>
              ) : parsed.checksumStatus === 'verified' ? (
                <span className="inline-flex items-center gap-1 font-medium text-[#FACC15]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Checksum verified
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-medium text-[#EAB308]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Parsed cleanly
                </span>
              )}
              <span aria-hidden="true" className="text-[#856414]">·</span>
              <span className="font-mono">
                {parsed.sourceFormat}
                {parsed.schemaVersion !== null ? ` v${parsed.schemaVersion}` : ''}
              </span>
              {parsed.exportedAt && (
                <>
                  <span aria-hidden="true" className="text-[#856414]">·</span>
                  <span className="font-mono tabular-nums text-[#94A3B8]">
                    {parsed.exportedAt.slice(0, 19).replace('T', ' ')}
                  </span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => onParsedChange(null)}
              className="text-xs text-[#CA8A04] underline-offset-2 hover:text-[#FACC15] hover:underline whitespace-nowrap"
            >
              Load different file
            </button>
          </div>

          {/* Warnings */}
          {(parsed.warnings.length > 0 ||
            diff.tombstoneWarnings.length > 0 ||
            diff.orphanWarnings.length > 0) && (
            <div
              role="status"
              className="space-y-1 rounded border border-[#FB923C]/60 bg-[#1B2B5C]/40 px-3 py-2 text-xs text-[#FB923C]"
            >
              {[...parsed.warnings, ...diff.tombstoneWarnings, ...diff.orphanWarnings].map(
                (warning, i) => (
                  <p key={i}>{warning}</p>
                )
              )}
            </div>
          )}

          {/* Mode selector */}
          <div>
            <span className="block text-xs font-semibold text-[#CA8A04]">Import Mode</span>
            <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(
                [
                  { id: 'merge-keep-local', label: 'Merge (Keep Local)', desc: 'Add new items; local wins conflicts' },
                  { id: 'merge-prefer-incoming', label: 'Merge (Incoming Wins)', desc: 'Add new & overwrite conflicts' },
                  { id: 'replace', label: 'Replace Scopes', desc: 'Overwrite checked scopes completely' },
                ] as const
              ).map((opt) => {
                const active = mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMode(opt.id)}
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
          </div>

          {/* Selective scope checkboxes + tabular diff counts */}
          <div className="border-t border-[#856414]/40 pt-3">
            <span className="block text-xs font-semibold text-[#CA8A04]">Scopes & Diff Summary</span>
            <div className="mt-2 divide-y divide-[#856414]/30 rounded border border-[#856414]/60 bg-black">
              {parsed.hasEdits && (
                <>
                  <ScopeRow
                    checked={scopes.entryOverrides}
                    onToggle={() => toggleScope('entryOverrides')}
                    label="Entry Overrides"
                    detail={`+${diff.entryOverrides.added} new · ${diff.entryOverrides.conflicts} conflict · ${diff.entryOverrides.unchanged} same`}
                  />
                  <ScopeRow
                    checked={scopes.metaOverrides}
                    onToggle={() => toggleScope('metaOverrides')}
                    label="Header / Meta Overrides"
                    detail={`+${diff.metaOverrides.added} new · ${diff.metaOverrides.conflicts} conflict · ${diff.metaOverrides.unchanged} same`}
                  />
                  <ScopeRow
                    checked={scopes.customGroups}
                    onToggle={() => toggleScope('customGroups')}
                    label="Forged Chapters"
                    detail={`+${diff.customGroups.added} new · ${diff.customGroups.conflicts} conflict · ${diff.customGroups.unchanged} same`}
                  />
                  <ScopeRow
                    checked={scopes.customSectionEntries}
                    onToggle={() => toggleScope('customSectionEntries')}
                    label="Forged Entries"
                    detail={`+${diff.customSectionEntries.added} new · ${diff.customSectionEntries.conflicts} conflict · ${diff.customSectionEntries.unchanged} same`}
                  />
                  <ScopeRow
                    checked={scopes.deletedIds}
                    onToggle={() => toggleScope('deletedIds')}
                    label="Deleted Tombstones"
                    detail={`+${diff.deletedIds.added.length} new · ${diff.deletedIds.unchanged} same`}
                  />
                </>
              )}
              {parsed.hasBuild && diff.build.incomingSummary && (
                <ScopeRow
                  checked={scopes.build}
                  onToggle={() => toggleScope('build')}
                  label="Active Build & Custom Inputs"
                  detail={
                    diff.build.changed
                      ? `${diff.build.incomingSummary.characterName} · ${diff.build.incomingSummary.budget} CP · ${diff.build.incomingSummary.selections} picks · ${diff.build.incomingSummary.inputs} inputs`
                      : 'Identical to current build'
                  }
                />
              )}
            </div>
          </div>

          {/* Expandable item-level diff inspector */}
          <div className="space-y-2">
            <DiffItemList title="Entry Overrides" items={diff.entryOverrides.items} />
            <DiffItemList title="Header / Meta Overrides" items={diff.metaOverrides.items} />
            <DiffItemList title="Forged Chapters" items={diff.customGroups.items} />
            <DiffItemList title="Forged Entries" items={diff.customSectionEntries.items} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#856414]/40 pt-3">
            <p className="text-[11px] text-[#94A3B8]">
              An automatic safety snapshot is saved to history before applying.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onParsedChange(null)}
                className="rounded border border-[#856414] bg-black px-4 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15] whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={nothingSelected}
                onClick={handleApply}
                className="rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-2 text-xs font-semibold text-[#FACC15] hover:bg-[#1E3A8A] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
              >
                Apply Import
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ScopeRow: React.FC<{
  checked: boolean;
  onToggle: () => void;
  label: string;
  detail: string;
}> = ({ checked, onToggle, label, detail }) => (
  <label className="flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-xs hover:bg-[#1B2B5C]/30">
    <span className="flex items-center gap-2.5 text-[#F3F4F6]">
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="h-4 w-4 accent-[#FACC15]"
      />
      <span className="font-medium whitespace-nowrap">{label}</span>
    </span>
    <span className="truncate font-mono text-[11px] tabular-nums text-[#CBD5E1]">{detail}</span>
  </label>
);
