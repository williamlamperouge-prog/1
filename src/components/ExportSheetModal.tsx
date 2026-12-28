import React, { useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Upload, X } from 'lucide-react';
import type { BuildState, CyoaGroup, FranchiseEntry } from '../types/cyoa';
import { exportBuildMarkdown } from '../utils/cyoaEngine';
import {
  applyBackupImport,
  createBackupEnvelope,
  DEFAULT_SCOPE_SELECTION,
  parseBackupJsonText,
} from '../utils/backupEngine';
import { formatBackupDateStamp, slugifyFilenamePart, triggerBlobDownload } from '../utils/download';
import { ModalShell } from './ModalShell';

interface ExportSheetModalProps {
  isOpen: boolean;
  state: BuildState;
  groups: CyoaGroup[];
  franchises: FranchiseEntry[];
  onClose: () => void;
  onImportState: (nextState: BuildState) => void;
}

export const ExportSheetModal: React.FC<ExportSheetModalProps> = ({
  isOpen,
  state,
  groups,
  franchises,
  onClose,
  onImportState,
}) => {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [confirmReplace, setConfirmReplace] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const markdownPreRef = useRef<HTMLPreElement | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const markdown = useMemo(
    () => (isOpen ? exportBuildMarkdown(state, groups, franchises) : ''),
    [isOpen, state, groups, franchises]
  );

  if (!isOpen) return null;

  const selectMarkdownPreview = () => {
    const preEl = markdownPreRef.current;
    if (!preEl || typeof window === 'undefined' || !window.getSelection) return;
    try {
      const selection = window.getSelection();
      if (!selection) return;
      const range = document.createRange();
      range.selectNodeContents(preEl);
      selection.removeAllRanges();
      selection.addRange(range);
    } catch {
      // Leave text selectable manually if the browser blocks selection APIs.
    }
  };

  const handleCopyMarkdown = async () => {
    setCopyError(null);
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      setCopied(false);
      selectMarkdownPreview();
      setCopyError(
        'Could not copy automatically — the Markdown text has been selected so you can press Ctrl+C (Cmd+C).'
      );
    }
  };

  const handleDownloadJson = async () => {
    setImportError(null);
    try {
      const envelope = await createBackupEnvelope(state, 'full');
      const jsonText = JSON.stringify(envelope, null, 2);
      const filename = `${slugifyFilenamePart(state.characterName || 'character', 'character')}-cyoa-build-${formatBackupDateStamp()}.json`;
      triggerBlobDownload(new Blob([jsonText], { type: 'application/json' }), filename);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Failed to export build JSON.');
    }
  };

  const handleImport = async () => {
    setImportError(null);
    if (!confirmReplace) {
      setConfirmReplace(true);
      return;
    }
    setImporting(true);
    try {
      const parsed = await parseBackupJsonText(importText);
      if (!parsed.ok) {
        setImportError(parsed.error);
        setConfirmReplace(false);
        return;
      }
      if (!parsed.hasBuild && !parsed.hasEdits) {
        setImportError('No build or edits data found in that JSON.');
        setConfirmReplace(false);
        return;
      }
      // Preserve local tombstones when importing legacy build JSON without deletedIds.
      const applied = applyBackupImport(state, parsed, 'replace', {
        ...DEFAULT_SCOPE_SELECTION,
        entryOverrides: parsed.hasEdits,
        metaOverrides: parsed.hasEdits,
        customGroups: parsed.hasEdits,
        customSectionEntries: parsed.hasEdits,
        deletedIds: parsed.hasEdits && (parsed.sourceFormat === 'v4' || Boolean(parsed.edits?.deletedIds?.length)),
        build: parsed.hasBuild,
      });
      onImportState(applied.nextState);
      setImportText('');
      setConfirmReplace(false);
      onClose();
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Failed to parse backup JSON.');
      setConfirmReplace(false);
    } finally {
      setImporting(false);
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={() => {
        setCopyError(null);
        setImportError(null);
        onClose();
      }}
      ariaLabelledBy="export-modal-title"
      panelClassName="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-md border border-[#CA8A04] bg-[#060910] p-6 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#856414]/50 pb-4">
        <div>
          <h2
            id="export-modal-title"
            className="font-display text-2xl font-semibold text-[#FACC15]"
          >
            Export & Import Build Sheet
          </h2>
          <p className="mt-1 text-xs text-[#CBD5E1]">
            Copy your formatted Markdown dossier or save/restore a validated v4 JSON snapshot.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCopyError(null);
            setImportError(null);
            onClose();
          }}
          aria-label="Close export dialog"
          className="rounded p-1.5 text-[#CBD5E1] hover:bg-[#1B2B5C] hover:text-[#FACC15]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#CA8A04]">
            Markdown Build Dossier
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyMarkdown()}
              className="inline-flex items-center gap-1.5 rounded border border-[#FACC15] bg-[#1B2B5C] px-3 py-1.5 text-xs font-semibold text-[#FACC15] hover:bg-[#1E3A8A]"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy Markdown'}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleDownloadJson()}
              className="inline-flex items-center gap-1.5 rounded border border-[#856414] bg-black px-3 py-1.5 text-xs font-medium text-[#F3F4F6] hover:border-[#FACC15]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download JSON</span>
            </button>
          </div>
        </div>

        {copyError && (
          <p role="alert" className="mt-2 text-xs font-medium text-[#FB923C]">
            {copyError}
          </p>
        )}

        <pre
          ref={markdownPreRef}
          className="mt-2 max-h-60 overflow-auto rounded border border-[#856414] bg-[#0B0F19] p-4 font-mono text-xs leading-relaxed text-[#E5E7EB] whitespace-pre-wrap select-text"
        >
          {markdown}
        </pre>
      </div>

      <div className="mt-6 border-t border-[#856414]/40 pt-5">
        <label
          htmlFor="import-json-textarea"
          className="block text-xs font-semibold uppercase tracking-wider text-[#CA8A04]"
        >
          Import Saved Build JSON
        </label>
        <textarea
          id="import-json-textarea"
          rows={3}
          value={importText}
          onChange={(e) => {
            setImportText(e.target.value);
            setConfirmReplace(false);
          }}
          placeholder="Paste previously exported JSON build or v4 backup data here..."
          className="mt-2 w-full rounded border border-[#856414] bg-[#0B0F19] p-3 font-mono text-xs text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
        />
        {importError && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-[#FB923C]">
            {importError}
          </p>
        )}
        {confirmReplace && (
          <p role="alert" className="mt-2 rounded border border-[#FB923C]/60 bg-[#0B0F19] px-3 py-2 text-xs text-[#FED7AA]">
            Importing here replaces your current build and matching edit scopes. Click again to confirm or use Edits Backup for a diff preview.
          </p>
        )}
        <div className="mt-3 flex justify-end gap-2">
          {confirmReplace && (
            <button
              type="button"
              disabled={importing}
              onClick={() => setConfirmReplace(false)}
              className="rounded border border-[#856414] bg-black px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15] disabled:opacity-60"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            disabled={importing}
            onClick={() => void handleImport()}
            className="inline-flex items-center gap-1.5 rounded border border-[#FACC15] bg-black px-3.5 py-2 text-xs font-medium text-[#FACC15] hover:bg-[#1B2B5C] disabled:opacity-60"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {importing
                ? 'Loading...'
                : confirmReplace
                  ? 'Confirm Replace Build'
                  : 'Load Build JSON'}
            </span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
