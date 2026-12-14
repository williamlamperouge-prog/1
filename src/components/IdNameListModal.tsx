import React, { useMemo, useState } from 'react';
import { Pencil, Search, X } from 'lucide-react';
import type { BuildState, CyoaGroup, FranchiseEntry } from '../types/cyoa';
import { collectCatalogListing } from '../utils/cyoaEngine';

interface IdNameListModalProps {
  isOpen: boolean;
  state: BuildState;
  groups: CyoaGroup[];
  franchises: FranchiseEntry[];
  onClose: () => void;
  onRenameCustomEntryId: (oldId: string, newId: string) => string | null;
}

export const IdNameListModal: React.FC<IdNameListModalProps> = ({
  isOpen,
  state,
  groups,
  franchises,
  onClose,
  onRenameCustomEntryId,
}) => {
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftId, setDraftId] = useState('');
  const [error, setError] = useState<string | null>(null);

  const listing = useMemo(
    () => collectCatalogListing(state, groups, franchises),
    [state, groups, franchises]
  );

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const filtered = q
    ? listing.filter(
        (item) =>
          item.id.toLowerCase().includes(q) || item.name.toLowerCase().includes(q)
      )
    : listing;

  const commitRename = (oldId: string) => {
    const result = onRenameCustomEntryId(oldId, draftId);
    if (result) {
      setError(result);
      return;
    }
    setError(null);
    setEditingId(null);
    setDraftId('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ID / Name List"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-md border border-[#CA8A04] bg-[#060910]">
        <div className="flex items-center justify-between border-b border-[#856414]/50 p-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#FACC15]">
              ID / Name List
            </h2>
            <p className="mt-0.5 text-xs text-[#CBD5E1]">
              Every codex entry ID with its display name. Custom entries can be renamed.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close ID / Name List"
            className="rounded border border-[#856414] p-1.5 text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-[#856414]/50 p-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#CA8A04]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by ID or name..."
              aria-label="Search IDs and names"
              className="w-full rounded border border-[#856414] bg-[#0B0F19] py-2 pl-9 pr-3 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
            />
          </div>
          {error && (
            <p role="alert" className="mt-2 text-xs font-medium text-[#FB923C]">
              {error}
            </p>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <ul className="space-y-1.5">
            {filtered.map((item) => (
              <li
                key={item.id}
                data-testid={`id-list-${item.id}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#856414]/60 bg-black px-3 py-2 text-xs"
              >
                <span className="min-w-0">
                  <span className="font-mono text-[#FACC15]">{item.id}</span>
                  <span aria-hidden="true" className="mx-2 text-[#856414]">
                    ·
                  </span>
                  <span className="text-[#F3F4F6]">{item.name}</span>
                  <span className="ml-2 text-[#64748B]">{item.source}</span>
                </span>
                {item.isCustom &&
                  (editingId === item.id ? (
                    <span className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={draftId}
                        autoFocus
                        onChange={(e) => setDraftId(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            commitRename(item.id);
                          } else if (e.key === 'Escape') {
                            setEditingId(null);
                            setError(null);
                          }
                        }}
                        aria-label={`New ID for ${item.name}`}
                        className="w-44 rounded border border-[#FACC15] bg-[#0B0F19] px-2 py-1 font-mono text-xs text-[#F3F4F6] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => commitRename(item.id)}
                        className="rounded border border-[#FACC15] bg-[#1B2B5C] px-2 py-1 font-semibold text-[#FACC15]"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setError(null);
                        }}
                        className="rounded border border-[#856414] px-2 py-1 text-[#CBD5E1]"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setDraftId(item.id);
                        setError(null);
                      }}
                      aria-label={`Edit ID of ${item.name}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded border border-[#856414] px-2 py-0.5 font-medium text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15]"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      <span>Edit ID</span>
                    </button>
                  ))}
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="rounded border border-[#856414]/60 bg-black px-3 py-6 text-center text-xs text-[#94A3B8]">
                No entries match "{query}".
              </li>
            )}
          </ul>
        </div>

        <div className="border-t border-[#856414]/50 px-4 py-3 text-xs text-[#94A3B8]">
          {listing.length} entries · {listing.filter((i) => i.isCustom).length} custom
          (renamable)
        </div>
      </div>
    </div>
  );
};
