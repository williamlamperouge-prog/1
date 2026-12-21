import React from 'react';

export type LockStateFilter = 'all' | 'unlocked' | 'locked' | 'selected';

interface LockStateFilterBarProps {
  value: LockStateFilter;
  onChange: (next: LockStateFilter) => void;
  ariaLabel?: string;
  allLabel?: string;
  counts?: Partial<Record<LockStateFilter, number>>;
}

const ITEMS: { id: LockStateFilter; defaultLabel: string }[] = [
  { id: 'all', defaultLabel: 'All' },
  { id: 'unlocked', defaultLabel: 'Unlocked' },
  { id: 'locked', defaultLabel: 'Locked' },
  { id: 'selected', defaultLabel: 'Selected' },
];

export const LockStateFilterBar: React.FC<LockStateFilterBarProps> = ({
  value,
  onChange,
  ariaLabel = 'Filter by lock state',
  allLabel = 'All',
  counts,
}) => {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex flex-wrap items-center gap-1 rounded border border-[#856414] bg-[#0B0F19] p-1"
    >
      {ITEMS.map((item) => {
        const label = item.id === 'all' ? allLabel : item.defaultLabel;
        const count = counts?.[item.id];
        const active = value === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item.id)}
            className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              active
                ? 'bg-[#1B2B5C] text-[#FACC15]'
                : 'text-[#CBD5E1] hover:text-[#FACC15]'
            }`}
          >
            {label}
            {typeof count === 'number' ? (
              <span className="ml-1 font-mono text-[11px] opacity-80">({count})</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
};

export function matchesLockStateFilter(
  filter: LockStateFilter,
  isSelected: boolean,
  isUnlocked: boolean
): boolean {
  if (filter === 'selected') return isSelected;
  if (filter === 'unlocked') return isUnlocked;
  if (filter === 'locked') return !isUnlocked;
  return true;
}
