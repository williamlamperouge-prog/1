import React, { useMemo, useState } from 'react';
import { CYOA_TAG_VALUES } from '../data/constants';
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
import { tokenizePrerequisiteExpression } from '../utils/prereqLogic';
import { ForgeChapterForm } from './forge/ForgeChapterForm';
import { ForgeEntriesList, ForgeSectionEntriesList } from './forge/ForgeEntriesList';
import {
  ForgeSectionEntryForm,
  type ForgeEditingTarget,
  type ForgeTargetKind,
} from './forge/ForgeSectionEntryForm';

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

const INPUT_CLASSES =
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
  const customGroupIds = useMemo(
    () => new Set(customGroups.map((g) => g.id)),
    [customGroups]
  );
  const effectiveBaseGroups = useMemo(
    () => baseGroups.filter((g) => !customGroupIds.has(g.id)),
    [baseGroups, customGroupIds]
  );
  const allGroups = useMemo(
    () => [...effectiveBaseGroups, ...customGroups],
    [effectiveBaseGroups, customGroups]
  );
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
  const [editing, setEditing] = useState<ForgeEditingTarget | null>(null);

  const [newGroupTitle, setNewGroupTitle] = useState('');
  const [newGroupSubtitle, setNewGroupSubtitle] = useState('');
  const [newGroupChapter, setNewGroupChapter] =
    useState<CyoaGroup['chapter']>('Fate & Systems');

  const isSectionTarget = targetKind === 'section';
  const isDifficultyTarget = isSectionTarget && sectionTarget === 'difficulty';
  const needsDomain =
    isSectionTarget && (sectionTarget === 'powers' || sectionTarget === 'setting');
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
    const leafTerms: string[] = [];
    for (const rawEntry of parsePrerequisitesInput(requires)) {
      const tokens = tokenizePrerequisiteExpression(rawEntry);
      for (const token of tokens) {
        if (token.kind === 'term') leafTerms.push(token.value);
      }
    }
    return leafTerms.filter((token) => !knownTokens.has(normalizeToken(token)));
  }, [requires, prerequisiteSuggestions]);

  const editingGroupOption = useMemo(() => {
    if (!editing || editing.kind !== 'group') return null;
    return (
      allGroups
        .find((g) => g.id === editing.groupId)
        ?.options.find((o) => o.id === editing.optionId) ?? null
    );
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
      setDomain(
        entry.category ??
          (entry.section === 'setting'
            ? SETTING_CATEGORIES[0].id
            : POWER_CATEGORIES[0].id)
      );
    }
    setTitle(entry.title);
    setUniverse(entry.universe || 'Universal');
    setTag(
      (entry.categoryLabel && TAG_OPTIONS.includes(entry.categoryLabel as CyoaTag)
        ? entry.categoryLabel
        : 'System') as CyoaTag
    );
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
        (entry) =>
          entry.section === sectionTarget &&
          normalizeToken(entry.title) === normalizedTitle &&
          !(editing?.kind === 'section' && editing.entryId === entry.id)
      );
      if (sectionDuplicate) {
        setFeedback(
          `A forged entry titled "${trimmedTitle}" already exists in the ${sectionTarget} section. Choose a different title.`
        );
        return;
      }

      const absCp = Math.max(0, Math.min(1000, Number(cpAmount) || 0));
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

        <ForgeSectionEntryForm
          inputClasses={INPUT_CLASSES}
          allGroups={allGroups}
          targetKind={targetKind}
          groupId={groupId}
          sectionTarget={sectionTarget}
          domain={domain}
          domainOptions={domainOptions}
          title={title}
          universe={universe}
          tag={tag}
          mode={mode}
          cpAmount={cpAmount}
          requires={requires}
          description={description}
          editing={editing}
          editingSectionEntry={editingSectionEntry}
          prerequisiteSuggestions={prerequisiteSuggestions}
          unresolvedPrerequisites={unresolvedPrerequisites}
          onChangeTargetKind={setTargetKind}
          onChangeGroupId={setGroupId}
          onChangeSectionTarget={setSectionTarget}
          onChangeDomain={setDomain}
          onChangeTitle={setTitle}
          onChangeUniverse={setUniverse}
          onChangeTag={setTag}
          onChangeMode={setMode}
          onChangeCpAmount={setCpAmount}
          onChangeRequires={setRequires}
          onChangeDescription={setDescription}
          onCancelEdit={cancelEditing}
          onSubmit={handleCreateOption}
        />
      </section>

      <ForgeSectionEntriesList
        customSectionEntries={customSectionEntries}
        editing={editing}
        onStartEditSectionEntry={startEditingSectionEntry}
        onCancelEdit={cancelEditing}
        onDeleteSectionEntry={onDeleteCustomSectionEntry}
        onMoveSectionEntry={onMoveCustomSectionEntry}
      />

      <section className="rounded-md border border-[#CA8A04] bg-[#060910] p-6">
        <h3 className="font-display text-2xl font-semibold text-[#FACC15]">
          Create Custom Chapter Group
        </h3>
        <ForgeChapterForm
          inputClasses={INPUT_CLASSES}
          newGroupTitle={newGroupTitle}
          newGroupSubtitle={newGroupSubtitle}
          newGroupChapter={newGroupChapter}
          onChangeTitle={setNewGroupTitle}
          onChangeSubtitle={setNewGroupSubtitle}
          onChangeChapter={setNewGroupChapter}
          onSubmit={handleCreateGroup}
        />
        <ForgeEntriesList
          baseGroups={effectiveBaseGroups}
          customGroups={customGroups}
          editing={editing}
          onStartEditGroupOption={startEditingGroupOption}
          onCancelEdit={cancelEditing}
          onRemoveCustomGroup={onRemoveCustomGroup}
          onDeleteCustomOption={onDeleteCustomOption}
          onMoveCustomOption={onMoveCustomOption}
        />
      </section>
    </div>
  );
};
