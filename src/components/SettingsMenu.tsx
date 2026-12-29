import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Lock, RotateCcw, Search, Settings, X } from 'lucide-react';
import { useUiPreferences, type GridColumnsPreference } from './UiPreferences';
import {
  countModifiedUiPrefs,
  DEFAULT_UI_PREFS,
  SETTINGS_GROUPS,
  SETTINGS_SCHEMA,
} from './settingsSchema';

const GRID_COLUMN_OPTIONS: { value: GridColumnsPreference; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
  { value: 5, label: '5' },
];

const TEXT_SCALE_PRESETS = [85, 100, 115, 125] as const;

interface SettingsMenuProps {
  onOpenIdList: () => void;
  onOpenIdEditor: () => void;
}

export const SettingsMenu: React.FC<SettingsMenuProps> = ({
  onOpenIdList,
  onOpenIdEditor,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const prefs = useUiPreferences();

  const {
    textScale,
    gridColumns,
    showEditor,
    lockCardEditing,
    lockChapterEditing,
    lockSectionEditing,
    updatePref,
    resetPrefs,
  } = prefs;

  const modifiedCount = useMemo(() => countModifiedUiPrefs(prefs), [prefs]);
  const anyLockActive =
    !showEditor || lockCardEditing || lockChapterEditing || lockSectionEditing;
  const allLocksEnabled = lockCardEditing && lockChapterEditing && lockSectionEditing;

  const normalizedQuery = query.trim().toLowerCase();
  const visibleGroups = useMemo(() => {
    return SETTINGS_GROUPS.map((group) => {
      const items = SETTINGS_SCHEMA.filter((item) => {
        if (item.group !== group.id) return false;
        if (!normalizedQuery) return true;
        return (
          item.label.toLowerCase().includes(normalizedQuery) ||
          (item.description?.toLowerCase().includes(normalizedQuery) ?? false) ||
          group.title.toLowerCase().includes(normalizedQuery)
        );
      });
      return { ...group, items };
    }).filter((group) => group.items.length > 0);
  }, [normalizedQuery]);

  const showScaleSection =
    !normalizedQuery ||
    'text scaling font size zoom'.includes(normalizedQuery);
  const showColumnsSection =
    !normalizedQuery ||
    'grid columns layout width'.includes(normalizedQuery);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const toggleAllLocks = () => {
    const next = !allLocksEnabled;
    updatePref('lockCardEditing', next);
    updatePref('lockChapterEditing', next);
    updatePref('lockSectionEditing', next);
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={open ? 'settings-popover-panel' : undefined}
        aria-haspopup="dialog"
        aria-label="Open settings menu"
        className={`relative inline-flex items-center gap-1.5 rounded border px-3 py-2 text-xs font-semibold tracking-wide transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] ${
          open
            ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
            : 'border-[#856414] text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15]'
        }`}
      >
        {open ? (
          <X className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Settings className="h-4 w-4" aria-hidden="true" />
        )}
        <span>Settings</span>
        {anyLockActive && (
          <Lock className="h-3 w-3 text-[#FB923C]" aria-label="Editing lock active" />
        )}
      </button>

      {open && (
        <div
          id="settings-popover-panel"
          role="dialog"
          aria-modal="false"
          aria-label="Settings"
          className="absolute left-0 top-full z-50 mt-2 flex max-h-[calc(100vh-5rem)] w-80 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-md border border-[#CA8A04] bg-[#060910] shadow-2xl"
        >
          <div className="border-b border-[#856414]/40 px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#FACC15]">
                Settings
                {modifiedCount > 0 ? (
                  <span className="ml-2 font-mono text-[10px] font-normal text-[#CA8A04]">
                    {modifiedCount} customized
                  </span>
                ) : null}
              </span>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                aria-label="Close settings"
                className="rounded p-0.5 text-[#CBD5E1] hover:bg-[#1B2B5C] hover:text-[#FACC15]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <div className="relative mt-2">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]"
                aria-hidden="true"
              />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter settings..."
                aria-label="Filter settings"
                className="w-full rounded border border-[#856414]/60 bg-[#0B0F19] py-1.5 pl-8 pr-2.5 text-xs text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
              />
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {!normalizedQuery && (
              <div className="pb-2">
                <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#CA8A04]">
                  Registry Tools
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenIdList();
                  }}
                  className="block w-full rounded px-2 py-1.5 text-left text-sm text-[#F3F4F6] hover:bg-[#1B2B5C] hover:text-[#FACC15]"
                >
                  Id / Name List
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenIdEditor();
                  }}
                  className="block w-full rounded px-2 py-1.5 text-left text-sm text-[#F3F4F6] hover:bg-[#1B2B5C] hover:text-[#FACC15]"
                >
                  ID Editor
                </button>
              </div>
            )}

            {(showScaleSection || showColumnsSection) && (
              <div className="border-t border-[#856414]/40 px-2 pb-2 pt-2.5">
                {showScaleSection && (
                  <div>
                    <label
                      htmlFor="settings-text-scale"
                      className="flex items-center justify-between text-sm text-[#F3F4F6]"
                    >
                      <span>Text Scaling</span>
                      <span className="font-mono text-xs text-[#FACC15]">
                        {Math.round(textScale * 100)}%
                      </span>
                    </label>
                    <input
                      id="settings-text-scale"
                      type="range"
                      min={75}
                      max={150}
                      step={5}
                      value={Math.round(textScale * 100)}
                      onChange={(e) => updatePref('textScale', Number(e.target.value) / 100)}
                      className="mt-1.5 w-full accent-[#FACC15]"
                    />
                    <div className="mt-1.5 grid grid-cols-4 gap-1">
                      {TEXT_SCALE_PRESETS.map((pct) => {
                        const active = Math.round(textScale * 100) === pct;
                        return (
                          <button
                            key={pct}
                            type="button"
                            aria-pressed={active}
                            onClick={() => updatePref('textScale', pct / 100)}
                            className={`rounded border px-1 py-0.5 font-mono text-[11px] transition-colors ${
                              active
                                ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                                : 'border-[#856414]/70 bg-black text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15]'
                            }`}
                          >
                            {pct}%
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {showColumnsSection && (
                  <div className={showScaleSection ? 'mt-3' : undefined}>
                    <span className="block text-sm text-[#F3F4F6]">Grid Columns</span>
                    <div
                      role="group"
                      aria-label="Grid Columns"
                      className="mt-1.5 grid grid-cols-5 gap-1"
                    >
                      {GRID_COLUMN_OPTIONS.map((opt) => {
                        const active = gridColumns === opt.value;
                        return (
                          <button
                            key={String(opt.value)}
                            type="button"
                            aria-pressed={active}
                            onClick={() => updatePref('gridColumns', opt.value)}
                            className={`rounded border px-1.5 py-1 text-xs font-medium transition-colors ${
                              active
                                ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                                : 'border-[#856414] bg-black text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {visibleGroups.map((group) => {
              const isLocksGroup = group.id === 'locks';
              const locksDimmed = isLocksGroup && !showEditor;
              return (
                <section
                  key={group.id}
                  aria-label={group.title}
                  className={`mt-2 border-t border-[#856414]/40 pt-2.5 ${
                    locksDimmed ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-center justify-between px-2 pb-1">
                    <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#CA8A04]">
                      {group.title}
                    </h3>
                    {isLocksGroup && (
                      <button
                        type="button"
                        onClick={toggleAllLocks}
                        disabled={!showEditor}
                        className="text-[11px] font-medium text-[#93C5FD] hover:text-[#FACC15] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {allLocksEnabled ? 'Unlock All' : 'Lock All'}
                      </button>
                    )}
                  </div>
                  {locksDimmed && (
                    <p className="px-2 pb-1 text-[11px] text-[#94A3B8]">
                      Show Editor is off globally.
                    </p>
                  )}
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const checked = prefs[item.key];
                      const isModified = checked !== DEFAULT_UI_PREFS[item.key];
                      const disabled = Boolean(item.dependsOnEditor && !showEditor);
                      const inputId = `setting-toggle-${item.key}`;
                      const descId = item.description ? `setting-desc-${item.key}` : undefined;
                      return (
                        <div
                          key={item.key}
                          className={`flex items-start justify-between gap-3 rounded px-2 py-1.5 text-sm text-[#F3F4F6] ${
                            disabled
                              ? 'cursor-not-allowed'
                              : 'hover:bg-[#1B2B5C]'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <label
                              htmlFor={inputId}
                              className={`inline-flex items-center gap-1.5 ${
                                disabled ? 'cursor-not-allowed' : 'cursor-pointer'
                              }`}
                            >
                              <span>{item.label}</span>
                              {isModified && (
                                <span
                                  aria-hidden="true"
                                  className="h-1.5 w-1.5 rounded-full bg-[#FACC15]"
                                />
                              )}
                            </label>
                            {item.description && (
                              <p
                                id={descId}
                                className="mt-0.5 text-[11px] leading-snug text-[#94A3B8]"
                              >
                                {item.description}
                              </p>
                            )}
                          </div>
                          <input
                            id={inputId}
                            type="checkbox"
                            checked={checked}
                            disabled={disabled}
                            aria-describedby={descId}
                            onChange={(e) => updatePref(item.key, e.target.checked)}
                            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#FACC15] disabled:cursor-not-allowed"
                          />
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}

            {!showScaleSection && !showColumnsSection && visibleGroups.length === 0 && (
              <p className="px-2 py-4 text-center text-xs text-[#94A3B8]">
                No settings match "{query}".
              </p>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[#856414]/40 px-3 py-2">
            <button
              type="button"
              onClick={resetPrefs}
              disabled={modifiedCount === 0}
              className="inline-flex items-center gap-1 rounded border border-[#856414] px-2.5 py-1 text-xs font-medium text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset Defaults</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              className="rounded border border-[#FACC15] bg-[#1B2B5C] px-3 py-1 text-xs font-semibold text-[#FACC15] hover:bg-[#1E3A8A]"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
