import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2, TriangleAlert } from 'lucide-react';
import type { ContentRating, CyoaGroup, CyoaOption, CyoaTag } from '../types/cyoa';
import { POWER_OPTIONS, SCENARIO_OPTIONS, SETTING_MODIFIER_OPTIONS } from '../data/powersAndSetting';
import { SECTION_ENTRIES } from '../data/sectionsCatalog';
import { FRANCHISE_ORIGINS } from '../data/franchiseOrigins';
import { normalizeToken, parsePrerequisitesInput } from '../utils/cyoaEngine';

interface CustomForgeViewProps {
  baseGroups: CyoaGroup[];
  customGroups: CyoaGroup[];
  onAddCustomOption: (targetGroupId: string, option: CyoaOption) => void;
  onAddCustomGroup: (group: CyoaGroup) => void;
  onRemoveCustomGroup: (groupId: string) => void;
  onUpdateCustomOption: (groupId: string, option: CyoaOption) => void;
  onDeleteCustomOption: (groupId: string, optionId: string) => void;
}

const TAG_OPTIONS: CyoaTag[] = [
  'Mental',
  'Physical',
  'Wardrobe',
  'Enemy',
  'Movement',
  'Social',
  'Behaviour',
  'Species',
  'Power',
  'Device',
  'System',
  'Meta Perk',
];

interface EditingTarget {
  groupId: string;
  optionId: string;
}

