import React, { useEffect, useRef, useState } from 'react';
import { Settings, X } from 'lucide-react';
import { useUiPreferences } from './UiPreferences';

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
  const {
    textScale,
    showEditor,
    showPrerequisites,
    showLedger,
    showQuickAdd,
    showCardReorder,
    setTextScale,
    setShowEditor,
    setShowPrerequisites,
    setShowLedger,
    setShowQuickAdd,
    setShowCardReorder,
  } = useUiPreferences();

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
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
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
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
          role="menu"
          aria-label="Settings"
          className="absolute left-0 top-full z-50 mt-2 w-72 rounded-md border border-[#CA8A04] bg-[#060910] p-3 shadow-2xl"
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

          <label className="mt-3 flex cursor-pointer items-center justify-between rounded px-3 py-2 text-sm text-[#F3F4F6] hover:bg-[#1B2B5C]">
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
        </div>
      )}
    </div>
  );
};
