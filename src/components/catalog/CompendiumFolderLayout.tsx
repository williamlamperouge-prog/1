import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Folder, FolderOpen } from 'lucide-react';
import type { CyoaGroup, EntryOverride } from '../../types/cyoa';
import {
  chapterOverrideKey,
  groupOverrideKey,
  resolveSectionHeader,
} from '../../utils/sectionLayout';
import { InlineEditField } from '../InlineEditField';
import { InsertSectionStrip } from '../InsertSectionStrip';

/** Placeholder height keeps the page from jumping while group content is deferred. */
const LAZY_PLACEHOLDER_HEIGHT = 320;

function isInteractiveChild(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('input, textarea, select, button'));
}

/**
 * Defers mounting expensive children until the placeholder scrolls near the viewport.
 * Mounts once and stays mounted, so scroll-back never re-mounts or flickers.
 */
export function LazyMount({
  children,
  minHeight = LAZY_PLACEHOLDER_HEIGHT,
}: {
  children: React.ReactNode;
  minHeight?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="codex-section-cv" style={visible ? undefined : { minHeight }}>
      {visible ? children : null}
    </div>
  );
}

interface CompendiumFolderLayoutProps {
  groups: CyoaGroup[];
  entryOverrides?: Record<string, EntryOverride>;
  isFolderOpen: (key: string, defaultOpen: boolean) => boolean;
  onToggleFolder: (key: string, defaultOpen?: boolean) => void;
  onUpdateOverride: (entryId: string, patch: Partial<EntryOverride>) => void;
  onInsertSection?: (chapter: CyoaGroup['chapter'], afterGroupId?: string) => void;
  renderGroupBody: (group: CyoaGroup) => React.ReactNode;
}

/**
 * Side-by-side collapsible chapter folders: each chapter is a folder arranged
 * in a responsive multi-column grid, and the groups inside it are nested
 * collapsible subfolders. Open/closed state persists to localStorage.
 */