export const CustomForgeView: React.FC<CustomForgeViewProps> = ({
  baseGroups,
  customGroups,
  onAddCustomOption,
  onAddCustomGroup,
  onRemoveCustomGroup,
  onUpdateCustomOption,
  onDeleteCustomOption,
}) => {
  const allGroups = useMemo(() => [...baseGroups, ...customGroups], [baseGroups, customGroups]);
  const [groupId, setGroupId] = useState(allGroups[17]?.id ?? allGroups[0].id);
  const [title, setTitle] = useState('');
  const [universe, setUniverse] = useState('Universal');
  const [tag, setTag] = useState<CyoaTag>('Power');
  const [mode, setMode] = useState<'cost' | 'gain'>('cost');
  const [cpAmount, setCpAmount] = useState(10);
  const [rating, setRating] = useState<ContentRating>('sfw');
  const [requires, setRequires] = useState('');
  const [description, setDescription] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [editing, setEditing] = useState<EditingTarget | null>(null);

  const [newGroupTitle, setNewGroupTitle] = useState('');
  const [newGroupSubtitle, setNewGroupSubtitle] = useState('');
  const [newGroupChapter, setNewGroupChapter] =
    useState<CyoaGroup['chapter']>('Fate & Systems');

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
    for (const franchise of FRANCHISE_ORIGINS) {
      for (const origin of [...franchise.sfwOrigins, ...franchise.matureOrigins]) {
        push(origin.title, `${franchise.name} origin`);
      }
    }
    for (const group of allGroups) {
      for (const option of group.options) {
        for (const granted of option.grantsTags ?? []) push(granted, 'Granted tags');
      }
    }
    return suggestions;
  }, [allGroups]);

  const unresolvedPrerequisites = useMemo(() => {
    const knownTokens = new Set(prerequisiteSuggestions.map((s) => normalizeToken(s.value)));
    return parsePrerequisitesInput(requires).filter(
      (token) => !knownTokens.has(normalizeToken(token))
    );
  }, [requires, prerequisiteSuggestions]);

  const editingOption = useMemo(() => {
    if (!editing) return null;
    return customGroups
      .find((g) => g.id === editing.groupId)
      ?.options.find((o) => o.id === editing.optionId) ?? null;
  }, [editing, customGroups]);

  const resetForm = () => {
    setTitle('');
    setUniverse('Universal');
    setTag('Power');
    setMode('cost');
    setCpAmount(10);
    setRating('sfw');
    setRequires('');
    setDescription('');
  };

  const startEditing = (targetGroupId: string, option: CyoaOption) => {
    setEditing({ groupId: targetGroupId, optionId: option.id });
    setGroupId(targetGroupId);
    setTitle(option.title);
    setUniverse(option.universe || 'Universal');
    setTag((option.tags[0] ?? 'System') as CyoaTag);
    setMode(option.cpDelta < 0 ? 'cost' : 'gain');
    setCpAmount(Math.min(100, Math.abs(option.cpDelta)));
    setRating(option.rating);
    setRequires((option.requires ?? []).join(', '));
    setDescription(option.description);
    setFeedback(`Editing "${option.title}". Save your changes below.`);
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

    const targetGroup = allGroups.find((g) => g.id === groupId);
    if (!targetGroup) {
      setFeedback('Select a target chapter group.');
      return;
    }

    const trimmedTitle = title.trim();
    const normalizedTitle = normalizeToken(trimmedTitle);

    const withinGroupDuplicate = targetGroup.options.some(
      (o) =>
        normalizeToken(o.title) === normalizedTitle &&
        o.id !== editing?.optionId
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
    const reqList = parsePrerequisitesInput(requires);

    if (editing) {
      const original = editingOption;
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
        rating,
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
      rating,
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
          Extend existing CYOA groups—such as Power, Drawbacks Meta, or Cages &amp; Crates—with
          your own house-ruled perks, complications, and chapters. Custom entries persist
          locally and integrate with the CP ledger and prerequisite engine.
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
                Editing entry in chapter{' '}
                {(() => {
                  const group = allGroups.find((g) => g.id === editing.groupId);
                  return group ? `${group.number}. ${group.title}` : editing.groupId;
                })()}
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#FACC15] focus:outline-none disabled:opacity-50"
              >
                {allGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.number}. {g.title}
                  </option>
                ))}
              </select>
            </div>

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
                className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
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
                className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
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
                className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#FACC15] focus:outline-none"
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
                Choice Point Type &amp; Value
              </span>
              <div className="mt-1.5 flex items-center gap-2">
                <select
                  aria-label="Choice point direction"
                  value={mode}
                  onChange={(e) => setMode(e.target.value as 'cost' | 'gain')}
                  className="rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#FACC15] focus:outline-none"
                >
                  <option value="cost">Cost (Perk)</option>
                  <option value="gain">Gain (Drawback)</option>
                </select>
                <input
                  aria-label="Choice point amount"
                  type="number"
                  min={0}
                  max={100}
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
                className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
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
            <span className="block text-xs font-medium text-[#CBD5E1]">
              Content Rating
            </span>
            <div className="mt-1.5 inline-flex items-center gap-1 rounded border border-[#856414] bg-[#0B0F19] p-1">
              <button
                type="button"
                onClick={() => setRating('sfw')}
                aria-pressed={rating === 'sfw'}
                className={`rounded px-3 py-1 text-xs font-medium ${
                  rating === 'sfw'
                    ? 'border border-[#FACC15]/70 bg-[#1B2B5C] text-[#FACC15]'
                    : 'text-[#CBD5E1]'
                }`}
              >
                SFW
              </button>
              <button
                type="button"
                onClick={() => setRating('mature')}
                aria-pressed={rating === 'mature'}
                className={`rounded px-3 py-1 text-xs font-medium ${
                  rating === 'mature'
                    ? 'border border-[#FB923C]/70 bg-[#431407] text-[#FDBA74]'
                    : 'text-[#CBD5E1]'
                }`}
              >
                Mature
              </button>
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
              className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-2 text-xs font-semibold text-[#FACC15] transition-colors hover:bg-[#1E3A8A]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{editing ? 'Save Entry Changes' : 'Add Entry to Codex'}</span>
          </button>
        </form>
      </section>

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
              className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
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
              className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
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
              className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#FACC15] focus:outline-none"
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
                      {g.options.map((o) => (
                        <li
                          key={o.id}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="min-w-0 truncate">
                            <span
                              className={`font-mono ${
                                o.cpDelta < 0 ? 'text-[#93C5FD]' : 'text-[#FBBF24]'
                              }`}
                            >
                              {o.cpDelta < 0
                                ? `-${Math.abs(o.cpDelta)}`
                                : `+${o.cpDelta}`}{' '}
                              CP
                            </span>{' '}
                            {o.title}
                          </span>
                          <span className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEditing(g.id, o)}
                              aria-label={`Edit custom entry ${o.title}`}
                              className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-medium ${
                                editing?.optionId === o.id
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
                                if (editing?.optionId === o.id) cancelEditing();
                                onDeleteCustomOption(g.id, o.id);
                              }}
                              aria-label={`Delete custom entry ${o.title}`}
                              className="inline-flex items-center gap-1 rounded border border-[#856414] px-2 py-0.5 font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                              <span>Delete</span>
                            </button>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
};
