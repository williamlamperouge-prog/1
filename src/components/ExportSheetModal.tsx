import React, { useState } from 'react';
import { Check, Copy, Download, Upload, X } from 'lucide-react';
import type { BuildState, CyoaGroup, FranchiseEntry } from '../types/cyoa';
import { exportBuildMarkdown } from '../utils/cyoaEngine';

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
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  if (!isOpen) return null;

  const markdown = exportBuildMarkdown(state, groups, franchises);
  const jsonText = JSON.stringify(state, null, 2);

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(state.characterName || 'character')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}-cyoa-build.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    setImportError(null);
    try {
      const parsed = JSON.parse(importText) as Partial<BuildState>;
      if (
        typeof parsed.startingBudget !== 'number' ||
        !Array.isArray(parsed.selectedOptionIds)
      ) {
        setImportError('Invalid build JSON format.');
        return;
      }
      onImportState({
        characterName: parsed.characterName ?? 'Imported Traveler',
        startingBudget: parsed.startingBudget,
        selectedDifficultyId:
          typeof parsed.selectedDifficultyId === 'string'
            ? parsed.selectedDifficultyId
            : 'diff-standard',
        selectedOriginId: parsed.selectedOriginId ?? null,
        selectedPowersOriginId:
          typeof parsed.selectedPowersOriginId === 'string'
            ? parsed.selectedPowersOriginId
            : null,
        selectedScenarioId: parsed.selectedScenarioId ?? null,
        selectedMetaIds: Array.isArray(parsed.selectedMetaIds)
          ? parsed.selectedMetaIds
          : [],
        selectedCharacterIds: Array.isArray(parsed.selectedCharacterIds)
          ? parsed.selectedCharacterIds
          : [],
        selectedPowerIds: Array.isArray(parsed.selectedPowerIds)
          ? parsed.selectedPowerIds
          : [],
        selectedSkillIds: Array.isArray(parsed.selectedSkillIds)
          ? parsed.selectedSkillIds
          : [],
        selectedItemIds: Array.isArray(parsed.selectedItemIds)
          ? parsed.selectedItemIds
          : [],
        selectedCompanionIds: Array.isArray(parsed.selectedCompanionIds)
          ? parsed.selectedCompanionIds
          : [],
        selectedMissionIds: Array.isArray(parsed.selectedMissionIds)
          ? parsed.selectedMissionIds
          : [],
        selectedSettingModifierIds: Array.isArray(parsed.selectedSettingModifierIds)
          ? parsed.selectedSettingModifierIds
          : [],
        selectedOptionIds: parsed.selectedOptionIds,
        optionRanks: parsed.optionRanks ?? {},
        customInputs: parsed.customInputs ?? {},
        customGroups: Array.isArray(parsed.customGroups) ? parsed.customGroups : [],
        customSectionEntries: Array.isArray(parsed.customSectionEntries)
          ? parsed.customSectionEntries
          : [],
        customDifficulties: Array.isArray(parsed.customDifficulties)
          ? parsed.customDifficulties
          : [],
        customScenarios: Array.isArray(parsed.customScenarios)
          ? parsed.customScenarios
          : [],
        customPowers: Array.isArray(parsed.customPowers) ? parsed.customPowers : [],
        customSettingModifiers: Array.isArray(parsed.customSettingModifiers)
          ? parsed.customSettingModifiers
          : [],
        fusionPicks:
          parsed.fusionPicks && typeof parsed.fusionPicks === 'object'
            ? parsed.fusionPicks
            : {},
        fusedItems: Array.isArray(parsed.fusedItems) ? parsed.fusedItems : [],
        entryOverrides:
          parsed.entryOverrides && typeof parsed.entryOverrides === 'object'
            ? parsed.entryOverrides
            : {},
      });
      setImportText('');
      onClose();
    } catch {
      setImportError('Could not parse JSON. Verify the pasted text.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-md border border-[#CA8A04] bg-[#060910] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#856414]/50 pb-4">
          <div>
            <h2
              id="export-modal-title"
              className="font-display text-2xl font-semibold text-[#FACC15]"
            >
              Export & Import Build Sheet
            </h2>
            <p className="mt-1 text-xs text-[#CBD5E1]">
              Copy your formatted Markdown dossier or save/restore a JSON snapshot.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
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
                onClick={handleCopyMarkdown}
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
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1.5 rounded border border-[#856414] bg-black px-3 py-1.5 text-xs font-medium text-[#F3F4F6] hover:border-[#FACC15]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download JSON</span>
              </button>
            </div>
          </div>

          <pre className="mt-2 max-h-60 overflow-auto rounded border border-[#856414] bg-[#0B0F19] p-4 font-mono text-xs leading-relaxed text-[#E5E7EB] whitespace-pre-wrap">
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
            onChange={(e) => setImportText(e.target.value)}
            placeholder="Paste previously exported JSON build data here..."
            className="mt-2 w-full rounded border border-[#856414] bg-[#0B0F19] p-3 font-mono text-xs text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
          />
          {importError && (
            <p className="mt-1.5 text-xs font-medium text-[#FB923C]">{importError}</p>
          )}
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={handleImport}
              className="inline-flex items-center gap-1.5 rounded border border-[#FACC15] bg-black px-3.5 py-2 text-xs font-medium text-[#FACC15] hover:bg-[#1B2B5C]"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Load Build JSON</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
