import React, { useMemo, useState } from 'react';
import { CYOA_TAG_VALUES } from '../data/constants';
import { Pencil, Plus, Trash2, TriangleAlert, ChevronUp, ChevronDown } from 'lucide-react';
import type {
  CyoaGroup,
  CyoaOption,
  CyoaTag,
  EntrySectionType,
  SectionEntryOption,
} from '../types/cyoa';
import {
  POWER_CATEGORIES,
  POWER_OPTIONS,
  SCENARIO_OPTIONS,
  SETTING_CATEGORIES,
  SETTING_MODIFIER_OPTIONS,
} from '../data/powersAndSetting';
import { SECTION_ENTRIES } from '../data/sectionsCatalog';
import { FRANCHISE_ORIGINS } from '../data/franchiseOrigins';
import { normalizeToken, parsePrerequisitesInput } from '../utils/cyoaEngine';

interface CustomForgeViewProps {
  baseGroups: CyoaGroup[];
  customGroups: CyoaGroup[];
  customSectionEntries: SectionEntryOption[];
  onAddCustomOption: (targetGroupId: string, option: CyoaOption) => void;
  onAddCustomGroup: (group: CyoaGroup) => void;
  onRemoveCustomGroup: (groupId: string) => void;
  onUpdateCustomOption: (groupId: string, option: CyoaOption) => void;
  onDeleteCustomOption: (groupId: string, optionId: string) => void;
  onCreateCustomSectionEntry: (entry: SectionEntryOption) => void;
  onUpdateCustomSectionEntry: (entry: SectionEntryOption) => void;
  onDeleteCustomSectionEntry: (entryId: string) => void;
  onMoveCustomOption?: (groupId: string, optionId: string, offset: -1 | 1) => void;
  onMoveCustomSectionEntry?: (entryId: string, offset: -1 | 1) => void;
}

const TAG_OPTIONS: readonly CyoaTag[] = CYOA_TAG_VALUES;

interface ForgeOptionRowProps {
  option: CyoaOption;
  /** True when this row is the one currently being edited. */
  isEditing: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onDelete: () => void;
  /** When set, renders entry move-up/down tools next to the row's Edit/Delete. */
  onMove?: (offset: -1 | 1) => void;
  moveUpDisabled?: boolean;
  moveDownDisabled?: boolean;
}

/** Shared Edit/Delete row for a forged option, used by both chapter lists below. */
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
          <span className="flex items-center gap-0.5" role="group" aria-label={`Move ${option.title}`}>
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


const SECTION_TARGETS: { id: EntrySectionType; label: string; hint: string }[] = [
  { id: 'meta', label: 'Meta', hint: 'Continuity & knowledge rules' },
  { id: 'difficulty', label: 'Difficulty', hint: 'Custom budget tier (value = Starting CP)' },
  { id: 'scenario', label: 'Scenario', hint: 'One-per-build insertion timing' },
  { id: 'character', label: 'Character', hint: 'Identity & physiology traits' },
  { id: 'powers-origin', label: 'Powers Origin', hint: 'Single source conduit' },
  { id: 'powers', label: 'Powers', hint: 'Pick one of the 15 power domains below' },
  { id: 'skills', label: 'Skills', hint: 'Neural matrix imprints' },
  { id: 'items', label: 'Items', hint: 'Equipment & regalia' },
  { id: 'companions', label: 'Companions', hint: 'Allies & entourage' },
  { id: 'missions', label: 'Missions', hint: 'Optional challenges' },
  { id: 'setting', label: 'Setting', hint: 'World & reality modifiers' },
];

type ForgeTargetKind = 'group' | 'section';

type EditingTarget =
  | { kind: 'group'; groupId: string; optionId: string }
  | { kind: 'section'; entryId: string };

const inputClasses =
  'mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none';

