import type { FranchiseEntry } from '../types/cyoa';

export const FRANCHISE_ORIGINS: FranchiseEntry[] = [
  {
    id: 'wheel-of-time',
    name: 'The Wheel of Time',
    genre: 'High Fantasy',
    sfwOrigins: [
      {
        id: 'wot-1',
        title: 'White Tower Novice',
        rating: 'sfw',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Admitted to Tar Valon in crisp white novice robes, training safely in Saidar weaves, Tower politics, and Warder lore.',
      },
      {
        id: 'wot-2',
        title: 'Seanchan',
        rating: 'sfw',
        cpDelta: -4,
        isListedArchetype: true,
        grantsTags: ['Seanchan'],
        summary:
          'Raised within the disciplined hierarchy of the Seanchan Empire as a Low Blood officer, sul’dam candidate, or imperial archivist.',
      },
      {
        id: 'wot-3',
        title: 'Aiel Wise One Apprentice',
        rating: 'sfw',
        cpDelta: -8,
        summary:
          'Trained across the Three-fold Land in ji’e’toh honor codes, Dreamwalking discipline, and harsh desert survival.',
      },
    ],
    matureOrigins: [
      {
        id: 'wot-4',
        title: 'Newly Collared Damane',
        rating: 'mature',
        cpDelta: 12,
        summary:
          'Bound by a silver a’dam to a stern sul’dam handler, conditioned to equate channeling autonomy with terrifying taboo.',
      },
      {
        id: 'wot-5',
        title: "Da'covale",
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Garbed in sheer Seandar silk as an aristocratic household attendant navigating High Blood intrigue and strict obedience.',
      },
      {
        id: 'wot-6',
        title: 'Gai’shain',
        rating: 'mature',
        cpDelta: 7,
        summary:
          'Marked in white robes of captivity under a ruthless war-chief who refuses to recognize the traditional year-and-a-day release.',
      },
    ],
  },
  {
    id: 'culture',
    name: "Iain Banks' Culture",
    genre: 'Post-Scarcity Space Opera',
    sfwOrigins: [
      {
        id: 'culture-1',
        title: 'Pan-Human Citizen',
        rating: 'sfw',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Born on an Orbital ring with optimized longevity, neural lace readiness, and friendly Mind stewardship.',
      },
      {
        id: 'culture-2',
        title: 'Contact Diplomatic Liaison',
        rating: 'sfw',
        cpDelta: -10,
        summary:
          'Assigned to General Systems Vehicles observing emerging civilizations with discreet drone backup and cultural fluency.',
      },
      {
        id: 'culture-3',
        title: 'GSV Orbital Architect',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'A leisured artisan crafting megastructure parks, gravity sculptures, and simulation worlds alongside eccentric Minds.',
      },
    ],
    matureOrigins: [
      {
        id: 'culture-4',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 4,
        summary:
          'TBD',
      },
      {
        id: 'culture-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'TBD',
      },
      {
        id: 'culture-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'eclipse-phase',
    name: 'Eclipse Phase',
    genre: 'Transhumanist Biopunk',
    sfwOrigins: [
      {
        id: 'ep-1',
        title: 'Firewall Sentinel',
        rating: 'sfw',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'Covert transhuman operative countering existential TITAN threats across habitats via ego-casting and encrypted dead-drops.',
      },
      {
        id: 'ep-2',
        title: 'Gatecrasher Explorer',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'Frontier exoplanet surveyor stepping through Pandora Gates in custom environmental morphs to chart alien ruins.',
      },
      {
        id: 'ep-3',
        title: 'Mesh Security Architect',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'Stationed on Luna or Mars maintaining cortical stacks, augmented-reality meshes, and habitat life-support firewalls.',
      },
    ],
    matureOrigins: [
      {
        id: 'ep-4',
        title: 'Indentured Sleeve Fork',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
      {
        id: 'ep-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
      {
        id: 'ep-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 11,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'hazbin-hotel',
    name: 'Hazbin Hotel',
    genre: 'Infernal Musical Comedy',
    sfwOrigins: [
      {
        id: 'hh-1',
        title: 'Sinner',
        rating: 'sfw',
        cpDelta: -4,
        isListedArchetype: true,
        summary:
          'Manifested in Pentagram City with a thematic demonic silhouette, turf instincts, and a chance at redemption.',
      },
      {
        id: 'hh-2',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'TBD',
      },
      {
        id: 'hh-3',
        title: 'Hellborn Theater Artisan',
        rating: 'sfw',
        cpDelta: -3,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'hh-4',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 12,
        summary:
          'TBD',
      },
      {
        id: 'hh-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
      {
        id: 'hh-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 7,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'dune',
    name: 'Dune',
    genre: 'Feudal Space Opera',
    sfwOrigins: [
      {
        id: 'dune-1',
        title: 'Mentat',
        rating: 'sfw',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'dune-2',
        title: 'Bene Gesserit',
        rating: 'sfw',
        cpDelta: -12,
        isListedArchetype: true,
        grantsTags: ['Bene Gesserit'],
        summary:
          'Sisterhood adept versed in prana-bindu muscle mastery, Truthsay perception, and the commanding Voice.',
      },
      {
        id: 'dune-3',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -7,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'dune-4',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 11,
        summary:
          'TBD',
      },
      {
        id: 'dune-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
      {
        id: 'dune-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'riordanverse',
    name: 'Riordanverse',
    genre: 'Modern Mythology',
    sfwOrigins: [
      {
        id: 'riordan-1',
        title: 'Demigod',
        rating: 'sfw',
        cpDelta: -10,
        isListedArchetype: true,
        grantsTags: ['Demigod'],
        summary:
          'Child of an Olympian or ancient deity.',
      },
      {
        id: 'riordan-2',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -8,
        summary:
          'TBD',
      },
      {
        id: 'riordan-3',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -7,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'riordan-4',
        title: 'Aphrodite-Cursed Heartbreaker',
        rating: 'mature',
        cpDelta: 7,
        grantsTags: ['Demigod'],
        summary:
          'TBD',
      },
      {
        id: 'riordan-5',
        title: "TBD",
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
      {
        id: 'riordan-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 6,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'pokegirl-world-project',
    name: 'Pokegirl World Project',
    genre: 'Urban Fantasy / Monster Taming',
    sfwOrigins: [
      {
        id: 'pwp-1',
        title: 'Licensed Tamer',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'pwp-2',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'TBD',
      },
      {
        id: 'pwp-3',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'pwp-4',
        title: 'Pokegirl',
        rating: 'mature',
        cpDelta: 12,
        isListedArchetype: true,
        grantsTags: ['Pokegirl', 'Demi-Human'],
        summary:
          'TBD',
      },
      {
        id: 'pwp-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 10,
        grantsTags: ['Pokegirl', 'Demi-Human'],
        summary:
          'TBD',
      },
      {
        id: 'pwp-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 11,
        grantsTags: ['Pokegirl', 'Demi-Human'],
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'monster-girl-encyclopedia',
    name: 'Monster Girl Encyclopedia',
    genre: 'Dark-Comedic Monster Fantasy',
    sfwOrigins: [
      {
        id: 'mge-1',
        title: 'Order',
        rating: 'sfw',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'mge-2',
        title: 'Wandering',
        rating: 'sfw',
        cpDelta: -4,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'mge-3',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'mge-4',
        title: 'Mamono',
        rating: 'mature',
        cpDelta: 6,
        isListedArchetype: true,
        grantsTags: ['Mamono'],
        summary:
          'TBD',
      },
      {
        id: 'mge-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
      {
        id: 'mge-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'the-magicians',
    name: 'The Magicians',
    genre: 'Contemporary Dark Fantasy',
    sfwOrigins: [
      {
        id: 'mag-1',
        title: 'Magician',
        rating: 'sfw',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'mag-2',
        title: 'Hedge Witch Outsider',
        rating: 'sfw',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'mag-3',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'mag-4',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
      {
        id: 'mag-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'TBD',
      },
      {
        id: 'mag-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'gor',
    name: 'Gor',
    genre: 'Sword & Planet',
    sfwOrigins: [
      {
        id: 'gor-1',
        title: 'Free Companion',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'TBD',
      },
      {
        id: 'gor-2',
        title: 'Tarnsman',
        rating: 'sfw',
        cpDelta: -7,
        summary:
          'TBD',
      },
      {
        id: 'gor-3',
        title: 'Merchant',
        rating: 'sfw',
        cpDelta: -4,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'gor-4',
        title: 'Kajira',
        rating: 'mature',
        cpDelta: 12,
        isListedArchetype: true,
        grantsTags: ['Kajira'],
        summary:
          'TBD',
      },
      {
        id: 'gor-5',
        title: 'Panther Girl',
        rating: 'mature',
        cpDelta: 10,
        grantsTags: ['Kajira'],
        summary:
          'TBD',
      },
      {
        id: 'gor-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 11,
        grantsTags: ['Kajira'],
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'handmaids-tale',
    name: "The Handmaid's Tale",
    genre: 'Dystopian Speculative',
    sfwOrigins: [
      {
        id: 'tht-1',
        title: 'Mayday Underground Courier',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'TBD',
      },
      {
        id: 'tht-2',
        title: 'Handmaid',
        rating: 'sfw',
        cpDelta: -4,
        summary:
          'TBD',
      },
      {
        id: 'tht-3',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -3,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'tht-4',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 12,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'tht-5',
        title: "TBD",
        rating: 'mature',
        cpDelta: 11,
        summary:
          'TBD',
      },
      {
        id: 'tht-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'vampire-diaries',
    name: 'The Vampire Diaries',
    genre: 'Supernatural Romance',
    sfwOrigins: [
      {
        id: 'tvd-1',
        title: 'Bennett Line Witch',
        rating: 'sfw',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'tvd-2',
        title: 'Siphoner',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'tvd-3',
        title: 'Vampire',
        rating: 'sfw',
        cpDelta: -11,
        isListedArchetype: true,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'tvd-4',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
      {
        id: 'tvd-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
      {
        id: 'tvd-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'sabrina',
    name: 'Chilling Adventures of Sabrina',
    genre: 'Gothic Occult',
    sfwOrigins: [
      {
        id: 'caos-1',
        title: 'Academy of Unseen Arts Student',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'caos-2',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -4,
        summary:
          'TBD',
      },
      {
        id: 'caos-3',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'caos-3',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'TBD',
      },
      {
        id: 'caos-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
      {
        id: 'caos-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'spider-so-what',
    name: "So I'm a Spider, So What?",
    genre: 'LitRPG Isekai',
    sfwOrigins: [
      {
        id: 'kumo-1',
        title: 'Reincarnated Student',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'kumo-2',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'TBD',
      },
      {
        id: 'kumo-3',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -7,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'kumo-4',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
      {
        id: 'kumo-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
      {
        id: 'kumo-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'exalted-creation',
    name: 'Exalted: Creation & Celestials',
    genre: 'Mythic Epic Fantasy',
    sfwOrigins: [
      {
        id: 'Exalted-1',
        title: 'Solar Character',
        rating: 'sfw',
        cpDelta: -18,
        isListedArchetype: true,
        summary:
          'Chosen of the Unconquered Sun wielding golden Anima banners, peerless Excellency charms, and heroic legend.',
      },
      {
        id: 'Exalted-2',
        title: 'Terrestrial Character',
        rating: 'sfw',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'Dragon-Blooded scion of the Scarlet Realm commanding elemental Essence and Dynastic House networks.',
      },
      {
        id: 'Exalted-3',
        title: 'Spirit Character',
        rating: 'sfw',
        cpDelta: -12,
        isListedArchetype: true,
        summary:
          'Celestial or elemental deity woven from pure Essence, governing shrines, weather, or bureaucratic Yu-Shan offices.',
      },
    ],
    matureOrigins: [
      {
        id: 'Exalted-4',
        title: 'Godblooded Character',
        rating: 'mature',
        cpDelta: 4,
        isListedArchetype: true,
        summary:
          'Half-mortal, half-divine progeny often bound by celestial court etiquette, allure mutations, or patron whims.',
      },
      {
        id: 'Exalted-5',
        title: 'Mortal Character',
        rating: 'mature',
        cpDelta: 12,
        isListedArchetype: true,
        summary:
          'Un-Exalted mortal navigating a world of demigods, relying on wit or serving inside extravagant Dynastic courts.',
      },
      {
        id: 'Exalted-6',
        title: 'Raksha Character',
        rating: 'mature',
        cpDelta: 6,
        isListedArchetype: true,
        summary:
          'Fair Folk glamour weaver feeding on mortal dreams and passions through intoxicating Wyld masquerades.',
      },
      {
        id: 'Exalted-7',
        title: 'Lunar Character',
        rating: 'sfw',
        cpDelta: -15,
        isListedArchetype: true,
        summary:
          'Shapeshifting Steward of Luna sporting silver moonsilver tattoos and fierce wilderness totems.',
      },
      {
        id: 'Exalted-8',
        title: 'Dragon King Character',
        rating: 'sfw',
        cpDelta: -12,
        isListedArchetype: true,
        summary:
          'Ancient primordial saurian sage wielding crystal-starlight Essence Paths from forgotten First Age jungles.',
      },
      {
        id: 'Exalted-9',
        title: 'Ghost Character',
        rating: 'sfw',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Resolute shade anchored in the Underworld by Fetters and Passions, mastering Arcanoi arts.',
      },
    ],
    matureOrigins: [
      {
        id: 'Exalted-10',
        title: 'Abyssal Character',
        rating: 'mature',
        cpDelta: 8,
        isListedArchetype: true,
        summary:
          'Deathknight bound to a Neverborn’s dark whispers, clad in soulsteel regalia and tragic crimson beauty.',
      },
      {
        id: 'Exalted-11',
        title: 'Akuma Character',
        rating: 'mature',
        cpDelta: 12,
        isListedArchetype: true,
        summary:
          'Exalt who surrendered autonomy to a Yozi’s demonic Urge in exchange for forbidden Infernal might.',
      },
      {
        id: 'Exalted-12',
        title: 'Infernal Character',
        rating: 'mature',
        cpDelta: 7,
        isListedArchetype: true,
        summary:
          'Green-Sun Prince forged in Malfeas’ brass spires, balancing overwhelming charismatic dread with Yozi Torment.',
      },
    ],
  },
  {
    id: 'the-domination',
    name: 'The Domination',
    genre: 'Alternate History Sci-Fi',
    sfwOrigins: [
      {
        id: 'Domination-1',
        title: 'Citizen',
        rating: 'sfw',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Archon-educated member of the Draka elite trained in military tactics, industrial administration, and hard-nosed statecraft.',
      },
      {
        id: 'Domination-2',
        title: 'Alliance Intelligence Liaison',
        rating: 'sfw',
        cpDelta: -7,
        summary:
          'Covert Alliance operative deploying counter-espionage tech and emancipation networks across contested borders.',
      },
      {
        id: 'Domination-3',
        title: 'Asteroid Belt Pilot',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'Zero-G astrogator maneuvering kinetic freighters between Earth orbit and outer colonies.',
      },
    ],
    matureOrigins: [
      {
        id: 'Domination-4',
        title: 'Serf',
        rating: 'mature',
        cpDelta: 12,
        isListedArchetype: true,
        summary:
          'Legally categorized estate subject trained from youth to obey Citizen mandates without question.',
      },
      {
        id: 'Domination-5',
        title: 'Conditioned Household Attendant',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'Assigned to an Archona’s villa with strict curfews, biometric collar tags, and ceremonial bowing etiquette.',
      },
      {
        id: 'Domination-6',
        title: 'Captured Alliance Envoy',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Reclassified after border capture, adapting to coercive estate discipline while concealing old loyalties.',
      },
    ],
  },
  {
    id: '12-monkeys',
    name: '12 Monkeys',
    genre: 'Temporal Thriller',
    sfwOrigins: [
      {
        id: '12m-1',
        title: 'Splinter Operative',
        rating: 'sfw',
        cpDelta: -9,
        isListedArchetype: true,
        summary:
          'Tethered chrono-traveler jumping across fractured timelines with Paradox immunity and Raritan lab backing.',
      },
      {
        id: '12m-2',
        title: 'The Witness',
        rating: 'sfw',
        cpDelta: -11,
        isListedArchetype: true,
        summary:
          'Temporal prophet seeing causal loops out of linear order through Red Forest visions and prophetic journals.',
      },
      {
        id: '12m-3',
        title: 'CDC Temporal Virologist',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'Relentless medical investigator tracking engineered strains through archival records and quarantine zones.',
      },
    ],
    matureOrigins: [
      {
        id: '12m-4',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'TBD',
      },
      {
        id: '12m-5',
        title: 'Timeline-Locked Trophy',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
      {
        id: '12m-6',
        title: 'Titan Citadel Attendant',
        rating: 'mature',
        cpDelta: 7,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'lost-girl',
    name: 'Lost Girl',
    genre: 'Urban Supernatural Noir',
    sfwOrigins: [
      {
        id: 'LostGirl-1',
        title: 'Light Fae',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'Sworn citizen of the Ash’s gilded Fae society wielding elemental gifts, courtly immunity, and ancient oaths.',
      },
      {
        id: 'LostGirl-2',
        title: 'Dark Fae',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'Unapologetic Morrigan-aligned Fae thriving on ruthless ambition, shadow bargains, and nocturnal hunts.',
      },
      {
        id: 'LostGirl-3',
        title: 'Dal Riata Broker',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'Neutral underworld fixer operating out of Trick’s tavern, keeping peace between rival Fae clans.',
      },
    ],
    matureOrigins: [
      {
        id: 'LostGirl-4',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
      {
        id: 'LostGirl-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
      {
        id: 'LostGirl-6',
        title: 'Norn-Marked Thrall',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'shield-hero',
    name: 'Rising of the Shield Hero',
    genre: 'Dark Fantasy Isekai',
    sfwOrigins: [
      {
        id: 'shield-hero-1',
        title: 'Noble',
        rating: 'sfw',
        cpDelta: -7,
        isListedArchetype: true,
        summary:
          'Titled aristocrat of Melromarc or Siltvelt commanding estate guards, royal court etiquette, and Dragon Hourglass funds.',
      },
      {
        id: 'shield-hero-2',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'TBD',
      },
      {
        id: 'shield-hero-3',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'shield-hero-4',
        title: 'Slave-Crested Demi-Human',
        rating: 'mature',
        cpDelta: 12,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'shield-hero-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
      {
        id: 'shield-hero-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 11,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'the-witcher',
    name: 'The Witcher',
    genre: 'Grimdark Slavic Fantasy',
    sfwOrigins: [
      {
        id: 'witcher-1',
        title: 'Witcher',
        rating: 'sfw',
        cpDelta: -12,
        isListedArchetype: true,
        summary:
          'Trial-of-the-Grasses survivor bearing cat-like eyes, silver-sword mastery, Signs, and alchemy tolerance.',
      },
      {
        id: 'witcher-2',
        title: 'Sorceress',
        rating: 'sfw',
        cpDelta: -14,
        isListedArchetype: true,
        summary:
          'Aretuza-trained Chaos wielder commanding portals, illusions, ageless glamour, and Lodge intrigue.',
      },
      {
        id: 'witcher-3',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'witcher-4',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 11,
        summary:
          'TBD',
      },
      {
        id: 'witcher-4',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'TBD',
      },
      {
        id: 'witcher-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 7,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'american-horror-story',
    name: 'American Horror Story',
    genre: 'Gothic Anthology Horror',
    sfwOrigins: [
      {
        id: 'ahs-1',
        title: 'Coven Academy Initiate',
        rating: 'sfw',
        cpDelta: -9,
        isListedArchetype: true,
        summary:
          'Student at Miss Robichaux’s Academy awakening the Seven Wonders—telekinesis, concilium, and pyrokinesis.',
      },
      {
        id: 'ahs-2',
        title: 'Asylum Orderly',
        rating: 'sfw',
        cpDelta: -4,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'ahs-3',
        title: 'Occult Detective',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'ahs-4',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
      {
        id: 'ahs-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
      {
        id: 'ahs-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'sword-of-truth',
    name: 'Sword of Truth',
    genre: 'Epic Fantasy',
    sfwOrigins: [
      {
        id: 'sot-1',
        title: 'Seeker of Truth',
        rating: 'sfw',
        cpDelta: -12,
        isListedArchetype: true,
        summary:
          'Bearer of the Sword of Truth guided by righteous intuition, battle-fury precision, and moral clarity.',
      },
      {
        id: 'sot-2',
        title: 'Wizard of the First Order',
        rating: 'sfw',
        cpDelta: -14,
        isListedArchetype: true,
        summary:
          'Master of both Additive and Subtractive Magic trained in the Keep of the Wizards’ ancient wards.',
      },
      {
        id: 'sot-3',
        title: 'Confessor',
        rating: 'sfw',
        cpDelta: -11,
        isListedArchetype: true,
        summary:
          'White-gowned Midland arbiter whose touch commands absolute devotion, balanced by razor-sharp diplomatic authority.',
      },
    ],
    matureOrigins: [
      {
        id: 'sot-4',
        title: 'Mord-Sith Novice',
        rating: 'mature',
        cpDelta: 9,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'sot-5',
        title: "TBD",
        rating: 'mature',
        cpDelta: 12,
        summary:
          'TBD',
      },
      {
        id: 'sot-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'lexx',
    name: 'Lexx',
    genre: 'Surreal Sci-Fi',
    sfwOrigins: [
      {
        id: 'lexx-1',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'TBD',
      },
      {
        id: 'lexx-2',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -8,
        summary:
          'TBD',
      },
      {
        id: 'lexx-3',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -3,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'lexx-4',
        title: 'Love Slave',
        rating: 'mature',
        cpDelta: 12,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'lexx-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
      {
        id: 'lexx-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'stargate',
    name: 'Stargate',
    genre: 'Military Sci-Fi',
    sfwOrigins: [
      {
        id: 'Stargate-1',
        title: 'SG Team Specialist',
        rating: 'sfw',
        cpDelta: -9,
        isListedArchetype: true,
        summary:
          'Cheyenne Mountain off-world operative fluent in Ancient dialects, P90 tactics, and dialing protocols.',
      },
      {
        id: 'Stargate-2',
        title: 'Jaffa',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'Staff-weapon-wielding warrior possessing kelno’reem meditative healing and fierce Free Jaffa pride.',
      },
      {
        id: 'Stargate-3',
        title: "Tok'ra",
        rating: 'sfw',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'True symbiotic partnership granting centuries of intelligence, crystal-tunnel craft, and poison immunity.',
      },
    ],
    matureOrigins: [
      {
        id: 'Stargate-4',
        title: "Goa'uld",
        rating: 'mature',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'System Lord or ambitious underlord.',
      },
      {
        id: 'Stargate-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 11,
        summary:
          'TBD',
      },
      {
        id: 'Stargate-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'avatar',
    name: 'Avatar',
    genre: 'Planetary Sci-Fi',
    sfwOrigins: [
      {
        id: 'Avatar-1',
        title: 'Avatar Driver',
        rating: 'sfw',
        cpDelta: -9,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'Avatar-2',
        title: 'Omatikaya Ikran',
        rating: 'sfw',
        cpDelta: -8,
        summary:
          'TBD',
      },
      {
        id: 'Avatar-3',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -7,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'Avatar-4',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
      {
        id: 'Avatar-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 7,
        summary:
          'TBD',
      },
      {
        id: 'Avatar-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'buffy',
    name: 'Buffy the Vampire Slayer',
    genre: 'Urban Fantasy',
    sfwOrigins: [
      {
        id: 'buffy-1',
        title: 'Sunnydale High Survivor',
        rating: 'sfw',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'buffy-2',
        title: 'Hellgod',
        rating: 'sfw',
        cpDelta: -7,
        summary:
          'TBD',
      },
      {
        id: 'buffy-3',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -8,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'buffy-4',
        title: "TBD",
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
      {
        id: 'buffy-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'TBD',
      },
      {
        id: 'buffy-6',
        title: "TBD",
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'scream-queens',
    name: 'Scream Queens',
    genre: 'Satirical Slasher Comedy',
    sfwOrigins: [
      {
        id: 'ScreamQueens-1',
        title: 'Sorority Pledge',
        rating: 'sfw',
        cpDelta: -4,
        isListedArchetype: true,
        summary:
          'Pastel-clad Wallace University pledge navigating brutal social hierarchies, secret tunnels, and Red Devil ambushes.',
      },
      {
        id: 'ScreamQueens-2',
        title: 'Numbered Chanel',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'TBD',
      },
      {
        id: 'ScreamQueens-3',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'ScreamQueens-4',
        title: 'Numbered Chanel Attendant',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'TBD',
      },
      {
        id: 'ScreamQueens-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
      {
        id: 'ScreamQueens-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'motherland-fort-salem',
    name: 'Motherland: Fort Salem',
    genre: 'Alternate Military Fantasy',
    sfwOrigins: [
      {
        id: 'mfs-1',
        title: 'Fort Salem Cadet',
        rating: 'sfw',
        cpDelta: -9,
        isListedArchetype: true,
        summary:
          'Trained at War College in vocal Seed-work, storm-calling Scourge chants, and military witchcraft.',
      },
      {
        id: 'mfs-2',
        title: 'Spree Infiltrator',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'TBD',
      },
      {
        id: 'mfs-3',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -7,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'mfs-4',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'TBD',
      },
      {
        id: 'mfs-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 11,
        summary:
          'TBD',
      },
      {
        id: 'mfs-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 7,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'the-100',
    name: 'The 100',
    genre: 'Post-Apocalyptic Sci-Fi',
    sfwOrigins: [
      {
        id: 't100-1',
        title: 'Ark',
        rating: 'sfw',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Orbital station engineer raised on zero-waste rationing, oxygen scrubbers, and drop-ship survival.',
      },
      {
        id: 't100-2',
        title: 'Grounder',
        rating: 'sfw',
        cpDelta: -7,
        isListedArchetype: true,
        summary:
          'Trikru or Azgeda warrior fluent in Trigedasleng, lethal forest ambushes, and radiation-hardened grit.',
      },
      {
        id: 't100-3',
        title: 'Mount Weather',
        rating: 'sfw',
        cpDelta: -5,
        isListedArchetype: true,
        summary:
          'Subterranean bunker specialist possessing pre-war archival tech, filtration systems, and tactical logistics.',
      },
    ],
    matureOrigins: [
      {
        id: 't100-4',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
      {
        id: 't100-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
      {
        id: 't100-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 11,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'bobiverse',
    name: 'Bobiverse',
    genre: 'Hard Sci-Fi / Von Neumann',
    sfwOrigins: [
      {
        id: 'bob-1',
        title: 'Replicant',
        rating: 'sfw',
        cpDelta: -12,
        isListedArchetype: true,
        summary:
          'Digitized human mind inside a Heaven-series Von Neumann probe with frame-jacking speed and autofactory printers.',
      },
      {
        id: 'bob-2',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'TBD',
      },
      {
        id: 'bob-3',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'bob-4',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
      {
        id: 'bob-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 7,
        summary:
          'TBD',
      },
      {
        id: 'bob-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'TBD',
      },
    ],
  },
  {
    id: 'primal-hunter',
    name: 'The Primal Hunter',
    genre: 'System Apocalypse LitRPG',
    sfwOrigins: [
      {
        id: 'PrimalHunter-1',
        title: 'Alchemist',
        rating: 'sfw',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'System-blessed herbalist and poison-brewer crafting transcendent elixirs with Malefic Viper patronage.',
      },
      {
        id: 'PrimalHunter-2',
        title: 'TBD',
        rating: 'sfw',
        cpDelta: -9,
        summary:
          'TBD',
      },
      {
        id: 'PrimalHunter-3',
        title: 'Order of the Viper Scribe',
        rating: 'sfw',
        cpDelta: -8,
        summary:
          'TBD',
      },
    ],
    matureOrigins: [
      {
        id: 'PrimalHunter-4',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'TBD',
      },
      {
        id: 'PrimalHunter-5',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'TBD',
      },
      {
        id: 'PrimalHunter-6',
        title: 'TBD',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'TBD',
      },
    ],
  },
];
