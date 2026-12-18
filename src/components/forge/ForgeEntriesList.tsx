import React from 'react';
import { ChevronDown, ChevronUp, Pencil, Trash2 } from 'lucide-react';
import type { CyoaGroup, CyoaOption, SectionEntryOption } from '../../types/cyoa';
import type { ForgeEditingTarget } from './ForgeSectionEntryForm';

interface ForgeOptionRowProps {
  option: CyoaOption;
  isEditing: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onDelete: () => void;
  onMove?: (offset: -1 | 1) => void;
  moveUpDisabled?: boolean;
  moveDownDisabled?: boolean;
}

function ForgeOptionRow({
  option,
  isEditing,
  onStartEdit,
  onCancelEdit,
  onDelete,
  onMove,
  moveUpDisabled = false,
  moveDownDisabled = false,
}: ForgeOptionRowProps) {
  return (
    <li className="flex items-center justify-between gap-2 text-xs">
      <span className="min-w-0 truncate">
        <span
          className={`font-mono ${
            option.cpDelta < 0 ? 'text-[#93C5FD]' : 'text-[#FBBF24]'
          }`}
        >
          {option.cpDelta < 0
            ? `-${Math.abs(option.cpDelta)}`
            : `+${option.cpDelta}`}{' '}
          CP
        </span>{' '}
        {option.title}
      </span>
      <span className="flex shrink-0 items-center gap-1.5">
        {onMove && (
          <span
            className="flex items-center gap-0.5"
            role="group"
            aria-label={`Move ${option.title}`}
          >
            <button
              type="button"
              onClick={() => onMove(-1)}
              disabled={moveUpDisabled}
              aria-label={`Move ${option.title} up`}
              title="Move entry up"
              className="flex h-6 w-6 items-center justify-center rounded border border-[#856414] text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15] disabled:opacity-40 disabled:hover:border-[#856414] disabled:hover:text-[#CBD5E1]"
            >
              <ChevronUp className="h-3 w-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onMove(1)}
              disabled={moveDownDisabled}
              aria-label={`Move ${option.title} down`}
              title="Move entry down"
              className="flex h-6 w-6 items-center justify-center rounded border border-[#856414] text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15] disabled:opacity-40 disabled:hover:border-[#856414] disabled:hover:text-[#CBD5E1]"
            >
              <ChevronDown className="h-3 w-3" aria-hidden="true" />
            </button>
          </span>
        )}
        <button
          type="button"
          onClick={onStartEdit}
          aria-label={`Edit custom entry ${option.title}`}
          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-medium ${
            isEditing
              ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
              : 'border-[#856414] text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15]'
          }`}
        >
          <Pencil className="h-3 w-3" aria-hidden="true" />
          <span>Edit</span>
        </button>
        <button
          type="button"
          onClick={() => {
            if (isEditing) onCancelEdit();
            onDelete();
          }}
          aria-label={`Delete custom entry ${option.title}`}
          className="inline-flex items-center gap-1 rounded border border-[#856414] px-2 py-0.5 font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
        >
          <Trash2 className="h-3 w-3" aria-hidden="true" />
          <span>Delete</span>
        </button>
      </span>
    </li>
  );
}

interface ForgeSectionEntriesListProps {
  customSectionEntries: SectionEntryOption[];
  editing: ForgeEditingTarget | null;
  onStartEditSectionEntry: (entry: SectionEntryOption) => void;
  onCancelEdit: () => void;
  onDeleteSectionEntry: (entryId: string) => void;
  onMoveSectionEntry?: (entryId: string, offset: -1 | 1) => void;
}

export const ForgeSectionEntriesList: React.FC<ForgeSectionEntriesListProps> = ({
  customSectionEntries,
  editing,
  onStartEditSectionEntry,
  onCancelEdit,
  onDeleteSectionEntry,
  onMoveSectionEntry,
}) => {
  if (customSectionEntries.length === 0) return null;

  return (
    <section className="rounded-md border border-[#CA8A04] bg-[#060910] p-6">
      <h3 className="font-display text-2xl font-semibold text-[#FACC15]">
        Forged Section Entries ({customSectionEntries.length})
      </h3>
      <p className="mt-1 text-sm text-[#CBD5E1]">
        Entries forged directly into CYOA sections. They appear inside their section
        panels and count toward the CP ledger.
      </p>
      <ul className="mt-4 space-y-1.5">
        {customSectionEntries.map((entry, entryIdx) => (
          <li
            key={entry.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#856414] bg-black px-3 py-2 text-sm text-[#F3F4F6]"
          >
            <span className="min-w-0 truncate">
              <span
                className={`font-mono ${
                  entry.cpDelta < 0 ? 'text-[#93C5FD]' : 'text-[#FBBF24]'
                }`}
              >
                {entry.section === 'difficulty'
                  ? `${entry.cpDelta} Start CP`
                  : entry.cpDelta < 0
                  ? `-${Math.abs(entry.cpDelta)}`
                  : `+${entry.cpDelta}`}{' '}
                CP
              </span>{' '}
              {entry.title}
              <span className="ml-2 rounded border border-[#856414]/60 px-1.5 py-0.5 text-[11px] uppercase tracking-wide text-[#94A3B8]">
                {entry.section}
                {entry.category ? ` · ${entry.category}` : ''}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-1.5">
              {onMoveSectionEntry && (
                <span
                  className="flex items-center gap-0.5"
                  role="group"
                  aria-label={`Move ${entry.title}`}
                >
                  <button
                    type="button"
                    onClick={() => onMoveSectionEntry(entry.id, -1)}
                    disabled={entryIdx === 0}
                    aria-label={`Move ${entry.title} up`}
                    title="Move entry up"
                    className="flex h-6 w-6 items-center justify-center rounded border border-[#856414] text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15] disabled:opacity-40 disabled:hover:border-[#856414] disabled:hover:text-[#CBD5E1]"
                  >
                    <ChevronUp className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveSectionEntry(entry.id, 1)}
                    disabled={entryIdx === customSectionEntries.length - 1}
                    aria-label={`Move ${entry.title} down`}
                    title="Move entry down"
                    className="flex h-6 w-6 items-center justify-center rounded border border-[#856414] text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15] disabled:opacity-40 disabled:hover:border-[#856414] disabled:hover:text-[#CBD5E1]"
                  >
                    <ChevronDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              )}
              <button
                type="button"
                onClick={() => onStartEditSectionEntry(entry)}
                aria-label={`Edit forged entry ${entry.title}`}
                className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-medium ${
                  editing?.kind === 'section' && editing.entryId === entry.id
                    ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                    : 'border-[#856414] text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15]'
                }`}
              >
                <Pencil className="h-3 w-3" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (editing?.kind === 'section' && editing.entryId === entry.id) {
                    onCancelEdit();
                  }
                  onDeleteSectionEntry(entry.id);
                }}
                aria-label={`Delete forged entry ${entry.title}`}
                className="inline-flex items-center gap-1 rounded border border-[#856414] px-2 py-0.5 font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};

