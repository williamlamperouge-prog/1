import React from 'react';
import { Plus, TriangleAlert } from 'lucide-react';
import { CYOA_TAG_VALUES } from '../../data/constants';
import type {
  CyoaGroup,
  CyoaTag,
  EntrySectionType,
  SectionEntryOption,
} from '../../types/cyoa';

export const FORGE_SECTION_TARGETS: {
  id: EntrySectionType;
  label: string;
  hint: string;
}[] = [
  { id: 'meta', label: 'Meta', hint: 'Continuity & knowledge rules' },
  { id: 'difficulty', label: 'Difficulty', hint: 'Custom budget tier (value = Starting CP)' },
  { id: 'scenario', label: 'Scenario', hint: 'One-per-build insertion timing' },
  { id: 'character', label: 'Character', hint: 'Identity & physiology traits' },
  { id: 'origin', label: 'Origin', hint: 'Custom franchise origin card' },
  { id: 'powers-origin', label: 'Powers Origin', hint: 'Single source conduit' },
  { id: 'powers', label: 'Powers', hint: 'Pick one of the 15 power domains below' },
  { id: 'skills', label: 'Skills', hint: 'Neural matrix imprints' },
  { id: 'items', label: 'Items', hint: 'Equipment & regalia' },
  { id: 'companions', label: 'Companions', hint: 'Allies & entourage' },
  { id: 'missions', label: 'Missions', hint: 'Optional challenges' },
  { id: 'setting', label: 'Setting', hint: 'World & reality modifiers' },
];

export type ForgeTargetKind = 'group' | 'section';

export type ForgeEditingTarget =
  | { kind: 'group'; groupId: string; optionId: string }
  | { kind: 'section'; entryId: string };

