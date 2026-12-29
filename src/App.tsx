import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { CYOA_SECTIONS } from './data/sectionsCatalog';
import type { SectionId } from './types/cyoa';
import type { CompendiumFilters } from './utils/cyoaEngine';
import { readJson, StorageKeys, writeJson } from './utils/storage';
import { UiPreferencesProvider, useLayoutPreferences } from './components/UiPreferences';
import { CardImagesProvider, useCardImages } from './components/CardImagesProvider';
import { Header, type WorkspaceTab } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { SectionsHub } from './components/SectionsHub';
import {
  DifficultySectionPanel,
  EntrySectionPanel,
} from './components/SectionPanelView';
import { ScenarioPanel } from './components/ScenarioView';
import { FranchiseOriginsView } from './components/FranchiseOriginsView';

const CompendiumView = lazy(() =>
  import('./components/CompendiumView').then((m) => ({ default: m.CompendiumView }))
);
const PowersView = lazy(() =>
  import('./components/PowersView').then((m) => ({ default: m.PowersView }))
);
const SettingPanel = lazy(() =>
  import('./components/SettingView').then((m) => ({ default: m.SettingPanel }))
);
const BuildSummaryView = lazy(() =>
  import('./components/BuildSummaryView').then((m) => ({ default: m.BuildSummaryView }))
);

const CustomForgeView = lazy(() =>
  import('./components/CustomForgeView').then((m) => ({ default: m.CustomForgeView }))
);
const ExportSheetModal = lazy(() =>
  import('./components/ExportSheetModal').then((m) => ({ default: m.ExportSheetModal }))
);
const EditsBackupModal = lazy(() =>
  import('./components/EditsBackupModal').then((m) => ({ default: m.EditsBackupModal }))
);
const IdRegistryModal = lazy(() =>
  import('./components/IdRegistryModal').then((m) => ({ default: m.IdRegistryModal }))
);
import { BuildLedgerSidebar } from './components/BuildLedgerSidebar';
import { useCodexNotices, type NoticeState } from './hooks/useCodexNotices';
import {
  mergeLegacySidecarEdits,
  useBuildPersistence,
  type SidecarMergeReport,
} from './hooks/useBuildPersistence';
import { useEditsHistory } from './hooks/useEditsHistory';
import { useBuildHandlers } from './hooks/useBuildHandlers';

export { mergeLegacySidecarEdits };
export type { SidecarMergeReport };

interface AppShellProps {
  notice: NoticeState | null;
  setTransientNotice: (message: string) => void;
  setStickyNotice: (message: string) => void;
  dismissNotice: () => void;
}

type BuiltInSectionId = Exclude<SectionId, 'all'>;

const ALL_BUILTIN_SECTIONS: BuiltInSectionId[] = CYOA_SECTIONS.map((s) => s.id);
const VALID_BUILTIN_SET = new Set<string>(ALL_BUILTIN_SECTIONS);

interface PersistedOpenSections {
  openSections: BuiltInSectionId[];
  openCustomSectionIds: string[];
}

function loadPersistedOpenSections(): PersistedOpenSections {
  const fallback: PersistedOpenSections = {
    openSections: ['drawbacks'],
    openCustomSectionIds: [],
  };
  const raw = readJson(StorageKeys.OPEN_SECTIONS);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fallback;
  const obj = raw as Record<string, unknown>;
  const openSections = Array.isArray(obj.openSections)
    ? Array.from(
        new Set(
          obj.openSections.filter(
            (id): id is BuiltInSectionId => typeof id === 'string' && VALID_BUILTIN_SET.has(id)
          )
        )
      )
    : fallback.openSections;
  const openCustomSectionIds = Array.isArray(obj.openCustomSectionIds)
    ? Array.from(
        new Set(obj.openCustomSectionIds.filter((id): id is string => typeof id === 'string'))
      )
    : [];
  return { openSections, openCustomSectionIds };
}

