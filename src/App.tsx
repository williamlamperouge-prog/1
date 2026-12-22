import { useCallback, useState } from 'react';
import { FRANCHISE_ORIGINS } from './data/franchiseOrigins';
import type { SectionId } from './types/cyoa';
import type { CompendiumFilters } from './utils/cyoaEngine';
import { UiPreferencesProvider, useUiPreferences } from './components/UiPreferences';
import { CardImagesProvider, useCardImages } from './components/CardImagesProvider';
import { IdRegistryModal } from './components/IdRegistryModal';
import { Header, type WorkspaceTab } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { SectionsHub } from './components/SectionsHub';
import {
  DifficultySectionPanel,
  EntrySectionPanel,
} from './components/SectionPanelView';
import { CompendiumView } from './components/CompendiumView';
import { PowersView } from './components/PowersView';
import { ScenarioPanel } from './components/ScenarioView';
import { SettingPanel } from './components/SettingView';
import { FranchiseOriginsView } from './components/FranchiseOriginsView';
import { CustomForgeView } from './components/CustomForgeView';
import { BuildSummaryView } from './components/BuildSummaryView';
import { BuildLedgerSidebar } from './components/BuildLedgerSidebar';
import { ExportSheetModal } from './components/ExportSheetModal';
import { EditsBackupModal } from './components/EditsBackupModal';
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