interface ForgeSectionEntryFormProps {
  inputClasses: string;
  allGroups: CyoaGroup[];
  targetKind: ForgeTargetKind;
  groupId: string;
  sectionTarget: EntrySectionType;
  domain: string;
  domainOptions: { id: string; description: string }[];
  title: string;
  universe: string;
  tag: CyoaTag;
  mode: 'cost' | 'gain';
  cpAmount: number;
  requires: string;
  description: string;
  editing: ForgeEditingTarget | null;
  editingSectionEntry: SectionEntryOption | null;
  prerequisiteSuggestions: { value: string; label: string }[];
  unresolvedPrerequisites: string[];
  onChangeTargetKind: (kind: ForgeTargetKind) => void;
  onChangeGroupId: (value: string) => void;
  onChangeSectionTarget: (value: EntrySectionType) => void;
  onChangeDomain: (value: string) => void;
  onChangeTitle: (value: string) => void;
  onChangeUniverse: (value: string) => void;
  onChangeTag: (value: CyoaTag) => void;
  onChangeMode: (value: 'cost' | 'gain') => void;
  onChangeCpAmount: (value: number) => void;
  onChangeRequires: (value: string) => void;
  onChangeDescription: (value: string) => void;
  onCancelEdit: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const ForgeSectionEntryForm: React.FC<ForgeSectionEntryFormProps> = ({
  inputClasses,
  allGroups,
  targetKind,
  groupId,
  sectionTarget,
  domain,
  domainOptions,
  title,
  universe,
  tag,
  mode,
  cpAmount,
  requires,
  description,
  editing,
  editingSectionEntry,
  prerequisiteSuggestions,
  unresolvedPrerequisites,
  onChangeTargetKind,
  onChangeGroupId,
  onChangeSectionTarget,
  onChangeDomain,
  onChangeTitle,
  onChangeUniverse,
  onChangeTag,
  onChangeMode,
  onChangeCpAmount,
  onChangeRequires,
  onChangeDescription,
  onCancelEdit,
  onSubmit,
}) => {
  const isSectionTarget = targetKind === 'section';
  const isDifficultyTarget = isSectionTarget && sectionTarget === 'difficulty';
  const needsDomain =
    isSectionTarget && (sectionTarget === 'powers' || sectionTarget === 'setting');

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-5">
      {editing && (
        <div className="flex items-center justify-between rounded border border-[#FACC15]/70 bg-[#1B2B5C] px-3 py-2 text-xs font-semibold text-[#FACC15]">
          <span>
            Editing entry in{' '}
            {editing.kind === 'group'
              ? (() => {
                  const group = allGroups.find((g) => g.id === editing.groupId);
                  return group ? `chapter ${group.number}. ${group.title}` : editing.groupId;
                })()
              : `section ${editingSectionEntry?.section ?? ''}`}
          </span>
          <button
            type="button"
            onClick={onCancelEdit}
            className="rounded border border-[#856414] px-2 py-1 font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
          >
            Cancel Edit
          </button>
        </div>
      )}

      <div>
        <span className="block text-xs font-medium text-[#CBD5E1]">Forge Target</span>
        <div className="mt-1.5 inline-flex items-center gap-1 rounded border border-[#856414] bg-[#0B0F19] p-1">
          <button
            type="button"
            onClick={() => onChangeTargetKind('group')}
            aria-pressed={targetKind === 'group'}
            className={`rounded px-3 py-1 text-xs font-medium ${
              targetKind === 'group'
                ? 'border border-[#FACC15]/70 bg-[#1B2B5C] text-[#FACC15]'
                : 'text-[#CBD5E1]'
            }`}
          >
            Chapter Group
          </button>
          <button
            type="button"
            onClick={() => onChangeTargetKind('section')}
            aria-pressed={targetKind === 'section'}
            className={`rounded px-3 py-1 text-xs font-medium ${
              targetKind === 'section'
                ? 'border border-[#FACC15]/70 bg-[#1B2B5C] text-[#FACC15]'
                : 'text-[#CBD5E1]'
            }`}
          >
            CYOA Section
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {isSectionTarget ? (
          <>
            <div>
              <label
                htmlFor="forge-section"
                className="block text-xs font-medium text-[#CBD5E1]"
              >
                Target CYOA Section
              </label>
              <select
                id="forge-section"
                value={sectionTarget}
                disabled={Boolean(editing)}
                onChange={(e) => onChangeSectionTarget(e.target.value as EntrySectionType)}
                className={inputClasses}
              >
                {FORGE_SECTION_TARGETS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-[#94A3B8]">
                {FORGE_SECTION_TARGETS.find((s) => s.id === sectionTarget)?.hint}
              </p>
            </div>
            {needsDomain && (
              <div>
                <label
                  htmlFor="forge-domain"
                  className="block text-xs font-medium text-[#CBD5E1]"
                >
                  {sectionTarget === 'powers' ? 'Power Domain' : 'Setting Category'}
                </label>
                <select
                  id="forge-domain"
                  value={domain}
                  disabled={Boolean(editing)}
                  onChange={(e) => onChangeDomain(e.target.value)}
                  className={inputClasses}
                >
                  {domainOptions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  {domainOptions.find((c) => c.id === domain)?.description}
                </p>
              </div>
            )}
          </>
        ) : (
          <div>
            <label
              htmlFor="forge-group"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Target Chapter Group
            </label>
            <select
              id="forge-group"
              value={groupId}
              disabled={Boolean(editing)}
              onChange={(e) => onChangeGroupId(e.target.value)}
              className={inputClasses}
            >
              {allGroups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.number}. {g.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label
            htmlFor="forge-title"
            className="block text-xs font-medium text-[#CBD5E1]"
          >
            Entry Title
          </label>
          <input
            id="forge-title"
            type="text"
            required
            value={title}
            onChange={(e) => onChangeTitle(e.target.value)}
            placeholder="e.g., Chronos Lock"
            className={inputClasses}
          />
        </div>

        <div>
          <label
            htmlFor="forge-universe"
            className="block text-xs font-medium text-[#CBD5E1]"
          >
            Universe / Setting
          </label>
          <input
            id="forge-universe"
            type="text"
            value={universe}
            onChange={(e) => onChangeUniverse(e.target.value)}
            className={inputClasses}
          />
        </div>

        <div>
          <label
            htmlFor="forge-tag"
            className="block text-xs font-medium text-[#CBD5E1]"
          >
            Primary Tag
          </label>
          <select
            id="forge-tag"
            value={tag}
            onChange={(e) => onChangeTag(e.target.value as CyoaTag)}
            className={inputClasses}
          >
            {CYOA_TAG_VALUES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="block text-xs font-medium text-[#CBD5E1]">
            {isDifficultyTarget
              ? 'Starting Choice Points'
              : 'Choice Point Type & Value'}
          </span>
          <div className="mt-1.5 flex items-center gap-2">
            {!isDifficultyTarget && (
              <select
                aria-label="Choice point direction"
                value={mode}
                onChange={(e) => onChangeMode(e.target.value as 'cost' | 'gain')}
                className="rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#FACC15] focus:outline-none"
              >
                <option value="cost">Cost (Perk)</option>
                <option value="gain">Gain (Drawback)</option>
              </select>
            )}
            <input
              aria-label="Choice point amount"
              type="number"
              min={0}
              max={isDifficultyTarget ? 1000 : 100}
              value={cpAmount}
              onChange={(e) => onChangeCpAmount(Number(e.target.value))}
              className="w-24 rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 font-mono text-sm text-[#FACC15] focus:border-[#FACC15] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="forge-req"
            className="block text-xs font-medium text-[#CBD5E1]"
          >
            Prerequisites (optional, comma-separated)
          </label>
          <input
            id="forge-req"
            type="text"
            list="forge-req-suggestions"
            value={requires}
            onChange={(e) => onChangeRequires(e.target.value)}
            placeholder="e.g., Mind-Palace, Cyborg"
            className={inputClasses}
          />
          <datalist id="forge-req-suggestions">
            {prerequisiteSuggestions.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </datalist>
          {unresolvedPrerequisites.length > 0 && (
            <p className="mt-1.5 flex items-start gap-1.5 text-xs text-[#FB923C]">
              <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                No codex entry matches:{' '}
                <span className="font-mono">{unresolvedPrerequisites.join(', ')}</span>.
                Pick a suggestion or the prerequisite will never unlock.
              </span>
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="forge-description"
          className="block text-xs font-medium text-[#CBD5E1]"
        >
          Rules &amp; Lore Description
        </label>
        <textarea
          id="forge-description"
          rows={3}
          required
          value={description}
          onChange={(e) => onChangeDescription(e.target.value)}
          placeholder="Describe the mechanics, constraints, or supernatural effects..."
          className={inputClasses}
        />
      </div>

      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-2 text-xs font-semibold text-[#FACC15] transition-colors hover:bg-[#1E3A8A]"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>
          {editing
            ? 'Save Entry Changes'
            : isSectionTarget
            ? `Forge Entry into ${
                FORGE_SECTION_TARGETS.find((s) => s.id === sectionTarget)?.label ?? 'Section'
              }`
            : 'Add Entry to Codex'}
        </span>
      </button>
    </form>
  );
};
