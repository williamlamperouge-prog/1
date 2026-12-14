import type {
  DifficultyOption,
  SectionEntryOption,
  SectionMeta,
} from '../types/cyoa';

export const CYOA_SECTIONS: SectionMeta[] = [
  {
    id: 'meta',
    title: 'Meta',
    subtitle: 'Who will be affected by the choices and their knowledge about it?',
  },
  {
    id: 'difficulty',
    title: 'Difficulty',
    subtitle:
      'How many points do you start with and are granted by Scenarios and Drawbacks? Has no impact otherwise.',
  },
  {
    id: 'scenario',
    title: 'Scenario',
    subtitle: 'At what point you will arrive?',
  },
  {
    id: 'character',
    title: 'Character',
    subtitle: 'Who you will be.',
  },
  {
    id: 'perks',
    title: 'Perks',
    subtitle: 'Things that help you and cost points.',
  },
  {
    id: 'drawbacks',
    title: 'Drawbacks',
    subtitle: 'Things that harm you but give you points.',
  },
  {
    id: 'powers-origin',
    title: 'Powers Origin',
    subtitle: 'What is giving you your powers?',
  },
  {
    id: 'powers',
    title: 'Powers',
    subtitle: 'Choose your powers here.',
  },
  {
    id: 'skills',
    title: 'Skills',
    subtitle: 'Skills that you can have uploaded to your brain like the Matrix.',
  },
  {
    id: 'items',
    title: 'Items',
    subtitle: 'Costume and Items.',
  },
  {
    id: 'companions',
    title: 'Companions',
    subtitle: 'Companions.',
  },
  {
    id: 'missions',
    title: 'Missions',
    subtitle:
      'Those are challenges you can take to make your story more interesting if you want.',
  },
  {
    id: 'setting',
    title: 'Setting',
    subtitle: 'Alternate settings you can be sent to.',
  },
];

export const DIFFICULTY_OPTIONS: DifficultyOption[] = [
  {
    id: 'diff-standard',
    title: 'Standard',
    startingCP: 50,
    drawbackMultiplier: 1.0,
    scenarioMultiplier: 1.0,
    summary:
      'Balanced baseline with 50 starting CP and standard 1.0× CP returns from Scenarios and Drawbacks.',
    notes: 'Default calibration for grounded street-to-continental builds.',
  },
  {
    id: 'diff-casual',
    title: 'Casual Odyssey',
    startingCP: 100,
    drawbackMultiplier: 1.0,
    scenarioMultiplier: 1.0,
    summary:
      'Generous 100 starting CP pool for comfortable multi-domain builds while preserving normal Scenario and Drawback yields.',
    notes: 'Ideal for exploring high-tier Mind-Palace, Magic, and Companion builds.',
  },
  {
    id: 'diff-escalation',
    title: 'High-Stakes Escalation',
    startingCP: 25,
    drawbackMultiplier: 1.5,
    scenarioMultiplier: 1.5,
    summary:
      'Tight 25 starting CP pool, compensated by 1.5× CP returns on every Drawback and hazardous Scenario.',
    notes: 'Rewards leaning boldly into narrative complications and Missions.',
  },
  {
    id: 'diff-sandbox',
    title: 'Architect Sandbox',
    startingCP: 250,
    drawbackMultiplier: 1.0,
    scenarioMultiplier: 1.0,
    summary:
      'Expansive 250 starting CP pool for unrestricted crossover theorizing without needing extra complications.',
    notes: 'All CP multipliers stay at 1.0×; focus freely on story craft.',
  },
];

