import React from 'react';
import type { EntryOverride } from '../../types/cyoa';
import type { CompendiumFilters } from '../../utils/cyoaEngine';
import { compendiumModuleOverrideKey, resolveSectionHeader } from '../../utils/sectionLayout';
import { InlineEditField } from '../InlineEditField';
import { COMPENDIUM_MODULES, isInteractiveChild } from './compendiumStorage';

interface CompendiumModuleBarProps {
  filters: CompendiumFilters;
  entryOverrides: Record<string, EntryOverride> | undefined;
  onUpdateFilters: (next: Partial<CompendiumFilters>) => void;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
}

export const CompendiumModuleBar: React.FC<CompendiumModuleBarProps> = ({
  filters,
  entryOverrides,
  onUpdateFilters,
  onUpdateOverride,
}) => (
  <section
    aria-label="Perks and Drawbacks Modules"
    className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
  >
    {COMPENDIUM_MODULES.map((mod) => {
      const isActive = filters.polarityFilter === mod.id;
      const modKey = compendiumModuleOverrideKey(mod.id);
      const resolvedMod = resolveSectionHeader(entryOverrides, modKey, {
        eyebrow: '',
        title: mod.title,
        subtitle: mod.subtitle,
      });
      const activate = () =>
        onUpdateFilters({
          polarityFilter: mod.id,
          chapterFilter: mod.id === 'drawbacks-meta' ? 'Drawbacks Meta' : 'All',
        });
      return (
        <div
          key={mod.id}
          role="button"
          tabIndex={0}
          onClick={(e) => {
            if (isInteractiveChild(e.target)) return;
            activate();
          }}
          onKeyDown={(e) => {
            if (isInteractiveChild(e.target)) return;
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              activate();
            }
          }}
          aria-pressed={isActive}
          className={`flex cursor-pointer flex-col justify-between rounded-md border p-4 text-left transition-colors ${
            isActive
              ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
              : 'border-[#856414] bg-black text-[#EAB308] hover:border-[#FACC15]'
          }`}
        >
          <span className="font-display text-xl font-semibold">
            <InlineEditField
              testId={`edit-comp-mod-title-${mod.id}`}
              editScope="section"
              value={resolvedMod.title}
              fieldLabel="Module Title"
              mode="text"
              inputClassName="font-display text-base font-semibold text-[#FACC15]"
              onCommit={(nextVal) => onUpdateOverride(modKey, { title: nextVal })}
            />
          </span>
          <span className="mt-1 text-xs leading-snug text-[#E5E7EB]">
            <InlineEditField
              testId={`edit-comp-mod-subtitle-${mod.id}`}
              editScope="section"
              value={resolvedMod.subtitle}
              fieldLabel="Module Subtitle"
              mode="textarea"
              allowEmpty
              inputClassName="text-xs"
              onCommit={(nextVal) => onUpdateOverride(modKey, { description: nextVal })}
            />
          </span>
        </div>
      );
    })}
  </section>
);