export const CompendiumFolderLayout: React.FC<CompendiumFolderLayoutProps> = ({
  groups,
  entryOverrides,
  isFolderOpen,
  onToggleFolder,
  onUpdateOverride,
  onInsertSection,
  renderGroupBody,
}) => {
  const chapters = useMemo(() => {
    const byChapter = new Map<CyoaGroup['chapter'], CyoaGroup[]>();
    for (const group of groups) {
      const list = byChapter.get(group.chapter) ?? [];
      list.push(group);
      byChapter.set(group.chapter, list);
    }
    return [...byChapter.entries()];
  }, [groups]);

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 xl:grid-cols-3">
      {chapters.map(([chapter, chapterGroups]) => {
        const chapterKey = `chapter:${chapter}`;
        const chapterOpen = isFolderOpen(chapterKey, true);
        const chapterOvKey = chapterOverrideKey(chapter);
        const chapterResolved = resolveSectionHeader(entryOverrides, chapterOvKey, {
          eyebrow: '',
          title: chapter,
          subtitle: '',
        });
        const entryCount = chapterGroups.reduce(
          (sum, g) => sum + g.options.length,
          0
        );
        return (
          <section
            key={chapter}
            aria-label={`${chapterResolved.title} folder`}
            className="rounded-md border border-[#856414] bg-[#060910]"
          >
            <div
              role="button"
              tabIndex={0}
              onClick={(e) => {
                if (isInteractiveChild(e.target)) return;
                onToggleFolder(chapterKey, true);
              }}
              onKeyDown={(e) => {
                if (isInteractiveChild(e.target)) return;
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleFolder(chapterKey, true);
                }
              }}
              aria-expanded={chapterOpen}
              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-4 py-3 text-left hover:bg-[#0B1226]"
            >
              <span className="flex min-w-0 items-center gap-2">
                {chapterOpen ? (
                  <FolderOpen className="h-4 w-4 shrink-0 text-[#FACC15]" aria-hidden="true" />
                ) : (
                  <Folder className="h-4 w-4 shrink-0 text-[#CA8A04]" aria-hidden="true" />
                )}
                <span className="font-display truncate text-lg font-semibold text-[#FACC15]">
                  <InlineEditField
                    testId={`edit-chapter-title-${chapter}`}
                    editScope="chapter"
                    value={chapterResolved.title}
                    fieldLabel="Chapter Name"
                    mode="text"
                    inputClassName="font-display text-base font-semibold text-[#FACC15]"
                    onCommit={(nextVal) => onUpdateOverride(chapterOvKey, { title: nextVal })}
                  />
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className="font-mono text-[11px] text-[#CA8A04]">
                  {chapterGroups.length} · {entryCount}
                </span>
                {chapterOpen ? (
                  <ChevronDown className="h-4 w-4 text-[#CA8A04]" aria-hidden="true" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-[#CA8A04]" aria-hidden="true" />
                )}
              </span>
            </div>

            {chapterOpen && (
              <div className="space-y-1.5 border-t border-[#856414]/40 p-3">
                {chapterGroups.map((group) => {
                  const groupKey = `group:${group.id}`;
                  const groupOpen = isFolderOpen(groupKey, false);
                  const grpOvKey = groupOverrideKey(group.id);
                  const grpResolved = resolveSectionHeader(entryOverrides, grpOvKey, {
                    eyebrow: chapterResolved.title,
                    title: group.title,
                    subtitle: group.subtitle,
                  });
                  return (
                    <React.Fragment key={group.id}>
                      <div
                        id={group.id}
                        className="rounded border border-[#856414]/60 bg-black"
                      >
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            if (isInteractiveChild(e.target)) return;
                            onToggleFolder(groupKey);
                          }}
                          onKeyDown={(e) => {
                            if (isInteractiveChild(e.target)) return;
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onToggleFolder(groupKey);
                            }
                          }}
                          aria-expanded={groupOpen}
                          className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left hover:bg-[#0B1226]"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            {groupOpen ? (
                              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#CA8A04]" aria-hidden="true" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#CA8A04]" aria-hidden="true" />
                            )}
                            <span className="truncate text-sm font-medium text-[#FACC15]">
                              <span className="mr-1">{group.number}.</span>
                              <InlineEditField
                                testId={`edit-folder-group-title-${group.id}`}
                                editScope="chapter"
                                value={grpResolved.title}
                                fieldLabel="Group Title"
                                mode="text"
                                inputClassName="text-sm font-medium text-[#FACC15]"
                                onCommit={(nextVal) =>
                                  onUpdateOverride(grpOvKey, { title: nextVal })
                                }
                              />
                            </span>
                          </span>
                          <span className="shrink-0 font-mono text-[11px] text-[#CA8A04]">
                            {group.options.length}
                          </span>
                        </div>
                        {groupOpen && (
                          <div className="space-y-4 border-t border-[#856414]/30 p-3">
                            <div className="text-xs text-[#CBD5E1]">
                              <InlineEditField
                                testId={`edit-folder-group-subtitle-${group.id}`}
                                editScope="chapter"
                                value={grpResolved.subtitle}
                                fieldLabel="Group Subtitle"
                                mode="textarea"
                                allowEmpty
                                block
                                onCommit={(nextVal) =>
                                  onUpdateOverride(grpOvKey, { description: nextVal })
                                }
                              />
                            </div>
                            <LazyMount minHeight={240}>
                              {renderGroupBody(group)}
                            </LazyMount>
                          </div>
                        )}
                      </div>
                      {onInsertSection && (
                        <InsertSectionStrip
                          ariaLabel={`Insert a section after ${grpResolved.title} in ${chapterResolved.title}`}
                          label="Insert section here"
                          onInsert={() => onInsertSection(chapter, group.id)}
                        />
                      )}
                    </React.Fragment>
                  );
                })}
                {onInsertSection && chapterGroups.length === 0 && (
                  <InsertSectionStrip
                    ariaLabel={`Insert a section in ${chapterResolved.title}`}
                    label="Insert section here"
                    alwaysVisible
                    onInsert={() => onInsertSection(chapter)}
                  />
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};
