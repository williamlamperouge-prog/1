import type {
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

export const POWER_OPTIONS: PowerOption[] = [
  // Lesser Powers
  {
    id: 'pwr-1',
    title: 'Mover (Reaction)',
    category: 'Lesser Powers',
    universe: 'Universal',
    cpDelta: -1,
    rating: 'sfw',
    description:
      'It takes a third of the time it would otherwise for you to react to stimuli. The average human can react in 0.2 seconds, with the fastest being 0.15 seconds. If you had average human reflexes, your reaction time is now 1/15 of a second or 0.067 seconds.',
  },
  {
    id: 'pwr-2',
    title: 'Striker (Finger Painting)',
    category: 'Lesser Powers',
    universe: 'Universal',
    cpDelta: -1,
    rating: 'sfw',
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
    rating: 'sfw',
    description:
      'Every third day you will be able to split your body into two, with you staying in control of one of them and a clone of your mind placed in the other. The only difference between the two of you is that the clone will be completely loyal to you, they will not have your powers, know that you are the leader, and be 100 percent okay with it.',
  },
  {
    id: 'pwr-hyper-reflex',
    title: 'Bullet-Time Reflexes',
    category: 'Physical Powers',
    universe: 'Universal',
    cpDelta: -12,
    rating: 'sfw',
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
    rating: 'sfw',
    description:
      `You are at the top of your species. Your physical and mental condition is unparalleled. Every aspect of your being is enhanced to be greater than any other member of your species.

Inherent racial weakness find no hold on you. You could walk under the glorious light of the sun if you were a vampire, and retain your mind while bathing in the beauty of a full moon as a werewolf. All racial abilities are enhanced and your potential is no longer limited.

You may even generate abilities unique to yourself through enough experience and determination. Mastering abilities associated with your species becomes significantly easier, such as shape-shifting into a wolf at any time as a werewolf or becoming proficient in blood magic as a vampire.`,
  },
  {
    id: 'pwr-morph-sculpt',
    title: 'Self-Biokinesis',
    category: 'Species and Genetics Powers',
    universe: 'Universal',
    cpDelta: -16,
    rating: 'mature',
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
    rating: 'sfw',
    description:
      'Instantaneous muscle-memory fluency across armed and unarmed martial traditions, adapting smoothly to any local physics.',
  },
  {
    id: 'pwr-qi-meridian',
    title: 'Internal Meridian Flow',
    category: 'Martial Arts and Techniques Powers',
    universe: 'Universal',
    cpDelta: -13,
    rating: 'sfw',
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
    rating: 'sfw',
    description:
      'Manipulate objects at range with fine-grained dexterity capable of threading needles or halting incoming projectiles.',
  },
  {
    id: 'pwr-parallel-threads',
    title: 'Parallel Thought Streams',
    category: 'Mental and Psychic Powers',
    universe: 'Universal',
    cpDelta: -12,
    rating: 'sfw',
    description:
      'Maintain four independent lines of analysis simultaneously without headache or sensory loss.',
  },
  // Magic and Mystic Powers
  {
    id: 'pwr-runic-atelier',
    title: 'Runic Enchanter',
    category: 'Magic and Mystic Powers',
    universe: 'Universal',
    cpDelta: -14,
    rating: 'sfw',
    description:
      'Inscribe self-sustaining geometric wards, spatial pouches, and elemental enchantments onto mundane materials.',
  },
  {
    id: 'pwr-astral-sorcery',
    title: 'Arcane Polymath',
    category: 'Magic and Mystic Powers',
    universe: 'Universal',
    cpDelta: -18,
    rating: 'sfw',
    description:
      'Intuitively translate and cast spells across divergent magical traditions without catastrophic backlash.',
  },
  // Spiritual and Divine Powers
  {
    id: 'pwr-sanctuary-halo',
    title: 'Purifying Radiance',
    category: 'Spiritual and Divine Powers',
    universe: 'Universal',
    cpDelta: -14,
    rating: 'sfw',
    description:
      'Cleanse curses, mental possessions, and corrupting miasma within a thirty-meter aura of calm light.',
  },
  {
    id: 'pwr-soul-anchor',
    title: 'Inviolable Soul',
    category: 'Spiritual and Divine Powers',
    universe: 'Universal',
    cpDelta: -15,
    rating: 'sfw',
    description:
      'Your soul cannot be involuntarily harvested, split, or enslaved by infernal pacts or necromantic rituals.',
  },
  // Technology and Artifice Powers
  {
    id: 'pwr-omni-fabricator',
    title: 'Artificer Intuition',
    category: 'Technology and Artifice Powers',
    universe: 'Universal',
    cpDelta: -15,
    rating: 'sfw',
    description:
      'Reverse-engineer alien circuitry, magic-tech hybrids, and orbital reactors simply by inspecting working components.',
  },
  {
    id: 'pwr-nanite-forge',
    title: 'Subdermal Utility Swarm',
    category: 'Technology and Artifice Powers',
    universe: 'Universal',
    cpDelta: -14,
    rating: 'sfw',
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
    rating: 'sfw',
    description:
      'Conjure a doorway to a personal extraplanar library and workshop complete with clean air, stasis vaults, and controllable climate.',
  },
  {
    id: 'pwr-threshold-step',
    title: 'Planar Step',
    category: 'Dimension and Territory Powers',
    universe: 'Universal',
    cpDelta: -14,
    rating: 'sfw',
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
    rating: 'sfw',
    description:
      'Speak, read, and comprehend every spoken, written, signed, or telepathic language encountered.',
  },
  {
    id: 'pwr-field-triage',
    title: 'Restorative Touch',
    category: 'Utility and Support Powers',
    universe: 'Universal',
    cpDelta: -10,
    rating: 'sfw',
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
    rating: 'sfw',
    description:
      'Summon an intelligent spirit or clockwork courier capable of scouting, carrying messages, and tending camp.',
  },
  {
    id: 'pwr-neutral-diplomat',
    title: 'Guild Safe-Conduct',
    category: 'Connections and Minions Powers',
    universe: 'Universal',
    cpDelta: -8,
    rating: 'sfw',
    description:
      'Neutral factions, merchant houses, and border sentries instinctively treat you as an accredited envoy.',
  },
  // Esoteric and Abstract Powers
  {
    id: 'pwr-serendipity-thread',
    title: 'Thread of Serendipity',
    category: 'Esoteric and Abstract Powers',
    universe: 'Universal',
    cpDelta: -16,
    rating: 'sfw',
    description:
      'Subtle probability nudges ensure locked doors happen to have spare keys nearby and stray shots miss vital organs.',
  },
  {
    id: 'pwr-blank-paradox',
    title: 'Acausal Blindspot',
    category: 'Esoteric and Abstract Powers',
    universe: 'Universal',
    cpDelta: -18,
    rating: 'sfw',
    description:
      'Precognition, prophecy, and deterministic fate-reading register only static when attempting to predict your choices.',
  },
  // Foundation Powers
  {
    id: 'pwr-harmonic-core',
    title: 'Unified Energy Core',
    category: 'Foundation Powers',
    universe: 'Universal',
    cpDelta: -15,
    rating: 'sfw',
    description:
      'Converts seamlessly between mana, ki, psionics, biotics, and spiritual pressure without external converters or burnout.',
  },
  {
    id: 'pwr-growth-ceiling',
    title: 'Uncapped Potential',
    category: 'Foundation Powers',
    universe: 'Universal',
    cpDelta: -18,
    rating: 'sfw',
    description:
      'Removes biological, System, and racial level ceilings so deliberate training always yields steady refinement.',
  },
  // Objects of Power
  {
    id: 'pwr-aegis-signet',
    title: 'Signet of Shifting Steel',
    category: 'Objects of Power',
    universe: 'Universal',
    cpDelta: -10,
    rating: 'sfw',
    description:
      'A soul-bound obsidian signet ring that unfolds into tailored armor or a rune-etched blade and returns to your finger on thought.',
  },
  {
    id: 'pwr-infinite-ledger',
    title: 'Archivist Grimoire',
    category: 'Objects of Power',
    universe: 'Universal',
    cpDelta: -9,
    rating: 'sfw',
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
    rating: 'sfw',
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
    rating: 'sfw',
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
      'Multi-select destination worlds across 60+ sci-fi, fantasy, superhero, and anime universes, plus crossover convergence rules.',
  },
  {
    id: 'Location',
    description: 'Specify starting city, orbital station, wilderness frontier, or citadel.',
  },
  {
    id: 'World & Reality Modifiers',
    description: 'Modifiers that change the physical planet, and/or reality in various ways.',
  },
  {
    id: 'Biology & Species Modifiers',
    description: 'Modifiers that change the species and/or biology of the setting.',
  },
  {
    id: 'Event & History Modifiers',
    description: 'Modifiers that change the History of the setting, and/or ensure the happening of certain events.',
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
    description: 'Modifiers that change the Social, Cultural, and/or Political dynamics of a setting.',
  },
  {
    id: 'Other Modifiers',
    description: 'The odd modifiers who don’t really fit elsewhere.',
  },
];

export const SETTING_MODIFIER_OPTIONS: SettingModifierOption[] = [
  // Franchise Universe — Convergence Rules + 62 Multiverse Worlds
  {
    id: 'set-crossover-merge',
    title: 'Dual-Setting Convergence',
    category: 'Franchise Universe',
    universe: 'Multiverse Crossover',
    primaryTag: 'Crossover Rules',
    cpDelta: -6,
    rating: 'sfw',
    description:
      'Merges two or more compatible continents, star sectors, or hidden societies cleanly into a single cohesive world timeline.',
  },
  {
    id: 'set-au-divergence',
    title: 'Clean Slate Alternate Universe',
    category: 'Franchise Universe',
    universe: 'Alternate Timeline',
    primaryTag: 'Crossover Rules',
    cpDelta: -4,
    rating: 'sfw',
    description:
      'Dial back grimdark inevitability slightly; major factions behave with realistic pragmatism rather than suicidal zeal.',
  },
  // Origin Atlas Universes (32)
  {
    id: 'set-univ-wheel-of-time',
    title: 'The Wheel of Time',
    category: 'Franchise Universe',
    universe: 'The Wheel of Time',
    primaryTag: 'Fantasy',
    cpDelta: 0,
    rating: 'sfw',
    description:
      'Set foot in the Westlands as [[Saidar]] and Saidin weave through Tar Valon politics, Seanchan conquests, [[ji’e’toh]] honor, and the approaching Last Battle.',
  },
  {
    id: 'set-univ-culture',
    title: "Iain Banks' Culture",
    category: 'Franchise Universe',
    universe: "Iain Banks' Culture",
    primaryTag: 'Sci-Fi',
    cpDelta: -8,
    rating: 'sfw',
    description:
      'Post-scarcity galactic utopia of benevolent Minds, General Systems Vehicles, Orbital rings, and effortless biological customization.',
  },
  {
    id: 'set-univ-eclipse-phase',
    title: 'Eclipse Phase',
    category: 'Franchise Universe',
    universe: 'Eclipse Phase',
    primaryTag: 'Sci-Fi',
    cpDelta: 4,
    rating: 'sfw',
    description:
      'Transhuman solar system rebuilt after the TITAN Fall—resleeving morphs, cortical stacks, hypercorp meshes, and Pandora Gate horrors.',
  },
  {
    id: 'set-univ-hazbin-hotel',
    title: 'Hazbin Hotel',
    category: 'Franchise Universe',
    universe: 'Hazbin Hotel',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    rating: 'mature',
    description:
      'Pentagram City and the Seven Rings of Hell, brimming with Overlord soul contracts, turf wars, and Charlie Morningstar’s redemption gamble.',
  },
  {
    id: 'set-univ-dune',
    title: 'Dune',
    category: 'Franchise Universe',
    universe: 'Dune',
    primaryTag: 'Sci-Fi',
    cpDelta: 3,
    rating: 'sfw',
    description:
      'Feudal galactic imperium bound by Arrakis spice melange, Mentat [[Sapho]] calculus, Bene Gesserit [[prana-bindu]], and sandworm prophecy.',
  },
  {
    id: 'set-univ-riordanverse',
    title: 'Riordanverse',
    category: 'Franchise Universe',
    universe: 'Riordanverse',
    primaryTag: 'Fantasy',
    cpDelta: 0,
    rating: 'sfw',
    description:
      'Hidden mythological modern Earth where Greek, Roman, Egyptian, and Norse pantheons collide behind the Mist around Camp Half-Blood.',
  },
  {
    id: 'set-univ-pokegirl',
    title: 'Pokegirl World Project',
    category: 'Franchise Universe',
    universe: 'Pokegirl World Project',
    primaryTag: 'Anime & Isekai',
    cpDelta: 0,
    rating: 'mature',
    description:
      'Modern-frontier world of elemental Threshold rifts, League Tamers, Sanctuary reserves, and domesticated elemental breeds.',
  },
  {
    id: 'set-univ-mge',
    title: 'Monster Girl Encyclopedia',
    category: 'Franchise Universe',
    universe: 'Monster Girl Encyclopedia',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    rating: 'mature',
    description:
      'Mana-saturated continent divided between the Chief God’s Order and Demon Realm Mamono nations reshaped by alluring demonic energy.',
  },
  {
    id: 'set-univ-magicians',
    title: 'The Magicians',
    category: 'Franchise Universe',
    universe: 'The Magicians',
    primaryTag: 'Fantasy',
    cpDelta: 3,
    rating: 'sfw',
    description:
      'Cynical contemporary magic anchored at Brakebills University and linked through hidden portals to the treacherous realm of Fillory.',
  },
  {
    id: 'set-univ-gor',
    title: 'Gor',
    category: 'Franchise Universe',
    universe: 'Gor',
    primaryTag: 'Sci-Fi',
    cpDelta: 4,
    rating: 'mature',
    description:
      'Counter-Earth sword-and-planet world of High Cities, tarnsmen warriors, Caste laws, and Priest-King technological prohibitions.',
  },
  {
    id: 'set-univ-handmaids-tale',
    title: "The Handmaid's Tale",
    category: 'Franchise Universe',
    universe: "The Handmaid's Tale",
    primaryTag: 'Sci-Fi',
    cpDelta: 4,
    rating: 'mature',
    description:
      'Totalitarian near-future Gilead locked under Eyes surveillance, crimson caste codes, and clandestine Mayday extraction routes.',
  },
  {
    id: 'set-univ-vampire-diaries',
    title: 'The Vampire Diaries',
    category: 'Franchise Universe',
    universe: 'The Vampire Diaries',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    rating: 'sfw',
    description:
      'Mystic Falls and New Orleans supernatural politics featuring Original vampires, ancestral Bennett witches, and Gemini siphoners.',
  },
  {
    id: 'set-univ-sabrina',
    title: 'Chilling Adventures of Sabrina',
    category: 'Franchise Universe',
    universe: 'Chilling Adventures of Sabrina',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    rating: 'sfw',
    description:
      'Greendale’s perpetual autumn of gothic covens, the Academy of Unseen Arts, Eldritch Terrors, and infernal court intrigues.',
  },
  {
    id: 'set-univ-kumo-desu',
    title: "So I'm a Spider, So What?",
    category: 'Franchise Universe',
    universe: "So I'm a Spider, So What?",
    primaryTag: 'Anime & Isekai',
    cpDelta: 4,
    rating: 'sfw',
    description:
      'D-administered LitRPG fantasy world centered around the deadly Great Elroe Labyrinth, reincarnated classmates, and divine System collapse.',
  },
  {
    id: 'set-univ-exalted-creation',
    title: 'Exalted: Creation & Celestials',
    category: 'Franchise Universe',
    universe: 'Exalted: Creation & Celestials',
    primaryTag: 'Fantasy',
    cpDelta: 3,
    rating: 'sfw',
    description:
      'Mythic Second Age Creation under the Scarlet Empress’s disappearance—Solar returns, Dragon-Blooded Houses, and Yu-Shan bureaucracy.',
  },
  {
    id: 'set-univ-exalted-shadow',
    title: 'Exalted: Shadowlands & Malfeas',
    category: 'Franchise Universe',
    universe: 'Exalted: Shadowlands & Malfeas',
    primaryTag: 'Fantasy',
    cpDelta: 6,
    rating: 'mature',
    description:
      'The bleak Underworld, soulsteel Deathlord citadels, [[Arcanoi]] necromancy, and the brass demon-city of Malfeas.',
  },
  {
    id: 'set-univ-domination',
    title: 'The Domination',
    category: 'Franchise Universe',
    universe: 'The Domination',
    primaryTag: 'Sci-Fi',
    cpDelta: 5,
    rating: 'mature',
    description:
      'Harsh alternate-history Earth split between the expansionist Draka empire and the embattled Alliance across orbital frontiers.',
  },
  {
    id: 'set-univ-12-monkeys',
    title: '12 Monkeys',
    category: 'Franchise Universe',
    universe: '12 Monkeys',
    primaryTag: 'Sci-Fi',
    cpDelta: 3,
    rating: 'sfw',
    description:
      'Splinter-machine timeline warfare pitting Project Splinter against the Red Forest cult across fractured decades.',
  },
  {
    id: 'set-univ-lost-girl',
    title: 'Lost Girl',
    category: 'Franchise Universe',
    universe: 'Lost Girl',
    primaryTag: 'Fantasy',
    cpDelta: 1,
    rating: 'mature',
    description:
      'Modern underground Fae factions balancing Light and Dark clan decrees from Trick’s neutral Dal Riata tavern.',
  },
  {
    id: 'set-univ-shield-hero',
    title: 'Rising of the Shield Hero',
    category: 'Franchise Universe',
    universe: 'Rising of the Shield Hero',
    primaryTag: 'Anime & Isekai',
    cpDelta: 3,
    rating: 'mature',
    description:
      'Isekai nations besieged by dimensional Waves of Catastrophe, Legendary Cardinal Weapons, and ruthless kingdom politics.',
  },
  {
    id: 'set-univ-witcher',
    title: 'The Witcher',
    category: 'Franchise Universe',
    universe: 'The Witcher',
    primaryTag: 'Fantasy',
    cpDelta: 3,
    rating: 'sfw',
    description:
      'The war-torn Continent of post-Conjunction monsters, Witcher schools, Nilfgaardian campaigns, and the Lodge of Sorceresses.',
  },
  {
    id: 'set-univ-ahs',
    title: 'American Horror Story',
    category: 'Franchise Universe',
    universe: 'American Horror Story',
    primaryTag: 'Fantasy',
    cpDelta: 4,
    rating: 'mature',
    description:
      'Occult anthology Americana where cursed houses, New Orleans witch covens, haunted hotels, and dark pacts overlap.',
  },
  {
    id: 'set-univ-sword-of-truth',
    title: 'Sword of Truth',
    category: 'Franchise Universe',
    universe: 'Sword of Truth',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    rating: 'mature',
    description:
      'The Midlands, Westland, and D’Hara locked in war over Additive/Subtractive magic, Confessors, and the Sisters of the Light.',
  },
  {
    id: 'set-univ-lexx',
    title: 'Lexx',
    category: 'Franchise Universe',
    universe: 'Lexx',
    primaryTag: 'Sci-Fi',
    cpDelta: 4,
    rating: 'mature',
    description:
      'Twin surreal universes of living planet-destroying starships, Cluster bureaucracy, and bizarre Dark Zone worlds.',
  },
  {
    id: 'set-univ-stargate',
    title: 'Stargate',
    category: 'Franchise Universe',
    universe: 'Stargate',
    primaryTag: 'Sci-Fi',
    cpDelta: 0,
    rating: 'sfw',
    description:
      'Milky Way and Pegasus gate networks linking Earth’s SGC to Goa’uld System Lords, Replicators, Ori, and Ancient outposts.',
  },
  {
    id: 'set-univ-avatar',
    title: 'Avatar (Pandora)',
    category: 'Franchise Universe',
    universe: 'Avatar',
    primaryTag: 'Sci-Fi',
    cpDelta: 0,
    rating: 'sfw',
    description:
      'Bioluminescent moon Pandora where Na’vi clans commune via [[Tsaheylu]] with Eywa against industrialized RDA expeditions.',
  },
  {
    id: 'set-univ-buffy',
    title: 'Buffy the Vampire Slayer',
    category: 'Franchise Universe',
    universe: 'Buffy the Vampire Slayer',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    rating: 'sfw',
    description:
      'Sunnydale’s Hellmouth and Los Angeles’ supernatural underworld of Slayers, Watchers, rogue demons, and Tuesday apocalypses.',
  },
  {
    id: 'set-univ-scream-queens',
    title: 'Scream Queens',
    category: 'Franchise Universe',
    universe: 'Scream Queens',
    primaryTag: 'Fantasy',
    cpDelta: 1,
    rating: 'sfw',
    description:
      'Satirical slasher-comedy campus of ruthless Kappa sorority drama and masked serial-killer whodunnits.',
  },
  {
    id: 'set-univ-fort-salem',
    title: 'Motherland: Fort Salem',
    category: 'Franchise Universe',
    universe: 'Motherland: Fort Salem',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    rating: 'sfw',
    description:
      'Alternate-history United States defended by vocal-magic witch military regiments against the Spree and ancient Camarilla.',
  },
  {
    id: 'set-univ-the-100',
    title: 'The 100',
    category: 'Franchise Universe',
    universe: 'The 100',
    primaryTag: 'Sci-Fi',
    cpDelta: 4,
    rating: 'sfw',
    description:
      'Post-nuclear Earth reclaimed by Grounder clans, Ark orbital survivors, Mount Weather bunkers, and runaway A.L.I.E. networks.',
  },
  {
    id: 'set-univ-bobiverse',
    title: 'Bobiverse',
    category: 'Franchise Universe',
    universe: 'Bobiverse',
    primaryTag: 'Sci-Fi',
    cpDelta: -4,
    rating: 'sfw',
    description:
      'Deep-space Von Neumann probe expansion filled with replicant alliances, Dyson habitats, and uplifting alien worlds.',
  },
  {
    id: 'set-univ-primal-hunter',
    title: 'The Primal Hunter',
    category: 'Franchise Universe',
    universe: 'The Primal Hunter',
    primaryTag: 'Fantasy',
    cpDelta: 4,
    rating: 'sfw',
    description:
      'System-integrated 93rd Universe of cosmic Tutorials, bloodline awakenings, Primordial patrons, and multiversal hunting grounds.',
  },
  // Expanded Multiverse Universes: Superhero & Grimdark (6)
  {
    id: 'set-univ-worm',
    title: 'Worm / Parahumans (Earth Bet)',
    category: 'Franchise Universe',
    universe: 'Parahumans / Earth Bet',
    primaryTag: 'Superhero',
    cpDelta: 5,
    rating: 'sfw',
    description:
      'Gritty Brockton Bay and Earth Bet under PRT truce rules, trigger-event Shards, seasonal Endbringer attacks, and the looming threat of [[Zion]].',
  },
  {
    id: 'set-univ-ward',
    title: 'Ward / Parahumans Sequel',
    category: 'Franchise Universe',
    universe: 'Parahumans / Gimel',
    primaryTag: 'Superhero',
    cpDelta: 4,
    rating: 'sfw',
    description:
      'Post-Gold Morning multiverse reconstruction on Earth Gimel amidst shattered Shard networks, Mega-City portals, and Titan cracks.',
  },
  {
    id: 'set-univ-marvel',
    title: 'Marvel Universe (Earth-616)',
    category: 'Franchise Universe',
    universe: 'Marvel',
    primaryTag: 'Superhero',
    cpDelta: 4,
    rating: 'sfw',
    description:
      'Sprawling superhero cosmos of Avengers, Krakoa mutants, Sorcerers Supreme, [[Klyntar]] symbiotes, and galactic empires.',
  },
  {
    id: 'set-univ-dc',
    title: 'DC Universe (Prime Earth)',
    category: 'Franchise Universe',
    universe: 'DC',
    primaryTag: 'Superhero',
    cpDelta: 4,
    rating: 'sfw',
    description:
      'Metropolis, Gotham, and the cosmic Emotional Spectrum watched over by the Justice League against Crisis-tier threats.',
  },
  {
    id: 'set-univ-invincible',
    title: 'Invincible',
    category: 'Franchise Universe',
    universe: 'Invincible',
    primaryTag: 'Superhero',
    cpDelta: 5,
    rating: 'sfw',
    description:
      'High-lethality superhero Earth caught between Global Defense Agency secrecy and the expanding Viltrumite Empire.',
  },
  {
    id: 'set-univ-the-boys',
    title: 'The Boys',
    category: 'Franchise Universe',
    universe: 'The Boys',
    primaryTag: 'Superhero',
    cpDelta: 2,
    rating: 'mature',
    description:
      'Corporate-owned Compound V celebrities, Vought Tower PR spin, and black-ops vigilante ambushes.',
  },
  // Expanded Multiverse Universes: Sci-Fi & Cyberpunk (7)
  {
    id: 'set-univ-star-wars',
    title: 'Star Wars (Galactic Era)',
    category: 'Franchise Universe',
    universe: 'Star Wars',
    primaryTag: 'Sci-Fi',
    cpDelta: 1,
    rating: 'sfw',
    description:
      'Hyperspace lanes spanning the Core Worlds and Outer Rim, shaped by Force Orders, kyber blades, and galactic civil wars.',
  },
  {
    id: 'set-univ-star-trek',
    title: 'Star Trek (United Federation)',
    category: 'Franchise Universe',
    universe: 'Star Trek',
    primaryTag: 'Sci-Fi',
    cpDelta: -4,
    rating: 'sfw',
    description:
      'Replicator-rich Alpha Quadrant exploration aboard Starfleet vessels navigating Klingon honor, Borg cubes, and Q meddling.',
  },
  {
    id: 'set-univ-wh40k',
    title: 'Warhammer 40,000',
    category: 'Franchise Universe',
    universe: 'Warhammer 40,000',
    primaryTag: 'Sci-Fi',
    cpDelta: 10,
    rating: 'sfw',
    description:
      'Relentless 41st Millennium of hive worlds, Warp storms, Imperium crusades, Chaos pantheons, and ancient xenos.',
  },
  {
    id: 'set-univ-mass-effect',
    title: 'Mass Effect',
    category: 'Franchise Universe',
    universe: 'Mass Effect',
    primaryTag: 'Sci-Fi',
    cpDelta: 3,
    rating: 'sfw',
    description:
      'Citadel Council space connected by Mass Relays, element-zero biotics, omni-tools, and the approaching Reaper harvest.',
  },
  {
    id: 'set-univ-halo',
    title: 'Halo',
    category: 'Franchise Universe',
    universe: 'Halo',
    primaryTag: 'Sci-Fi',
    cpDelta: 4,
    rating: 'sfw',
    description:
      'UNSC Spartan deployments across Forerunner ringworlds amidst Covenant fleets and parasitic Flood outbreaks.',
  },
  {
    id: 'set-univ-cyberpunk',
    title: 'Cyberpunk 2077 / Edgerunners',
    category: 'Franchise Universe',
    universe: 'Cyberpunk 2077',
    primaryTag: 'Sci-Fi',
    cpDelta: 3,
    rating: 'mature',
    description:
      'Neon-slick Night City ruled by Arasaka and Militech megacorps, black-market cyberware, netrunners, and cyberpsychosis.',
  },
  {
    id: 'set-univ-doctor-who',
    title: 'Doctor Who',
    category: 'Franchise Universe',
    universe: 'Doctor Who',
    primaryTag: 'Sci-Fi',
    cpDelta: 3,
    rating: 'sfw',
    description:
      'Time-vortex cosmos of TARDIS paradoxes, Gallifreyan legacy, Dalek fleets, and impossible cosmic anomalies.',
  },
  // Expanded Multiverse Universes: Fantasy & Dark Fantasy (7)
  {
    id: 'set-univ-harry-potter',
    title: 'Harry Potter (Wizarding World)',
    category: 'Franchise Universe',
    universe: 'Harry Potter',
    primaryTag: 'Fantasy',
    cpDelta: -2,
    rating: 'sfw',
    description:
      'Concealed Statute-of-Secrecy magical society centered on Hogwarts, wandlore, potions, and ancient blood wards.',
  },
  {
    id: 'set-univ-lotr',
    title: 'The Lord of the Rings (Middle-earth)',
    category: 'Franchise Universe',
    universe: 'Middle-earth',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    rating: 'sfw',
    description:
      'Third Age kingdoms of Gondor, Rohan, Lothlórien, and Mordor shaped by Maiar sorcery and the War of the Ring.',
  },
  {
    id: 'set-univ-asoiaf',
    title: 'A Song of Ice and Fire',
    category: 'Franchise Universe',
    universe: 'Westeros & Essos',
    primaryTag: 'Fantasy',
    cpDelta: 4,
    rating: 'mature',
    description:
      'Cutthroat feudal intrigue across the Seven Kingdoms and Free Cities as dragons awaken and the Long Night returns.',
  },
  {
    id: 'set-univ-cosmere',
    title: 'The Cosmere (Roshar / Scadrial)',
    category: 'Franchise Universe',
    universe: 'The Cosmere',
    primaryTag: 'Fantasy',
    cpDelta: 3,
    rating: 'sfw',
    description:
      'Shard-invested worlds of Stormlight Radiants, Mistborn Allomancers, Cognitive Realms, and Worldhopper trade.',
  },
  {
    id: 'set-univ-elder-scrolls',
    title: 'The Elder Scrolls (Tamriel)',
    category: 'Franchise Universe',
    universe: 'The Elder Scrolls',
    primaryTag: 'Fantasy',
    cpDelta: 2,
    rating: 'sfw',
    description:
      'Aurbis continent of Dwemer ruins, Dragon Shouts, Daedric Princes, and enchanted alchemy across Skyrim and Morrowind.',
  },
  {
    id: 'set-univ-dnd-faerun',
    title: 'Dungeons & Dragons (Forgotten Realms)',
    category: 'Franchise Universe',
    universe: 'Forgotten Realms',
    primaryTag: 'Fantasy',
    cpDelta: 1,
    rating: 'sfw',
    description:
      'Sword Coast and Faerûn plane-hopping adventure realms governed by the Weave, planar portals, and epic dungeon delves.',
  },
  {
    id: 'set-univ-elden-ring',
    title: 'Elden Ring (The Lands Between)',
    category: 'Franchise Universe',
    universe: 'Elden Ring',
    primaryTag: 'Fantasy',
    cpDelta: 7,
    rating: 'sfw',
    description:
      'Shattered demigod kingdoms bathed in Erdtree Grace, Outer God rot, glintstone sorceries, and relentless Tarnished trials.',
  },
  // Expanded Multiverse Universes: Anime, Manga & Isekai (10)
  {
    id: 'set-univ-mha',
    title: 'My Hero Academia',
    category: 'Franchise Universe',
    universe: 'My Hero Academia',
    primaryTag: 'Anime & Isekai',
    cpDelta: 0,
    rating: 'sfw',
    description:
      'Quirk-superpowered modern society anchored at U.A. High amidst Hero rankings, Support Labs, and Paranormal Liberation.',
  },
  {
    id: 'set-univ-naruto',
    title: 'Naruto (Shinobi Continent)',
    category: 'Franchise Universe',
    universe: 'Naruto',
    primaryTag: 'Anime & Isekai',
    cpDelta: 3,
    rating: 'sfw',
    description:
      'Hidden Villages of chakra ninjutsu, Kekkei Genkai bloodlines, Tailed Beasts, and shadow shinobi wars.',
  },
  {
    id: 'set-univ-bleach',
    title: 'Bleach (Soul Society & Karakura)',
    category: 'Franchise Universe',
    universe: 'Bleach',
    primaryTag: 'Anime & Isekai',
    cpDelta: 4,
    rating: 'sfw',
    description:
      'Three-realm spiritual balance of Shinigami [[Zanpakuto]], Hollow Hueco Mundo, and Quincy Wandenreich reiatsu battles.',
  },
  {
    id: 'set-univ-one-piece',
    title: 'One Piece (Grand Line)',
    category: 'Franchise Universe',
    universe: 'One Piece',
    primaryTag: 'Anime & Isekai',
    cpDelta: 2,
    rating: 'sfw',
    description:
      'Uncharted seas of Devil Fruits, Haki mastery, Sky Islands, Revolutionary fleets, and Yonko empires.',
  },
  {
    id: 'set-univ-jjk',
    title: 'Jujutsu Kaisen',
    category: 'Franchise Universe',
    universe: 'Jujutsu Kaisen',
    primaryTag: 'Anime & Isekai',
    cpDelta: 5,
    rating: 'sfw',
    description:
      'Modern Japan haunted by Cursed Spirits, jujutsu sorcerers, Heavenly Restrictions, and lethal Domain Expansions.',
  },
  {
    id: 'set-univ-fate',
    title: 'Fate / Type-Moon (Nasuverse)',
    category: 'Franchise Universe',
    universe: 'Type-Moon / Fate',
    primaryTag: 'Anime & Isekai',
    cpDelta: 4,
    rating: 'sfw',
    description:
      'Hidden Magecraft Clock Tower networks, Holy Grail Wars summoning Heroic Spirits, and Dead Apostle mysteries.',
  },
  {
    id: 'set-univ-overlord',
    title: 'Overlord (New World)',
    category: 'Franchise Universe',
    universe: 'Overlord',
    primaryTag: 'Anime & Isekai',
    cpDelta: 4,
    rating: 'sfw',
    description:
      'Tier-magic fantasy continent upended by the arrival of YGGDRASIL players, World Items, and the Great Tomb of Nazarick.',
  },
  {
    id: 'set-univ-tensura',
    title: 'That Time I Got Reincarnated as a Slime',
    category: 'Franchise Universe',
    universe: 'Tensura',
    primaryTag: 'Anime & Isekai',
    cpDelta: 2,
    rating: 'sfw',
    description:
      'Cardinal World of Ultimate Skills, Demon Lords, monster-nation diplomacy in Tempest, and naming evolutions.',
  },
  {
    id: 'set-univ-chainsaw-man',
    title: 'Chainsaw Man',
    category: 'Franchise Universe',
    universe: 'Chainsaw Man',
    primaryTag: 'Anime & Isekai',
    cpDelta: 6,
    rating: 'mature',
    description:
      '1990s alternative Earth where Devils manifest from collective human fear and Public Safety hunters sign desperate contracts.',
  },
  {
    id: 'set-univ-attack-on-titan',
    title: 'Attack on Titan',
    category: 'Franchise Universe',
    universe: 'Attack on Titan',
    primaryTag: 'Anime & Isekai',
    cpDelta: 6,
    rating: 'sfw',
    description:
      'Walled Paradis Island and Marley geopolitical warfare driven by ODM gear, Nine Titans, and the Founding Paths.',
  },
  // Location
  {
    id: 'set-neutral-sanctuary-port',
    title: 'Freeport Arrival',
    category: 'Location',
    cpDelta: -3,
    rating: 'sfw',
    description:
      'Touch down in a bustling neutral trade hub with forged local transit papers and three weeks of lodging paid.',
  },
  {
    id: 'set-hotzone-drop',
    title: 'Contested Frontier Drop',
    category: 'Location',
    cpDelta: 7,
    rating: 'sfw',
    description:
      'Spawn directly inside a disputed border zone or monster-dense wilderness miles from friendly checkpoints.',
  },
  // World & Reality Modifiers
  {
    id: 'set-rich-ether',
    title: 'High-Density Leylines',
    category: 'World & Reality Modifiers',
    cpDelta: -5,
    rating: 'sfw',
    description:
      'Planetary ambient energy saturates flora, minerals, and atmosphere, doubling natural recovery and crafting yields.',
  },
  {
    id: 'set-fractured-skies',
    title: 'Shattered Orbital Ring',
    category: 'World & Reality Modifiers',
    cpDelta: 6,
    rating: 'sfw',
    description:
      'Periodic meteor showers, shifting magnetic storms, and anomalous rift zones reshape overland travel routes.',
  },
  // Biology & Species Modifiers
  {
    id: 'set-longevity-baseline',
    title: 'Extended Biosphere Vitality',
    category: 'Biology & Species Modifiers',
    cpDelta: -4,
    rating: 'sfw',
    description:
      'All native sapient species enjoy doubled healthy lifespans and heightened resistance to mundane plagues.',
  },
  {
    id: 'set-dimorphic-predator-bias',
    title: 'Heightened Instinctive Biology',
    category: 'Biology & Species Modifiers',
    cpDelta: 8,
    rating: 'mature',
    description:
      'Pheromonal signaling, heat cycles, and chimeric mutations appear far more visibly across native populations.',
  },
  // Event & History Modifiers
  {
    id: 'set-canon-rails',
    title: 'Fixed Nexus Milestones',
    category: 'Event & History Modifiers',
    cpDelta: 6,
    rating: 'sfw',
    description:
      'Key historical crises still attempt to manifest through alternate actors even if you eliminate the original instigators early.',
  },
  {
    id: 'set-peace-treaty-prologue',
    title: 'Forged Truce Era',
    category: 'Event & History Modifiers',
    cpDelta: -5,
    rating: 'sfw',
    description:
      'A century-old cold war resolved into uneasy trade treaties, giving diplomatic solutions real leverage.',
  },
  // Powers Modifiers
  {
    id: 'set-equalized-scaling',
    title: 'Harmonic Power Ceiling',
    category: 'Powers Modifiers',
    cpDelta: -5,
    rating: 'sfw',
    description:
      'Prevents absurd cosmic power inflation; tactical skill and preparation remain decisive even against legendary foes.',
  },
  {
    id: 'set-wild-surge',
    title: 'Volatile Surge Thresholds',
    category: 'Powers Modifiers',
    cpDelta: 7,
    rating: 'sfw',
    description:
      'Over-channeling abilities across the entire setting risks spectacular wild surges and localized reality anomalies.',
  },
  // Character & Organization
  {
    id: 'set-competent-allies',
    title: 'Pragmatic Councils',
    category: 'Character & Organization',
    cpDelta: -6,
    rating: 'sfw',
    description:
      'Heroic organizations and allied leaders share critical intelligence promptly instead of hoarding secrets.',
  },
  {
    id: 'set-ruthless-cartels',
    title: 'Syndicate Escalation',
    category: 'Character & Organization',
    cpDelta: 8,
    rating: 'mature',
    description:
      'Underworld guilds, slaver houses, and inquisitorial agencies operate with ruthless coordination and long memories.',
  },
  // Social, Cultural & Political Modifiers
  {
    id: 'set-meritocratic-guilds',
    title: 'Open Guild Charter',
    category: 'Social, Cultural & Political Modifiers',
    cpDelta: -4,
    rating: 'sfw',
    description:
      'Rigid bloodline caste barriers loosen enough that demonstrated craft or valor earns legal standing.',
  },
  {
    id: 'set-sumptuary-castes',
    title: 'Strict Sumptuary Laws',
    category: 'Social, Cultural & Political Modifiers',
    cpDelta: 6,
    rating: 'mature',
    description:
      'Legal codes enforce visible attire, collar marks, and bowing etiquette based on social station and origin.',
  },
  // Other Modifiers
  {
    id: 'set-genre-cinematic',
    title: 'Rule of Cool Physics',
    category: 'Other Modifiers',
    cpDelta: -3,
    rating: 'sfw',
    description:
      'Dramatic capes never snag inconveniently in combat, glass shatters harmlessly on exits, and acoustics favor speeches.',
  },
  {
    id: 'set-cosmic-irony',
    title: 'Fickle Narrative Irony',
    category: 'Other Modifiers',
    cpDelta: 5,
    rating: 'sfw',
    description:
      'Boasting about how safe a plan is almost guarantees an amusingly timed complication.',
  },
];

export interface LoreTermEntry {
  term: string;
  franchise: string;
  definition: string;
}

export const LORE_GLOSSARY: LoreTermEntry[] = [
  {
    term: "a'dam",
    franchise: 'The Wheel of Time',
    definition:
      'A segmented silver Seanchan ter’angreal collar and bracelet pair that links a female channeler (damane) to a handler (sul’dam), preventing independent channeling.',
  },
  {
    term: 'Saidar',
    franchise: 'The Wheel of Time',
    definition:
      'The female half of the True Source, channeled through surrender and guiding elemental flows of Earth, Air, Fire, Water, and Spirit.',
  },
  {
    term: 'ji’e’toh',
    franchise: 'The Wheel of Time',
    definition:
      'The strict Aiel code of honor and obligation (“honor and duty”) governing combat, hospitality, and gai’shain servitude.',
  },
  {
    term: 'prana-bindu',
    franchise: 'Dune',
    definition:
      'Bene Gesserit neuro-muscular conditioning granting voluntary control over every muscle fiber, nerve reflex, and metabolic rhythm.',
  },
  {
    term: 'Sapho',
    franchise: 'Dune',
    definition:
      'A high-energy crimson stimulant juice derived from Ecaz barrier-roots, consumed by Mentats to amplify analytical computation.',
  },
  {
    term: "kelno'reem",
    franchise: 'Stargate',
    definition:
      'A deep meditative trance state practiced by Jaffa warriors to commune with their symbiote, accelerate healing, and restore stamina.',
  },
  {
    term: "Rada'Han",
    franchise: 'Sword of Truth',
    definition:
      'An enchanted iron collar forged by the Sisters of the Light to restrain gifted spellcasters and discipline unauthorized magic use.',
  },
  {
    term: 'Tsaheylu',
    franchise: 'Avatar',
    definition:
      'The neural bond formed by linking Na’vi sensory queues with Pandora’s fauna or the Spirit Tree network, sharing immediate perception.',
  },
  {
    term: 'Klyntar',
    franchise: 'Marvel',
    definition:
      'A cosmic race of symbiotic living organisms that bond with hosts to form adaptive biological suits and enhanced combat forms.',
  },
  {
    term: 'Zanpakuto',
    franchise: 'Bleach',
    definition:
      'A spirit-forged soul blade reflecting its wielder’s spiritual essence, capable of unlocking Shikai and Bankai release states.',
  },
  {
    term: 'Arcanoi',
    franchise: 'Exalted',
    definition:
      'Supernatural ghostly arts practiced by Underworld shades, powered by Passions and anchored Fetters.',
  },
  {
    term: 'Zion',
    franchise: 'Parahumans / Meta Standard',
    definition:
      'The existential multiverse apex threat (Scion) used as the benchmark calibration point for universal Drawback-removal conditions.',
  },
];
