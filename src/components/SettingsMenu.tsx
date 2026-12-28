import React, { useEffect, useRef, useState } from 'react';
import { Settings, X } from 'lucide-react';
import { useUiPreferences, type GridColumnsPreference } from './UiPreferences';

const GRID_COLUMN_OPTIONS: { value: GridColumnsPreference; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
  { value: 5, label: '5' },
];

interface SettingsMenuProps {
  onOpenIdList: () => void;
  onOpenIdEditor: () => void;
}

export const SettingsMenu: React.FC<SettingsMenuProps> = ({
  onOpenIdList,
  onOpenIdEditor,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const {
    textScale,
    showEditor,
    showPrerequisites,
    showCardImages,
    showDescriptionOverflow,
    showLedger,
    showQuickAdd,
    showCardReorder,
    gridColumns,
    hideHeroBanner,
    lockCardEditing,
    lockChapterEditing,
    lockSectionEditing,
    setTextScale,
    setShowEditor,
    setShowPrerequisites,
    setShowCardImages,
    setShowDescriptionOverflow,
    setShowLedger,
    setShowQuickAdd,
    setShowCardReorder,
    setGridColumns,
    setHideHeroBanner,
    setLockCardEditing,
    setLockChapterEditing,
    setLockSectionEditing,
  } = useUiPreferences();

  useEffect(() => {
    if (!open) return;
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

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={open ? 'settings-popover-panel' : undefined}
        aria-haspopup="menu"
        aria-label="Open settings menu"
        className={`inline-flex items-center gap-1.5 rounded border px-3 py-2 text-xs font-semibold tracking-wide transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] ${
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
      </button>

      {open && (
        <div
          id="settings-popover-panel"
          role="menu"
          aria-label="Settings"
          className="absolute left-0 top-full z-50 mt-2 max-h-[calc(100vh-5rem)] w-72 overflow-y-auto rounded-md border border-[#CA8A04] bg-[#060910] p-3 shadow-2xl"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onOpenIdList();
            }}
            className="block w-full rounded px-3 py-2 text-left text-sm text-[#F3F4F6] hover:bg-[#1B2B5C] hover:text-[#FACC15]"
          >
            Id / Name List
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onOpenIdEditor();
            }}
            className="block w-full rounded px-3 py-2 text-left text-sm text-[#F3F4F6] hover:bg-[#1B2B5C] hover:text-[#FACC15]"
          >
            ID Editor
          </button>

          <div className="mt-2 border-t border-[#856414]/40 px-3 pt-3">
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
              onChange={(e) => setTextScale(Number(e.target.value) / 100)}
              className="mt-2 w-full accent-[#FACC15]"
            />
          </div>

          <div className="mt-2 border-t border-[#856414]/40 px-3 pt-3">
            <span className="block text-sm text-[#F3F4F6]">Grid Columns</span>
            <div
              role="group"
              aria-label="Grid Columns"
              className="mt-2 grid grid-cols-5 gap-1"
            >
              {GRID_COLUMN_OPTIONS.map((opt) => {
                const active = gridColumns === opt.value;
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setGridColumns(opt.value)}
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

          <label className="mt-2 flex cursor-pointer items-center justify-between rounded px-3 py-2 text-sm text-[#F3F4F6] hover:bg-[#1B2B5C]">
            <span>Hide Hero Banner</span>
            <input
              type="checkbox"
              checked={hideHeroBanner}
              onChange={(e) => setHideHeroBanner(e.target.checked)}
              className="h-4 w-4 accent-[#FACC15]"
            />
          </label>

          <label className="mt-1 flex cursor-pointer items-center justify-between rounded px-3 py-2 text-sm text-[#F3F4F6] hover:bg-[#1B2B5C]">
            <span>Show Editor</span>
            <input
              type="checkbox"
              checked={showEditor}
              onChange={(e) => setShowEditor(e.target.checked)}
              className="h-4 w-4 accent-[#FACC15]"
            />
          </label>

          <label className="mt-1 flex cursor-pointer items-center justify-between rounded px-3 py-2 text-sm text-[#F3F4F6] hover:bg-[#1B2B5C]">
            <span>Show Prerequisites</span>
            <input
              type="checkbox"
              checked={showPrerequisites}
              onChange={(e) => setShowPrerequisites(e.target.checked)}
              className="h-4 w-4 accent-[#FACC15]"
            />
          </label>

          <label className="mt-1 flex cursor-pointer items-center justify-between rounded px-3 py-2 text-sm text-[#F3F4F6] hover:bg-[#1B2B5C]">
            <span>Show Card Images</span>
            <input
              type="checkbox"
              checked={showCardImages}
              onChange={(e) => setShowCardImages(e.target.checked)}
              className="h-4 w-4 accent-[#FACC15]"
            />
          </label>

          <label className="mt-1 flex cursor-pointer items-center justify-between rounded px-3 py-2 text-sm text-[#F3F4F6] hover:bg-[#1B2B5C]">
            <span>Show Overflow</span>
            <input
              type="checkbox"
              checked={showDescriptionOverflow}
              onChange={(e) => setShowDescriptionOverflow(e.target.checked)}
              className="h-4 w-4 accent-[#FACC15]"
            />
          </label>

          <label className="mt-1 flex cursor-pointer items-center justify-between rounded px-3 py-2 text-sm text-[#F3F4F6] hover:bg-[#1B2B5C]">
            <span>Show Build Ledger</span>
            <input
              type="checkbox"
              checked={showLedger}
              onChange={(e) => setShowLedger(e.target.checked)}
              className="h-4 w-4 accent-[#FACC15]"
            />
          </label>

          <label className="mt-1 flex cursor-pointer items-center justify-between rounded px-3 py-2 text-sm text-[#F3F4F6] hover:bg-[#1B2B5C]">
            <span>Quick-Add Ghost Cards</span>
            <input
              type="checkbox"
              checked={showQuickAdd}
              onChange={(e) => setShowQuickAdd(e.target.checked)}
              className="h-4 w-4 accent-[#FACC15]"
            />
          </label>

          <label className="mt-1 flex cursor-pointer items-center justify-between rounded px-3 py-2 text-sm text-[#F3F4F6] hover:bg-[#1B2B5C]">
            <span>Drag-and-Drop Card Reordering</span>
            <input
              type="checkbox"
              checked={showCardReorder}
              onChange={(e) => setShowCardReorder(e.target.checked)}
              className="h-4 w-4 accent-[#FACC15]"
            />
          </label>

          <div className="mt-2 border-t border-[#856414]/40 pt-2">
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#CA8A04]">
              Inline Editing Locks
            </p>
            <label className="flex cursor-pointer items-center justify-between rounded px-3 py-2 text-sm text-[#F3F4F6] hover:bg-[#1B2B5C]">
              <span>Lock Card Editing</span>
              <input
                type="checkbox"
                checked={lockCardEditing}
                onChange={(e) => setLockCardEditing(e.target.checked)}
                className="h-4 w-4 accent-[#FACC15]"
              />
            </label>
            <label className="mt-1 flex cursor-pointer items-center justify-between rounded px-3 py-2 text-sm text-[#F3F4F6] hover:bg-[#1B2B5C]">
              <span>Lock Chapter Editing</span>
              <input
                type="checkbox"
                checked={lockChapterEditing}
                onChange={(e) => setLockChapterEditing(e.target.checked)}
                className="h-4 w-4 accent-[#FACC15]"
              />
            </label>
            <label className="mt-1 flex cursor-pointer items-center justify-between rounded px-3 py-2 text-sm text-[#F3F4F6] hover:bg-[#1B2B5C]">
              <span>Lock Section Editing</span>
              <input
                type="checkbox"
                checked={lockSectionEditing}
                onChange={(e) => setLockSectionEditing(e.target.checked)}
                className="h-4 w-4 accent-[#FACC15]"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
