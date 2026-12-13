import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { ContentRating, CyoaGroup, CyoaOption, CyoaTag } from '../types/cyoa';

interface CustomForgeViewProps {
  baseGroups: CyoaGroup[];
  customGroups: CyoaGroup[];
  onAddCustomOption: (targetGroupId: string, option: CyoaOption) => void;
  onAddCustomGroup: (group: CyoaGroup) => void;
  onRemoveCustomGroup: (groupId: string) => void;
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

export const CustomForgeView: React.FC<CustomForgeViewProps> = ({
  baseGroups,
  customGroups,
  onAddCustomOption,
  onAddCustomGroup,
  onRemoveCustomGroup,
}) => {
  const allGroups = [...baseGroups, ...customGroups];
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

  const [newGroupTitle, setNewGroupTitle] = useState('');
  const [newGroupSubtitle, setNewGroupSubtitle] = useState('');
  const [newGroupChapter, setNewGroupChapter] =
    useState<CyoaGroup['chapter']>('Fate & Systems');

  const handleCreateOption = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setFeedback('Please enter both an entry title and description.');
      return;
    }

    const absCp = Math.max(0, Math.min(100, Number(cpAmount) || 0));
    const cpDelta = mode === 'cost' ? -absCp : absCp;
    const reqList = requires
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newOption: CyoaOption = {
      id: `custom-opt-${Date.now()}`,
      title: title.trim(),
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
    setFeedback(`Added "${newOption.title}" to the compendium.`);
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupTitle.trim()) return;
    const nextNumber = String(allGroups.length + 1).padStart(2, '0');
    const created: CyoaGroup = {
      id: `custom-group-${Date.now()}`,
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
          Extend existing CYOA groups—such as Power, Drawbacks Meta, or Cages & Crates—with
          your own house-ruled perks, complications, and chapters. Custom entries persist
          locally and integrate with the CP ledger and prerequisite engine.
        </p>

        {feedback && (
          <p className="mt-4 rounded border border-[#FACC15]/70 bg-[#1B2B5C] px-4 py-2.5 text-sm font-medium text-[#FACC15]">
            {feedback}
          </p>
        )}

        <form onSubmit={handleCreateOption} className="mt-6 space-y-5">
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
                onChange={(e) => setGroupId(e.target.value)}
                className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#FACC15] focus:outline-none"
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
                Choice Point Type & Value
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
                value={requires}
                onChange={(e) => setRequires(e.target.value)}
                placeholder="e.g., Mind-Palace, Cyborg"
                className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
              />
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
              Rules & Lore Description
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
            <span>Add Entry to Codex</span>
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
              <option value="Mind & Psyche">Mind & Psyche</option>
              <option value="Form & Species">Form & Species</option>
              <option value="Wardrobe & Restraint">Wardrobe & Restraint</option>
              <option value="Fate & Systems">Fate & Systems</option>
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
            <ul className="mt-2 space-y-2">
              {customGroups.map((g) => (
                <li
                  key={g.id}
                  className="flex items-center justify-between rounded border border-[#856414] bg-black px-3 py-2 text-sm text-[#F3F4F6]"
                >
                  <span>
                    {g.number}. {g.title} ({g.options.length} entries)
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
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
};
