import React, { useState } from 'react';
import { Hammer, Trash2 } from 'lucide-react';
import type { BuildState } from '../types/cyoa';
import { getAllSectionEntries } from '../utils/cyoaEngine';

interface ItemFusionPanelProps {
  state: BuildState;
  onAddFusedItem: (
    name: string,
    sourceIds: string[],
    notes?: string
  ) => string | null;
  onRemoveFusedItem: (fusedItemId: string) => void;
}

export const ItemFusionPanel: React.FC<ItemFusionPanelProps> = ({
  state,
  onAddFusedItem,
  onRemoveFusedItem,
}) => {
  const [parentA, setParentA] = useState('');
  const [parentB, setParentB] = useState('');
  const [fusedName, setFusedName] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const itemCandidates = getAllSectionEntries(state, state.entryOverrides).filter(
    (entry) => entry.section === 'items' && state.selectedItemIds.includes(entry.id)
  );

  const labelFor = (id: string) =>
    itemCandidates.find((e) => e.id === id)?.title ?? id;

  const sourceLabel = (sourceIds: string[]) =>
    sourceIds.map(labelFor).join(' + ');

  const handleFuse = () => {
    const result = onAddFusedItem(fusedName, [parentA, parentB], notes);
    if (result) {
      setError(result);
      return;
    }
    setError(null);
    setParentA('');
    setParentB('');
    setFusedName('');
    setNotes('');
  };

  return (
    <section
      aria-labelledby="item-fusion-heading"
      data-testid="item-fusion-panel"
      className="rounded-md border border-[#FACC15]/60 bg-[#0B1226] p-5"
    >
      <div className="flex items-center gap-2">
        <Hammer className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
        <h3
          id="item-fusion-heading"
          className="font-display text-lg font-semibold text-[#FACC15]"
        >
          Item Fusion Forge
        </h3>
        <span className="ml-auto font-mono text-xs text-[#CA8A04]">
          {state.fusedItems.length} fused
        </span>
      </div>
      <p className="mt-1 text-xs text-[#CBD5E1]">
        The Item Fusion meta perk lets you combine two of your selected items into a
        single merged device that keeps the qualities of both parents.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="item-fusion-a"
            className="block text-xs font-medium text-[#CBD5E1]"
          >
            Parent Item 1
          </label>
          <select
            id="item-fusion-a"
            value={parentA}
            onChange={(e) => setParentA(e.target.value)}
            className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#FACC15] focus:outline-none"
          >
            <option value="">— none —</option>
            {itemCandidates.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="item-fusion-b"
            className="block text-xs font-medium text-[#CBD5E1]"
          >
            Parent Item 2
          </label>
          <select
            id="item-fusion-b"
            value={parentB}
            onChange={(e) => setParentB(e.target.value)}
            className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#FACC15] focus:outline-none"
          >
            <option value="">— none —</option>
            {itemCandidates.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="item-fusion-name"
            className="block text-xs font-medium text-[#CBD5E1]"
          >
            Fused Item Name
          </label>
          <input
            id="item-fusion-name"
            type="text"
            value={fusedName}
            onChange={(e) => setFusedName(e.target.value)}
            placeholder="e.g., Dimensional Satchel of Sealing"
            className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="item-fusion-notes"
            className="block text-xs font-medium text-[#CBD5E1]"
          >
            Fusion Notes (optional)
          </label>
          <input
            id="item-fusion-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Combined qualities, drawbacks, quirks..."
            className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-xs font-medium text-[#FB923C]">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleFuse}
        className="mt-4 inline-flex items-center gap-2 rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-2 text-xs font-semibold text-[#FACC15] transition-colors hover:bg-[#1E3A8A]"
      >
        <Hammer className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Fuse Items</span>
      </button>

      {state.fusedItems.length > 0 && (
        <ul className="mt-4 space-y-1.5 border-t border-[#856414]/40 pt-3">
          {state.fusedItems.map((fused) => (
            <li
              key={fused.id}
              className="flex items-center justify-between gap-2 rounded border border-[#856414]/60 bg-black px-3 py-2 text-xs"
            >
              <span className="min-w-0">
                <span className="font-semibold text-[#FACC15]">{fused.name}</span>
                <span className="ml-2 text-[#CBD5E1]">
                  ({sourceLabel(fused.sourceIds)})
                </span>
                {fused.notes && (
                  <span className="ml-2 text-[#94A3B8]">— {fused.notes}</span>
                )}
              </span>
              <button
                type="button"
                onClick={() => onRemoveFusedItem(fused.id)}
                aria-label={`Remove fused item ${fused.name}`}
                className="inline-flex shrink-0 items-center gap-1 rounded border border-[#856414] px-2 py-0.5 font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                <span>Remove</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