function AppShell({
  notice,
  setTransientNotice,
  setStickyNotice,
  dismissNotice,
}: AppShellProps) {
  const { showLedger, hideHeroBanner } = useUiPreferences();
  const { removeImage, rekeyImage } = useCardImages();
  const { buildState, setBuildState, buildStateRef } = useBuildPersistence({
    setTransientNotice,
    setStickyNotice,
  });
  const { editsSlice, canUndo, canRedo, handleUndo, handleRedo } = useEditsHistory({
    buildState,
    buildStateRef,
    setBuildState,
    setTransientNotice,
  });
  const handlers = useBuildHandlers({
    buildState,
    setBuildState,
    setTransientNotice,
    onDeleteImage: removeImage,
    onRekeyImage: rekeyImage,
  });

  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceTab>('deck');
  const [activeSection, setActiveSection] = useState<SectionId>('drawbacks');
  const [activeCustomSectionId, setActiveCustomSectionId] = useState<string | null>(null);
  const [expandOriginsInAll, setExpandOriginsInAll] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [idModalMode, setIdModalMode] = useState<'list' | 'editor' | null>(null);
  const [filters, setFilters] = useState<CompendiumFilters>({
    searchQuery: '',
    selectedTag: 'All',
    selectionFilter: 'all',
    chapterFilter: 'All',
    polarityFilter: 'drawbacks',
  });

  const handleSelectSection = (section: SectionId) => {
    setActiveWorkspace('deck');
    setActiveCustomSectionId(null);
    setActiveSection(section);
    if (section === 'perks') {
      setFilters((prev) => ({
        ...prev,
        polarityFilter: 'perks',
        chapterFilter: 'All',
      }));
    } else if (section === 'drawbacks') {
      setFilters((prev) => ({
        ...prev,
        polarityFilter: 'drawbacks',
        chapterFilter: 'All',
      }));
    } else if (section === 'all') {
      setFilters((prev) => ({
        ...prev,
        polarityFilter: 'all',
        chapterFilter: 'All',
      }));
    }
  };

  const {
    liveGroups,
    mergedGroups,
    standaloneCustomGroups,
    metrics,
    activeOriginLabel,
    activeDifficulty,
  } = handlers;

  const isAll = activeSection === 'all' && !activeCustomSectionId;
  const activeCustomHubGroup = activeCustomSectionId
    ? buildState.customGroups.find((g) => g.id === activeCustomSectionId) ?? null
    : null;
  const commonEntryProps = {
    state: buildState,
    groups: liveGroups,
    franchises: FRANCHISE_ORIGINS,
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

      {activeWorkspace === 'deck' && !hideHeroBanner && (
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
          onChangeCharacterName={handlers.handleChangeCharacterName}
          onChangeBudget={handlers.handleChangeBudget}
          onNavigateCharacter={() => handleSelectSection('character')}
        />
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
              <>
                <SectionsHub
                  activeSection={activeSection}
                  activeCustomSectionId={activeCustomSectionId}
                  state={buildState}
                  onSelectSection={handleSelectSection}
                  onSelectCustomSection={(groupId) => {
                    setActiveWorkspace('deck');
                    setActiveCustomSectionId(groupId);
                  }}
                  onUpdateOverride={handlers.handleUpdateEntryOverride}
                  onAddCustomGroup={handlers.handleAddCustomGroup}
                />

                {activeCustomHubGroup && (
                  <CompendiumView
                    groups={[activeCustomHubGroup]}
                    franchises={FRANCHISE_ORIGINS}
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
                    onChangeRank={handlers.handleChangeRank}
                    onChangeCustomInput={handlers.handleChangeCustomInput}
                    onUpdateOverride={handlers.handleUpdateEntryOverride}
                    onClearOverride={handlers.handleClearEntryOverride}
                    onAddCustomOption={handlers.handleAddCustomOption}
                    onAddCustomGroup={handlers.handleAddCustomGroup}
                    onMoveCustomOptionsToGroup={handlers.handleMoveCustomOptionsToGroup}
                  />
                )}

                {!activeCustomSectionId && (isAll || activeSection === 'meta') && (
                  <EntrySectionPanel
                    section="meta"
                    eyebrow="Meta · Continuity & Knowledge"
                    title="Meta"
                    subtitle="Who will be affected by the choices and their knowledge about it?"
                    {...commonEntryProps}
                  />
                )}

                {!activeCustomSectionId && (isAll || activeSection === 'difficulty') && (
                  <DifficultySectionPanel
                    state={buildState}
                    groups={liveGroups}
                    franchises={FRANCHISE_ORIGINS}
                    onSelectDifficulty={handlers.handleSelectDifficulty}
                    onToggleCustomEntry={handlers.handleToggleSectionEntry}
                    onDeleteCustomEntry={handlers.handleDeleteCustomSectionEntry}
                    onUpdateOverride={handlers.handleUpdateEntryOverride}
                    onClearOverride={handlers.handleClearEntryOverride}
                    onAddCustomSectionEntry={handlers.handleCreateCustomSectionEntry}
                    onUpdateCustomSectionEntry={handlers.handleUpdateCustomSectionEntry}
                  />
                )}

                {!activeCustomSectionId && (isAll || activeSection === 'scenario') && (
                  <ScenarioPanel
                    state={buildState}
                    groups={liveGroups}
                    franchises={FRANCHISE_ORIGINS}
                    onSelectScenario={handlers.handleSelectScenario}
                    onToggleCustomEntry={handlers.handleToggleSectionEntry}
                    onDeleteCustomEntry={handlers.handleDeleteCustomSectionEntry}
                    onUpdateOverride={handlers.handleUpdateEntryOverride}
                    onClearOverride={handlers.handleClearEntryOverride}
                    onAddCustomSectionEntry={handlers.handleCreateCustomSectionEntry}
                    onUpdateCustomSectionEntry={handlers.handleUpdateCustomSectionEntry}
                  />
                )}

                {!activeCustomSectionId && (isAll || activeSection === 'character') && (
                  <div className="space-y-6">
                    <EntrySectionPanel
                      section="character"
                      eyebrow="Character · Identity & Physiology"
                      title="Character"
                      subtitle="Who you will be."
                      {...commonEntryProps}
                    />

                    {isAll && !expandOriginsInAll ? (
                      <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-[#CA8A04] bg-[#060910] p-5">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
                            Franchise Origins Atlas · 32 Worlds
                          </p>
                          <h3 className="font-display mt-1 text-2xl font-semibold text-[#FACC15]">
                            {activeOriginLabel ?? 'Choose a Franchise Origin'}
                          </h3>
                          <p className="mt-1 text-xs text-[#CBD5E1]">
                            {`Select your origin from ${FRANCHISE_ORIGINS.reduce((n, f) => n + f.origins.length, 0)} origins across ${FRANCHISE_ORIGINS.length} franchises.`}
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
                            onClick={() => handleSelectSection('character')}
                            className="rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-2 text-xs font-semibold text-[#FACC15] hover:bg-[#1E3A8A]"
                          >
                            Open Character Section
                          </button>
                        </div>
                      </div>
                    ) : (
                      <FranchiseOriginsView
                        franchises={FRANCHISE_ORIGINS}
                        state={buildState}
                        groups={liveGroups}
                        onSelectOrigin={(originId) => handlers.handleSelectOrigin(originId)}
                        onUpdateOverride={handlers.handleUpdateEntryOverride}
                        onClearOverride={handlers.handleClearEntryOverride}
                      />
                    )}
                  </div>
                )}

                {!activeCustomSectionId && (isAll || activeSection === 'perks' || activeSection === 'drawbacks') && (
                  <CompendiumView
                    groups={liveGroups}
                    franchises={FRANCHISE_ORIGINS}
                    state={buildState}
                    filters={filters}
                    headingOverride={
                      activeSection === 'perks'
                        ? {
                            sectionId: 'perks',
                            eyebrow: 'Perks · Chapter Traits That Cost CP',
                            title: 'Perks',
                            subtitle: 'Things that help you and cost points.',
                          }
                        : activeSection === 'drawbacks'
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
                    onChangeRank={handlers.handleChangeRank}
                    onChangeCustomInput={handlers.handleChangeCustomInput}
                    onUpdateOverride={handlers.handleUpdateEntryOverride}
                    onClearOverride={handlers.handleClearEntryOverride}
                    onAddCustomOption={handlers.handleAddCustomOption}
                    onAddCustomGroup={handlers.handleAddCustomGroup}
                    onMoveCustomOptionsToGroup={handlers.handleMoveCustomOptionsToGroup}
                  />
                )}

                {!activeCustomSectionId && (isAll || activeSection === 'powers-origin') && (
                  <EntrySectionPanel
                    section="powers-origin"
                    eyebrow="Powers Origin · Source Conduit"
                    title="Powers Origin"
                    subtitle="What is giving you your powers?"
                    {...commonEntryProps}
                  />
                )}

                {!activeCustomSectionId && (isAll || activeSection === 'powers') && (
                  <PowersView
                    groups={liveGroups}
                    franchises={FRANCHISE_ORIGINS}
                    state={buildState}
                    onTogglePower={handlers.handleTogglePower}
                    onToggleCustomEntry={handlers.handleToggleSectionEntry}
                    onDeleteCustomEntry={handlers.handleDeleteCustomSectionEntry}
                    onUpdateOverride={handlers.handleUpdateEntryOverride}
                    onClearOverride={handlers.handleClearEntryOverride}
                    onAddCustomSectionEntry={handlers.handleCreateCustomSectionEntry}
                    onUpdateCustomSectionEntry={handlers.handleUpdateCustomSectionEntry}
                    onMoveCustomPowersToCategory={handlers.handleMoveCustomPowersToCategory}
                  />
                )}

                {!activeCustomSectionId && (isAll || activeSection === 'skills') && (
                  <EntrySectionPanel
                    section="skills"
                    eyebrow="Skills · Neural Matrix Imprints"
                    title="Skills"
                    subtitle="Skills that you can have uploaded to your brain like the Matrix."
                    {...commonEntryProps}
                  />
                )}

                {!activeCustomSectionId && (isAll || activeSection === 'items') && (
                  <EntrySectionPanel
                    section="items"
                    eyebrow="Items · Equipment & Regalia"
                    title="Items"
                    subtitle="Costume and Items."
                    {...commonEntryProps}
                  />
                )}

                {!activeCustomSectionId && (isAll || activeSection === 'companions') && (
                  <EntrySectionPanel
                    section="companions"
                    eyebrow="Companions · Allies & Entourage"
                    title="Companions"
                    subtitle="Companions."
                    {...commonEntryProps}
                  />
                )}

                {!activeCustomSectionId && (isAll || activeSection === 'missions') && (
                  <EntrySectionPanel
                    section="missions"
                    eyebrow="Missions · Optional Challenges"
                    title="Missions"
                    subtitle="Those are challenges you can take to make your story more interesting if you want."
                    {...commonEntryProps}
                  />
                )}

                {!activeCustomSectionId && (isAll || activeSection === 'setting') && (
                  <SettingPanel
                    state={buildState}
                    groups={liveGroups}
                    franchises={FRANCHISE_ORIGINS}
                    activeOriginLabel={activeOriginLabel}
                    onToggleSettingModifier={handlers.handleToggleSettingModifier}
                    onToggleCustomEntry={handlers.handleToggleSectionEntry}
                    onDeleteCustomEntry={handlers.handleDeleteCustomSectionEntry}
                    onOpenCharacterOrigins={() => handleSelectSection('character')}
                    onUpdateOverride={handlers.handleUpdateEntryOverride}
                    onClearOverride={handlers.handleClearEntryOverride}
                    onAddCustomSectionEntry={handlers.handleCreateCustomSectionEntry}
                    onUpdateCustomSectionEntry={handlers.handleUpdateCustomSectionEntry}
                  />
                )}
              </>
            )}

            {activeWorkspace === 'forge' && (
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
            )}

            {activeWorkspace === 'summary' && (
              <BuildSummaryView
                state={buildState}
                groups={liveGroups}
                franchises={FRANCHISE_ORIGINS}
                metrics={metrics}
                onRemoveOption={handlers.handleToggleOption}
                onRemovePower={handlers.handleTogglePower}
                onRemoveSettingModifier={handlers.handleToggleSettingModifier}
                onRemoveSectionEntry={handlers.handleToggleSectionEntry}
                onClearPowersOrigin={handlers.handleClearPowersOrigin}
                onClearOrigin={(originId) => handlers.handleSelectOrigin(originId ?? null)}
                onClearScenario={() => handlers.handleSelectScenario(null)}
                onOpenExport={() => setExportOpen(true)}
                onNavigateSection={handleSelectSection}
              />
            )}
          </div>

          {showLedger && (
            <div className="hidden lg:block lg:col-span-4 xl:col-span-3">
              <div className="sticky top-6">
                <BuildLedgerSidebar
                  state={buildState}
                  groups={liveGroups}
                  franchises={FRANCHISE_ORIGINS}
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
                  onOpenDifficulty={() => handleSelectSection('difficulty')}
                  onOpenScenario={() => handleSelectSection('scenario')}
                  onOpenCharacter={() => handleSelectSection('character')}
                  onOpenPowersOrigin={() => handleSelectSection('powers-origin')}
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

      <ExportSheetModal
        isOpen={exportOpen}
        state={buildState}
        groups={liveGroups}
        franchises={FRANCHISE_ORIGINS}
        onClose={() => setExportOpen(false)}
        onImportState={handlers.handleImportBuildState}
      />

      <EditsBackupModal
        isOpen={backupOpen}
        slice={editsSlice}
        onImport={handlers.handleImportEditsSlice}
        onClose={() => setBackupOpen(false)}
      />

      <IdRegistryModal
        isOpen={idModalMode !== null}
        mode={idModalMode ?? 'list'}
        state={buildState}
        groups={liveGroups}
        onClose={() => setIdModalMode(null)}
        onRenameCustomSectionEntry={handlers.handleRenameCustomSectionEntry}
        onRenameCustomOption={handlers.handleRenameCustomOption}
      />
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