export const SECTION_ENTRIES: SectionEntryOption[] = [
  // META
  {
    id: 'meta-self-only',
    section: 'meta',
    title: 'Self-Contained Awareness',
    categoryLabel: 'Meta · Awareness',
    cpDelta: 0,
    rating: 'sfw',
    description:
      'Only you know choices were selected before arrival. Natives perceive your abilities through whatever origin or mask you adopt.',
  },
  {
    id: 'meta-clean-dropin',
    section: 'meta',
    title: 'Unbound Drop-In',
    categoryLabel: 'Meta · Continuity',
    cpDelta: -5,
    rating: 'sfw',
    description:
      'Arrive completely free of prior local debts, forced family obligations, or embarrassing canonical backstory entanglement.',
  },
  {
    id: 'meta-shared-knowledge',
    section: 'meta',
    title: 'Companion Meta Transparency',
    categoryLabel: 'Meta · Awareness',
    cpDelta: 4,
    rating: 'sfw',
    description:
      'Your closest companions and sharpest local investigators instinctively realize your power origins lie outside their cosmos.',
  },
  {
    id: 'meta-observing-patron',
    section: 'meta',
    title: 'Curated Benefactor Lens',
    categoryLabel: 'Meta · Oversight',
    cpDelta: 6,
    rating: 'sfw',
    description:
      'An unseen cosmic curator tracks your choices for entertainment, subtly nudging dramatic encounters and rival arrivals.',
  },
  {
    id: 'meta-hybrid',
    section: 'meta',
    title: 'Hybrid',
    categoryLabel: 'Meta Perk',
    cpDelta: -8,
    rating: 'sfw',
    grantsTags: ['Hybrid'],
    description:
      'Unlocks a second Species slot and a fusion matrix in the Character panel: pick two of your selected species and fuse them into a single hybrid form whose traits, instincts, and biology blend both lineages.',
  },
  {
    id: 'meta-item-fusion',
    section: 'meta',
    title: 'Item Fusion',
    categoryLabel: 'Meta Perk',
    cpDelta: -8,
    rating: 'sfw',
    grantsTags: ['Item Fusion'],
    description:
      'Unlocks the fusion forge in the Items panel: combine any two of your selected items into one merged device that retains the powers, enchantments, and qualities of both parents.',
  },

  // CHARACTER
  {
    id: 'char-sculpted-visage',
    section: 'character',
    title: 'Custom Form & Appearance',
    categoryLabel: 'Character · Identity',
    cpDelta: -3,
    rating: 'sfw',
    customInputLabel: 'Target Form / Age / Build',
    customInputPlaceholder: 'e.g., 22-year-old silver-eyed scholar',
    description:
      'Fine-tune stature, eyes, scars, voice cadence, and baseline symmetry prior to arrival without altering species biology.',
  },
  {
    id: 'char-ageless-prime',
    section: 'character',
    title: 'Ageless Peak Vitality',
    categoryLabel: 'Character · Longevity',
    cpDelta: -5,
    rating: 'sfw',
    description:
      'Freezes physical aging in your chosen healthy prime while purging chronic fatigue and congenital ailments.',
  },
  {
    id: 'char-forged-papers',
    section: 'character',
    title: 'Authenticated Cover History',
    categoryLabel: 'Character · Legal',
    cpDelta: -4,
    rating: 'sfw',
    description:
      'Local registries, transit guilds, and academic archives hold spotless records backing your traveler credentials and credit.',
  },
  {
    id: 'char-striking-mark',
    section: 'character',
    title: 'Distinctive Crest & Aura',
    categoryLabel: 'Character · Visibility',
    cpDelta: 4,
    rating: 'mature',
    description:
      'An ornate filigree birthmark or luminous collar trace makes you memorable in every tavern, court, or surveillance sweep.',
  },

  // POWERS ORIGIN
  {
    id: 'porig-innate-spark',
    section: 'powers-origin',
    title: 'Innate Awakened Spark',
    categoryLabel: 'Powers Origin · Self',
    cpDelta: 0,
    rating: 'sfw',
    grantsTags: ['Spark'],
    description:
      'Your powers stem directly from your own crystallized soul and willpower—no external patron or maintenance rig can revoke them.',
  },
  {
    id: 'porig-entity-shard',
    section: 'powers-origin',
    title: 'Harmonic Shard Trigger',
    categoryLabel: 'Powers Origin · Parahumans',
    cpDelta: -4,
    rating: 'sfw',
    grantsTags: ['Shard', 'Parahumans'],
    description:
      'A benevolent, conflict-free extradimensional Shard node supplies energy across universes without warping your judgment.',
  },
  {
    id: 'porig-cybernetic-lattice',
    section: 'powers-origin',
    title: 'Bio-Chrome Synthetic Core',
    categoryLabel: 'Powers Origin · Artifice',
    cpDelta: -4,
    rating: 'sfw',
    grantsTags: ['Cyborg', 'Artifice'],
    description:
      'Micro-forged neural conduits and nanite relays power your capabilities, cleanly satisfying mechanical augmentation prerequisites.',
  },
  {
    id: 'porig-arcane-grimoire',
    section: 'powers-origin',
    title: 'Grimoire Bloodline Seal',
    categoryLabel: 'Powers Origin · Mystic',
    cpDelta: -5,
    rating: 'sfw',
    grantsTags: ['Arcane', 'Mystic'],
    description:
      'An engraved astral lineage harmonizes incantations, runic circuits, and spirit weaving across incompatible magic systems.',
  },
  {
    id: 'porig-patron-covenant',
    section: 'powers-origin',
    title: 'Patron Covenant Conduit',
    categoryLabel: 'Powers Origin · Pact',
    cpDelta: 6,
    rating: 'sfw',
    grantsTags: ['Patron'],
    description:
      'A sovereign cosmic force funds extra Choice Points in exchange for periodic quests, decorum, and theatrical victories.',
  },

  // SKILLS
  {
    id: 'skill-cqc-matrix',
    section: 'skills',
    title: 'Martial & Close-Quarters Upload',
    categoryLabel: 'Skills · Combat',
    cpDelta: -5,
    rating: 'sfw',
    description:
      'Direct neural imprint of swordsmanship, grappling, pressure-point escapes, and tactical disarming reflexes.',
  },
  {
    id: 'skill-artisan-forge',
    section: 'skills',
    title: 'Master Artificer & Metallurgy',
    categoryLabel: 'Skills · Craft',
    cpDelta: -6,
    rating: 'sfw',
    description:
      'Hands-on fluency in smithing, enchanted circuitry, precision machining, and tailoring adaptive gear under pressure.',
  },
  {
    id: 'skill-xenolinguistics',
    section: 'skills',
    title: 'Cryptology & Rapid Linguistics',
    categoryLabel: 'Skills · Intellect',
    cpDelta: -4,
    rating: 'sfw',
    description:
      'Parse ancient glyphs, dead court dialects, encrypted comm packets, and body-language tells within hours.',
  },
  {
    id: 'skill-trauma-medicine',
    section: 'skills',
    title: 'Field Surgery & Pharmacopeia',
    categoryLabel: 'Skills · Medicine',
    cpDelta: -6,
    rating: 'sfw',
    description:
      'Emergency trauma stabilization, toxin neutralization, cybernetic splice repair, and botanical alchemy.',
  },
  {
    id: 'skill-pilot-navigation',
    section: 'skills',
    title: 'Helm, Sail & Void Piloting',
    categoryLabel: 'Skills · Vehicles',
    cpDelta: -5,
    rating: 'sfw',
    description:
      'Reflexive mastery of starships, orbital shuttles, mounted cavalry, and atmospheric wings in turbulent combat.',
  },
  {
    id: 'skill-courtly-intrigue',
    section: 'skills',
    title: 'Etiquette & Statecraft Intrigue',
    categoryLabel: 'Skills · Social',
    cpDelta: -4,
    rating: 'sfw',
    description:
      'Navigate imperial salons, spot subtle coercion, counterfeit formal seals cleanly, and command negotiating tables.',
  },

  // ITEMS
  {
    id: 'item-signature-costume',
    section: 'items',
    title: 'Adaptive Signature Costume',
    categoryLabel: 'Items · Wardrobe',
    cpDelta: -4,
    rating: 'sfw',
    customInputLabel: 'Costume Style & Palette',
    customInputPlaceholder: 'e.g., Obsidian trenchcoat with gold trim',
    description:
      'Self-repairing, weather-sealed costume that shifts effortlessly between reinforced field gear and dignified evening attire.',
  },
  {
    id: 'item-dimensional-satchel',
    section: 'items',
    title: 'Boundless Archive Satchel',
    categoryLabel: 'Items · Storage',
    cpDelta: -6,
    rating: 'sfw',
    description:
      'Weightless extradimensional courier case preserving spare weapons, tools, rations, and tomes in clean stasis.',
  },
  {
    id: 'item-ward-cloak',
    section: 'items',
    title: 'Gold-Threaded Ward Cloak',
    categoryLabel: 'Items · Defense',
    cpDelta: -5,
    rating: 'sfw',
    description:
      'Deflects glancing projectiles, arcane sparks, and tracking scries without hindering acrobatics or sneaking.',
  },
  {
    id: 'item-tinker-kit',
    section: 'items',
    title: 'Pocket Laboratory & Micro-Forge',
    categoryLabel: 'Items · Utility',
    cpDelta: -7,
    rating: 'sfw',
    description:
      'Unfolds into a self-powered diagnostic bench stocked with optical loupes, solderers, and reagent vials.',
  },
  {
    id: 'item-collar-key',
    section: 'items',
    title: 'Master Restraint & Sigil Key',
    categoryLabel: 'Items · Specialty',
    cpDelta: -4,
    rating: 'mature',
    description:
      "Discreet gold-etched key capable of safely tuning or unlocking enchanted collars such as an a'dam or Rada'Han.",
  },

  // COMPANIONS
  {
    id: 'comp-sworn-shield',
    section: 'companions',
    title: 'Sworn Shield & Tactician',
    categoryLabel: 'Companions · Ally',
    cpDelta: -6,
    rating: 'sfw',
    customInputLabel: 'Companion Name & Role',
    customInputPlaceholder: 'e.g., Lyra Vance — Shieldwarden',
    description:
      'A fiercely loyal veteran comrade granted matching travel protections and steady cool-headed battlefield instincts.',
  },
  {
    id: 'comp-canon-import',
    section: 'companions',
    title: 'Canon Companion Slot',
    categoryLabel: 'Companions · Crossover',
    cpDelta: -8,
    rating: 'sfw',
    customInputLabel: 'Designated Native Character',
    customInputPlaceholder: 'e.g., Native ally from your selected setting',
    description:
      'Guarantees one native ally forms a lasting bond with you and gains clean continuity support across future journeys.',
  },
  {
    id: 'comp-familiar-courier',
    section: 'companions',
    title: 'Clockwork or Spirit Familiar',
    categoryLabel: 'Companions · Familiar',
    cpDelta: -4,
    rating: 'sfw',
    customInputLabel: 'Familiar Form',
    customInputPlaceholder: 'e.g., Gilded brass owl',
    description:
      'Clever miniature companion that scouts skylines, transcribes whispered notes, and keeps watch while you rest.',
  },
  {
    id: 'comp-devoted-confidant',
    section: 'companions',
    title: 'Devoted Court Confidant',
    categoryLabel: 'Companions · Attendant',
    cpDelta: -5,
    rating: 'mature',
    customInputLabel: 'Confidant Name',
    customInputPlaceholder: 'e.g., Seris — Court attendant',
    description:
      'An intensely attentive retainer skilled in court etiquette, covert intelligence gathering, and personal wardrobe care.',
  },
  {
    id: 'comp-entangled-rival',
    section: 'companions',
    title: 'Frenemy Rival Arrival',
    categoryLabel: 'Companions · Rival',
    cpDelta: 5,
    rating: 'sfw',
    description:
      'A sharp-witted rival drops into the same world contesting your objectives—yet stubbornly intervenes if third parties threaten to kill you.',
  },

  // MISSIONS
  {
    id: 'miss-crucible-year',
    section: 'missions',
    title: 'Survive the First Year Unbroken',
    categoryLabel: 'Missions · Endurance',
    cpDelta: 6,
    rating: 'sfw',
    description:
      'Remain active inside the primary conflict zone for twelve full months without fleeing off-world or abandoning allies.',
  },
  {
    id: 'miss-topple-apex',
    section: 'missions',
    title: 'Defeat the Apex Threat',
    categoryLabel: 'Missions · Endgame',
    cpDelta: 15,
    rating: 'sfw',
    description:
      'Neutralize or redeem the setting’s supreme apocalyptic threat (such as Zion or its local equivalent) before departure.',
  },
  {
    id: 'miss-mend-alliance',
    section: 'missions',
    title: 'Reforge a Fractured Coalition',
    categoryLabel: 'Missions · Diplomacy',
    cpDelta: 8,
    rating: 'sfw',
    description:
      'Broker a durable peace treaty between two bitter canonical factions without resorting to mind control.',
  },
  {
    id: 'miss-uncharted-vaults',
    section: 'missions',
    title: 'Map Three Hidden Sanctuaries',
    categoryLabel: 'Missions · Exploration',
    cpDelta: 7,
    rating: 'sfw',
    description:
      'Discover, survey, and survive three sealed ruins, forbidden libraries, or anomalous zones outside public maps.',
  },
  {
    id: 'miss-high-visibility-arc',
    section: 'missions',
    title: 'Triumph Under Public Scrutiny',
    categoryLabel: 'Missions · Prestige',
    cpDelta: 9,
    rating: 'mature',
    description:
      'Resolve a major canonical crisis while honoring visible social mandates or wardrobe/etiquette restrictions in full view of leadership.',
  },
];
