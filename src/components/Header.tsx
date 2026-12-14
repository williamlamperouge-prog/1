import React from 'react';
import { SettingsMenu } from './SettingsMenu';
import type { UiPrefs } from './UiPrefsContext';

export type WorkspaceTab = 'deck' | 'forge' | 'summary';

interface HeaderProps {
  activeWorkspace: WorkspaceTab;
  onSelectWorkspace: (tab: WorkspaceTab) => void;
  onOpenExport: () => void;
  uiPrefs: UiPrefs;
  onChangeUiPrefs: (patch: Partial<UiPrefs>) => void;
  onOpenIdList: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeWorkspace,
  onSelectWorkspace,
  onOpenExport,
  uiPrefs,
  onChangeUiPrefs,
  onOpenIdList,
}) => {
  const navItems: { id: WorkspaceTab; label: string; shortLabel: string }[] = [
    { id: 'deck', label: 'CYOA Sections', shortLabel: 'Sections' },
    { id: 'forge', label: 'Custom Forge', shortLabel: 'Forge' },
    { id: 'summary', label: 'Build Summary', shortLabel: 'Summary' },
  ];

  return (
    <header className="border-b border-[#856414]/60 bg-[#05070C]">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <SettingsMenu
            uiPrefs={uiPrefs}
            onChangeUiPrefs={onChangeUiPrefs}
            onOpenIdList={onOpenIdList}
          />
          <button
            type="button"
            onClick={() => onSelectWorkspace('deck')}
            className="font-display truncate text-2xl font-semibold tracking-wide text-[#FACC15] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FACC15]"
          >
            Multiverse Codex
          </button>
        </div>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#CBD5E1]"
        >
          {navItems.map((item) => {
            const isActive = activeWorkspace === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectWorkspace(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FACC15] ${
                  isActive
                    ? 'border-[#FACC15] text-[#FACC15]'
                    : 'border-transparent hover:border-[#CA8A04]/50 hover:text-[#F3F4F6]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenExport}
            className="rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-2 text-xs font-semibold tracking-wide text-[#FACC15] transition-colors duration-150 hover:bg-[#1E3A8A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15]"
          >
            Export Sheet
          </button>
        </div>
      </div>

      {/* Mobile compact navigation row */}
      <nav
        aria-label="Mobile navigation"
        className="grid grid-cols-3 md:hidden border-t border-[#856414]/40 px-2 py-2 text-xs font-medium text-[#CBD5E1]"
      >
        {navItems.map((item) => {
          const isActive = activeWorkspace === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectWorkspace(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`whitespace-nowrap text-center py-1 border-b-2 transition-colors ${
                isActive
                  ? 'border-[#FACC15] text-[#FACC15]'
                  : 'border-transparent text-[#CBD5E1]'
              }`}
            >
              {item.shortLabel}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