function AppShell({
  notice,
  setTransientNotice,
  setStickyNotice,
  dismissNotice,
}: AppShellProps) {
  const { showLedger, showHeroBanner } = useLayoutPreferences();
  const { removeImage, rekeyImage } = useCardImages();
  const {
    buildState,
    setBuildState,
    buildStateRef,
    pendingConflict,
    resolveConflictMerge,
    resolveConflictKeep,
  } = useBuildPersistence({
    setTransientNotice,
    setStickyNotice,
  });
  const {
    editsSlice,
    canUndo,
    canRedo,
    handleUndo,
    handleRedo,
    deferDeleteImage,
  } = useEditsHistory({
    buildState,
    buildStateRef,
    setBuildState,
    setTransientNotice,
    onDeleteImage: removeImage,
  });
  const handlers = useBuildHandlers({
    buildState,
    setBuildState,
    setTransientNotice,
    onDeleteImage: deferDeleteImage,
    onRekeyImage: rekeyImage,
  });

  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceTab>('deck');
  const [openState, setOpenState] = useState<PersistedOpenSections>(loadPersistedOpenSections);
  const [expandOriginsInAll, setExpandOriginsInAll] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [idModalMode, setIdModalMode] = useState<'list' | 'editor' | null>(null);
  const [filters, setFilters] = useState<CompendiumFilters>(() => {
    const hasPerks = openState.openSections.includes('perks');
    const hasDrawbacks = openState.openSections.includes('drawbacks');
    return {
      searchQuery: '',
      selectedTag: 'All',
      selectionFilter: 'all',
      chapterFilter: 'All',
      polarityFilter:
        hasPerks && hasDrawbacks ? 'all' : hasPerks ? 'perks' : hasDrawbacks ? 'drawbacks' : 'all',
    };
  });

  useEffect(() => {
    writeJson(StorageKeys.OPEN_SECTIONS, openState);
  }, [openState]);

  const { openSections, openCustomSectionIds } = openState;
  const openSectionSet = useMemo(() => new Set(openSections), [openSections]);
  const isAllOpen = useMemo(
    () => ALL_BUILTIN_SECTIONS.every((id) => openSectionSet.has(id)),
    [openSectionSet]
  );
  const perksOpen = openSectionSet.has('perks');
  const drawbacksOpen = openSectionSet.has('drawbacks');
  const compendiumOpen = perksOpen || drawbacksOpen;

  const syncPolarityForOpenPair = (nextOpen: BuiltInSectionId[]) => {
    const hasPerks = nextOpen.includes('perks');
    const hasDrawbacks = nextOpen.includes('drawbacks');
    if (hasPerks && hasDrawbacks) {
      setFilters((prev) => ({ ...prev, polarityFilter: 'all', chapterFilter: 'All' }));
    } else if (hasPerks) {
      setFilters((prev) => ({ ...prev, polarityFilter: 'perks', chapterFilter: 'All' }));
    } else if (hasDrawbacks) {
      setFilters((prev) => ({ ...prev, polarityFilter: 'drawbacks', chapterFilter: 'All' }));
    }
  };

  const handleToggleSection = (section: BuiltInSectionId) => {
    setActiveWorkspace('deck');
    const exists = openState.openSections.includes(section);
    const nextSections = exists
      ? openState.openSections.filter((id) => id !== section)
      : [...openState.openSections, section];
    setOpenState((prev) => ({ ...prev, openSections: nextSections }));
    if (section === 'perks' || section === 'drawbacks') {
      syncPolarityForOpenPair(nextSections);
    }
  };

  const handleToggleAllSections = () => {
    setActiveWorkspace('deck');
    const allCurrentlyOpen = ALL_BUILTIN_SECTIONS.every((id) =>
      openState.openSections.includes(id)
    );
    const nextSections: BuiltInSectionId[] = allCurrentlyOpen
      ? ['drawbacks']
      : [...ALL_BUILTIN_SECTIONS];
    setOpenState((prev) => ({ ...prev, openSections: nextSections }));
    syncPolarityForOpenPair(nextSections);
  };

  const handleToggleCustomSection = (groupId: string) => {
    setActiveWorkspace('deck');
    setOpenState((prev) => {
      const exists = prev.openCustomSectionIds.includes(groupId);
      const nextCustom = exists
        ? prev.openCustomSectionIds.filter((id) => id !== groupId)
        : [...prev.openCustomSectionIds, groupId];
      return { ...prev, openCustomSectionIds: nextCustom };
    });
  };

  const ensureSectionOpen = (section: SectionId) => {
    setActiveWorkspace('deck');
    if (section === 'all') {
      setOpenState((prev) => ({ ...prev, openSections: [...ALL_BUILTIN_SECTIONS] }));
      syncPolarityForOpenPair([...ALL_BUILTIN_SECTIONS]);
      return;
    }
    const nextSections = openState.openSections.includes(section)
      ? openState.openSections
      : [...openState.openSections, section];
    setOpenState((prev) => ({ ...prev, openSections: nextSections }));
    if (section === 'perks' || section === 'drawbacks') {
      syncPolarityForOpenPair(nextSections);
    }
    window.requestAnimationFrame(() => {
      const el = document.getElementById(`section-anchor-${section}`);
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const {
    liveGroups,
    liveFranchises,
    mergedGroups,
    standaloneCustomGroups,
    metrics,
    activeOriginLabel,
    activeDifficulty,
  } = handlers;

  const openCustomHubGroups = buildState.customGroups.filter(
    (g) => g.isCustom && g.id.startsWith('custom-hub-') && openCustomSectionIds.includes(g.id)
  );
  const commonEntryProps = {
    state: buildState,
    groups: liveGroups,
    franchises: liveFranchises,
    onToggleEntry: handlers.handleToggleSectionEntry,
    onToggleCustomEntry: handlers.handleToggleSectionEntry,
    onDeleteCustomEntry: handlers.handleDeleteCustomSectionEntry,
    onChangeCustomInput: handlers.handleChangeCustomInput,
    onUpdateOverride: handlers.handleUpdateEntryOverride,
    onClearOverride: handlers.handleClearEntryOverride,
    onAddCustomSectionEntry: handlers.handleCreateCustomSectionEntry,
    onUpdateCustomSectionEntry: handlers.handleUpdateCustomSectionEntry,
  };

  return (
    <div className="min-h-screen bg-black text-[#F3F4F6] pb-16 lg:pb-0">
      <Header
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={setActiveWorkspace}
        onOpenExport={() => setExportOpen(true)}
        onOpenIdList={() => setIdModalMode('list')}
        onOpenIdEditor={() => setIdModalMode('editor')}
        onOpenEditsBackup={() => setBackupOpen(true)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={canUndo}
        canRedo={canRedo}
      />

      {activeWorkspace === 'deck' && showHeroBanner && (
        <HeroSection
          characterName={buildState.characterName}
          startingBudget={buildState.startingBudget}
          metrics={metrics}
          activeOriginLabel={activeOriginLabel}
          difficultyLabel={
            activeDifficulty
              ? `${activeDifficulty.title} · ${metrics.drawbackMultiplier}×`
              : 'Custom Pool'
          }
          franchiseCount={liveFranchises.length}
          onChangeCharacterName={handlers.handleChangeCharacterName}
          onChangeBudget={handlers.handleChangeBudget}
          onNavigateCharacter={() => ensureSectionOpen('character')}
        />
      )}

      {pendingConflict && (
        <div
          role="alert"
          className="mx-auto mt-4 max-w-[1440px] px-4 sm:px-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#FB923C]/80 bg-[#1B1308] px-4 py-3 text-xs text-[#FED7AA]">
            <span className="font-medium">{pendingConflict.message}</span>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={resolveConflictMerge}
                className="rounded border border-[#FACC15] bg-[#1B2B5C] px-3 py-1.5 font-semibold text-[#FACC15] hover:bg-[#1E3A8A]"
              >
                Merge Changes
              </button>
              <button
                type="button"
                onClick={resolveConflictKeep}
                className="rounded border border-[#856414] bg-black px-3 py-1.5 font-medium text-[#F3F4F6] hover:border-[#FACC15]"
              >
                Keep Current
              </button>
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="mx-auto mt-4 max-w-[1440px] px-4 sm:px-8"
        >
          <div className="flex items-start justify-between gap-3 rounded border border-[#FACC15]/70 bg-[#1B2B5C] px-4 py-2.5 text-xs font-medium text-[#FACC15]">
            <span>{notice.message}</span>
            <button
              type="button"
              onClick={dismissNotice}
              aria-label="Dismiss notice"
              className="shrink-0 rounded border border-[#FACC15]/50 px-1.5 leading-none hover:border-[#FACC15]"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div
            className={`space-y-8 ${
              showLedger ? 'lg:col-span-8 xl:col-span-9' : 'lg:col-span-12'
            }`}
          >
            {activeWorkspace === 'deck' && (
              <Suspense
                fallback={
                  <div className="rounded-md border border-[#856414]/60 bg-[#060910] p-8 text-center text-xs text-[#CBD5E1]">
                    Loading section...
                  </div>
                }
              >
                <SectionsHub
                  openSections={openSections}
                  openCustomSectionIds={openCustomSectionIds}
                  state={buildState}
                  onToggleSection={handleToggleSection}
                  onToggleAllSections={handleToggleAllSections}
                  onToggleCustomSection={handleToggleCustomSection}
                  onUpdateOverride={handlers.handleUpdateEntryOverride}
                  onAddCustomGroup={handlers.handleAddCustomGroup}
                />

                {openCustomHubGroups.map((customGroup) => (
                  <div
                    key={customGroup.id}
                    id={`section-anchor-${customGroup.id}`}
                    className="scroll-mt-20"
                  >
                    <CompendiumView
                      groups={[customGroup]}
                      franchises={liveFranchises}
                      state={buildState}
                      filters={{
                        searchQuery: '',
                        selectedTag: 'All',
                        selectionFilter: 'all',
                        chapterFilter: 'All',
                        polarityFilter: 'all',
                      }}
                      onUpdateFilters={() => {}}
                      onToggleOption={handlers.handleToggleOption}
                      onTogglePower={handlers.handleTogglePower}
                      onChangeRank={handlers.handleChangeRank}
                      onChangeCustomInput={handlers.handleChangeCustomInput}
                      onUpdateOverride={handlers.handleUpdateEntryOverride}
                      onClearOverride={handlers.handleClearEntryOverride}
                      onAddCustomOption={handlers.handleAddCustomOption}
                      onAddCustomGroup={handlers.handleAddCustomGroup}
                      onMoveCustomOptionsToGroup={handlers.handleMoveCustomOptionsToGroup}
                      onMoveCustomOptionsToPowers={handlers.handleMoveCustomOptionsToPowers}
                      onMoveCustomPowersToCompendium={handlers.handleMoveCustomPowersToCompendium}
                      onMoveCustomPowersToCategory={handlers.handleMoveCustomPowersToCategory}
                      onNotice={setTransientNotice}
                    />
                  </div>
                ))}

                {openSectionSet.has('meta') && (
                  <div id="section-anchor-meta" className="scroll-mt-20">
                    <EntrySectionPanel
                      section="meta"
                      eyebrow="Meta · Continuity & Knowledge"
                      title="Meta"
                      subtitle="Who will be affected by the choices and their knowledge about it?"
                      {...commonEntryProps}
                    />
                  </div>
                )}

                {openSectionSet.has('difficulty') && (
                  <div id="section-anchor-difficulty" className="scroll-mt-20">
                    <DifficultySectionPanel
                      state={buildState}
                      groups={liveGroups}
                      franchises={liveFranchises}
                      onSelectDifficulty={handlers.handleSelectDifficulty}
                      onToggleCustomEntry={handlers.handleToggleSectionEntry}
                      onDeleteCustomEntry={handlers.handleDeleteCustomSectionEntry}
                      onUpdateOverride={handlers.handleUpdateEntryOverride}
                      onClearOverride={handlers.handleClearEntryOverride}
                      onAddCustomSectionEntry={handlers.handleCreateCustomSectionEntry}
                      onUpdateCustomSectionEntry={handlers.handleUpdateCustomSectionEntry}
                    />
                  </div>
                )}

                {openSectionSet.has('scenario') && (
                  <div id="section-anchor-scenario" className="scroll-mt-20">
                    <ScenarioPanel
                      state={buildState}
                      groups={liveGroups}
                      franchises={liveFranchises}
                      onSelectScenario={handlers.handleSelectScenario}
                      onToggleCustomEntry={handlers.handleToggleSectionEntry}
                      onDeleteCustomEntry={handlers.handleDeleteCustomSectionEntry}
                      onUpdateOverride={handlers.handleUpdateEntryOverride}
                      onClearOverride={handlers.handleClearEntryOverride}
                      onAddCustomSectionEntry={handlers.handleCreateCustomSectionEntry}
                      onUpdateCustomSectionEntry={handlers.handleUpdateCustomSectionEntry}
                    />
                  </div>
                )}

                {openSectionSet.has('character') && (
                  <div id="section-anchor-character" className="scroll-mt-20 space-y-6">
                    <EntrySectionPanel
                      section="character"
                      eyebrow="Character · Identity & Physiology"
                      title="Character"
                      subtitle="Who you will be."
                      {...commonEntryProps}
                    />

                    {isAllOpen && !expandOriginsInAll ? (
                      <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-[#CA8A04] bg-[#060910] p-5">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
                            {`Franchise Origins Atlas · ${liveFranchises.length} Worlds`}
                          </p>
                          <h3 className="font-display mt-1 text-2xl font-semibold text-[#FACC15]">
                            {activeOriginLabel ?? 'Choose a Franchise Origin'}
                          </h3>
                          <p className="mt-1 text-xs text-[#CBD5E1]">
                            {`Select your origin from ${liveFranchises.reduce((n, f) => n + f.origins.length, 0)} origins across ${liveFranchises.length} franchises.`}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setExpandOriginsInAll(true)}
                            className="rounded border border-[#856414] bg-black px-3.5 py-2 text-xs font-medium text-[#EAB308] hover:border-[#FACC15]"
                          >
                            Expand Inline
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenState((prev) => ({
                                ...prev,
                                openSections: ['character'],
                              }));
                            }}
                            className="rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-2 text-xs font-semibold text-[#FACC15] hover:bg-[#1E3A8A]"
                          >
                            Focus Character Section
                          </button>
                        </div>
                      </div>
                    ) : (
                      <FranchiseOriginsView
                        franchises={liveFranchises}
                        state={buildState}
                        groups={liveGroups}
                        onSelectOrigin={(originId) => handlers.handleSelectOrigin(originId)}
                        onUpdateOverride={handlers.handleUpdateEntryOverride}
                        onClearOverride={handlers.handleClearEntryOverride}
                        onAddCustomSectionEntry={handlers.handleCreateCustomSectionEntry}
                        onDeleteCustomEntry={handlers.handleDeleteCustomSectionEntry}
                      />
                    )}
                  </div>
                )}

                {compendiumOpen && (
                  <div
                    id={perksOpen ? 'section-anchor-perks' : 'section-anchor-drawbacks'}
                    className="scroll-mt-20"
                  >
                    {perksOpen && drawbacksOpen && (
                      <div id="section-anchor-drawbacks" className="scroll-mt-20" />
                    )}
                    <CompendiumView
                      groups={liveGroups}
                      franchises={liveFranchises}
                      state={buildState}
                      filters={filters}
                      headingOverride={
                        perksOpen && !drawbacksOpen
                          ? {
                              sectionId: 'perks',
                              eyebrow: 'Perks · Chapter Traits That Cost CP',
                              title: 'Perks',
                              subtitle: 'Things that help you and cost points.',
                            }
                          : drawbacksOpen && !perksOpen
                          ? {
                              sectionId: 'drawbacks',
                              eyebrow: 'Drawbacks & Drawbacks Meta · Complications That Grant CP',
                              title: 'Drawbacks',
                              subtitle: 'Things that harm you but give you points.',
                            }
                          : undefined
                      }
                      onUpdateFilters={(next) =>
                        setFilters((prev) => ({ ...prev, ...next }))
                      }
                      onToggleOption={handlers.handleToggleOption}
                      onTogglePower={handlers.handleTogglePower}
                      onChangeRank={handlers.handleChangeRank}
                      onChangeCustomInput={handlers.handleChangeCustomInput}
                      onUpdateOverride={handlers.handleUpdateEntryOverride}
                      onClearOverride={handlers.handleClearEntryOverride}
                      onAddCustomOption={handlers.handleAddCustomOption}
                      onAddCustomGroup={handlers.handleAddCustomGroup}
                      onMoveCustomOptionsToGroup={handlers.handleMoveCustomOptionsToGroup}
                      onMoveCustomOptionsToPowers={handlers.handleMoveCustomOptionsToPowers}
                      onMoveCustomPowersToCompendium={handlers.handleMoveCustomPowersToCompendium}
                      onMoveCustomPowersToCategory={handlers.handleMoveCustomPowersToCategory}
                      onNotice={setTransientNotice}
                    />
                  </div>
                )}

                {openSectionSet.has('powers-origin') && (
                  <div id="section-anchor-powers-origin" className="scroll-mt-20">
                    <EntrySectionPanel
                      section="powers-origin"
                      eyebrow="Powers Origin · Source Conduit"
                      title="Powers Origin"
                      subtitle="What is giving you your powers?"
                      {...commonEntryProps}
                    />
                  </div>
                )}

                {openSectionSet.has('powers') && (
                  <div id="section-anchor-powers" className="scroll-mt-20">
                    <PowersView
                      groups={liveGroups}
                      franchises={liveFranchises}
                      state={buildState}
                      onTogglePower={handlers.handleTogglePower}
                      onToggleOption={handlers.handleToggleOption}
                      onChangeRank={handlers.handleChangeRank}
                      onChangeCustomInput={handlers.handleChangeCustomInput}
                      onToggleCustomEntry={handlers.handleToggleSectionEntry}
                      onDeleteCustomEntry={handlers.handleDeleteCustomSectionEntry}
                      onUpdateOverride={handlers.handleUpdateEntryOverride}
                      onClearOverride={handlers.handleClearEntryOverride}
                      onAddCustomSectionEntry={handlers.handleCreateCustomSectionEntry}
                      onUpdateCustomSectionEntry={handlers.handleUpdateCustomSectionEntry}
                      onMoveCustomPowersToCategory={handlers.handleMoveCustomPowersToCategory}
                      onMoveCustomOptionsToPowers={handlers.handleMoveCustomOptionsToPowers}
                      onMoveCustomPowersToCompendium={handlers.handleMoveCustomPowersToCompendium}
                      onMoveCustomOptionsToGroup={handlers.handleMoveCustomOptionsToGroup}
                      onNotice={setTransientNotice}
                    />
                  </div>
                )}

                {openSectionSet.has('skills') && (
                  <div id="section-anchor-skills" className="scroll-mt-20">
                    <EntrySectionPanel
                      section="skills"
                      eyebrow="Skills · Neural Matrix Imprints"
                      title="Skills"
                      subtitle="Skills that you can have uploaded to your brain like the Matrix."
                      {...commonEntryProps}
                    />
                  </div>
                )}

                {openSectionSet.has('items') && (
                  <div id="section-anchor-items" className="scroll-mt-20">
                    <EntrySectionPanel
                      section="items"
                      eyebrow="Items · Equipment & Regalia"
                      title="Items"
                      subtitle="Costume and Items."
                      {...commonEntryProps}
                    />
                  </div>
                )}

                {openSectionSet.has('companions') && (
                  <div id="section-anchor-companions" className="scroll-mt-20">
                    <EntrySectionPanel
                      section="companions"
                      eyebrow="Companions · Allies & Entourage"
                      title="Companions"
                      subtitle="Companions."
                      {...commonEntryProps}
                    />
                  </div>
                )}

                {openSectionSet.has('missions') && (
                  <div id="section-anchor-missions" className="scroll-mt-20">
                    <EntrySectionPanel
                      section="missions"
                      eyebrow="Missions · Optional Challenges"
                      title="Missions"
                      subtitle="Those are challenges you can take to make your story more interesting if you want."
                      {...commonEntryProps}
                    />
                  </div>
                )}

                {openSectionSet.has('setting') && (
                  <div id="section-anchor-setting" className="scroll-mt-20">
                    <SettingPanel
                      state={buildState}
                      groups={liveGroups}
                      franchises={liveFranchises}
                      activeOriginLabel={activeOriginLabel}
                      onToggleSettingModifier={handlers.handleToggleSettingModifier}
                      onToggleCustomEntry={handlers.handleToggleSectionEntry}
                      onDeleteCustomEntry={handlers.handleDeleteCustomSectionEntry}
                      onOpenCharacterOrigins={() => ensureSectionOpen('character')}
                      onUpdateOverride={handlers.handleUpdateEntryOverride}
                      onClearOverride={handlers.handleClearEntryOverride}
                      onAddCustomSectionEntry={handlers.handleCreateCustomSectionEntry}
                      onUpdateCustomSectionEntry={handlers.handleUpdateCustomSectionEntry}
                    />
                  </div>
                )}

                {openSections.length === 0 && openCustomHubGroups.length === 0 && (
                  <div className="rounded-md border border-[#856414]/60 bg-[#060910] p-8 text-center">
                    <p className="font-display text-xl font-semibold text-[#FACC15]">
                      No sections open
                    </p>
                    <p className="mt-1 text-xs text-[#CBD5E1]">
                      Click any section tile above (or ALL) to open one or more sections together.
                    </p>
                  </div>
                )}
              </Suspense>
            )}

            {activeWorkspace === 'forge' && (
              <Suspense
                fallback={
                  <div className="rounded-md border border-[#856414]/60 bg-[#060910] p-8 text-center text-xs text-[#CBD5E1]">
                    Loading Custom Forge...
                  </div>
                }
              >
                <CustomForgeView
                  baseGroups={mergedGroups}
                  customGroups={standaloneCustomGroups}
                  customSectionEntries={buildState.customSectionEntries}
                  onAddCustomOption={handlers.handleAddCustomOption}
                  onAddCustomGroup={handlers.handleAddCustomGroup}
                  onRemoveCustomGroup={handlers.handleRemoveCustomGroup}
                  onUpdateCustomOption={handlers.handleUpdateCustomOption}
                  onDeleteCustomOption={handlers.handleDeleteCustomOption}
                  onCreateCustomSectionEntry={handlers.handleCreateCustomSectionEntry}
                  onUpdateCustomSectionEntry={handlers.handleUpdateCustomSectionEntry}
                  onDeleteCustomSectionEntry={handlers.handleDeleteCustomSectionEntry}
                  onMoveCustomOption={handlers.handleMoveCustomOption}
                  onMoveCustomSectionEntry={handlers.handleMoveCustomSectionEntry}
                />
              </Suspense>
            )}

            {activeWorkspace === 'summary' && (
              <Suspense
                fallback={
                  <div className="rounded-md border border-[#856414]/60 bg-[#060910] p-8 text-center text-xs text-[#CBD5E1]">
                    Loading Build Summary...
                  </div>
                }
              >
                <BuildSummaryView
                  state={buildState}
                  groups={liveGroups}
                  franchises={liveFranchises}
                  metrics={metrics}
                  onRemoveOption={handlers.handleToggleOption}
                  onRemovePower={handlers.handleTogglePower}
                  onRemoveSettingModifier={handlers.handleToggleSettingModifier}
                  onRemoveSectionEntry={handlers.handleToggleSectionEntry}
                  onClearPowersOrigin={handlers.handleClearPowersOrigin}
                  onClearOrigin={(originId) => handlers.handleSelectOrigin(originId ?? null)}
                  onClearScenario={() => handlers.handleSelectScenario(null)}
                  onOpenExport={() => setExportOpen(true)}
                  onNavigateSection={ensureSectionOpen}
                />
              </Suspense>
            )}
          </div>

          {showLedger && (
            <div className="hidden lg:block lg:col-span-4 xl:col-span-3">
              <div className="sticky top-6">
                <BuildLedgerSidebar
                  state={buildState}
                  groups={liveGroups}
                  franchises={liveFranchises}
                  metrics={metrics}
                  onRemoveOption={handlers.handleToggleOption}
                  onRemovePower={handlers.handleTogglePower}
                  onRemoveSettingModifier={handlers.handleToggleSettingModifier}
                  onRemoveSectionEntry={handlers.handleToggleSectionEntry}
                  onClearPowersOrigin={handlers.handleClearPowersOrigin}
                  onClearOrigin={(originId) => handlers.handleSelectOrigin(originId ?? null)}
                  onClearScenario={() => handlers.handleSelectScenario(null)}
                  onResetBuild={handlers.handleResetBuild}
                  onOpenExport={() => setExportOpen(true)}
                  onOpenDifficulty={() => ensureSectionOpen('difficulty')}
                  onOpenScenario={() => ensureSectionOpen('scenario')}
                  onOpenCharacter={() => ensureSectionOpen('character')}
                  onOpenPowersOrigin={() => ensureSectionOpen('powers-origin')}
                  onOpenSummary={() => setActiveWorkspace('summary')}
                />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Compact mobile bottom summary strip (< 15% viewport height) */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex h-14 items-center justify-between border-t border-[#856414] bg-[#05070C] px-4 lg:hidden">
        <div className="flex items-center gap-3 text-xs">
          <span
            className={`font-mono font-semibold ${
              metrics.remainingCP < 0 ? 'text-[#FB923C]' : 'text-[#FACC15]'
            }`}
          >
            {metrics.remainingCP} CP
          </span>
          <span aria-hidden="true" className="text-[#856414]">
            ·
          </span>
          <span className="text-[#CBD5E1]">
            {metrics.selectedCount} {metrics.selectedCount === 1 ? 'selection' : 'selections'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveWorkspace('summary')}
            className="rounded border border-[#CA8A04] bg-black px-3 py-1.5 text-xs font-medium text-[#FACC15]"
          >
            Summary
          </button>
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="rounded border border-[#FACC15] bg-[#1B2B5C] px-3 py-1.5 text-xs font-semibold text-[#FACC15]"
          >
            Export
          </button>
        </div>
      </div>

      <Suspense fallback={null}>
        {exportOpen && (
          <ExportSheetModal
            isOpen={exportOpen}
            state={buildState}
            groups={liveGroups}
            franchises={liveFranchises}
            onClose={() => setExportOpen(false)}
            onImportState={handlers.handleImportBuildState}
          />
        )}

        {backupOpen && (
          <EditsBackupModal
            isOpen={backupOpen}
            slice={editsSlice}
            buildState={buildState}
            onImport={handlers.handleImportEditsSlice}
            onApplyBackup={handlers.handleApplyBackupState}
            onClose={() => setBackupOpen(false)}
          />
        )}

        {idModalMode !== null && (
          <IdRegistryModal
            isOpen={idModalMode !== null}
            mode={idModalMode}
            state={buildState}
            groups={liveGroups}
            franchises={liveFranchises}
            onClose={() => setIdModalMode(null)}
            onRenameCustomSectionEntry={handlers.handleRenameCustomSectionEntry}
            onRenameCustomOption={handlers.handleRenameCustomOption}
          />
        )}
      </Suspense>
    </div>
  );
}

export default function App() {
  const { notice, setTransientNotice, setStickyNotice, dismissNotice } = useCodexNotices();
  const handleImageNotice = useCallback(
    (message: string, sticky = false) => {
      if (sticky) setStickyNotice(message);
      else setTransientNotice(message);
    },
    [setStickyNotice, setTransientNotice]
  );

  return (
    <UiPreferencesProvider>
      <CardImagesProvider onNotice={handleImageNotice}>
        <AppShell
          notice={notice}
          setTransientNotice={setTransientNotice}
          setStickyNotice={setStickyNotice}
          dismissNotice={dismissNotice}
        />
      </CardImagesProvider>
    </UiPreferencesProvider>
  );
}
