import React from 'react';
import { Check, Lock, Trash2 } from 'lucide-react';
import type { SectionEntryOption } from '../types/cyoa';
import { formatCpDelta } from '../utils/cyoaEngine';
import { LoreText } from './LoreText';
import { useUiPreferences } from './UiPreferences';

interface CustomSectionEntryCardProps {
  entry: SectionEntryOption;
  isSelected: boolean;
  missingRequirements: string[] | null;
  onToggle: (entryId: string) => void;
  onDelete: (entryId: string) => void;
}

export const CustomSectionEntryCard: React.FC<CustomSectionEntryCardProps> = ({
  entry,
  isSelected,
  missingRequirements,
  onToggle,
  onDelete,
}) => {
  const { showPrerequisites } = useUiPreferences();
  const locked = missingRequirements !== null && missingRequirements.length > 0;
  const isDifficulty = entry.section === 'difficulty';
  const cpLabel = isDifficulty
    ? `${entry.cpDelta} Start CP`
    : formatCpDelta(entry.cpDelta);

  return (
    <article
      data-testid={`custom-entry-card-${entry.id}`}
      className={`flex flex-col justify-between rounded-md border p-5 transition-colors ${
        isSelected
          ? 'border-[#FACC15] bg-[#1B2B5C]'
          : locked
          ? 'border-[#3F3518] bg-[#040507] opacity-75'
          : 'border-[#856414] bg-black hover:border-[#FACC15]'
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#CBD5E1]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span>{entry.universe ?? 'Universal'}</span>
            <span aria-hidden="true">·</span>
            <span>{entry.categoryLabel}</span>
            {entry.category && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#94A3B8]">{entry.category}</span>
              </>
            )}
            {entry.rating === 'mature' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#FB923C]">Mature</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="rounded border border-[#856414]/60 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-[#CA8A04]">
              Forged
            </span>
          </div>
          <span
            className={`font-mono font-semibold whitespace-nowrap shrink-0 ${
              entry.cpDelta < 0 ? 'text-[#93C5FD]' : entry.cpDelta > 0 ? 'text-[#FBBF24]' : 'text-[#CBD5E1]'
            }`}
          >
            {cpLabel}
          </span>
        </div>

        <h3 className="font-display mt-1.5 text-2xl font-semibold text-[#FACC15]">
          {entry.title}
        </h3>

        {showPrerequisites && (
          <p
            className={`mt-1 text-xs ${
              entry.requires && entry.requires.length > 0
                ? 'font-medium text-[#FB923C]'
                : 'text-[#94A3B8]'
            }`}
          >
            {entry.requires && entry.requires.length > 0
              ? `Requires: ${entry.requires.join(', ')}${
                  locked ? ` (Locked — missing ${missingRequirements!.join(', ')})` : ''
                }`
              : 'Prerequisites: None'}
          </p>
        )}

        <div className="mt-2 text-sm leading-relaxed text-[#E5E7EB]">
          <p>
            <LoreText text={entry.description} />
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#856414]/40 pt-3">
        <button
          type="button"
          onClick={() => onDelete(entry.id)}
          aria-label={`Delete forged entry ${entry.title}`}
          className="inline-flex items-center gap-1 rounded border border-[#856414] px-2.5 py-1.5 text-[11px] font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
        >
          <Trash2 className="h-3 w-3" aria-hidden="true" />
          <span>Delete</span>
        </button>
        {locked ? (
          <button
            type="button"
            disabled
            aria-label={`${entry.title} locked, requires ${missingRequirements!.join(', ')}`}
            className="inline-flex items-center gap-1.5 rounded border border-[#3F3518] bg-[#090B10] px-3.5 py-1.5 text-xs font-medium text-[#94A3B8] cursor-not-allowed whitespace-nowrap"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Locked</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onToggle(entry.id)}
            aria-pressed={isSelected}
            aria-label={isSelected ? `Remove ${entry.title}` : `Select ${entry.title}`}
            className={`inline-flex items-center gap-1.5 rounded border px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              isSelected
                ? 'border-[#FACC15] bg-[#0B1226] text-[#FACC15]'
                : 'border-[#CA8A04] text-[#FACC15] hover:bg-[#1B2B5C]'
            }`}
          >
            {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{isSelected ? 'Selected' : 'Select'}</span>
          </button>
        )}
      </div>
    </article>
  );
};
