import React from 'react';
import { Folder, List, RotateCcw, Search } from 'lucide-react';
import type { CyoaGroup, CyoaTag } from '../../types/cyoa';
import type { CompendiumFilters } from '../../utils/cyoaEngine';

export type CompendiumLayout = 'list' | 'folders';

interface CompendiumFilterBarProps {
  filters: CompendiumFilters;
  tags: (CyoaTag | 'All')[];
  chapters: (CyoaGroup['chapter'] | 'All')[];
  visibleGroups: CyoaGroup[];
  layout: CompendiumLayout;
  movedCount: number;
  getChapterDisplay: (chapter: CyoaGroup['chapter'] | 'All') => string;
  getGroupJumpLabel: (group: CyoaGroup) => string;
  onUpdateFilters: (next: Partial<CompendiumFilters>) => void;
  onChangeLayout: (layout: CompendiumLayout) => void;
  onResetFilters: () => void;
  onResetMovedCards: () => void;
}

/**
 * Extracted Compendium filter, chapter, jump-to-group, layout toggle, and
 * reset toolbar.
 */
export const CompendiumFilterBar: React.FC<CompendiumFilterBarProps> = ({
  filters,
  tags,
  chapters,
  visibleGroups,
  layout,
  movedCount,
  getChapterDisplay,
  getGroupJumpLabel,
  onUpdateFilters,
  onChangeLayout,
  onResetFilters,
  onResetMovedCards,
}) => (
  <section
    aria-label="Compendium filters"
    className="rounded-md border border-[#856414] bg-[#060910] p-5"
  >
    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
      <div className="md:col-span-5">
        <label
          htmlFor="compendium-search"
          className="block text-xs font-medium text-[#CBD5E1]"
        >
          Search perks, drawbacks, or universes
        </label>
        <div className="relative mt-1.5">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#CA8A04]"
            aria-hidden="true"
          />
          <input
            id="compendium-search"
            type="search"
            value={filters.searchQuery}
            onChange={(e) => onUpdateFilters({ searchQuery: e.target.value })}
            placeholder="Search Mind-Palace, Countdown, Quarian, Gor..."
            className="w-full rounded border border-[#856414] bg-[#0B0F19] py-2 pl-9 pr-3 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
          />
        </div>
      </div>

      <div className="md:col-span-3">
        <label
          htmlFor="tag-filter"
          className="block text-xs font-medium text-[#CBD5E1]"
        >
          Trait Category
        </label>
        <select
          id="tag-filter"
          value={filters.selectedTag}
          onChange={(e) =>
            onUpdateFilters({ selectedTag: e.target.value as CyoaTag | 'All' })
          }
          className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#FACC15] focus:outline-none"
        >
          {tags.map((tag) => (
            <option key={tag} value={tag}>
              {tag === 'All' ? 'All Categories' : tag}
            </option>
          ))}
        </select>
      </div>
    </div>

    <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#856414]/40 pt-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {chapters.map((chapter) => (
          <button
            key={chapter}
            type="button"
            onClick={() =>
              onUpdateFilters({
                chapterFilter: chapter,
                polarityFilter:
                  chapter === 'Drawbacks Meta'
                    ? 'drawbacks-meta'
                    : filters.polarityFilter === 'drawbacks-meta'
                    ? 'all'
                    : filters.polarityFilter,
              })
            }
            className={`rounded border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              filters.chapterFilter === chapter
                ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                : 'border-transparent bg-transparent text-[#CBD5E1] hover:border-[#856414] hover:text-[#FACC15]'
            }`}
          >
            {getChapterDisplay(chapter)}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Jump to group"
          value=""
          onChange={(e) => {
            const target = document.getElementById(e.target.value);
            if (target) {
              target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }}
          className="rounded border border-[#856414] bg-[#0B0F19] px-2.5 py-1.5 text-xs font-medium text-[#E5E7EB] focus:border-[#FACC15] focus:outline-none"
        >
          <option value="" disabled>
            Jump to Group...
          </option>
          {visibleGroups.map((g) => (
            <option key={g.id} value={g.id}>
              {getGroupJumpLabel(g)}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1 rounded border border-[#856414] bg-[#0B0F19] p-1">
          {(
            [
              { id: 'all', label: 'All Traits' },
              { id: 'unlocked', label: 'Unlocked' },
              { id: 'locked', label: 'Locked' },
              { id: 'selected', label: 'Selected' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onUpdateFilters({ selectionFilter: item.id })}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                filters.selectionFilter === item.id
                  ? 'bg-[#1B2B5C] text-[#FACC15]'
                  : 'text-[#CBD5E1] hover:text-[#FACC15]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div
          className="flex items-center gap-1 rounded border border-[#856414] bg-[#0B0F19] p-1"
          role="group"
          aria-label="Layout mode"
        >
          {(
            [
              { id: 'list', label: 'List', icon: List },
              { id: 'folders', label: 'Folders', icon: Folder },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={layout === item.id}
              title={
                item.id === 'folders'
                  ? 'Side-by-side collapsible chapter folders'
                  : 'Stacked chapter list'
              }
              onClick={() => onChangeLayout(item.id)}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                layout === item.id
                  ? 'bg-[#1B2B5C] text-[#FACC15]'
                  : 'text-[#CBD5E1] hover:text-[#FACC15]'
              }`}
            >
              <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onResetFilters}
          aria-label="Clear compendium filters"
          className="inline-flex items-center gap-1 rounded border border-[#856414] px-2.5 py-1.5 text-xs font-medium text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15] whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Clear</span>
        </button>

        {movedCount > 0 && (
          <button
            type="button"
            onClick={onResetMovedCards}
            aria-label="Reset moved compendium cards"
            className="inline-flex items-center gap-1 rounded border border-[#856414] px-2.5 py-1.5 text-xs font-medium text-[#FDE047] hover:border-[#FACC15] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Moves ({movedCount})</span>
          </button>
        )}
      </div>
    </div>
  </section>
);
