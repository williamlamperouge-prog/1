import React, { useMemo } from 'react';
import type { BuildState, SectionId } from '../types/cyoa';
import { CYOA_SECTIONS } from '../data/sectionsCatalog';
import { CYOA_GROUPS } from '../data/cyoaGroups';
import { buildOptionIndex, combineGroups, getAllSelectedOriginIds } from '../utils/cyoaEngine';

interface SectionsHubProps {
  activeSection: SectionId;
  state: BuildState;
  onSelectSection: (section: SectionId) => void;
}

export const SectionsHub: React.FC<SectionsHubProps> = ({
  activeSection,
  state,
  onSelectSection,
}) => {
  const optionIndex = useMemo(
    () => buildOptionIndex(combineGroups(CYOA_GROUPS, state.customGroups)),
    [state.customGroups]
  );
  const perkCount = useMemo(
    () =>
      state.selectedOptionIds.filter((id) => (optionIndex.get(id)?.cpDelta ?? 0) < 0)
        .length,
    [state.selectedOptionIds, optionIndex]
  );
  const drawbackCount = useMemo(
    () =>
      state.selectedOptionIds.filter((id) => (optionIndex.get(id)?.cpDelta ?? 0) > 0)
        .length,
    [state.selectedOptionIds, optionIndex]
  );

  const getCountForSection = (id: Exclude<SectionId, 'all'>): number => {
    switch (id) {
      case 'meta':
        return state.selectedMetaIds.length;
      case 'difficulty':
        return state.selectedDifficultyId ? 1 : 0;
      case 'scenario':
        return state.selectedScenarioId ? 1 : 0;
      case 'character':
        return state.selectedCharacterIds.length + getAllSelectedOriginIds(state).length;
      case 'perks':
        return perkCount;
      case 'drawbacks':
        return drawbackCount;
      case 'powers-origin':
        return state.selectedPowersOriginId ? 1 : 0;
      case 'powers':
        return state.selectedPowerIds.length;
      case 'skills':
        return state.selectedSkillIds.length;
      case 'items':
        return state.selectedItemIds.length;
      case 'companions':
        return state.selectedCompanionIds.length;
      case 'missions':
        return state.selectedMissionIds.length;
      case 'setting':
        return state.selectedSettingModifierIds.length;
    }
  };

  const isAllActive = activeSection === 'all';

  return (
    <section
      aria-labelledby="master-sections-heading"
      className="space-y-3"
    >
      <h2
        id="master-sections-heading"
        className="font-display text-center text-3xl font-semibold text-[#EAB308]"
      >
        Sections
      </h2>

      {/* Full-width ALL selector matching reference */}
      <button
        type="button"
        onClick={() => onSelectSection('all')}
        aria-pressed={isAllActive}
        className={`w-full rounded-md border px-4 py-2.5 text-center font-display text-2xl font-semibold tracking-wide transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] ${
          isAllActive
            ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
            : 'border-[#CA8A04] bg-black text-[#EAB308] hover:border-[#FACC15] hover:bg-[#0B101B]'
        }`}
      >
        ALL
      </button>

      {/* 13 Sections Matrix (Full-width ALL + 4x3 grid + full-width Setting, No Point Conversion) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CYOA_SECTIONS.map((sec) => {
          const isSelected = activeSection === sec.id;
          const count = getCountForSection(sec.id);
          const spanClass =
            sec.id === 'setting' ? 'sm:col-span-2 lg:col-span-3' : '';
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => onSelectSection(sec.id)}
              aria-pressed={isSelected}
              data-testid={`section-tile-${sec.id}`}
              className={`flex min-h-[104px] flex-col items-center justify-between rounded-md border px-4 py-3.5 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] ${spanClass} ${
                isSelected
                  ? 'border-[#FACC15] bg-[#1B2B5C] text-[#F3F4F6]'
                  : 'border-[#CA8A04] bg-black text-[#F3F4F6] hover:border-[#FACC15] hover:bg-[#0A0F1A]'
              }`}
            >
              <span className="font-display text-2xl font-semibold leading-tight text-[#EAB308]">
                {sec.title}
                {count > 0 ? (
                  <span className="font-mono ml-2 text-xs font-normal text-[#FDE047]">
                    ({count})
                  </span>
                ) : null}
              </span>
              <span className="mt-2 text-xs leading-relaxed text-[#E5E7EB]">
                {sec.subtitle}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
