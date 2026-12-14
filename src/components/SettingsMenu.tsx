import React, { useEffect, useRef, useState } from 'react';
import { Settings, List, Type, Eye, EyeOff } from 'lucide-react';
import type { UiPrefs } from './UiPrefsContext';

interface SettingsMenuProps {
  uiPrefs: UiPrefs;
  onChangeUiPrefs: (patch: Partial<UiPrefs>) => void;
  onOpenIdList: () => void;
}

export const SettingsMenu: React.FC<SettingsMenuProps> = ({
  uiPrefs,
  onChangeUiPrefs,
  onOpenIdList,
}) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Settings"
        data-testid="settings-menu-button"
        className="inline-flex items-center gap-1.5 rounded border border-[#856414] bg-black px-2.5 py-2 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#FACC15] hover:text-[#FACC15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15]"
      >
        <Settings className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Settings</span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Settings"
          className="absolute left-0 top-full z-50 mt-2 w-72 rounded-md border border-[#CA8A04] bg-[#060910] p-4 shadow-xl shadow-black/60"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-[#CA8A04]">
            Settings
          </p>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onOpenIdList();
              setOpen(false);
            }}
            className="mt-3 flex w-full items-center gap-2 rounded border border-[#856414] bg-black px-3 py-2 text-xs font-medium text-[#F3F4F6] hover:border-[#FACC15] hover:text-[#FACC15]"
          >
            <List className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ID / Name List</span>
          </button>

          <div className="mt-4">
            <label
              htmlFor="ui-text-scale"
              className="flex items-center gap-2 text-xs font-medium text-[#CBD5E1]"
            >
              <Type className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Text Scaling</span>
              <span className="ml-auto font-mono text-[#FACC15]">
                {uiPrefs.textScale}%
              </span>
            </label>
            <input
              id="ui-text-scale"
              type="range"
              min={80}
              max={140}
              step={5}
              value={uiPrefs.textScale}
              onChange={(e) => onChangeUiPrefs({ textScale: Number(e.target.value) })}
              className="mt-2 w-full accent-[#FACC15]"
            />
          </div>

          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={uiPrefs.editorVisible}
            onClick={() => onChangeUiPrefs({ editorVisible: !uiPrefs.editorVisible })}
            className="mt-4 flex w-full items-center gap-2 rounded border border-[#856414] bg-black px-3 py-2 text-xs font-medium text-[#F3F4F6] hover:border-[#FACC15] hover:text-[#FACC15]"
          >
            {uiPrefs.editorVisible ? (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{uiPrefs.editorVisible ? 'Hide Editor' : 'Show Editor'}</span>
          </button>

          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={uiPrefs.prereqsVisible}
            onClick={() => onChangeUiPrefs({ prereqsVisible: !uiPrefs.prereqsVisible })}
            className="mt-2 flex w-full items-center gap-2 rounded border border-[#856414] bg-black px-3 py-2 text-xs font-medium text-[#F3F4F6] hover:border-[#FACC15] hover:text-[#FACC15]"
          >
            {uiPrefs.prereqsVisible ? (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {uiPrefs.prereqsVisible ? 'Hide Prerequisites' : 'Show Prerequisites'}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
