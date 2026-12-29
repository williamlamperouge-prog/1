import React, { useState } from 'react';
import { FRANCHISE_ORIGINS } from '../data/franchiseOrigins';
import codexHeroArchive from '../assets/images/codex_hero_archive_1797141550097.jpg';
import type { BuildMetrics } from '../types/cyoa';

interface HeroSectionProps {
  characterName: string;
  startingBudget: number;
  metrics: BuildMetrics;
  activeOriginLabel: string | null;
  difficultyLabel: string | null;
  franchiseCount?: number;
  onChangeCharacterName: (name: string) => void;
  onChangeBudget: (budget: number) => void;
  onNavigateCharacter: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  characterName,
  startingBudget,
  metrics,
  activeOriginLabel,
  difficultyLabel,
  franchiseCount,
  onChangeCharacterName,
  onChangeBudget,
  onNavigateCharacter,
}) => {
  const [imageError, setImageError] = useState(false);

  const presets = [25, 50, 100, 250];
  const resolvedFranchiseCount = franchiseCount ?? FRANCHISE_ORIGINS.length;

  return (
    <section className="border-b border-[#856414]/60 bg-[#05070C]">
      <div className="mx-auto max-w-[1440px] px-4 py-7 sm:px-8 lg:py-9">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-[#CA8A04]">
                Interactive CYOA · 13 Sections · {resolvedFranchiseCount} Franchises
              </p>
              <h1 className="font-display mt-2.5 text-balance text-4xl font-semibold leading-tight text-[#FACC15] sm:text-5xl">
                Forge your origin, powers, companions, and fate.
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#E5E7EB] sm:text-base">
                Navigate all 13 sections from Meta and Difficulty to Skills, Items, Missions,
                and Setting Modifiers. Choice Points update live across prerequisites, ranks,
                and Drawbacks Meta waivers.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#856414]/40 pt-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="character-name-input"
                  className="block text-xs font-medium text-[#CBD5E1]"
                >
                  Traveler Name
                </label>
                <input
                  id="character-name-input"
                  type="text"
                  value={characterName}
                  onChange={(e) => onChangeCharacterName(e.target.value)}
                  placeholder="Enter character name"
                  className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="starting-cp-input"
                  className="block text-xs font-medium text-[#CBD5E1]"
                >
                  Starting Choice Points ({difficultyLabel ?? 'Custom'})
                </label>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <input
                    id="starting-cp-input"
                    type="number"
                    min={0}
                    max={999}
                    value={startingBudget}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isNaN(val)) {
                        onChangeBudget(Math.max(0, Math.min(999, val)));
                      }
                    }}
                    className="w-20 rounded border border-[#856414] bg-[#0B0F19] px-2.5 py-2 font-mono text-sm text-[#FACC15] focus:border-[#FACC15] focus:outline-none"
                  />
                  {presets.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => onChangeBudget(val)}
                      className={`rounded border px-2.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                        startingBudget === val
                          ? 'border-[#FACC15] bg-[#1B2B5C] text-[#FACC15]'
                          : 'border-[#856414]/70 bg-[#0B0F19] text-[#E5E7EB] hover:border-[#FACC15]'
                      }`}
                    >
                      {val} CP
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-56 overflow-hidden rounded border border-[#CA8A04] bg-[#0A0D16] sm:h-64 lg:h-full">
              {!imageError ? (
                <img
                  src={codexHeroArchive}
                  alt="Archival compendium volume with celestial charts and brass dividers"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover opacity-80"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#0B101D] p-6 text-center">
                  <span className="font-display text-xl italic text-[#FACC15]">
                    Multiverse Codex Archive
                  </span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/75 to-transparent p-4">
                <p className="text-xs font-medium text-[#E5E7EB]">
                  Active Origin: {activeOriginLabel ?? 'Unassigned'}
                </p>
                <div className="mt-1 flex items-center justify-between gap-4">
                  <span className="font-mono text-sm font-semibold text-[#FACC15]">
                    Balance: {metrics.remainingCP} CP
                  </span>
                  <button
                    type="button"
                    onClick={onNavigateCharacter}
                    className="text-xs font-medium text-[#FACC15] underline underline-offset-4 hover:text-white whitespace-nowrap"
                  >
                    Configure Character
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
