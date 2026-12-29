import type {
  ObjectsOfPowerSectionId,
  ObjectsOfPowerSectionMeta,
  PersistedEdits,
  PowerCategory,
  PowerOption,
  ScenarioOption,
  SettingCategory,
  SettingModifierOption,
} from '../types/cyoa';

export const SCENARIO_OPTIONS: ScenarioOption[] = [
  {
    id: 'scenario-canon-start',
    title: 'Canon Start',
    timing: 'Canon Start',
    cpDelta: 0,
    summary:
      'Arrive on the opening morning of the primary story with canonical timelines intact and familiar events about to unfold.',
    insertionNotes:
      'Baseline insertion point. Knowledge of early canon events holds reliably until your actions cause butterfly ripples.',
  },
  {
    id: 'scenario-pre-canon',
    title: 'Pre-Canon',
    timing: 'Pre-Canon',
    cpDelta: -6,
    summary:
      'Insert months or years before the opening chapter, giving you quiet breathing room to train, prepare safehouses, and prevent tragedies early.',
    insertionNotes:
      'Costs 6 CP for generous preparation time prior to major inciting incidents.',
  },
  {
    id: 'scenario-mid-crisis',
    title: 'Mid-Crisis',
    timing: 'Mid-Crisis',
    cpDelta: 8,
    summary:
      'Drop directly into an active escalation—alliances already fractured, major factions mobilized, and immediate survival demanded.',
    insertionNotes:
      'Grants +8 CP for sacrificing early preparation and arriving amidst acute danger.',
  },
  {
    id: 'scenario-post-canon',
    title: 'Post-Canon',
    timing: 'Post-Canon',
    cpDelta: 4,
    summary:
      'Arrive in the aftermath of the main conflict, navigating shattered empires, entrenched survivors, and lingering remnants.',
    insertionNotes:
      'Grants +4 CP. Most canonical plots are resolved, leaving volatile reconstruction politics and uncharted threats.',
  },
];

export interface PowerCategoryMeta {
  id: PowerCategory;
  description: string;
}

export const POWER_CATEGORIES: PowerCategoryMeta[] = [
  {
    id: 'Lesser Powers',
    description: 'Low-footprint quality-of-life gifts, cantrips, and subtle everyday edges.',
  },
  {
    id: 'Physical Powers',
    description: 'Superhuman strength, regeneration, reflexes, and kinetic resilience.',
  },
  {
    id: 'Species and Genetics Powers',
    description: 'Adaptive DNA, cellular mastery, chimera traits, and evolutionary shifting.',
  },
  {
    id: 'Martial Arts and Techniques Powers',
    description: 'Combat styles, weapon forms, ki-flow stances, and flawless footwork.',
  },
  {
    id: 'Mental and Psychic Powers',
    description: 'Telepathy, telekinesis, accelerated cognition, and mnemonic fortresses.',
  },
  {
    id: 'Magic and Mystic Powers',
    description: 'Spellweaving, ritual circles, thaumaturgy, and arcane reservoir manipulation.',
  },
  {
    id: 'Spiritual and Divine Powers',
    description: 'Soul purity, radiant wards, sacred oaths, and spirit-realm authority.',
  },
  {
    id: 'Technology and Artifice Powers',
    description: 'Tinker intuition, cybernetic fabrication, AI synthesis, and reverse engineering.',
  },
  {
    id: 'Dimension and Territory Powers',
    description: 'Pocket sanctuaries, spatial anchors, portals, and claimed domain sovereignty.',
  },
  {
    id: 'Utility and Support Powers',
    description: 'Logistics, healing, translation, concealment, and environmental survival.',
  },
  {
    id: 'Connections and Minions Powers',
    description: 'Summoned familiars, loyal retainers, construct squads, and faction favors.',
  },
  {
    id: 'Esoteric and Abstract Powers',
    description: 'Conceptual luck, narrative immunity, causality nudges, and fate threads.',
  },
  {
    id: 'Foundation Powers',
    description: 'Core anchor abilities that harmonize cross-setting energy systems and scaling.',
  },
  {
    id: 'Objects of Power',
    description: 'Bound artifacts, scaling weapons, and soul-linked relics carried across worlds.',
  },
  {
    id: 'Fusions & Upgrades',
    description: 'Synergistic evolutions that fuse two abilities or elevate existing powers.',
  },
];

export const OBJECTS_OF_POWER_SECTIONS: ObjectsOfPowerSectionMeta[] = [
  {
    id: 'Weapon Objects of Power',
    description: 'Bound blades, firearms, conduits, and offensive armaments carried across worlds.',
  },
  {
    id: 'Wearable Objects of Power',
    description: 'Rings, armor, suits, gauntlets, jewelry, and enchanted attire.',
  },
  {
    id: 'Vehicle Objects of Power',
    description: 'Starships, bioships, time-travel craft, and supernatural mounts or transports.',
  },
  {
    id: 'Property Objects of Power',
    description: 'Stations, portals, vaults, strongholds, and claimed spatial domains.',
  },
  {
    id: 'Book Objects of Power',
    description: 'Grimoires, codices, encyclopedias, spellbooks, and living archives.',
  },
  {
    id: 'Magical Objects of Power',
    description: 'Arcane relics, talismans, cursed boxes, and supernatural artifacts.',
  },
  {
    id: 'Technological Objects of Power',
    description: 'Sci-fi gadgets, scanners, neuralyzers, portal devices, and hyper-tech tools.',
  },
  {
    id: 'Consumable Objects of Power',
    description: 'Elixirs, ambrosia, serums, charges, and single-use or replenishing provisions.',
  },
  {
    id: 'Crystal Objects of Power',
    description: 'Gems, reality shards, energy cores, thrones, and crystallized power sources.',
  },
  {
    id: 'Ally Objects of Power',
    description: 'Eggs, summon boxes, sentient constructs, and bound companion artifacts.',
  },
  {
    id: 'Miscellaneous Objects of Power',
    description: 'Unique curiosities and multi-purpose relics that defy standard classification.',
  },
  {
    id: 'Objects of Power Upgrades',
    description: 'Enhancements, bindings, fusion catalysts, and evolutions for existing Objects of Power.',
  },
];

/**
 * Classifies an Object of Power into one of the 12 Objects of Power Sections
 * based on its title and description. Users can still drag items across
 * sections to reclassify them persistently.
 */