export const CustomForgeView: React.FC<CustomForgeViewProps> = ({
  baseGroups,
  customGroups,
  customSectionEntries,
  onAddCustomOption,
  onAddCustomGroup,
  onRemoveCustomGroup,
  onUpdateCustomOption,
  onDeleteCustomOption,
  onCreateCustomSectionEntry,
  onUpdateCustomSectionEntry,
  onDeleteCustomSectionEntry,
  onMoveCustomOption,
  onMoveCustomSectionEntry,
}) => {
  const allGroups = useMemo(() => [...baseGroups, ...customGroups], [baseGroups, customGroups]);
  const [targetKind, setTargetKind] = useState<ForgeTargetKind>('group');
  const [groupId, setGroupId] = useState(allGroups[17]?.id ?? allGroups[0].id);
  const [sectionTarget, setSectionTarget] = useState<EntrySectionType>('meta');
  const [domain, setDomain] = useState<string>(POWER_CATEGORIES[0].id);
  const [title, setTitle] = useState('');
  const [universe, setUniverse] = useState('Universal');
  const [tag, setTag] = useState<CyoaTag>('Power');
  const [mode, setMode] = useState<'cost' | 'gain'>('cost');
  const [cpAmount, setCpAmount] = useState(10);
  const [requires, setRequires] = useState('');
  const [description, setDescription] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [editing, setEditing] = useState<EditingTarget | null>(null);

  const [newGroupTitle, setNewGroupTitle] = useState('');
  const [newGroupSubtitle, setNewGroupSubtitle] = useState('');
  const [newGroupChapter, setNewGroupChapter] =
    useState<CyoaGroup['chapter']>('Fate & Systems');

  const isSectionTarget = targetKind === 'section';
  const isDifficultyTarget = isSectionTarget && sectionTarget === 'difficulty';
  const needsDomain = isSectionTarget && (sectionTarget === 'powers' || sectionTarget === 'setting');
  const domainOptions = useMemo(
    () =>
      sectionTarget === 'setting'
        ? SETTING_CATEGORIES.map((c) => ({ id: c.id as string, description: c.description }))
        : POWER_CATEGORIES.map((c) => ({ id: c.id as string, description: c.description })),
    [sectionTarget]
  );

  const prerequisiteSuggestions = useMemo(() => {
    const seen = new Set<string>();
    const suggestions: { value: string; label: string }[] = [];
    const push = (value: string, label: string) => {
      const key = normalizeToken(value);
      if (!key || seen.has(key)) return;
      seen.add(key);
      suggestions.push({ value, label });
    };
    for (const group of allGroups) {
      for (const option of group.options) {
        push(option.title, `${group.number}. ${group.title}`);
        push(option.id, `${group.number}. ${group.title} (id)`);
      }
    }
    for (const power of POWER_OPTIONS) push(power.title, 'Powers');
    for (const modifier of SETTING_MODIFIER_OPTIONS) {
      push(modifier.title, 'Setting Modifiers');
    }
    for (const scenario of SCENARIO_OPTIONS) push(scenario.title, 'Scenarios');
    for (const entry of SECTION_ENTRIES) push(entry.title, 'Section Entries');
    for (const customEntry of customSectionEntries) {
      push(customEntry.title, `Custom · ${customEntry.section}`);
      push(customEntry.id, `Custom · ${customEntry.section} (id)`);
    }
    for (const franchise of FRANCHISE_ORIGINS) {
      for (const origin of franchise.origins) {
        push(origin.title, `${franchise.name} origin`);
      }
    }
    for (const group of allGroups) {
      for (const option of group.options) {
        for (const granted of option.grantsTags ?? []) push(granted, 'Granted tags');
      }
    }
    return suggestions;
  }, [allGroups, customSectionEntries]);

  const unresolvedPrerequisites = useMemo(() => {
    const knownTokens = new Set(prerequisiteSuggestions.map((s) => normalizeToken(s.value)));
    return parsePrerequisitesInput(requires).filter(
      (token) => !knownTokens.has(normalizeToken(token))
    );
  }, [requires, prerequisiteSuggestions]);

  const editingGroupOption = useMemo(() => {
    if (!editing || editing.kind !== 'group') return null;
    return allGroups
      .find((g) => g.id === editing.groupId)
      ?.options.find((o) => o.id === editing.optionId) ?? null;
  }, [editing, allGroups]);

  const editingSectionEntry = useMemo(() => {
    if (!editing || editing.kind !== 'section') return null;
    return customSectionEntries.find((e) => e.id === editing.entryId) ?? null;
  }, [editing, customSectionEntries]);

  const resetForm = () => {
    setTitle('');
    setUniverse('Universal');
    setTag('Power');
    setMode('cost');
    setCpAmount(10);
    setRequires('');
    setDescription('');
  };

  const startEditingGroupOption = (targetGroupId: string, option: CyoaOption) => {
    setEditing({ kind: 'group', groupId: targetGroupId, optionId: option.id });
    setTargetKind('group');
    setGroupId(targetGroupId);
    setTitle(option.title);
    setUniverse(option.universe || 'Universal');
    setTag((option.tags[0] ?? 'System') as CyoaTag);
    setMode(option.cpDelta < 0 ? 'cost' : 'gain');
    setCpAmount(Math.min(100, Math.abs(option.cpDelta)));
    setRequires((option.requires ?? []).join(', '));
    setDescription(option.description);
    setFeedback(`Editing "${option.title}". Save your changes below.`);
  };

  const startEditingSectionEntry = (entry: SectionEntryOption) => {
    setEditing({ kind: 'section', entryId: entry.id });
    setTargetKind('section');
    setSectionTarget(entry.section);
    if (entry.section === 'powers' || entry.section === 'setting') {
      setDomain(entry.category ?? (entry.section === 'setting' ? SETTING_CATEGORIES[0].id : POWER_CATEGORIES[0].id));
    }
    setTitle(entry.title);
    setUniverse(entry.universe || 'Universal');
    setTag((entry.categoryLabel && TAG_OPTIONS.includes(entry.categoryLabel as CyoaTag)
      ? entry.categoryLabel
      : 'System') as CyoaTag);
    setMode(entry.cpDelta < 0 ? 'cost' : 'gain');
    setCpAmount(Math.abs(entry.cpDelta));
    setRequires((entry.requires ?? []).join(', '));
    setDescription(entry.description);
    setFeedback(`Editing "${entry.title}". Save your changes below.`);
  };

  const cancelEditing = () => {
    setEditing(null);
    resetForm();
    setFeedback(null);
  };

  const handleCreateOption = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setFeedback('Please enter both an entry title and description.');
      return;
    }

    const trimmedTitle = title.trim();
    const normalizedTitle = normalizeToken(trimmedTitle);
    const reqList = parsePrerequisitesInput(requires);

    if (isSectionTarget) {
      const sectionDuplicate = customSectionEntries.some(
        (e) =>
          e.section === sectionTarget &&
          normalizeToken(e.title) === normalizedTitle &&
          !(editing?.kind === 'section' && editing.entryId === e.id)
      );
      if (sectionDuplicate) {
        setFeedback(
          `A forged entry titled "${trimmedTitle}" already exists in the ${sectionTarget} section. Choose a different title.`
        );
        return;
      }

      const cpValue = Number(cpAmount) || 0;
      const absCp = Math.max(0, Math.min(1000, cpValue));
      const entryCpDelta = isDifficultyTarget
        ? absCp
        : mode === 'cost'
        ? -absCp
        : absCp;

      if (editing?.kind === 'section') {
        const existing = editingSectionEntry;
        if (!existing) {
          setFeedback('The entry being edited no longer exists.');
          cancelEditing();
          return;
        }
        onUpdateCustomSectionEntry({
          ...existing,
          section: sectionTarget,
          title: trimmedTitle,
          universe: universe.trim() || 'Universal',
          categoryLabel: tag,
          category: needsDomain ? domain : undefined,
          cpDelta: entryCpDelta,
          requires: reqList.length > 0 ? reqList : undefined,
          description: description.trim(),
        });
        setEditing(null);
        resetForm();
        setFeedback(`Updated "${trimmedTitle}" in the ${sectionTarget} section.`);
        return;
      }

      const newEntry: SectionEntryOption = {
        id: `custom-sec-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        section: sectionTarget,
        title: trimmedTitle,
        universe: universe.trim() || 'Universal',
        categoryLabel: tag,
        category: needsDomain ? domain : undefined,
        cpDelta: entryCpDelta,
        requires: reqList.length > 0 ? reqList : undefined,
        description: description.trim(),
        isCustom: true,
      };
      onCreateCustomSectionEntry(newEntry);
      setTitle('');
      setRequires('');
      setDescription('');
      setFeedback(
        `Forged "${newEntry.title}" into the ${sectionTarget} section of your build.`
      );
      return;
    }

    const targetGroup = allGroups.find((g) => g.id === groupId);
    if (!targetGroup) {
      setFeedback('Select a target chapter group.');
      return;
    }

    const withinGroupDuplicate = targetGroup.options.some(
      (o) =>
        normalizeToken(o.title) === normalizedTitle &&
        o.id !== (editing?.kind === 'group' ? editing.optionId : undefined)
    );
    if (withinGroupDuplicate) {
      setFeedback(
        `An entry titled "${trimmedTitle}" already exists in "${targetGroup.title}". Choose a different title.`
      );
      return;
    }

    const externalCollisions = allGroups
      .filter((g) => g.id !== groupId)
      .flatMap((g) => g.options)
      .filter((o) => normalizeToken(o.title) === normalizedTitle);
    const collisionWarning =
      externalCollisions.length > 0
        ? `Note: "${trimmedTitle}" shares its title with ${externalCollisions.length} other codex ${
            externalCollisions.length === 1 ? 'entry' : 'entries'
          }; prerequisites referencing that title may match either one.`
        : null;

    const absCp = Math.max(0, Math.min(100, Number(cpAmount) || 0));
    const cpDelta = mode === 'cost' ? -absCp : absCp;

    if (editing?.kind === 'group') {
      const original = editingGroupOption;
      if (!original) {
        setFeedback('The entry being edited no longer exists.');
        cancelEditing();
        return;
      }
      const updatedOption: CyoaOption = {
        ...original,
        title: trimmedTitle,
        universe: universe.trim() || 'Universal',
        tags: [tag],
        cpDelta,
        requires: reqList.length > 0 ? reqList : undefined,
        description: description.trim(),
      };
      onUpdateCustomOption(editing.groupId, updatedOption);
      setEditing(null);
      resetForm();
      setFeedback(
        collisionWarning
          ? `Updated "${updatedOption.title}". ${collisionWarning}`
          : `Updated "${updatedOption.title}".`
      );
      return;
    }

    const newOption: CyoaOption = {
      id: `custom-opt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      title: trimmedTitle,
      universe: universe.trim() || 'Universal',
      tags: [tag],
      cpDelta,
      requires: reqList.length > 0 ? reqList : undefined,
      description: description.trim(),
      isCustom: true,
    };

    onAddCustomOption(groupId, newOption);
    setTitle('');
    setRequires('');
    setDescription('');
    setFeedback(
      collisionWarning
        ? `Added "${newOption.title}" to the compendium. ${collisionWarning}`
        : `Added "${newOption.title}" to the compendium.`
    );
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupTitle.trim()) return;
    const nextNumber = String(allGroups.length + 1).padStart(2, '0');
    const created: CyoaGroup = {
      id: `custom-group-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      number: nextNumber,
      title: newGroupTitle.trim(),
      subtitle: newGroupSubtitle.trim() || 'User-authored compendium chapter',
      chapter: newGroupChapter,
      options: [],
      isCustom: true,
    };
    onAddCustomGroup(created);
    setGroupId(created.id);
    setNewGroupTitle('');
    setNewGroupSubtitle('');
    setFeedback(`Created chapter "${created.number}. ${created.title}".`);
  };

  return (
    <div className="space-y-8">
      <section className="rounded-md border border-[#CA8A04] bg-[#060910] p-6">
        <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
          Authoring Tools
        </p>
        <h2 className="font-display mt-1 text-3xl font-semibold text-[#FACC15]">
          Custom Forge
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-[#CBD5E1]">
          Forge entries directly into any CYOA section — Meta, Difficulty, Scenario, Character,
          Powers Origin, Powers (all 15 domains), Skills, Items, Companions, Missions, and
          Setting — or extend existing chapter groups with house-ruled perks, complications,
          and chapters. Forged entries integrate with the CP ledger and prerequisite engine.
        </p>

        {feedback && (
          <p
            role="status"
            className={`mt-4 rounded border px-4 py-2.5 text-sm font-medium ${
              unresolvedPrerequisites.length > 0
                ? 'border-[#FB923C]/70 bg-[#431407]/60 text-[#FDBA74]'
                : 'border-[#FACC15]/70 bg-[#1B2B5C] text-[#FACC15]'
            }`}
          >
            {feedback}
          </p>
        )}

        <form onSubmit={handleCreateOption} className="mt-6 space-y-5">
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
                onClick={cancelEditing}
                className="rounded border border-[#856414] px-2 py-1 font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
              >
                Cancel Edit
              </button>
            </div>
          )}

          <div>
            <span className="block text-xs font-medium text-[#CBD5E1]">
              Forge Target
            </span>
            <div className="mt-1.5 inline-flex items-center gap-1 rounded border border-[#856414] bg-[#0B0F19] p-1">
              <button
                type="button"
                onClick={() => setTargetKind('group')}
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
                onClick={() => setTargetKind('section')}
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
                    onChange={(e) => setSectionTarget(e.target.value as EntrySectionType)}
                    className={inputClasses}
                  >
                    {SECTION_TARGETS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    {SECTION_TARGETS.find((s) => s.id === sectionTarget)?.hint}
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
                      onChange={(e) => setDomain(e.target.value)}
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
                  onChange={(e) => setGroupId(e.target.value)}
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
                onChange={(e) => setTitle(e.target.value)}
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
                onChange={(e) => setUniverse(e.target.value)}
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
                onChange={(e) => setTag(e.target.value as CyoaTag)}
                className={inputClasses}
              >
                {TAG_OPTIONS.map((t) => (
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
                    onChange={(e) => setMode(e.target.value as 'cost' | 'gain')}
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
                  onChange={(e) => setCpAmount(Number(e.target.value))}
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
                onChange={(e) => setRequires(e.target.value)}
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
              onChange={(e) => setDescription(e.target.value)}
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
                    SECTION_TARGETS.find((s) => s.id === sectionTarget)?.label ?? 'Section'
                  }`
                : 'Add Entry to Codex'}
            </span>
          </button>
        </form>
      </section>

      {customSectionEntries.length > 0 && (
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
                  {onMoveCustomSectionEntry && (
                    <span
                      className="flex items-center gap-0.5"
                      role="group"
                      aria-label={`Move ${entry.title}`}
                    >
                      <button
                        type="button"
                        onClick={() => onMoveCustomSectionEntry(entry.id, -1)}
                        disabled={entryIdx === 0}
                        aria-label={`Move ${entry.title} up`}
                        title="Move entry up"
                        className="flex h-6 w-6 items-center justify-center rounded border border-[#856414] text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15] disabled:opacity-40 disabled:hover:border-[#856414] disabled:hover:text-[#CBD5E1]"
                      >
                        <ChevronUp className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveCustomSectionEntry(entry.id, 1)}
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
                    onClick={() => startEditingSectionEntry(entry)}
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
                        cancelEditing();
                      }
                      onDeleteCustomSectionEntry(entry.id);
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
      )}

      <section className="rounded-md border border-[#CA8A04] bg-[#060910] p-6">
        <h3 className="font-display text-2xl font-semibold text-[#FACC15]">
          Create Custom Chapter Group
        </h3>
        <form onSubmit={handleCreateGroup} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="new-group-title"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Chapter Title
            </label>
            <input
              id="new-group-title"
              type="text"
              required
              value={newGroupTitle}
              onChange={(e) => setNewGroupTitle(e.target.value)}
              placeholder="e.g., Companions & Contracts"
              className={inputClasses}
            />
          </div>
          <div>
            <label
              htmlFor="new-group-subtitle"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Subtitle
            </label>
            <input
              id="new-group-subtitle"
              type="text"
              value={newGroupSubtitle}
              onChange={(e) => setNewGroupSubtitle(e.target.value)}
              placeholder="Brief chapter summary"
              className={inputClasses}
            />
          </div>
          <div>
            <label
              htmlFor="new-group-chapter"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Section Classification
            </label>
            <select
              id="new-group-chapter"
              value={newGroupChapter}
              onChange={(e) =>
                setNewGroupChapter(e.target.value as CyoaGroup['chapter'])
              }
              className={inputClasses}
            >
              <option value="Mind & Psyche">Mind &amp; Psyche</option>
              <option value="Form & Species">Form &amp; Species</option>
              <option value="Wardrobe & Restraint">Wardrobe &amp; Restraint</option>
              <option value="Fate & Systems">Fate &amp; Systems</option>
              <option value="Drawbacks Meta">Drawbacks Meta</option>
            </select>
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              className="rounded border border-[#CA8A04] bg-black px-4 py-2 text-xs font-medium text-[#FACC15] transition-colors hover:border-[#FACC15] hover:bg-[#1B2B5C]"
            >
              Create Chapter
            </button>
          </div>
        </form>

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
                            onStartEdit={() => startEditingGroupOption(g.id, o)}
                            onCancelEdit={cancelEditing}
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
        {(() => {
          const baseForged = baseGroups
            .map((g) => ({ group: g, forged: g.options.filter((o) => o.isCustom) }))
            .filter((x) => x.forged.length > 0);
          if (baseForged.length === 0) return null;
          return (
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
                            onStartEdit={() => startEditingGroupOption(group.id, o)}
                            onCancelEdit={cancelEditing}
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
          );
        })()}
      </section>
    </div>
  );
};
