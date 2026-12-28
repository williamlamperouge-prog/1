import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Download, Pencil, Search, X } from 'lucide-react';
import type { BuildState, CyoaGroup, FranchiseEntry } from '../types/cyoa';
import {
  DIFFICULTY_OPTIONS,
  SECTION_ENTRIES,
} from '../data/sectionsCatalog';
import {
  POWER_OPTIONS,
  SCENARIO_OPTIONS,
  SETTING_MODIFIER_OPTIONS,
} from '../data/powersAndSetting';
import { FRANCHISE_ORIGINS } from '../data/franchiseOrigins';
import {
  applyDifficultyOverride,
  applyIdOverrideToId,
  applyOptionOverride,
  applyOriginOverride,
  applyOverridesToGroups,
  applyPowerOverride,
  applyScenarioOverride,
  applySectionEntryOverride,
  applySettingOverride,
  combineGroups,
} from '../utils/cyoaEngine';
import { applyTombstonesById, applyTombstonesToGroups } from '../utils/tombstones';
import { ModalShell } from './ModalShell';

interface IdRow {
  originalId: string;
  effectiveId: string;
  title: string;
  source: string;
  kind: 'builtin' | 'custom-option' | 'custom-section';
}

interface IdRegistryModalProps {
  isOpen: boolean;
  mode: 'list' | 'editor';
  state: BuildState;
  groups: CyoaGroup[];
  franchises?: FranchiseEntry[];
  onClose: () => void;
  onRenameCustomSectionEntry: (entryId: string, newId: string) => void;
  onRenameCustomOption: (optionId: string, newId: string) => void;
}