interface ForgeEntriesListProps {
  baseGroups: CyoaGroup[];
  customGroups: CyoaGroup[];
  editing: ForgeEditingTarget | null;
  onStartEditGroupOption: (groupId: string, option: CyoaOption) => void;
  onCancelEdit: () => void;
  onRemoveCustomGroup: (groupId: string) => void;
  onDeleteCustomOption: (groupId: string, optionId: string) => void;
  onMoveCustomOption?: (groupId: string, optionId: string, offset: -1 | 1) => void;
}

export const ForgeEntriesList: React.FC<ForgeEntriesListProps> = ({
  baseGroups,
  customGroups,
  editing,
  onStartEditGroupOption,
  onCancelEdit,
  onRemoveCustomGroup,
  onDeleteCustomOption,
  onMoveCustomOption,
}) => {
  const baseForged = baseGroups
    .map((g) => ({ group: g, forged: g.options.filter((o) => o.isCustom) }))
    .filter((x) => x.forged.length > 0);

  return (
    <>
      {customGroups.length > 0 && (
        <div className="mt-6 border-t border-[#856414]/40 pt-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#CA8A04]">
            Custom Chapters ({customGroups.length})
          </h4>
          <ul className="mt-2 space-y-3">
            {customGroups.map((g) => (
              <li
                key={g.id}
                className="rounded border border-[#856414] bg-black px-3 py-2 text-sm text-[#F3F4F6]"
              >
                <div className="flex items-center justify-between">
                  <span>
                    {g.number}. {g.title} ({g.options.length}{' '}
                    {g.options.length === 1 ? 'entry' : 'entries'})
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveCustomGroup(g.id)}
                    aria-label={`Delete custom group ${g.title}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#FB923C] hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
                {g.options.length > 0 && (
                  <ul className="mt-2 space-y-1.5 border-t border-[#856414]/30 pt-2">
                    {g.options.map((o, optionIdx) => (
                      <ForgeOptionRow
                        key={o.id}
                        option={o}
                        isEditing={editing?.kind === 'group' && editing.optionId === o.id}
                        onStartEdit={() => onStartEditGroupOption(g.id, o)}
                        onCancelEdit={onCancelEdit}
                        onDelete={() => onDeleteCustomOption(g.id, o.id)}
                        onMove={
                          onMoveCustomOption
                            ? (offset) => onMoveCustomOption(g.id, o.id, offset)
                            : undefined
                        }
                        moveUpDisabled={optionIdx === 0}
                        moveDownDisabled={optionIdx === g.options.length - 1}
                      />
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {baseForged.length > 0 && (
        <div className="mt-6 border-t border-[#856414]/40 pt-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#CA8A04]">
            Entries Added to Existing Chapters
          </h4>
          <ul className="mt-2 space-y-3">
            {baseForged.map(({ group, forged }) => (
              <li
                key={group.id}
                className="rounded border border-[#856414] bg-black px-3 py-2 text-sm text-[#F3F4F6]"
              >
                <span>
                  Chapter {group.number}. {group.title} ({forged.length}{' '}
                  {forged.length === 1 ? 'entry' : 'entries'})
                </span>
                <ul className="mt-2 space-y-1.5 border-t border-[#856414]/30 pt-2">
                  {forged.map((o, optionIdx) => (
                    <ForgeOptionRow
                      key={o.id}
                      option={o}
                      isEditing={editing?.kind === 'group' && editing.optionId === o.id}
                      onStartEdit={() => onStartEditGroupOption(group.id, o)}
                      onCancelEdit={onCancelEdit}
                      onDelete={() => onDeleteCustomOption(group.id, o.id)}
                      onMove={
                        onMoveCustomOption
                          ? (offset) => onMoveCustomOption(group.id, o.id, offset)
                          : undefined
                      }
                      moveUpDisabled={optionIdx === 0}
                      moveDownDisabled={optionIdx === forged.length - 1}
                    />
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
};
