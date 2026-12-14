import React, { useMemo } from 'react';
import { Dna, Trash2 } from 'lucide-react';
import type { BuildState, CyoaGroup } from '../types/cyoa';
import { buildOptionIndex } from '../utils/cyoaEngine';

interface SpeciesFusionPanelProps {
  state: BuildState;
  groups: CyoaGroup[];
  onSetFusionPicks: (key: string, picks: string[]) => void;
  onChangeCustomInput: (entryId: string, value: string) => void;
}

const FUSION_KEY = 'meta-hybrid';

export const SpeciesFusionPanel: React.FC<SpeciesFusionPanelProps> = ({
  state,
  groups,
  onSetFusionPicks,
  onChangeCustomInput,
}) => {
  const optionIndex = useMemo(
    () => buildOptionIndex([...groups, ...state.customGroups], state.entryOverrides),
    [groups, state.customGroups, state.entryOverrides]
  );

  const speciesCandidates = useMemo(
    () =>
      state.selectedOptionIds
        .map((id) => optionIndex.get(id))
        .filter((opt) => opt?.tags.includes('Species')),
    [state.selectedOptionIds, optionIndex]
  );

  const picks = state.fusionPicks?.[FUSION_KEY] ?? [];
  const primary = picks[0] ?? '';
  const secondary = picks[1] ?? '';
  const fusionName = state.customInputs[FUSION_KEY] ?? '';

  const primaryLabel = primary
    ? optionIndex.get(primary)?.title ?? primary
    : '— none —';
  const secondaryLabel = secondary
    ? optionIndex.get(secondary)?.title ?? secondary
    : '— none —';

  return (
    <section
      aria-labelledby="species-fusion-heading"
      data-testid="species-fusion-panel"
      className="rounded-md border border-[#FACC15]/60 bg-[#0B1226] p-5"
    >
      <div className="flex items-center gap-2">
        <Dna className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
        <h3
          id="species-fusion-heading"
          className="font-display text-lg font-semibold text-[#FACC15]"
        >
          Species Fusion Matrix
        </h3>
        <span className="ml-auto font-mono text-xs text-[#CA8A04]">
          Species slots: {speciesCandidates.length} · second slot unlocked by Hybrid
        </span>
      </div>
      <p className="mt-1 text-xs text-[#CBD5E1]">
        The Hybrid meta perk unlocks a second species slot. Pin two of your selected
        species as fusion parents and name the resulting hybrid form.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="fusion-primary"
            className="block text-xs font-medium text-[#CBD5E1]"
          >
            Species Slot 1 (primary)
          </label>
          <select
            id="fusion-primary"
            value={primary}
            onChange={(e) => onSetFusionPicks(FUSION_KEY, [e.target.value, secondary])}
            className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#FACC15] focus:outline-none"
          >
            <option value="">— none —</option>
            {speciesCandidates.map((opt) => (
              <option key={opt!.id} value={opt!.id}>
                {opt!.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="fusion-secondary"
            className="block text-xs font-medium text-[#CBD5E1]"
          >
            Species Slot 2 (unlocked by Hybrid)
          </label>
          <select
            id="fusion-secondary"
            value={secondary}
            onChange={(e) => onSetFusionPicks(FUSION_KEY, [primary, e.target.value])}
            className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#FACC15] focus:outline-none"
          >
            <option value="">— none —</option>
            {speciesCandidates.map((opt) => (
              <option key={opt!.id} value={opt!.id}>
                {opt!.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label
          htmlFor="fusion-name"
          className="block text-xs font-medium text-[#CBD5E1]"
        >
          Fused Hybrid Form
        </label>
        <input
          id="fusion-name"
          type="text"
          value={fusionName}
          onChange={(e) => onChangeCustomInput(FUSION_KEY, e.target.value)}
          placeholder="e.g., Demi-Human Case 53 with Radophage resilience"
          className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
        />
      </div>

      {(primary || secondary) && (
        <p className="mt-3 rounded border border-[#856414]/50 bg-black px-3 py-2 text-xs text-[#E5E7EB]">
          Fusion: <span className="font-semibold text-[#FACC15]">{primaryLabel}</span>
          {' + '}
          <span className="font-semibold text-[#FACC15]">{secondaryLabel}</span>
        </p>
      )}

      {picks.length > 0 && (
        <button
          type="button"
          onClick={() => {
            onSetFusionPicks(FUSION_KEY, []);
            onChangeCustomInput(FUSION_KEY, '');
          }}
          className="mt-3 inline-flex items-center gap-1 rounded border border-[#856414] px-2.5 py-1.5 text-[11px] font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
        >
          <Trash2 className="h-3 w-3" aria-hidden="true" />
          <span>Clear Fusion</span>
        </button>
      )}
    </section>
  );
};