export function classifyObjectOfPowerSection(
  title: string,
  description = ''
): ObjectsOfPowerSectionId {
  const t = title.toLowerCase();
  const d = description.toLowerCase();

  if (/\b(upgrade|fusion|catalyst|overclock|enhancement|reforge)\b/.test(t)) {
    return 'Objects of Power Upgrades';
  }
  if (/\b(book|grimoire|codex|encyclopedia|thaumonomicon|darkhold|tome|scroll|ledger)\b/.test(t)) {
    return 'Book Objects of Power';
  }
  if (/\b(ambrosia|potion|elixir|serum|pill|nectar|consumable)\b/.test(t)) {
    return 'Consumable Objects of Power';
  }
  if (/\b(crystal|gem|shard|hōgyoku|hogyoku|stone|jewel)\b/.test(t)) {
    return 'Crystal Objects of Power';
  }
  if (/\b(ship|tardis|vehicle|capital ship|titan|lexx|vessel|bioship|craft|car|bike|mech)\b/.test(t)) {
    return 'Vehicle Objects of Power';
  }
  if (/\b(station|portal|pandorica|fortress|castle|throne|vault|warehouse|island|mansion|chair of remorse|tri arches|property)\b/.test(t) && !t.includes('portal gun')) {
    return 'Property Objects of Power';
  }
  if (/\b(egg|meeseeks|familiar|pet|ally|companion|summon)\b/.test(t)) {
    return 'Ally Objects of Power';
  }
  if (/\b(suit|ring|rings|gauntlet|bands|armor|armour|cloak|mask|crown|amulet|collar|signet|wearable|helmet|belt|boots|glove|a'dam|domination band|witchblade)\b/.test(t)) {
    return 'Wearable Objects of Power';
  }
  if (/\b(weapon|chakram|callandor|agiel|sword|blade|spear|bow|axe|gun|cannon|hammer|dagger|whip|staff|intelligent device)\b/.test(t) && !t.includes('portal gun')) {
    return 'Weapon Objects of Power';
  }
  if (/\b(scanner|prime radiant|neuralyzer|portal gun|sonic screwdriver|psychic paper|identity disc|computer|gadget|tech|drone|laser|device)\b/.test(t)) {
    return 'Technological Objects of Power';
  }
  if (/\b(horn|box|tablet|eye of agamotto|casket|cosmic cube|oath rod|wand|mirror|chalice|orb|magic|arcane|spell|rune|cursed)\b/.test(t)) {
    return 'Magical Objects of Power';
  }
  if (/\b(book|grimoire|codex)\b/.test(d)) return 'Book Objects of Power';
  if (/\b(armor|suit|ring|wear)\b/.test(d)) return 'Wearable Objects of Power';
  if (/\b(weapon|blade|sword)\b/.test(d)) return 'Weapon Objects of Power';
  return 'Miscellaneous Objects of Power';
}

export const POWER_OPTIONS: PowerOption[] = [
  // Lesser Powers
  {
    id: 'pwr-1',
    title: 'Mover (Reaction)',
    category: 'Lesser Powers',
    universe: 'Universal',
    cpDelta: -1,
    description:
      'It takes a third of the time it would otherwise for you to react to stimuli. The average human can react in 0.2 seconds, with the fastest being 0.15 seconds. If you had average human reflexes, your reaction time is now 1/15 of a second or 0.067 seconds.',
  },
  {
    id: 'pwr-2',
    title: 'Striker (Finger Painting)',
    category: 'Lesser Powers',
    universe: 'Universal',
    cpDelta: -1,
    description:
      'You can permanently change the texture and color of any surface you touch, such as turning a smooth flaxen floor to annoyingly rugged and navy. You may undo this at will.',
  },
  // Physical Powers
  {
    id: 'pwr-Facsimile',
    title: 'Facsimile',
    category: 'Physical Powers',
    universe: 'Universal',
    cpDelta: -5,
    description:
      'Every third day you will be able to split your body into two, with you staying in control of one of them and a clone of your mind placed in the other. The only difference between the two of you is that the clone will be completely loyal to you, they will not have your powers, know that you are the leader, and be 100 percent okay with it.',
  },
  {
    id: 'pwr-hyper-reflex',
    title: 'Bullet-Time Reflexes',
    category: 'Physical Powers',
    universe: 'Universal',
    cpDelta: -12,
    description:
      'Your nervous system spikes into crisp slow-motion clarity during ambushes, allowing effortless parries and dodges.',
  },
  // Species and Genetics Powers
  {
    id: 'pwr-Apex-Specimen',
    title: 'Apex Specimen',
    category: 'Species and Genetics Powers',
    universe: 'Universal',
    cpDelta: -15,
    description:
      `You are at the top of your species. Your physical and mental condition is unparalleled. Every aspect of your being is enhanced to be greater than any other member of your species.

Inherent racial weaknesses find no hold on you. You could walk under the glorious light of the sun if you were a vampire, and retain your mind while bathing in the beauty of a full moon as a werewolf. All racial abilities are enhanced and your potential is no longer limited.

You may even generate abilities unique to yourself through enough experience and determination. Mastering abilities associated with your species becomes significantly easier, such as shape-shifting into a wolf at any time as a werewolf or becoming proficient in blood magic as a vampire.`,
  },
  {
    id: 'pwr-morph-sculpt',
    title: 'Self-Biokinesis',
    category: 'Species and Genetics Powers',
    universe: 'Universal',
    cpDelta: -16,
    description:
      'Reshape height, complexion, voice timbre, and secondary traits at will with total anatomical stability.',
  },
  // Martial Arts and Techniques Powers
  {
    id: 'pwr-flowing-blade',
    title: 'Thousand-Style Mastery',
    category: 'Martial Arts and Techniques Powers',
    universe: 'Universal',
    cpDelta: -11,
    description:
      'Instantaneous muscle-memory fluency across armed and unarmed martial traditions, adapting smoothly to any local physics.',
  },
  {
    id: 'pwr-qi-meridian',
    title: 'Internal Meridian Flow',
    category: 'Martial Arts and Techniques Powers',
    universe: 'Universal',
    cpDelta: -13,
    description:
      'Circulate internal breath energy to reinforce strikes, walk across water, and purge fatigue during prolonged duels.',
  },
  // Mental and Psychic Powers
  {
    id: 'pwr-telekinetic-loom',
    title: 'Precision Telekinesis',
    category: 'Mental and Psychic Powers',
    universe: 'Universal',
    cpDelta: -14,
    description:
      'Manipulate objects at range with fine-grained dexterity capable of threading needles or halting incoming projectiles.',
  },
  {
    id: 'pwr-parallel-threads',
    title: 'Parallel Thought Streams',
    category: 'Mental and Psychic Powers',
    universe: 'Universal',
    cpDelta: -12,
    description:
      'Maintain four independent lines of analysis simultaneously without headache or sensory loss.',
  },
  // Magic and Mystic Powers
  {
    id: 'pwr-Magic-Mystic-1',
    title: 'Arcane Magic (D&D/Pathfinder)',
    category: 'Magic and Mystic Powers',
    universe: 'Universal',
    cpDelta: -10,
    description:
      'You are proficient in using Arcane magic. You begin as a novice, capable of casting 1st-level spells; you will gradually gain more spells and unlock higher levels of magic as your mastery of arcane energy improves. This power can behave like any of the arcane magic-based classes available, such as Wizard, Sorcerer, Arcanist, and even hybrid classes like Magus. The classes are merely guidelines for the inexperienced to follow; you are not locked into any particular one, and can instead develop any class features available to them. Outside of the Forgotten Realms or Golarion, you can cast spells of the 10th level and higher, as the gods cannot reach you there.',
  },
  {
    id: 'pwr-Magic-Mystic-2',
    title: 'The One Power (The Wheel of Time)',
    category: 'Magic and Mystic Powers',
    universe: 'The Wheel of Time',
    cpDelta: -15,
    description:
      'You can now Channel the One Power, the force that drives the Wheel of Time in its weaving of existence. Your potential is comparable to that of the strongest Aes Sadai during the Third Age. Ordinarily, one has to be careful when channeling, as not only is the sensation of channeling considered addictive, but also there normally would be the risk of burning out and becoming unable to channel. Fortunately, in your case, such a circumstance will be only temporary, and your ability to channel will slowly return. The power is split between feminine Saidar and masculine Saidin. There are certain differences in their usage, though generally they can achieve the same effects. Saidar is channeled through opening up and letting it in. Saidin is channeled through a fight for control against a raging force. You may choose which one you can channel when you select this power. If you select Saidar, you have more fine control, and for Saidin, you have more direct strength. Because of its nature as the source of existence, there is very little that the One Power cannot be used for. Weather alteration, long-distance teleportation, and existence erasure are some of the higher-end examples. The only things the One Power can’t be used for are affecting yourself and raising the dead. The way these are achieved is through weaving together flows of the five elements. Fire governs heat and light. Earth governs solid, non-living material. Water governs liquids, and to a partial extent living bodies. Air governs gases and movement. Lastly, Spirit is for anything that involves the metaphysical or intangible. Saidar is often stronger with Water and Air, Saidin is stronger with Fire and Earth, and Spirit is shared equally between the two. You may divide your affinity for the elements how you wish, anywhere between a completely even split to being a once-in-a-millennium savant with just one.',
  },
  // Spiritual and Divine Powers
  {
    id: 'pwr-Spiritual-Divine-1',
    title: 'Purifying Radiance',
    category: 'Spiritual and Divine Powers',
    universe: 'Universal',
    cpDelta: -14,
    description:
      'Cleanse curses, mental possessions, and corrupting miasma within a thirty-meter aura of calm light.',
  },
  {
    id: 'pwr-Spiritual-Divine-2',
    title: 'Inviolable Soul',
    category: 'Spiritual and Divine Powers',
    universe: 'Universal',
    cpDelta: -15,
    description:
      'Your soul cannot be involuntarily harvested, split, or enslaved by infernal pacts or necromantic rituals.',
  },
  // Technology and Artifice Powers
  {
    id: 'pwr-Technology-Artifice-1',
    title: 'Artificer Intuition',
    category: 'Technology and Artifice Powers',
    universe: 'Universal',
    cpDelta: -15,
    description:
      'Reverse-engineer alien circuitry, magic-tech hybrids, and orbital reactors simply by inspecting working components.',
  },
  {
    id: 'pwr-Technology-Artifice-2',
    title: 'Subdermal Utility Swarm',
    category: 'Technology and Artifice Powers',
    universe: 'Universal',
    cpDelta: -14,
    description:
      'A loyal colony of micro-assemblers repairs armor, filters air, and projects holographic diagnostics.',
  },
  // Dimension and Territory Powers
  {
    id: 'pwr-codex-sanctum',
    title: 'Pocket Sanctum Key',
    category: 'Dimension and Territory Powers',
    universe: 'Universal',
    cpDelta: -16,
    description:
      'Conjure a doorway to a personal extraplanar library and workshop complete with clean air, stasis vaults, and controllable climate.',
  },
  {
    id: 'pwr-threshold-step',
    title: 'Planar Step',
    category: 'Dimension and Territory Powers',
    universe: 'Universal',
    cpDelta: -14,
    description:
      'Fold space across sightlines or marked anchor beacons, carrying allies and worn equipment reliably.',
  },
  // Utility and Support Powers
  {
    id: 'pwr-babel-resonance',
    title: 'Universal Polyglot',
    category: 'Utility and Support Powers',
    universe: 'Universal',
    cpDelta: -6,
    description:
      'Speak, read, and comprehend every spoken, written, signed, or telepathic language encountered.',
  },
  {
    id: 'pwr-field-triage',
    title: 'Restorative Touch',
    category: 'Utility and Support Powers',
    universe: 'Universal',
    cpDelta: -10,
    description:
      'Accelerate natural recovery, neutralize poisons, and mend shattered bones within minutes of contact.',
  },
  // Connections and Minions Powers
  {
    id: 'pwr-clockwork-retinue',
    title: 'Bound Familiar & Retinue',
    category: 'Connections and Minions Powers',
    universe: 'Universal',
    cpDelta: -10,
    description:
      'Summon an intelligent spirit or clockwork courier capable of scouting, carrying messages, and tending camp.',
  },
  {
    id: 'pwr-neutral-diplomat',
    title: 'Guild Safe-Conduct',
    category: 'Connections and Minions Powers',
    universe: 'Universal',
    cpDelta: -8,
    description:
      'Neutral factions, merchant houses, and border sentries instinctively treat you as an accredited envoy.',
  },
  // Esoteric and Abstract Powers
  {
    id: 'pwr-Esoteric-Abstract-1',
    title: 'Thread of Serendipity',
    category: 'Esoteric and Abstract Powers',
    universe: 'Universal',
    cpDelta: -16,
    description:
      'Subtle probability nudges ensure locked doors happen to have spare keys nearby and stray shots miss vital organs.',
  },
  {
    id: 'pwr-Esoteric-Abstract-2',
    title: 'Acausal Blindspot',
    category: 'Esoteric and Abstract Powers',
    universe: 'Universal',
    cpDelta: -18,
    description:
      'Precognition, prophecy, and deterministic fate-reading register only static when attempting to predict your choices.',
  },
  // Foundation Powers
  {
    id: 'pwr-Foundation-1',
    title: 'Unified Energy Core',
    category: 'Foundation Powers',
    universe: 'Universal',
    cpDelta: -15,
    description:
      'Converts seamlessly between mana, ki, psionics, biotics, and spiritual pressure without external converters or burnout.',
  },
  {
    id: 'pwr-Foundation-2',
    title: 'Uncapped Potential',
    category: 'Foundation Powers',
    universe: 'Universal',
    cpDelta: -18,
    description:
      'Removes biological, System, and racial level ceilings so deliberate training always yields steady refinement.',
  },
  // Objects of Power
  {
    id: 'pwr-OOP-1',
    title: 'Signet of Shifting Steel',
    category: 'Objects of Power',
    universe: 'Universal',
    cpDelta: -10,
    description:
      'A soul-bound obsidian signet ring that unfolds into tailored armor or a rune-etched blade and returns to your finger on thought.',
  },
  {
    id: 'pwr-OOP-2',
    title: 'Archivist Grimoire',
    category: 'Objects of Power',
    universe: 'Universal',
    cpDelta: -9,
    description:
      'An indestructible pocket codex that auto-records every map, recipe, spell diagram, and lore term you encounter.',
  },
  // Fusions & Upgrades
  {
    id: 'pwr-mind-sanctum-fusion',
    title: 'Palace-Sanctum Synthesis',
    category: 'Fusions & Upgrades',
    universe: 'Universal',
    cpDelta: -12,
    requires: ['Mind-Palace'],
    description:
      'Fuses your Mind-Palace with physical space, allowing you to summon physical furniture, ink archives, and defensive golems out of memory.',
  },
  {
    id: 'pwr-cyborg-nanite-upgrade',
    title: 'Living Chassis Overclock',
    category: 'Fusions & Upgrades',
    universe: 'Universal',
    cpDelta: -11,
    requires: ['Cyborg'],
    description:
      'Upgrades mechanical cybernetics with self-healing smart alloy that adapts seamlessly to magical enchantments.',
  },
];

export interface SettingCategoryMeta {
  id: SettingCategory;
  description: string;
}

export const SETTING_CATEGORIES: SettingCategoryMeta[] = [
  {
    id: 'Franchise Universe',
    description:
      'Multi-select destination worlds across sci-fi, fantasy, superhero, and anime universes, plus crossover convergence rules.',
  },
  {
    id: 'Location',
    description: 'Specify starting city, orbital station, wilderness frontier, or citadel.',
  },
  {
    id: 'World & Reality Modifiers',
    description: 'Modifiers that change the physical planet and/or reality in various ways.',
  },
  {
    id: 'Biology & Species Modifiers',
    description: 'Modifiers that change the species and/or biology of the setting.',
  },
  {
    id: 'Event & History Modifiers',
    description: 'Modifiers that change the history of the setting and/or ensure certain events happen.',
  },
  {
    id: 'Powers Modifiers',
    description: 'Modifiers that change the powers of the setting.',
  },
  {
    id: 'Character & Organization',
    description: 'Modifiers that change the characters and/or organizations of a setting.',
  },
  {
    id: 'Social, Cultural & Political Modifiers',
    description: 'Modifiers that change the social, cultural, and/or political dynamics of a setting.',
  },
  {
    id: 'Other Modifiers',
    description: 'The odd modifiers that don’t really fit elsewhere.',
  },
];

export const SETTING_MODIFIER_OPTIONS: SettingModifierOption[] = [
  // Franchise Universe — Convergence Rules + 62 Multiverse Worlds
  {
    id: 'set-crossover-merge',
    title: 'Additional Setting',
    category: 'Franchise Universe',
    universe: 'Multiverse Crossover',
    primaryTag: 'Crossover Rules',
    cpDelta: -6,
    description:
      'Upon each purchase of this Modifier, allows selecting one more Setting.',
  },
  {
    id: 'set-au-1',
    title: 'Deviant World',
    category: 'Franchise Universe',
    universe: 'Alternate Timeline',
    primaryTag: 'Crossover Rules',
    cpDelta: 1,
    description:
      'The world’s views on sex and indecency are completely shattered. Sex isn’t something to be hidden, kinks are never shameful, and asking someone what their favorite sex position is as normal as asking what their favorite color is. Sex crimes are still crimes, but they’re treated as no better or worse than any other run-of-the-mill crime.',
  },
{
    id: 'set-au-2',
    title: 'Reality Lube',
    category: 'Franchise Universe',
    universe: 'Alternate Timeline',
    primaryTag: 'Crossover Rules',
    cpDelta: -1,
    description:
      'Some grease will be applied to reality, making sex as convenient and fun for everyone as possible. Size differences don’t hurt, STDs and STIs aren’t a thing, undesired pregnancies don’t happen, unwanted odors aren’t present, and the only way refractory periods could exist is in the form of a debuffing spell or something similar.',
  },
  // Origin Atlas Universes (32)
  {
    id: 'set-univ-wheel-of-time',
    title: 'The Wheel of Time',
    category: 'Franchise Universe',
    universe: 'The Wheel of Time',
    primaryTag: 'Fantasy',
    cpDelta: 0,
    description:
      'A cyclical high-fantasy age where the One Power is split into tainted saidin and pure saidar, rival kingdoms maneuver beneath the White Tower, and the Shadow stirs toward the Last Battle.',
  },
  {
    id: 'set-univ-culture',
    title: "Iain Banks' Culture",
    category: 'Franchise Universe',
    universe: "Iain Banks' Culture",
    primaryTag: 'Sci-Fi',
    cpDelta: -8,
    description:
      'A post-scarcity galactic utopia run by benevolent, godlike AI Minds aboard Orbitals and GSVs, where disease and poverty are extinct and excitement is found on the edges through Contact and Special Circumstances.',
  },
  {
    id: 'set-univ-eclipse-phase',
    title: 'Eclipse Phase',
    category: 'Franchise Universe',
    universe: 'Eclipse Phase',
    primaryTag: 'Sci-Fi',
    cpDelta: 4,
    description:
      'A gritty transhuman solar system where humanity survived the FALL as digitized egos swapping morphs, policing existential threats like the TITANs, exsurgent virus, and hypercorp conspiracies.',
  },
  {
    id: 'set-univ-hazbin-hotel',
    title: 'Hazbin Hotel',
    category: 'Franchise Universe',
    universe: 'Hazbin Hotel',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    description:
      'A chaotic, musical afterlife centered on Pentagram City in Hell’s Pride Ring, ruled by eccentric Overlords, turf-warring Sinners, annual Exterminations, and an unlikely redemption hotel.',
  },
  {
    id: 'set-univ-dune',
    title: 'Dune',
    category: 'Franchise Universe',
    universe: 'Dune',
    primaryTag: 'Sci-Fi',
    cpDelta: 3,
    description:
      'A feudal interstellar imperium built around the desert planet Arrakis and its irreplaceable spice melange, where Great Houses, Bene Gesserit schemers, Mentats, and Guild Navigators fight for survival.',
  },
  {
    id: 'set-univ-riordanverse',
    title: 'Riordanverse',
    category: 'Franchise Universe',
    universe: 'Riordanverse',
    primaryTag: 'Fantasy',
    cpDelta: 0,
    description:
      'Modern Earth layered with living Greek, Roman, Norse, and Egyptian mythology hidden behind the Mist, where demigods train at secret camps and undertake perilous quests to prevent divine catastrophes.',
  },
  {
    id: 'set-univ-pokegirl',
    title: 'Pokegirl World Project',
    category: 'Franchise Universe',
    universe: 'Pokegirl World Project',
    primaryTag: 'Anime & Isekai',
    cpDelta: 0,
    description:
      'An alternate modern setting transformed by the Threshold, where humans coexist with elemental monster-kin companions, licensed Tamers, wild habitats, and shifting civic alliances.',
  },
  {
    id: 'set-univ-mge',
    title: 'Monster Girl Encyclopedia',
    category: 'Franchise Universe',
    universe: 'Monster Girl Encyclopedia',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    description:
      'A sprawling fantasy continent reshaped by mana-infused monster species, rival kingdoms of the Order and Demon Realm, enchanted ruins, and shifting cultural frontiers.',
  },
  {
    id: 'set-univ-magicians',
    title: 'The Magicians',
    category: 'Franchise Universe',
    universe: 'The Magicians',
    primaryTag: 'Fantasy',
    cpDelta: 3,
    description:
      'A sharp, unforgiving urban fantasy anchored by Brakebills University, underground hedge-witch networks, and the perilous doorway realms of Fillory where magic always demands a price.',
  },
  {
    id: 'set-univ-gor',
    title: 'Gor',
    category: 'Franchise Universe',
    universe: 'Gor',
    primaryTag: 'Sci-Fi',
    cpDelta: 4,
    description:
      'The Counter-Earth world of towering cylinder cities, fierce Tarnsmen, wandering tribes, and strict caste traditions orbiting far from modern Earth’s laws.',
  },
  {
    id: 'set-univ-handmaids-tale',
    title: "The Handmaid's Tale",
    category: 'Franchise Universe',
    universe: "The Handmaid's Tale",
    primaryTag: 'Sci-Fi',
    cpDelta: 4,
    description:
      'A stark, authoritarian dystopia where oppressive state surveillance, rigid social castes, and underground Mayday resistance networks turn every conversation into a survival test.',
  },
  {
    id: 'set-univ-vampire-diaries',
    title: 'The Vampire Diaries',
    category: 'Franchise Universe',
    universe: 'The Vampire Diaries',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    description:
      'A supernatural small-town drama centered on Mystic Falls, filled with ancient vampire bloodlines, secretive witch covens, werewolf packs, doppelgangers, and centuries-old curses.',
  },
  {
    id: 'set-univ-sabrina',
    title: 'Chilling Adventures of Sabrina',
    category: 'Franchise Universe',
    universe: 'Chilling Adventures of Sabrina',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    description:
      'A moody occult town caught between mortal high-school life and the Church of Night, where covens bargain with dark spirits, celestial courts, and eldritch terrors beneath Greendale.',
  },
  {
    id: 'set-univ-kumo-desu',
    title: "So I'm a Spider, So What?",
    category: 'Franchise Universe',
    universe: "So I'm a Spider, So What?",
    primaryTag: 'Anime & Isekai',
    cpDelta: 4,
    description:
      'A brutal LitRPG fantasy world wrapped in a divine System of skills, titles, and labyrinth floors, where monsters evolve through ruthless survival and ancient gods pull hidden strings.',
  },
  {
    id: 'set-univ-exalted-creation',
    title: 'Exalted: Creation & Celestials',
    category: 'Franchise Universe',
    universe: 'Exalted: Creation & Celestials',
    primaryTag: 'Fantasy',
    cpDelta: 3,
    description:
      'A mythic flat world of vast elemental poles ruled by the Realm’s Dragon-Blooded hosts, shimmering spirits, and returning Celestial Exalted capable of reshaping nations and legends.',
  },
  {
    id: 'set-univ-exalted-shadow',
    title: 'Exalted: Shadowlands & Malfeas',
    category: 'Franchise Universe',
    universe: 'Exalted: Shadowlands & Malfeas',
    primaryTag: 'Fantasy',
    cpDelta: 6,
    description:
      'The blighted frontier where Deathlords command undead legions inside bleeding Shadowlands, while the twisted demon-prisons of Malfeas simmer beyond the edge of Creation.',
  },
  {
    id: 'set-univ-domination',
    title: 'The Domination',
    category: 'Franchise Universe',
    universe: 'The Domination',
    primaryTag: 'Sci-Fi',
    cpDelta: 5,
    description:
      'A grim alternate history locked in total-war brinkmanship against an expansionist industrial empire, defined by espionage, resistance networks, and ruthless geopolitics.',
  },
  {
    id: 'set-univ-12-monkeys',
    title: '12 Monkeys',
    category: 'Franchise Universe',
    universe: '12 Monkeys',
    primaryTag: 'Sci-Fi',
    cpDelta: 3,
    description:
      'A fractured temporal thriller where desperate survivors splinter backward through decades using experimental time machines to halt a world-ending plague and the Army of the Twelve Monkeys.',
  },
  {
    id: 'set-univ-lost-girl',
    title: 'Lost Girl',
    category: 'Franchise Universe',
    universe: 'Lost Girl',
    primaryTag: 'Fantasy',
    cpDelta: 1,
    description:
      'A hidden urban society of Light and Dark Fae woven beneath modern cities, governed by clan treaties, succubus politics, rogue mercenaries, and ancient blood feuds.',
  },
  {
    id: 'set-univ-shield-hero',
    title: 'Rising of the Shield Hero',
    category: 'Franchise Universe',
    universe: 'Rising of the Shield Hero',
    primaryTag: 'Anime & Isekai',
    cpDelta: 3,
    description:
      'A summoned-hero fantasy kingdom threatened by periodic Waves of Catastrophe, where court intrigue, legendary cardinal weapons, and distrustful factions test every ally.',
  },
  {
    id: 'set-univ-witcher',
    title: 'The Witcher',
    category: 'Franchise Universe',
    universe: 'The Witcher',
    primaryTag: 'Fantasy',
    cpDelta: 3,
    description:
      'A war-scarred dark fantasy Continent haunted by post-Conjunction monsters, paranoid kings, scheming sorceresses, Scoia’tael guerrillas, and pragmatic mutated monster hunters.',
  },
  {
    id: 'set-univ-ahs',
    title: 'American Horror Story',
    category: 'Franchise Universe',
    universe: 'American Horror Story',
    primaryTag: 'Fantasy',
    cpDelta: 4,
    description:
      'An eerie anthology-style America saturated with haunted estates, cursed asylums, secret covens, and urban legends that refuse to stay buried.',
  },
  {
    id: 'set-univ-sword-of-truth',
    title: 'Sword of Truth',
    category: 'Franchise Universe',
    universe: 'Sword of Truth',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    description:
      'A classic epic fantasy split across the Midlands, D’Hara, and the Imperial Order, driven by additive and subtractive magic, Confessors, Wizards, and strict philosophical conflicts.',
  },
  {
    id: 'set-univ-lexx',
    title: 'Lexx',
    category: 'Franchise Universe',
    universe: 'Lexx',
    primaryTag: 'Sci-Fi',
    cpDelta: 4,
    description:
      'A surreal dark-comedy space opera across the Light and Dark Universes, featuring insectoid starships, bizarre tyranny, dead assassins, and planet-eating living vessels.',
  },
  {
    id: 'set-univ-stargate',
    title: 'Stargate',
    category: 'Franchise Universe',
    universe: 'Stargate',
    primaryTag: 'Sci-Fi',
    cpDelta: 0,
    description:
      'Contemporary Earth secretly connected to hundreds of worlds via an ancient wormhole network, balancing military exploration against Goa’uld system lords, Replicators, and Ori zealots.',
  },
  {
    id: 'set-univ-avatar',
    title: 'Avatar (Pandora)',
    category: 'Franchise Universe',
    universe: 'Avatar',
    primaryTag: 'Sci-Fi',
    cpDelta: 0,
    description:
      'The lush, bioluminescent moon Pandora orbiting Polyphemus, where Na’vi clans live in neural harmony with Eywa while off-world industrial forces contest its priceless minerals.',
  },
  {
    id: 'set-univ-buffy',
    title: 'Buffy the Vampire Slayer',
    category: 'Franchise Universe',
    universe: 'Buffy the Vampire Slayer',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    description:
      'A modern California town perched atop an active Hellmouth, where Slayers, Watchers, witches, vampires, and dry wit stand between ordinary teenagers and weekly apocalypses.',
  },
  {
    id: 'set-univ-scream-queens',
    title: 'Scream Queens',
    category: 'Franchise Universe',
    universe: 'Scream Queens',
    primaryTag: 'Fantasy',
    cpDelta: 1,
    description:
      'A stylized, darkly satirical campus setting dominated by ruthless sorority hierarchies, eccentric administrators, viral gossip, and theatrical masked killers.',
  },
  {
    id: 'set-univ-fort-salem',
    title: 'Motherland: Fort Salem',
    category: 'Franchise Universe',
    universe: 'Motherland: Fort Salem',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    description:
      'An alternate United States where witches form the backbone of military defense, weaving harmonic vocal magic at Fort Salem while hunting insurgent Spree cells and ancient enemies.',
  },
  {
    id: 'set-univ-the-100',
    title: 'The 100',
    category: 'Franchise Universe',
    universe: 'The 100',
    primaryTag: 'Sci-Fi',
    cpDelta: 4,
    description:
      'A post-apocalyptic Earth nearly a century after nuclear devastation, caught between orbital Ark survivors, fiercely territorial Grounder clans, and sealed Mountain bunkers.',
  },
  {
    id: 'set-univ-bobiverse',
    title: 'Bobiverse',
    category: 'Franchise Universe',
    universe: 'Bobiverse',
    primaryTag: 'Sci-Fi',
    cpDelta: -4,
    description:
      'An expansive hard-sci-fi frontier led by replicated human intelligences aboard Von Neumann probes exploring star systems, defending nascent colonies, and engineering orbital megastructures.',
  },
  {
    id: 'set-univ-primal-hunter',
    title: 'The Primal Hunter',
    category: 'Franchise Universe',
    universe: 'The Primal Hunter',
    primaryTag: 'Fantasy',
    cpDelta: 4,
    description:
      'A newly integrated multiverse governed by an impartial cosmic System, bursting with dungeons, primordial bloodlines, divine patrons, deadly beasts, and ruthless alchemy.',
  },
  // Expanded Multiverse Universes: Superhero & Grimdark (6)
  {
    id: 'set-univ-worm',
    title: 'Worm / Parahumans (Earth Bet)',
    category: 'Franchise Universe',
    universe: 'Parahumans / Earth Bet',
    primaryTag: 'Superhero',
    cpDelta: 5,
    description:
      'A cynical modern Earth reshaped by traumatic trigger events, parahuman gangs, corporate Protectorate PR, and world-breaking Endbringers looming on the horizon.',
  },
  {
    id: 'set-univ-ward',
    title: 'Ward / Parahumans Sequel',
    category: 'Franchise Universe',
    universe: 'Parahumans / Gimel',
    primaryTag: 'Superhero',
    cpDelta: 4,
    description:
      'The fragile post-apocalyptic reconstruction of Earth Gimel, where strained megacities, broken capes, and unsettled multiverse refugees navigate tenuous truces.',
  },
  {
    id: 'set-univ-marvel',
    title: 'Marvel Universe (Earth-616)',
    category: 'Franchise Universe',
    universe: 'Marvel',
    primaryTag: 'Superhero',
    cpDelta: 4,
    description:
      'A bustling superhero universe stretching from New York street vigilantes to cosmic empires, mutant nations, mystic sorcerers, and reality-bending artifacts.',
  },
  {
    id: 'set-univ-dc',
    title: 'DC Universe (Prime Earth)',
    category: 'Franchise Universe',
    universe: 'DC',
    primaryTag: 'Superhero',
    cpDelta: 4,
    description:
      'A mythic superhero multiverse defined by iconic legacy heroes, ancient gods, lantern corps, hidden magical orders, and recurring Crisis-level threats.',
  },
  {
    id: 'set-univ-invincible',
    title: 'Invincible',
    category: 'Franchise Universe',
    universe: 'Invincible',
    primaryTag: 'Superhero',
    cpDelta: 5,
    description:
      'A high-impact superhero setting hiding brutal interstellar politics beneath bright capes, where Viltrumite conquerors and secret agencies turn ordinary battles devastating.',
  },
  {
    id: 'set-univ-the-boys',
    title: 'The Boys',
    category: 'Franchise Universe',
    universe: 'The Boys',
    primaryTag: 'Superhero',
    cpDelta: 2,
    description:
      'A sharply satirical modern world where corporate-sponsored Supes act as untouchable celebrities managed by Vought International while covert crews expose their crimes.',
  },
  // Expanded Multiverse Universes: Sci-Fi & Cyberpunk (7)
  {
    id: 'set-univ-star-wars',
    title: 'Star Wars (Galactic Era)',
    category: 'Franchise Universe',
    universe: 'Star Wars',
    primaryTag: 'Sci-Fi',
    cpDelta: 1,
    description:
      'A galaxy far, far away rich with hyperspace lanes, smuggler cantinas, ancient Jedi and Sith orders, megacorporations, and sweeping galactic conflicts.',
  },
  {
    id: 'set-univ-star-trek',
    title: 'Star Trek (United Federation)',
    category: 'Franchise Universe',
    universe: 'Star Trek',
    primaryTag: 'Sci-Fi',
    cpDelta: -4,
    description:
      'An optimistic interstellar frontier anchored by Starfleet exploration, diplomacy, holodecks, replicators, and tense border treaties across rival galactic powers.',
  },
  {
    id: 'set-univ-wh40k',
    title: 'Warhammer 40,000',
    category: 'Franchise Universe',
    universe: 'Warhammer 40,000',
    primaryTag: 'Sci-Fi',
    cpDelta: 10,
    description:
      'A grimdark 41st millennium locked in endless total war across a million worlds, where the decaying Imperium, Warp entities, xenos empires, and fanatic legions leave zero peace.',
  },
  {
    id: 'set-univ-mass-effect',
    title: 'Mass Effect',
    category: 'Franchise Universe',
    universe: 'Mass Effect',
    primaryTag: 'Sci-Fi',
    cpDelta: 3,
    description:
      'A bustling Citadel-centered Milky Way connected by ancient mass relays, balancing council diplomacy, biotic operatives, rogue mercenaries, and the looming Reaper cycle.',
  },
  {
    id: 'set-univ-halo',
    title: 'Halo',
    category: 'Franchise Universe',
    universe: 'Halo',
    primaryTag: 'Sci-Fi',
    cpDelta: 4,
    description:
      'A military sci-fi frontier spanning human colonies, Covenant religious armadas, ancient Forerunner ringworlds, and parasitic Flood outbreaks.',
  },
  {
    id: 'set-univ-cyberpunk',
    title: 'Cyberpunk 2077 / Edgerunners',
    category: 'Franchise Universe',
    universe: 'Cyberpunk 2077',
    primaryTag: 'Sci-Fi',
    cpDelta: 3,
    description:
      'A rain-slicked neon metropolis ruled by ruthless megacorps, where cyberware upgrades, black-market netrunners, and street edgerunners trade longevity for legend.',
  },
  {
    id: 'set-univ-doctor-who',
    title: 'Doctor Who',
    category: 'Franchise Universe',
    universe: 'Doctor Who',
    primaryTag: 'Sci-Fi',
    cpDelta: 3,
    description:
      'All of time and space viewed from a blue police box, brimming with alien empires, temporal paradoxes, eccentric geniuses, and terrifying threats behind quiet corners.',
  },
  // Expanded Multiverse Universes: Fantasy & Dark Fantasy (7)
  {
    id: 'set-univ-harry-potter',
    title: 'Harry Potter (Wizarding World)',
    category: 'Franchise Universe',
    universe: 'Harry Potter',
    primaryTag: 'Fantasy',
    cpDelta: -2,
    description:
      'A hidden Wizarding World concealed alongside modern Britain, featuring spellcraft academies, magical ministries, goblin banks, enchanted creatures, and lingering dark legacies.',
  },
  {
    id: 'set-univ-lotr',
    title: 'The Lord of the Rings (Middle-earth)',
    category: 'Franchise Universe',
    universe: 'Middle-earth',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    description:
      'Middle-earth’s ancient expanse of elven havens, dwarf holds, quiet shires, and shadowed fortresses under the growing weight of Sauron and the One Ring.',
  },
  {
    id: 'set-univ-asoiaf',
    title: 'A Song of Ice and Fire',
    category: 'Franchise Universe',
    universe: 'Westeros & Essos',
    primaryTag: 'Fantasy',
    cpDelta: 4,
    description:
      'The politically brutal continents of Westeros and Essos, where noble houses trade blood for thrones as magic flickers back to life and Long Night winters approach.',
  },
  {
    id: 'set-univ-cosmere',
    title: 'The Cosmere (Roshar / Scadrial)',
    category: 'Franchise Universe',
    universe: 'The Cosmere',
    primaryTag: 'Fantasy',
    cpDelta: 3,
    description:
      'A connected stellar cluster of distinct shardworlds like Roshar and Scadrial, each powered by precise Investiture magic systems and manipulated by immortal Worldhoppers.',
  },
  {
    id: 'set-univ-elder-scrolls',
    title: 'The Elder Scrolls (Tamriel)',
    category: 'Franchise Universe',
    universe: 'The Elder Scrolls',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    description:
      'Tamriel’s rich mythic continent of provinces, Daedric Princes, ancient Dwemer ruins, Dragonborn prophecies, and guild politics spanning sword, stealth, and sorcery.',
  },
  {
    id: 'set-univ-dnd-faerun',
    title: 'Dungeons & Dragons (Forgotten Realms)',
    category: 'Franchise Universe',
    universe: 'Forgotten Realms',
    primaryTag: 'Fantasy',
    cpDelta: 1,
    description:
      'The Forgotten Realms’ classic adventure sandbox of bustling Sword Coast cities, Underdark caverns, arcane academies, meddling deities, and monster-filled dungeons.',
  },
  {
    id: 'set-univ-elden-ring',
    title: 'Elden Ring (The Lands Between)',
    category: 'Franchise Universe',
    universe: 'Elden Ring',
    primaryTag: 'Fantasy',
    cpDelta: 7,
    description:
      'The shattered, haunting Lands Between lit by the fractured Erdtree, where demigods wage stalemate wars across ruined cathedrals, scarlet swamps, and cosmic mysteries.',
  },
  // Expanded Multiverse Universes: Anime, Manga & Isekai (10)
  {
    id: 'set-univ-mha',
    title: 'My Hero Academia',
    category: 'Franchise Universe',
    universe: 'My Hero Academia',
    primaryTag: 'Anime & Isekai',
    cpDelta: 0,
    description:
      'A bright near-future society where roughly eighty percent of humanity manifests Quirks, reshaping crime, celebrity culture, rescue work, and competitive hero academies.',
  },
  {
    id: 'set-univ-naruto',
    title: 'Naruto (Shinobi Continent)',
    category: 'Franchise Universe',
    universe: 'Naruto',
    primaryTag: 'Anime & Isekai',
    cpDelta: 3,
    description:
      'A shinobi continent of hidden villages, elemental jutsu, bloodline clans, tailed beasts, and tense truces forged from decades of covert warfare.',
  },
  {
    id: 'set-univ-bleach',
    title: 'Bleach (Soul Society & Karakura)',
    category: 'Franchise Universe',
    universe: 'Bleach',
    primaryTag: 'Anime & Isekai',
    cpDelta: 4,
    description:
      'Modern Japan layered beside Soul Society, Hueco Mundo, and the spirit realms, balanced by Zanpakuto-wielding Soul Reapers, Hollows, Quincies, and immense spiritual pressure.',
  },
  {
    id: 'set-univ-one-piece',
    title: 'One Piece (Grand Line)',
    category: 'Franchise Universe',
    universe: 'One Piece',
    primaryTag: 'Anime & Isekai',
    cpDelta: 2,
    description:
      'A vast oceanic world split by the Grand Line, teeming with eccentric islands, Devil Fruit powers, ambitious pirate crews, revolutionary cells, and the World Government.',
  },
  {
    id: 'set-univ-jjk',
    title: 'Jujutsu Kaisen',
    category: 'Franchise Universe',
    universe: 'Jujutsu Kaisen',
    primaryTag: 'Anime & Isekai',
    cpDelta: 5,
    description:
      'Modern Japan shadowed by Cursed Spirits born from negative emotion, policed by secretive jujutsu sorcerers wielding intricate techniques and lethal Domain Expansions.',
  },
  {
    id: 'set-univ-fate',
    title: 'Fate / Type-Moon (Nasuverse)',
    category: 'Franchise Universe',
    universe: 'Type-Moon / Fate',
    primaryTag: 'Anime & Isekai',
    cpDelta: 4,
    description:
      'A concealed modern world of ruthless mage associations, Mystic Codes, and secret Holy Grail Wars summoning legendary Heroic Spirits of history and myth.',
  },
  {
    id: 'set-univ-overlord',
    title: 'Overlord (New World)',
    category: 'Franchise Universe',
    universe: 'Overlord',
    primaryTag: 'Anime & Isekai',
    cpDelta: 4,
    description:
      'A vibrant fantasy New World rattled by the sudden arrival of overpowered guild fortresses, tiered magic systems, kingdoms, and fiercely loyal non-human guardians.',
  },
  {
    id: 'set-univ-tensura',
    title: 'That Time I Got Reincarnated as a Slime',
    category: 'Franchise Universe',
    universe: 'Tensura',
    primaryTag: 'Anime & Isekai',
    cpDelta: 2,
    description:
      'A lively isekai continent governed by Unique Skills, Demon Lord councils, monster federations, ancient dragons, and rapidly evolving fantasy nations.',
  },
  {
    id: 'set-univ-chainsaw-man',
    title: 'Chainsaw Man',
    category: 'Franchise Universe',
    universe: 'Chainsaw Man',
    primaryTag: 'Anime & Isekai',
    cpDelta: 6,
    description:
      'An alternate 1990s world haunted by Devils born from human fears, where Public Safety hunters make desperate contracts simply to survive the next devil attack.',
  },
  {
    id: 'set-univ-attack-on-titan',
    title: 'Attack on Titan',
    category: 'Franchise Universe',
    universe: 'Attack on Titan',
    primaryTag: 'Anime & Isekai',
    cpDelta: 6,
    description:
      'A claustrophobic world behind towering concentric walls besieged by relentless Titans, shaped by ODM gear combat, desperate reconnaissance, and buried historical conspiracies.',
  },
  // Location
  {
    id: 'set-Location-1',
    title: 'Random',
    category: 'Location',
    cpDelta: 8,
    description:
      'You don’t get to choose your starting location.',
  },
  {
    id: 'set-Location-2',
    title: 'Personal Island',
    category: 'Location',
    cpDelta: 3,
    description:
      'You find yourself on an island far from civilization and rich with any kind of resource you need to create a base. It comes with a complimentary volcano, a rich underground, and is a long-lasting place with various animals and fruits. It even has an abandoned ruined shack with various damaged tools inside.',
  },
  {
    id: 'set-Location-3',
    title: 'Ocean',
    category: 'Location',
    cpDelta: 10,
    description:
      'You find yourself in the middle of the Atlantic Ocean with no islands within hundreds of miles at minimum.',
  },
  {
    id: 'set-Location-4',
    title: '30,000–40,000 ft in the Air',
    category: 'Location',
    cpDelta: 12,
    description:
      '‘Whoops!’ It seems you’ve been transported high into the sky and will immediately begin falling to earth. I hope you brought a good book, it will take you two and a half minutes to hit the ground without any aid.',
  },
  {
    id: 'set-Location-5',
    title: 'Moon',
    category: 'Location',
    cpDelta: 15,
    description:
      'You find yourself on the bright side of the Moon.',
  },
  {
    id: 'set-Location-6',
    title: 'Mars',
    category: 'Location',
    cpDelta: 17,
    description:
      'You find yourself stranded on Mars.',
  },
  {
    id: 'set-Location-7',
    title: 'City',
    category: 'Location',
    cpDelta: -3,
    description:
      'You appear in any city of your choice in your chosen setting.',
  },
  {
    id: 'set-Location-8',
    title: 'Prison',
    category: 'Location',
    cpDelta: 13,
    description:
      'You appear inside a locked holding cell within a jail, dungeon or any other facility designed for imprisonment such as a mad scientist’s quarantine chamber, ship’s brig or military black site.',
  },
  {
    id: 'set-Location-9',
    title: 'Alien Planet',
    category: 'Location',
    cpDelta: 14,
    description:
      'You start on a planet of your choice that isn’t Earth. It will be very lonely in a universe without widespread alien life and/or space travel. If the planet doesn’t have a breathable atmosphere, then you’d better come with your own space suit and habitat.',
  },
  {
    id: 'set-Location-10',
    title: 'Battlefield',
    category: 'Location',
    cpDelta: 12,
    description:
      'You appear in the middle of an active conflict. This could be a raging warzone, gladiatorial arena, chaotic street skirmish or any other location featuring fierce ongoing fighting.',
  },
  {
    id: 'set-Location-11',
    title: 'Quiet Crossroads',
    category: 'Location',
    cpDelta: 1,
    description:
      'You arrive along a calm, well-traveled road or transit hub on the outskirts of civilization, giving you breathing room to orient yourself and choose your first destination.',
  },
  {
    id: 'set-Location-12',
    title: 'Intruder Alert',
    category: 'Location',
    cpDelta: 8,
    description:
      'You appear inside the base of people who will assume you to be an enemy.',
  },
  {
    id: 'set-Location-13',
    title: 'Active Crime Scene',
    category: 'Location',
    cpDelta: 15,
    description:
      'You appear at the scene of an ongoing serious violent crime, such as first-degree murder, kidnapping or armed robbery. Be aware that the perpetrators may not want to leave any potential witnesses alive. Alternatively, you can be the victim instead, with the crime occurring right after you arrive.',
  },
  // World & Reality Modifiers
  {
    id: 'set-World-&-Reality-1',
    title: 'Separated Universe',
    category: 'World & Reality Modifiers',
    cpDelta: -5,
    description:
      'The universe you’re entering now is separated from the rest of its original multiverse. This makes it far harder for any being, including even multiverse-level beings, to travel to and access your universe. This universe still has full access to its various dimensions and even timelines, if it has them. Note: It’s easier to get out of your universe to the wider multiverse than into your universe.',
  },
  {
    id: 'set-World-&-Reality-2',
    title: 'The Universal Language',
    category: 'World & Reality Modifiers',
    cpDelta: -2,
    description:
      'Everyone speaks the universal language, English. From the Americans, Chinese, to the space Australians, they all speak English. English isn’t the only language, just the language everyone can speak. Or if you’re boring, you can choose another language.',
  },
  // Biology & Species Modifiers
  {
    id: 'set-Biology-&-Species-1',
    title: 'Extended Biosphere Vitality',
    category: 'Biology & Species Modifiers',
    cpDelta: -4,
    description:
      'All native sapient species enjoy doubled healthy lifespans and heightened resistance to mundane plagues.',
  },
  {
    id: 'set-Biology-&-Species-2',
    title: 'Gender Ratio Change',
    category: 'Biology & Species Modifiers',
    cpDelta: -2,
    description:
      'You can freely decide the gender distribution of the world. From one gender simply outnumbering another to erasing one gender entirely. You can decide if this happens upon your arrival or is retroactive. In the case of the latter, the society has adapted to function perfectly even in these unusual circumstances, whether by means of biology, technology, magic, or any other means.',
  },
  // Event & History Modifiers
  {
    id: 'set-Event-&-History-1',
    title: 'A Darker Yesterday',
    category: 'Event & History Modifiers',
    cpDelta: 6,
    description:
      'While this world is for the most part completely identical to the fictional world you know (barring the effects of other modifiers), one or more characters of your choice that you can genuinely say you like will have led a sadder, much more tragic life here without affecting the overall state of the world before your arrival.',
  },
  {
    id: 'set-Event-&-History-2',
    title: 'Isekai’d',
    category: 'Event & History Modifiers',
    cpDelta: 15,
    description:
      'It’s an unknown phenomenon, but when certain people undergo immense stress, they simply disappear. The chances of this seem to grow exponentially if they were hit by a truck. It was only through the reveal of an Otherworld with a Teleportation Cheat that Humanity was able to learn that the people who disappeared were Isekai’d to one of the many fantasy worlds. Every Earth has its own Isekai world connected to it.',
  },
  // Powers Modifiers
  {
    id: 'set-Powers-Modifiers-1',
    title: 'Harmonic Power Ceiling',
    category: 'Powers Modifiers',
    cpDelta: -5,
    description:
      'Prevents absurd cosmic power inflation; tactical skill and preparation remain decisive even against legendary foes.',
  },
  {
    id: 'set-Powers-Modifiers-2',
    title: 'Volatile Surge Thresholds',
    category: 'Powers Modifiers',
    cpDelta: 7,
    description:
      'Over-channeling abilities across the entire setting risks spectacular wild surges and localized reality anomalies.',
  },
  // Character & Organization
  {
    id: 'Set-Character-Organization-1',
    title: 'Pragmatic Councils',
    category: 'Character & Organization',
    cpDelta: -6,
    description:
      'Heroic organizations and allied leaders share critical intelligence promptly instead of hoarding secrets.',
  },
  {
    id: 'Set-Character-Organization-2',
    title: 'Syndicate Escalation',
    category: 'Character & Organization',
    cpDelta: 8,
    description:
      'Underworld guilds, slaver houses, and inquisitorial agencies operate with ruthless coordination and long memories.',
  },
  // Social, Cultural & Political Modifiers
  {
    id: 'Set-SCP-1',
    title: 'Open Guild Charter',
    category: 'Social, Cultural & Political Modifiers',
    cpDelta: -4,
    description:
      'Rigid bloodline caste barriers loosen enough that demonstrated craft or valor earns legal standing.',
  },
  {
    id: 'Set-SCP-2',
    title: 'Strict Sumptuary Laws',
    category: 'Social, Cultural & Political Modifiers',
    cpDelta: 6,
    description:
      'Legal codes enforce visible attire, collar marks, and bowing etiquette based on social station and origin.',
  },
  // Other Modifiers
  {
    id: 'set-Other-Modifiers-1',
    title: 'Rule of Cool Physics',
    category: 'Other Modifiers',
    cpDelta: -3,
    description:
      'Dramatic capes never snag inconveniently in combat, glass shatters harmlessly on exits, and acoustics favor speeches.',
  },
  {
    id: 'set-Other-Modifiers-2',
    title: 'Fickle Narrative Irony',
    category: 'Other Modifiers',
    cpDelta: 5,
    description:
      'Boasting about how safe a plan is almost guarantees an amusingly timed complication.',
  },
];

export interface LoreTermEntry {
  term: string;
  /** Optional alternate spellings, plurals, or inflected forms that resolve to this entry. */
  aliases?: string[];
  franchise: string;
  definition: string;
}

export const LORE_GLOSSARY: LoreTermEntry[] = [
  {
    term: "a'dam",
    aliases: ["a'dams", "damane", "sul'dam", "sul'dams"],
    franchise: 'The Wheel of Time',
    definition:
      'An a’dam is a ter’angreal used to control a channeler. The a’dam is most commonly formed out of a flexible silver collar and bracelet, joined by a long silvery leash. The one wearing the bracelet (called the "Sul’dam" in Seanchan) is in control of the a’dam, and has the woman wearing the collar (called a "damane") completely at her mercy. a’dam Traits: It incapacitates the damane if she makes any attempt to open the clasp on the collar, or move an empty bracelet from where it has been placed by a sul’dam. It allows the addition of emotional sensations to the damane’s worldview; she can thus be punished immediately and unavoidably for any transgressions, a fact used liberally in most training. Any pain inflicted on a sul’dam is also felt by the damane twice as severely, effectively preventing a damane from attacking her sul’dam. A damane cannot pick up a weapon. If a damane thinks of using an object as a weapon, she will not be able to pick it up until she completely expunges the thought from her mind. When the bracelet is not worn by a sul’dam, moving it will incapacitate the damane with pain and nausea. A sul’dam can make a damane embrace or release the True Source at will.',
  },
  {
    term: 'Saidar',
    aliases: ['saidin'],
    franchise: 'The Wheel of Time',
    definition:
      'Saidar (pronounced: sah-ih-DAHR) is the female half of the One Power. Unlike the more violent saidin, saidar is said to be a "river of Power" which must be surrendered to or "embraced" in order to gain control. It translates as "female power" from the Old Tongue.',
  },
  {
    term: 'ji’e’toh',
    aliases: ["ji'e'toh", 'jietoh'],
    franchise: 'The Wheel of Time',
    definition:
      'The strict Aiel code of honor and obligation (“honor and duty”) governing combat, hospitality, and gai’shain.',
  },
  {
    term: 'Taming cycles',
    aliases: ['Taming cycle'],
    franchise: 'Pokegirl World Project',
    definition:
      'Like other pokecenter devices, they work by digitally sharing information with the pokeball to affect the pokegirl inside. This also ensures that pokeballs that are defective or flagged as being stolen won’t be used. A Taming cycle is a process that pacifies a pokegirl by heightening and playing on her natural instincts, making her comfortably obedient if she is otherwise too rowdy or wild to be Tamed successfully, or if initial Tamings don’t take. There are multiple levels of Taming cycles, with each higher level being stronger than the last. A Level 1 cycle is the same as a pokeball, and the newest Taming cycle devices don’t feature this level at all (though they don’t renumber the scale so as not to cause confusion). Level 2 is slightly higher, and in general is enough to bring a grouchy or otherwise obstinate pokegirl back in line. Pokegirls who are already fully obedient tend to enjoy level 2 cycles as a reward, since they find them soothing and relaxing by reiterating what they already know. Level 3 cycles are stronger, usually used on captured Feral pokegirls that are too dangerous to Tame before being fully subdued, or if they are too strong for a pokeball to condition. Level 4 Taming cycles are extremely strong, being used mostly to ’correct’ pokegirls who are lesbian in taste so that they are either bisexual or heterosexual (Tamer’s choice, the machine has either setting, though it defaults to heterosexual with mild bisexual tendencies). A pokegirl run through a level 4 Taming cycle tends to be dazed for days on end afterwards, having trouble thinking clearly and following complex instructions. They tend to be almost mechanical in disposition until about a week afterwards. Level 5 Taming cycles are the highest. These cycles completely wipe away a pokegirl’s memory of herself, save for her name. She still understands that she’s a pokegirl, and basic things such as having a master, being in a Harem, etc., but she knows nothing about herself, and tends not to care either. This option is mostly used on Threshold girls who are so miserable with losing their humanity that they can’t stand it anymore. Most Tamers never run their pokegirls through a level 5 cycle, since it would wipe out all their hard work in customizing their pokegirls in thought, action, habits, etc.',
  },
  {
    term: 'POKEGIRL',
    aliases: ['Pokegirls', 'pokégirl', 'pokégirls'],
    franchise: 'Pokegirl World Project',
    definition:
      'A pokegirl is a female creature with special powers, an impressive libido, and a natural psychology to submit to a "master." Some were human females who have undergone Threshold and transformed. All pokegirls have some sort of special ability, if not looks, that separates them from normal females. Pokegirls were originally created by Sukebe as super-soldiers, sexual partners, and servants. During the war against Sukebe, some people found that they could make pokegirls loyal to a single person and this knowledge spread. A person who did this was called a Tamer. Pokegirls now act as a human’s friend/slave/partner/whatever. There are two categories of pokegirls, Domestic and Feralborn. Feralborn pokegirls are birthed, usually by parthenogenesis, by pokegirls who have themselves gone Feral. Since they spend their formative years living like wild beasts, they are very animalistic in thought and possess strong powers. Domestic pokegirls are ones that were either born in a Breeder’s farm or were a human female that underwent Threshold. Domestic pokegirls normally have less power than a Feralborn one, but will possess more intelligence. It is possible to increase a Feralborn pokegirl’s intelligence, but most Tamers consider this a waste of time when they could be enhancing their combative skills. All pokegirls have a lifespan equal to that of humans, save those with the Longevity enhancement. Pokegirls with the Longevity enhancement can live for centuries. They undergo their first puberty normally, but only undergo their second one when they reach middle age for them, which can take hundreds of years. Pokegirls all have strong desires to have sex, to a greater or lesser degree depending on the specific type of pokegirl, but these hormones only kick in during their first puberty, which happens around the same time a human girl would undergo maturity. Pokegirls are infertile as far as normal reproduction goes, being able to bear young only from parthenogenesis. There are several categories of pokegirl which describe what abilities they have or what their general attitude is like. These abilities are now used in many things aside from combat, as most technology was destroyed during Sukebe’s War. While some hate pokegirls, most understand that this is the only way humans will survive in this new, chaotic world.',
  },
  {
    term: 'THRESHOLD',
    aliases: ['Thresholds'],
    franchise: 'Pokegirl World Project',
    definition:
      'Threshold is when a human female is forced to deal with any pokegirl blood in them. Not all girls with pokegirl ancestry go through Threshold, but those that do always do so during puberty. A female that succumbs to Threshold is forever changed into a pokegirl, but some researchers are trying to find a way to prevent Threshold or even reverse it. Threshold can happen anytime during puberty to a female, but is more likely to happen if they interact with pokegirls often. There are also some mod-chips for pokeballs that are said to force a human female to undergo Threshold when used. ',
  },
  {
    term: 'BLOOD GIFT',
    aliases: ['Blood Gifts', 'Blood Gifted'],
    franchise: 'Pokegirl World Project',
    definition:
      'Whereas females with pokegirl ancestry are at risk of going through Threshold, males with pokegirl ancestry have a chance to have Blood Gifts. A Blood Gift is a special power, usually elemental in nature, that a male may have. Multiple Blood Gifts are possible, and need not be of related powers, but the more Blood Gifts are present, the more likely at least one Blood Curse is there also. The special properties of a Blood Gift are usually present at birth, and can be determined by the right kind of test. However, there have been cases of undetectable "latent" Blood Gifts emerging during puberty or a traumatic event in a male’s life. Very rarely, some males have True Blood Gifts, which is a special suite of Blood Gifts that have the same "theme." Female humans can have Blood Gifts, but such a thing is so rare as to be unheard of, and should a Blood Gifted female be found, it’s generally only a matter of time before she undergoes Threshold, usually into a type of pokegirl that matches the Blood Gift. ',
  },
  {
    term: 'BLOOD CURSE',
    aliases: ['Blood Curses'],
    franchise: 'Pokegirl World Project',
    definition:
      'Much more rare than Blood Gifts are Blood Curses. Whereas a Blood Gift bestows a special power on its bearer, a Blood Curse gives him a deficiency of some sort. These are usually found in people with two or more Blood Gifts, only rarely turning up in a person with no Blood Gifts at all. It is extremely rare for a person to have more than one Blood Curse. While there could in theory be True Blood Curses, no one has ever heard of such a thing. As with Blood Gifts, it’s possible to find a female with one, but is exceedingly rare, and is practically a guarantee that such a girl will become a pokegirl. ',
  },
  {
    term: 'prana-bindu',
    aliases: ['prana bindu'],
    franchise: 'Dune',
    definition:
      'Prana-bindu training denotes supreme control of nerves and muscles. Prana-bindu training was a cornerstone of the Bene Gesserit, and all adepts, from acolytes to Sisters, to Reverend Mothers, were trained in this way.',
  },
  {
    term: 'Sapho',
    aliases: ['Juice of Sapho', 'sapho juice'],
    franchise: 'Dune',
    definition:
      'Sapho, or more commonly the Juice of Sapho, was a high-energy liquid extracted from the barrier roots of a plant from Ecaz. Mainly consumed by Mentats, it amplified their mental powers. Users develop deep ruby stains on their mouth and lips.',
  },
  {
    term: "kelno'reem",
    aliases: ['kelnoreem'],
    franchise: 'Stargate',
    definition:
      'A deep meditative trance state practiced by Jaffa warriors to commune with their symbiote, accelerate healing, and restore stamina.',
  },
  {
    term: "Rada'Han",
    aliases: ["Rada'Hans"],
    franchise: 'Sword of Truth',
    definition:
      'An enchanted iron collar forged by the Sisters of the Light to restrain gifted spellcasters and discipline unauthorized magic use.',
  },
  {
    term: 'Tsaheylu',
    aliases: ['tsaheylu bond'],
    franchise: 'Avatar',
    definition:
      'The neural bond formed by linking Na’vi sensory queues with Pandora’s fauna or the Spirit Tree network, sharing immediate perception.',
  },
  {
    term: 'Klyntar',
    aliases: ['Klyntars'],
    franchise: 'Marvel',
    definition:
      'A cosmic race of symbiotic living organisms that bond with hosts to form adaptive biological suits and enhanced combat forms.',
  },
  {
    term: 'Zanpakuto',
    aliases: ['Zanpakutō', 'Zanpakutos', 'Zanpakutōs'],
    franchise: 'Bleach',
    definition:
      'A spirit-forged soul blade reflecting its wielder’s spiritual essence, capable of unlocking Shikai and Bankai release states.',
  },
  {
    term: 'Arcanoi',
    aliases: ['Arcanos'],
    franchise: 'Exalted',
    definition:
      'Supernatural ghostly arts practiced by Underworld shades, powered by Passions and anchored Fetters.',
  },
  {
    term: 'Zion',
    aliases: ['Scion'],
    franchise: 'Parahumans / Meta Standard',
    definition:
      'The existential multiverse apex threat (Scion) used as the benchmark calibration point for universal Drawback-removal conditions.',
  },
];

/* PERSISTED_EDITS_START -- Auto-written by the MultiverseCodex exe when in-app edits change. Do not edit manually. */
export const PERSISTED_EDITS: PersistedEdits = {
  "entryOverrides": {
    "pwr-codex-sanctum": {
      "title": "Create Your Own Demiplane",
      "createdAt": "2026-12-18T17:06:59.465Z",
      "updatedAt": "2026-12-18T17:06:59.465Z"
    },
    "pwr-threshold-step": {
      "title": "Expanding Dimensions",
      "createdAt": "2026-12-18T18:25:45.107Z",
      "updatedAt": "2026-12-18T18:25:45.107Z"
    },
    "pwr-OOP-1": {
      "title": "Horadric Cube",
      "description": "This ancient artifact, this cube, mixes and enhances anything placed in it. Most of the time it produces worthless items, but occasionally you can get an extraordinary result.",
      "cpDelta": -21,
      "createdAt": "2026-12-18T21:02:35.929Z",
      "updatedAt": "2026-12-18T21:04:56.762Z"
    },
    "pwr-OOP-2": {
      "title": "Duplicator",
      "description": "Tesla's latest invention! It consumes an unimaginable amount of energy, but allows you to create an exact copy of any object! It is better not to experiment with living beings, and even more so with yourself...",
      "cpDelta": -18,
      "createdAt": "2026-12-18T21:03:34.531Z",
      "updatedAt": "2026-12-18T21:05:10.891Z"
    },
    "Set-SCP-1": {
      "title": "Sexual History Trackers",
      "description": "There are now a number of websites dedicated to tracking the sexual information of anyone even remotely famous. This includes such things as number of blowjobs given/received, largest cock taken, known kinks/fetishes, virginity status, and more. This information is surprisingly accurate and can never be truly scrubbed from the web.",
      "cpDelta": 2,
      "createdAt": "2026-12-19T13:22:49.332Z",
      "updatedAt": "2026-12-19T13:23:02.426Z"
    },
    "Set-SCP-2": {
      "title": "Slavery Again!",
      "description": "Slavery has been overtly legalized in limited contexts. This is usually only valid for criminals and people deep in debt, but as in many things, those with power and influence are sometimes able to bend the rules.",
      "createdAt": "2026-12-19T13:23:18.957Z",
      "updatedAt": "2026-12-19T13:23:26.157Z"
    },
    "set-Powers-Modifiers-1": {
      "title": "Cursed Equipment",
      "description": "Magical items you find have a chance of being cursed.\nSo your sword might only deal erotic damage, your armor might turn pain into pleasure, or your clothes might be lined with tentacles.",
      "createdAt": "2026-12-19T18:03:41.685Z",
      "updatedAt": "2026-12-19T18:03:50.632Z"
    },
    "pwr-telekinetic-loom": {
      "title": "Mind's Eye",
      "description": "This gene boosts an individual's ability to perceive weak or vulnerable points easier. Users are also observed to be able to \"see\" even if blinded.",
      "cpDelta": -4,
      "createdAt": "2026-12-20T20:44:41.781Z",
      "updatedAt": "2026-12-20T20:44:49.897Z"
    },
    "pwr-hyper-reflex": {
      "title": "Photosynthesis",
      "description": "You can sustain yourself off of sunlight.",
      "cpDelta": -2,
      "createdAt": "2026-12-20T20:45:38.467Z",
      "updatedAt": "2026-12-20T20:45:44.199Z"
    },
    "Set-Character-Organization-1": {
      "title": "Dark Cults",
      "description": "TBD",
      "createdAt": "2026-12-20T22:43:24.114Z",
      "updatedAt": "2026-12-20T22:43:44.677Z"
    },
    "set-univ-exalted-creation": {
      "title": "Creation (Exalted)",
      "description": "TBD",
      "createdAt": "2026-12-21T03:09:08.689Z",
      "updatedAt": "2026-12-21T03:09:17.975Z"
    },
    "set-univ-exalted-shadow": {
      "title": "DanMachi",
      "universe": "DanMachi",
      "description": "TBD",
      "createdAt": "2026-12-21T03:10:03.068Z",
      "updatedAt": "2026-12-21T03:10:12.607Z"
    },
    "pwr-Magic-Mystic-1": {
      "universe": "D&D/Pathfinder",
      "createdAt": "2026-12-22T22:14:38.610Z",
      "updatedAt": "2026-12-22T22:14:38.610Z"
    },
    "pwr-Esoteric-Abstract-1": {
      "title": "Abnormal (Medaka Box)",
      "universe": "Medaka Box",
      "description": "TBD",
      "createdAt": "2026-12-23T13:10:28.121Z",
      "updatedAt": "2026-12-23T13:10:46.203Z"
    },
    "meta-oop-sec:custom-oop-sec-mxy1dzho-w9ls": {
      "title": "Ponyplay Gear",
      "description": "Bridles, blinders, masks, plumes, reins, and carts."
    },
    "meta-oop-sec:custom-oop-sec-mxy1fqhy-nzv7": {
      "title": "Gags",
      "description": "Restraint gags and mouthpieces."
    }
  },
  "customGroups": [],
  "customSectionEntries": [],
  "deletedIds": []
};
/* PERSISTED_EDITS_END */