export const IdRegistryModal: React.FC<IdRegistryModalProps> = ({
  isOpen,
  mode,
  state,
  groups,
  franchises = FRANCHISE_ORIGINS,
  onClose,
  onRenameCustomSectionEntry,
  onRenameCustomOption,
}) => {
  const [query, setQuery] = useState('');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setDrafts({});
      setError(null);
    }
  }, [isOpen, mode]);

  const rows = useMemo<IdRow[]>(() => {
    const overrides = state.entryOverrides ?? {};
    const deadIds = state.deletedIds;
    const all: IdRow[] = [];
    const seenCustomOriginIds = new Set<string>();
    const push = (
      originalId: string,
      title: string,
      source: string,
      kind: IdRow['kind']
    ) => {
      all.push({
        originalId,
        effectiveId: applyIdOverrideToId(originalId, overrides),
        title,
        source,
        kind,
      });
    };

    for (const group of applyTombstonesToGroups(combineGroups(groups, state.customGroups), deadIds)) {
      for (const option of group.options) {
        const resolved = applyOptionOverride(option, overrides);
        push(
          option.id,
          resolved.title,
          group.isCustom ? `${group.title} (custom chapter)` : `${group.number}. ${group.title}`,
          option.isCustom ? 'custom-option' : 'builtin'
        );
      }
    }
    for (const power of applyTombstonesById(POWER_OPTIONS, deadIds)) {
      const resolved = applyPowerOverride(power, overrides);
      push(power.id, resolved.title, 'Powers', 'builtin');
    }
    for (const mod of applyTombstonesById(SETTING_MODIFIER_OPTIONS, deadIds)) {
      const resolved = applySettingOverride(mod, overrides);
      push(mod.id, resolved.title, 'Setting Modifiers', 'builtin');
    }
    for (const scenario of applyTombstonesById(SCENARIO_OPTIONS, deadIds)) {
      const resolved = applyScenarioOverride(scenario, overrides);
      push(scenario.id, resolved.title, 'Scenarios', 'builtin');
    }
    for (const diff of applyTombstonesById(DIFFICULTY_OPTIONS, deadIds)) {
      const resolved = applyDifficultyOverride(diff, overrides);
      push(diff.id, resolved.title, 'Difficulty', 'builtin');
    }
    for (const entry of applyTombstonesById(SECTION_ENTRIES, deadIds)) {
      const resolved = applySectionEntryOverride(entry, overrides);
      push(entry.id, resolved.title, 'Section Entries', 'builtin');
    }
    for (const franchise of franchises) {
      for (const origin of applyTombstonesById(franchise.origins, deadIds)) {
        const resolved = applyOriginOverride(origin, overrides);
        const isCustomOrigin = origin.id.startsWith('custom-sec-');
        if (isCustomOrigin) seenCustomOriginIds.add(origin.id);
        push(
          origin.id,
          resolved.title,
          `${franchise.name} origin`,
          isCustomOrigin ? 'custom-section' : 'builtin'
        );
      }
    }
    for (const entry of state.customSectionEntries) {
      if (seenCustomOriginIds.has(entry.id)) continue;
      const resolved = applySectionEntryOverride(entry, overrides);
      push(entry.id, resolved.title, `Custom · ${entry.section}`, 'custom-section');
    }
    return all;
  }, [groups, franchises, state]);

  const effectiveIdSet = useMemo(
    () => new Set(rows.map((r) => r.effectiveId)),
    [rows]
  );

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.effectiveId.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.source.toLowerCase().includes(q)
    );
  }, [rows, query]);

  if (!isOpen) return null;

  const formatEntryLine = (
    entryTitle: string,
    universe: string | undefined,
    requires: string[] | undefined
  ): string =>
    `${entryTitle} {${universe ?? 'Universal'}} {Req: ${
      requires && requires.length > 0 ? requires.join(', ') : 'None'
    }}`;

  const handleExportList = () => {
    const overrides = state.entryOverrides ?? {};
    const deadIds = state.deletedIds;
    const effectiveGroups = applyOverridesToGroups(
      applyTombstonesToGroups(combineGroups(groups, state.customGroups), deadIds),
      overrides
    );
    const perks = effectiveGroups.flatMap((g) =>
      g.options
        .filter((o) => o.cpDelta < 0)
        .map((o) => formatEntryLine(o.title, o.universe, o.requires))
    );
    const drawbacks = effectiveGroups.flatMap((g) =>
      g.options
        .filter((o) => o.cpDelta > 0)
        .map((o) => formatEntryLine(o.title, o.universe, o.requires))
    );
    const powers = [
      ...applyTombstonesById(POWER_OPTIONS, deadIds)
        .map((p) => applyPowerOverride(p, overrides))
        .map((p) => formatEntryLine(p.title, p.universe, p.requires)),
      ...state.customSectionEntries
        .filter((e) => e.section === 'powers')
        .map((e) => applySectionEntryOverride(e, overrides))
        .map((e) => formatEntryLine(e.title, e.universe, e.requires)),
    ];
    const items = [
      ...applyTombstonesById(SECTION_ENTRIES, deadIds)
        .filter((e) => e.section === 'items')
        .map((e) => applySectionEntryOverride(e, overrides))
        .map((e) => formatEntryLine(e.title, e.universe, e.requires)),
      ...state.customSectionEntries
        .filter((e) => e.section === 'items')
        .map((e) => applySectionEntryOverride(e, overrides))
        .map((e) => formatEntryLine(e.title, e.universe, e.requires)),
    ];
    const text = [
      'Perks',
      ...perks,
      '',
      'Drawbacks',
      ...drawbacks,
      '',
      'Powers',
      ...powers,
      '',
      'Items',
      ...items,
      '',
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'codex-entries.txt';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportListWithDescriptions = () => {
    const overrides = state.entryOverrides ?? {};
    const deadIds = state.deletedIds;
    const effectiveGroups = applyOverridesToGroups(
      applyTombstonesToGroups(combineGroups(groups, state.customGroups), deadIds),
      overrides
    );
    const perks = effectiveGroups.flatMap((g) =>
      g.options
        .filter((o) => o.cpDelta < 0)
        .flatMap((o) => [
          formatEntryLine(o.title, o.universe, o.requires),
          ...(o.description?.trim() ? [o.description.trim()] : []),
          '',
        ])
    );
    const drawbacks = effectiveGroups.flatMap((g) =>
      g.options
        .filter((o) => o.cpDelta > 0)
        .flatMap((o) => [
          formatEntryLine(o.title, o.universe, o.requires),
          ...(o.description?.trim() ? [o.description.trim()] : []),
          '',
        ])
    );
    const powers = [
      ...applyTombstonesById(POWER_OPTIONS, deadIds)
        .map((p) => applyPowerOverride(p, overrides))
        .flatMap((p) => [
          formatEntryLine(p.title, p.universe, p.requires),
          ...(p.description?.trim() ? [p.description.trim()] : []),
          '',
        ]),
      ...state.customSectionEntries
        .filter((e) => e.section === 'powers')
        .map((e) => applySectionEntryOverride(e, overrides))
        .flatMap((e) => [
          formatEntryLine(e.title, e.universe, e.requires),
          ...(e.description?.trim() ? [e.description.trim()] : []),
          '',
        ]),
    ];
    const items = [
      ...applyTombstonesById(SECTION_ENTRIES, deadIds)
        .filter((e) => e.section === 'items')
        .map((e) => applySectionEntryOverride(e, overrides))
        .flatMap((e) => [
          formatEntryLine(e.title, e.universe, e.requires),
          ...(e.description?.trim() ? [e.description.trim()] : []),
          '',
        ]),
      ...state.customSectionEntries
        .filter((e) => e.section === 'items')
        .map((e) => applySectionEntryOverride(e, overrides))
        .flatMap((e) => [
          formatEntryLine(e.title, e.universe, e.requires),
          ...(e.description?.trim() ? [e.description.trim()] : []),
          '',
        ]),
    ];
    const text = [
      'Perks',
      ...perks,
      'Drawbacks',
      ...drawbacks,
      'Powers',
      ...powers,
      'Items',
      ...items,
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'codex-entries-with-descriptions.txt';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const commit = (row: IdRow) => {
    const nextId = (drafts[row.originalId] ?? '').trim();
    setError(null);
    if (!nextId || nextId === row.effectiveId) {
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[row.originalId];
        return next;
      });
      return;
    }
    if (effectiveIdSet.has(nextId)) {
      setError(`"${nextId}" is already used by another entry.`);
      return;
    }
    if (row.kind === 'custom-section') {
      onRenameCustomSectionEntry(row.originalId, nextId);
    } else if (row.kind === 'custom-option') {
      onRenameCustomOption(row.originalId, nextId);
    } else {
      // Built-in codex IDs are fixed: overrides are keyed by the original id
      // and no longer carry an inner `id` (schema v3).
      setError('Built-in codex IDs cannot be renamed.');
      return;
    }
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[row.originalId];
      return next;
    });
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabelledBy="id-registry-title"
      initialFocusRef={mode === 'editor' ? inputRef : undefined}
      panelClassName="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-md border border-[#CA8A04] bg-[#060910] shadow-2xl"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#856414]/50 p-5">
          <div>
            <h2
              id="id-registry-title"
              className="font-display text-2xl font-semibold text-[#FACC15]"
            >
              {mode === 'editor' ? 'ID Editor' : 'Id / Name List'}
            </h2>
            <p className="mt-1 text-xs text-[#CBD5E1]">
              {mode === 'editor'
                ? 'Rename custom entry IDs (built-in codex IDs are fixed). Prerequisites referencing the old ID keep working via titles; update them if they matched the ID exactly.'
                : 'Every codex entry ID with its display name. Search by ID, name, or source.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded border border-[#856414] px-2 py-1 text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-[#856414]/40 p-4">
          <div className="flex items-center gap-2 rounded border border-[#856414] bg-[#0B0F19] px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-[#CA8A04]" aria-hidden="true" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search IDs and names..."
              className="w-full bg-transparent text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:outline-none"
            />
          </div>
          {error && (
            <p role="status" className="mt-2 text-xs font-medium text-[#FB923C]">
              {error}
            </p>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="font-mono text-xs text-[#CA8A04]">
              {filteredRows.length} {filteredRows.length === 1 ? 'entry' : 'entries'}
            </p>
            {mode === 'list' && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportList}
                  className="inline-flex items-center gap-1.5 rounded border border-[#CA8A04] px-2.5 py-1 text-[11px] font-medium text-[#FACC15] hover:border-[#FACC15] hover:bg-[#1B2B5C]"
                >
                  <Download className="h-3 w-3" aria-hidden="true" />
                  <span>Export List</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportListWithDescriptions}
                  className="inline-flex items-center gap-1.5 rounded border border-[#CA8A04] px-2.5 py-1 text-[11px] font-medium text-[#FACC15] hover:border-[#FACC15] hover:bg-[#1B2B5C]"
                >
                  <Download className="h-3 w-3" aria-hidden="true" />
                  <span>Export with Descriptions</span>
                </button>
              </div>
            )}
          </div>
          <ul className="space-y-1.5">
            {filteredRows.map((row) => {
              const draft = drafts[row.originalId] ?? '';
              const dirty = draft.trim().length > 0 && draft.trim() !== row.effectiveId;
              return (
                <li
                  key={`${row.kind}-${row.originalId}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#856414]/60 bg-black px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#F3F4F6]">{row.title}</p>
                    <p className="truncate font-mono text-xs text-[#94A3B8]">
                      {row.effectiveId}
                      {row.effectiveId !== row.originalId && (
                        <span className="text-[#FB923C]"> (was {row.originalId})</span>
                      )}
                    </p>
                    <p className="truncate text-[11px] text-[#64748B]">{row.source}</p>
                  </div>
                  {mode === 'editor' && row.kind !== 'builtin' && (
                    <div className="flex shrink-0 items-center gap-1.5">
                      <input
                        type="text"
                        value={draft}
                        onChange={(e) =>
                          setDrafts((prev) => ({ ...prev, [row.originalId]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            commit(row);
                          }
                        }}
                        placeholder={row.effectiveId}
                        aria-label={`Edit ID for ${row.title}`}
                        className={`w-52 rounded border bg-[#0B0F19] px-2 py-1 font-mono text-xs text-[#F3F4F6] placeholder:text-[#64748B] focus:outline-none ${
                          dirty
                            ? 'border-[#FACC15]'
                            : 'border-[#856414] focus:border-[#FACC15]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => commit(row)}
                        disabled={!dirty}
                        aria-label={`Save ID for ${row.title}`}
                        className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold ${
                          dirty
                            ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15] hover:bg-[#1E3A8A]'
                            : 'cursor-not-allowed border-[#3F3518] text-[#64748B]'
                        }`}
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                        <span>Save</span>
                      </button>
                    </div>
                  )}
                  {(mode === 'list' || row.kind === 'builtin') && (
                    <span className="shrink-0 rounded border border-[#856414]/60 px-2 py-0.5 text-[11px] text-[#94A3B8]">
                      {row.kind === 'builtin' ? 'codex' : 'custom'}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {mode === 'editor' && (
          <div className="flex items-center gap-2 border-t border-[#856414]/40 p-3 text-xs text-[#94A3B8]">
            <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              Type a new ID and press Enter or Save. IDs must be unique across the codex.
            </span>
          </div>
        )}
    </ModalShell>
  );
};
