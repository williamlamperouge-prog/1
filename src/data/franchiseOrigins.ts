import type { FranchiseEntry, PersistedEdits } from '../types/cyoa';

export const FRANCHISE_ORIGINS: FranchiseEntry[] = [
  {
    id: 'wheel-of-time',
    name: 'The Wheel of Time',
    genre: 'High Fantasy',
    origins: [
      {
        id: 'wot-1',
        title: 'White Tower Novice',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Admitted to Tar Valon in crisp white novice robes, training safely in Saidar weaves, Tower politics, and Warder lore.',
      },
      {
        id: 'wot-2',
        title: 'Seanchan',
        cpDelta: -4,
        isListedArchetype: true,
        grantsTags: ['Seanchan'],
        summary:
          'Raised within the disciplined hierarchy of the Seanchan Empire as a Low Blood officer, sul’dam candidate, or imperial archivist.',
      },
      {
        id: 'wot-3',
        title: 'Aiel Wise One Apprentice',
        cpDelta: -8,
        summary:
          'Trained across the Three-fold Land in ji’e’toh honor codes, Dreamwalking discipline, and harsh desert survival.',
      },
      {
        id: 'wot-4',
        title: 'Newly Collared Damane',
        cpDelta: 12,
        summary:
          'Bound by a silver a’dam to a stern sul’dam handler, conditioned to equate channeling autonomy with terrifying taboo.',
      },
      {
        id: 'wot-5',
        title: 'Ogier of the Stedding',
        cpDelta: 9,
        summary:
          'Long-lived builder and scholar raised in a secluded stedding, possessing patient wisdom, encyclopedic lore of the Ages, and deep sensitivity to stonework and living Treesinging.',
      },
      {
        id: 'wot-6',
        title: 'Gai’shain',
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
    origins: [
      {
        id: 'culture-1',
        title: 'Pan-Human Citizen',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Born on an Orbital ring with optimized longevity, neural lace readiness, and friendly Mind stewardship.',
      },
      {
        id: 'culture-2',
        title: 'Contact Diplomatic Liaison',
        cpDelta: -10,
        summary:
          'Assigned to General Systems Vehicles observing emerging civilizations with discreet drone backup and cultural fluency.',
      },
      {
        id: 'culture-3',
        title: 'GSV Orbital Architect',
        cpDelta: -5,
        summary:
          'A leisured artisan crafting megastructure parks, gravity sculptures, and simulation worlds alongside eccentric Minds.',
      },
      {
        id: 'culture-4',
        title: 'Orbital Outsider',
        cpDelta: 4,
        summary:
          'A newly contacted civilian adjusting to post-scarcity life aboard a vast ring-world, navigating mind-boggling tech and playful drone etiquette without Special Circumstances clearance.',
      },
      {
        id: 'culture-5',
        title: 'Ex-GFCF Defector',
        cpDelta: 8,
        summary:
          'A former low-tech imperial operative seeking asylum inside Culture space while still dodging old rivals and stubbornly distrusting benevolent AI Minds.',
      },
      {
        id: 'culture-6',
        title: 'Sublimed Remnant',
        cpDelta: 9,
        summary:
          'An eccentric traveler lingering just shy of the Sublime, carrying fragmented memories of higher dimensions and limited practical patience for ordinary material politics.',
      },
    ],
  },
  {
    id: 'eclipse-phase',
    name: 'Eclipse Phase',
    genre: 'Transhumanist Biopunk',
    origins: [
      {
        id: 'ep-1',
        title: 'Firewall Sentinel',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'Covert transhuman operative countering existential TITAN threats across habitats via ego-casting and encrypted dead-drops.',
      },
      {
        id: 'ep-2',
        title: 'Gatecrasher Explorer',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'Frontier exoplanet surveyor stepping through Pandora Gates in custom environmental morphs to chart alien ruins.',
      },
      {
        id: 'ep-3',
        title: 'Mesh Security Architect',
        cpDelta: -5,
        summary:
          'Stationed on Luna or Mars maintaining cortical stacks, augmented-reality meshes, and habitat life-support firewalls.',
      },
      {
        id: 'ep-4',
        title: 'Indentured Sleeve Fork',
        cpDelta: 10,
        summary:
          'A resleeved worker bound by an orbital labor contract after the Fall, paying off steep cortical-stack debt while maneuvering between predatory hypercorps and Firewall recruiters.',
      },
      {
        id: 'ep-5',
        title: 'Titan Quarantine Survivor',
        cpDelta: 9,
        summary:
          'A traumatized evacuee from a ruined habitat who escaped the TITAN purge with fractured backups, persistent scrutiny from planetary security, and raw survival instincts.',
      },
      {
        id: 'ep-6',
        title: 'Uplift Dockhand',
        cpDelta: 11,
        summary:
          'A genetically uplifted laborer working pressurized cargo bays in the outer belt, facing casual bio-prejudice alongside unmatched microgravity agility and grit.',
      },
    ],
  },
  {
    id: 'hazbin-hotel',
    name: 'Hazbin Hotel',
    genre: 'Infernal Musical Comedy',
    origins: [
      {
        id: 'hh-1',
        title: 'Sinner',
        cpDelta: -4,
        isListedArchetype: true,
        summary:
          'Manifested in Pentagram City with a thematic demonic silhouette, turf instincts, and a chance at redemption.',
      },
      {
        id: 'hh-2',
        title: 'Overlord Protege',
        cpDelta: -6,
        summary:
          'An ambitious Sinner backed by an established Pentagram City Overlord, wielding sharp soul-contract leverage, turf influence, and rising demonic authority.',
      },
      {
        id: 'hh-3',
        title: 'Hellborn Theater Artisan',
        cpDelta: -3,
        summary:
          'A charismatic performer crafting sets, illusions, and stagecraft across Hell’s Pride Ring, thriving on reputation, gossip networks, and theatrical flair.',
      },
      {
        id: 'hh-4',
        title: 'Imp City Drifter',
        cpDelta: 12,
        summary:
          'A low-ranking Hellborn scraping by on odd jobs across chaotic alleyways, relying on quick wit and fireproof stubbornness to stay clear of Overlord crossfire.',
      },
      {
        id: 'hh-5',
        title: 'Extermination Evacuee',
        cpDelta: 10,
        summary:
          'A scrappy Sinner caught scrambling for shelter each annual purge, lacking turf or patrons but hardened by relentless urban improvisation.',
      },
      {
        id: 'hh-6',
        title: 'Redemption Intern',
        cpDelta: 7,
        summary:
          'An earnest volunteer helping manage the eccentric guests of the Hazbin Hotel, juggling trust exercises, awkward turf disputes, and skeptical demons.',
      },
    ],
  },
  {
    id: 'dune',
    name: 'Dune',
    genre: 'Feudal Space Opera',
    origins: [
      {
        id: 'dune-mentat',
        title: 'Mentat',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'A living human computer trained to replace forbidden thinking machines, capable of staggering probabilistic analysis, flawless recall, and disciplined strategic forecasting.',
      },
      {
        id: 'dune-2',
        title: 'Bene Gesserit',
        cpDelta: -12,
        isListedArchetype: true,
        grantsTags: ['Bene Gesserit'],
        summary:
          'Sisterhood adept versed in prana-bindu muscle mastery, Truthsay perception, and the commanding Voice.',
      },
      {
        id: 'dune-3',
        title: 'Sardaukar Veteran',
        cpDelta: -7,
        summary:
          'A ruthless warrior tempered on the prison world Salusa Secundus, combining fanatical battle discipline, blade mastery, and unshakable composure under fire.',
      },
      {
        id: 'dune-4',
        title: 'Fremen Water-Carrier',
        cpDelta: 11,
        summary:
          'A desert-born survivor raised in deep sietches beneath Arrakis’s scorching dunes, skilled in stillsuit upkeep and wormsign evasion while guarding scarce tribal water.',
      },
      {
        id: 'dune-5',
        title: 'Spacing Guild Clerk',
        cpDelta: 10,
        summary:
          'A low-tier bureaucratic courier buried in interstellar manifest logs, surrounded by opaque spice politics and massive House conspiracies far above your pay grade.',
      },
      {
        id: 'dune-6',
        title: 'Arrakeen Spice Miner',
        cpDelta: 9,
        summary:
          'A tough harvester crew hand working the open deep-desert sands, dodging sandworms and sudden Coriolis storms for thin wages and high danger.',
      },
    ],
  },
  {
    id: 'riordanverse',
    name: 'Riordanverse',
    genre: 'Modern Mythology',
    origins: [
      {
        id: 'riordan-1',
        title: 'Demigod',
        cpDelta: -10,
        isListedArchetype: true,
        grantsTags: ['Demigod'],
        summary:
          'Child of an Olympian or ancient deity.',
      },
      {
        id: 'riordan-2',
        title: 'Camp Jupiter Centurion',
        cpDelta: -8,
        summary:
          'A disciplined Roman demigod forged in New Rome’s legion drills, bringing tactical formation combat, civic loyalty, and formidable imperial-gold weaponry.',
      },
      {
        id: 'riordan-3',
        title: 'Magician of the House',
        cpDelta: -7,
        summary:
          'An initiate of Brooklyn House trained in Egyptian hieroglyphic magic, shabti summoning, and combat paths tied to the ancient gods of the Duat.',
      },
      {
        id: 'riordan-4',
        title: 'Aphrodite-Cursed Heartbreaker',
        cpDelta: 7,
        grantsTags: ['Demigod'],
        summary:
          'A mortal or minor demigod entangled in dramatic romantic misunderstandings and divine meddling, blessed with uncanny charm yet constantly chased by jealous rivals.',
      },
      {
        id: 'riordan-5',
        title: 'Satyr Seeker',
        cpDelta: 9,
        summary:
          'A woodland protector tasked with sniffing out unclaimed half-bloods in busy mortal cities, trading heavy firepower for nature senses, tracking, and fast hooves.',
      },
      {
        id: 'riordan-6',
        title: 'Clear-Sighted Mortal',
        cpDelta: 6,
        summary:
          'An ordinary human able to peer straight through the Mist, witnessing hidden monsters and divine skirmishes without demigod durability to shrug them off.',
      },
    ],
  },
  {
    id: 'pokegirl-world-project',
    name: 'Pokegirl World Project',
    genre: 'Urban Fantasy / Monster Taming',
    origins: [
      {
        id: 'pwp-1',
        title: 'Licensed Tamer',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'A certified trainer authorized to register, care for, and coordinate elemental companions, backed by league stipends, tactical gear, and sturdy field ethics.',
      },
      {
        id: 'pwp-2',
        title: 'Newly Thresholded',
        cpDelta: -5,
        summary:
          'A newcomer freshly reshaped by the Threshold, adapting to newly awakened elemental instincts and finding your footing in an evolving human-monster society.',
      },
      {
        id: 'pwp-3',
        title: 'League Breeder & Medic',
        cpDelta: -6,
        summary:
          'A skilled caretaker specializing in recovery tonics, habitat balance, and calming stressed elemental partners during fierce regional circuits.',
      },
      {
        id: 'pwp-4',
        title: 'Outskirt Sanctuary Stray',
        cpDelta: 12,
        isListedArchetype: true,
        grantsTags: ['Pokegirl', 'Demi-Human'],
        summary:
          'An unregistered thresholded newcomer living near the city edge, relying on street smarts and loyal packmates while dodging bureaucratic checkpoints.',
      },
      {
        id: 'pwp-5',
        title: 'Amateur Circuit Challenger',
        cpDelta: 10,
        grantsTags: ['Pokegirl', 'Demi-Human'],
        summary:
          'A determined rookie entering local arena bouts on a shoestring budget, gaining hard-won resilience from constant upsets and rough travel.',
      },
      {
        id: 'pwp-6',
        title: 'Threshold Cartographer',
        cpDelta: 11,
        grantsTags: ['Pokegirl', 'Demi-Human'],
        summary:
          'A field surveyor mapping unstable anomaly zones where unexpected shifts rewrite local wildlife and test every piece of rented gear.',
      },
    ],
  },
  {
    id: 'monster-girl-encyclopedia',
    name: 'Monster Girl Encyclopedia',
    genre: 'Dark-Comedic Monster Fantasy',
    origins: [
      {
        id: 'mge-1',
        title: 'Order',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'A sworn adherent of the Order’s fortified cities, trained in protective wards, civic discipline, and holding back creeping mana distortions.',
      },
      {
        id: 'mge-2',
        title: 'Wandering',
        cpDelta: -4,
        isListedArchetype: true,
        summary:
          'A seasoned frontier wanderer who travels independently between human towns and wild territories, trading rumors, herbs, and pragmatic survival skills.',
      },
      {
        id: 'mge-3',
        title: 'Fallen Knight',
        cpDelta: -5,
        summary:
          'A disgraced champion who stepped away from rigid dogma, combining veteran swordsmanship with hard-earned skepticism toward both crowns and monsters.',
      },
      {
        id: 'mge-4',
        title: 'Mamono',
        cpDelta: 6,
        isListedArchetype: true,
        grantsTags: ['Mamono'],
        summary:
          'A mana-adapted inhabitant of the Demon Realm’s frontiers, navigating unusual biological instincts, magical terrain, and tense borderland diplomacy.',
      },
      {
        id: 'mge-5',
        title: 'Lorekeeper',
        cpDelta: 9,
        summary:
          'An itinerant chronicler cataloguing shifting species, forgotten shrines, and arcane ecology across contested realms with inkpot and nerve.',
      },
      {
        id: 'mge-6',
        title: 'Borderland Apothecary',
        cpDelta: 10,
        summary:
          'A village herbalist brewing calming tonics and protective charms on a slim budget, caught squarely between worried townsfolk and curious woodland visitors.',
      },
    ],
  },
  {
    id: 'the-magicians',
    name: 'The Magicians',
    genre: 'Contemporary Dark Fantasy',
    origins: [
      {
        id: 'mag-1',
        title: 'Magician',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'A formally trained graduate of Brakebills University skilled in intricate finger-tutting, Battle Magic, disciplined wardcraft, and theoretical spellcasting.',
      },
      {
        id: 'mag-2',
        title: 'Hedge Witch Outsider',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'A resourceful self-taught caster from the underground safe-house circuit, scraping together potent forbidden tricks without institutional safety nets.',
      },
      {
        id: 'mag-3',
        title: 'Fillory Quest Knight',
        cpDelta: -5,
        summary:
          'A veteran of talking-beast kingdoms and enchanted clockwork barrens, balancing heroic blade work with harsh lessons in fairy-tale irony.',
      },
      {
        id: 'mag-4',
        title: 'Library Debt Archivist',
        cpDelta: 9,
        summary:
          'A weary scribe indebted to the Neitherlands Library, navigating endless stacks and strict magical fines with nothing but sharp research instincts.',
      },
      {
        id: 'mag-5',
        title: 'Broken-Spell Apprentice',
        cpDelta: 8,
        summary:
          'A struggling caster whose unstable fundamentals trigger unpredictable backfires, forcing creative workarounds whenever simple spells go sideways.',
      },
      {
        id: 'mag-6',
        title: 'Mundane Witness',
        cpDelta: 10,
        summary:
          'An uninitiated observer who stumbled past a glamorous veil and now drags frantic survival instinct into wars between cynical magicians.',
      },
    ],
  },
  {
    id: 'gor',
    name: 'Gor',
    genre: 'Sword & Planet',
    origins: [
      {
        id: 'gor-1',
        title: 'Free Companion',
        cpDelta: -5,
        summary:
          'A poised civic resident protected by city law and caste customs, skilled in household diplomacy, shrewd negotiation, and cultural etiquette.',
      },
      {
        id: 'gor-2',
        title: 'Tarnsman',
        cpDelta: -7,
        summary:
          'A proud airborne warrior trained to ride giant predator birds above fortified cylinders, mastering spearwork, wind reading, and ruthless honor codes.',
      },
      {
        id: 'gor-3',
        title: 'Merchant Prince',
        cpDelta: -4,
        summary:
          'A shrewd caravan strategist thriving on rare metals, textiles, and silent treaties across rival walled cities and desert trade routes.',
      },
      {
        id: 'gor-kajira',
        title: 'Kajira',
        cpDelta: 12,
        isListedArchetype: true,
        grantsTags: ['Kajira'],
        summary:
          'A resilient captive navigating strict Counter-Earth hierarchy through sharp observation, poise, household craft, and patient pursuit of opportunity.',
      },
      {
        id: 'gor-5',
        title: 'Panther Girl',
        cpDelta: 10,
        grantsTags: ['Kajira'],
        summary:
          'A fierce forest hunter surviving beyond walled cities in close-knit woodland bands, relying on bowcraft, camouflage, and untamed pride.',
      },
      {
        id: 'gor-6',
        title: 'Earth Transportee',
        cpDelta: 11,
        grantsTags: ['Kajira'],
        summary:
          'A bewildered newcomer pulled from modern Earth into a harsh caste-driven world, forced to learn unfamiliar customs and survival basics overnight.',
      },
    ],
  },
  {
    id: 'handmaids-tale',
    name: "The Handmaid's Tale",
    genre: 'Dystopian Speculative',
    origins: [
      {
        id: 'tht-1',
        title: 'Mayday Underground Courier',
        cpDelta: -5,
        summary:
          'A quiet operative passing forged papers, coded messages, and safe-house directions through watchful checkpoints under constant fear of discovery.',
      },
      {
        id: 'tht-2',
        title: 'Handmaid',
        cpDelta: 17,
        summary:
          'A fiercely enduring survivor trapped beneath brutal state control, preserving inner resolve, silent alliances, and relentless hope for escape.',
      },
      {
        id: 'tht-3',
        title: 'Wife of a Commander',
        cpDelta: 3,
        summary:
          'A high-status resident living behind gilded parlor curtains, juggling razor-sharp domestic politics and constant surveillance beneath formal piety.',
      },
      {
        id: 'tht-4',
        title: 'Commander',
        cpDelta: -12,
        isListedArchetype: true,
        summary:
          'An influential architect holding sweeping state authority and armored privilege, constantly managing rivalries, treason rumors, and guarded secrets.',
      },
      {
        id: 'tht-5',
        title: 'Colonies Survivor',
        cpDelta: 11,
        summary:
          'A hardened laborer enduring barren wasteland outposts, relying on quiet solidarity and stubborn grit to outlast impossible conditions.',
      },
      {
        id: 'tht-6',
        title: 'Martha Network Cook',
        cpDelta: 9,
        summary:
          'A resourceful domestic steward using invisible access to kitchens, corridors, and gossip streams to quietly move supplies and protect allies.',
      },
    ],
  },
  {
    id: 'vampire-diaries',
    name: 'The Vampire Diaries',
    genre: 'Supernatural Romance',
    origins: [
      {
        id: 'tvd-1',
        title: 'Bennett Line Witch',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'An inheritor of the storied Bennett bloodline with deep ancestral grimoires, potent spirit-channeling talent, and centuries of Mystic Falls obligations.',
      },
      {
        id: 'tvd-2',
        title: 'Siphoner',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'A rare witch born without native magic who absorbs power straight from enchanted objects and rival spells, balancing immense potential against covens’ distrust.',
      },
      {
        id: 'tvd-3',
        title: 'Vampire',
        cpDelta: -11,
        isListedArchetype: true,
        summary:
          'An immortal predator endowed with supernatural speed, strength, healing, and mental compulsion, forever managing daylight rings, vervain, and bloodlust.',
      },
      {
        id: 'tvd-4',
        title: 'Untriggered Werewolf',
        cpDelta: 9,
        summary:
          'A hot-tempered youth carrying dormant pack heritage, bracing against mounting dread over a curse waiting for a single fatal mistake.',
      },
      {
        id: 'tvd-5',
        title: 'Town Council Intern',
        cpDelta: 10,
        summary:
          'A sharp-eyed civic rookie sorting historic founder ledgers, noticing strange hospital cover-ups while armed only with vervain trinkets and courage.',
      },
      {
        id: 'tvd-6',
        title: 'Curse-Bound Tourist',
        cpDelta: 8,
        summary:
          'An ordinary traveler passing through Mystic Falls at the worst possible equinox, tangled in ancient blood oaths you barely understand.',
      },
    ],
  },
  {
    id: 'sabrina',
    name: 'Chilling Adventures of Sabrina',
    genre: 'Gothic Occult',
    origins: [
      {
        id: 'caos-1',
        title: 'Academy of Unseen Arts Student',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'An ambitious scholar walking the gothic halls of the Academy of Unseen Arts, studying summoning circles, alchemy, and cutthroat coven politics.',
      },
      {
        id: 'caos-2',
        title: 'Baxter High Occultist',
        cpDelta: -4,
        summary:
          'A clever mortal sleuth investigating Greendale’s strange disappearances alongside friends, relying on grit, banned books, and stubborn curiosity.',
      },
      {
        id: 'caos-3',
        title: 'Hedge Coven Herbalist',
        cpDelta: -5,
        summary:
          'An independent rustic practitioner weaving protective charms and healing poultices far outside the Church of Night’s rigid hierarchy.',
      },
      {
        id: 'caos-4',
        title: 'Cursed Familiar',
        cpDelta: 8,
        summary:
          'A sharp-witted guardian spirit bound to watch over reckless young witches, trading heavy firepower for keen senses and eerie instincts.',
      },
      {
        id: 'caos-5',
        title: 'Cerberus Books Clerk',
        cpDelta: 9,
        summary:
          'A nervous night-shift clerk shelving unsettling occult paperbacks while eccentric witches and haunted townsfolk wander past the register.',
      },
      {
        id: 'caos-6',
        title: 'Eldritch Tunnels Drifter',
        cpDelta: 10,
        summary:
          'A lost wanderer escaping the whispering mines below Greendale, carrying fragmented nightmares and stubborn survival instincts.',
      },
    ],
  },
  {
    id: 'spider-so-what',
    name: "So I'm a Spider, So What?",
    genre: 'LitRPG Isekai',
    origins: [
      {
        id: 'kumo-1',
        title: 'Reincarnated Student',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'A transplanted Earth student reborn into the System’s world with a head start in knowledge, hidden unique skills, and looming political entanglements.',
      },
      {
        id: 'kumo-2',
        title: 'Human Mage Knight',
        cpDelta: -6,
        summary:
          'A disciplined frontier warrior blending sword forms with structured System magic while guarding trade roads against dungeon outbreaks.',
      },
      {
        id: 'kumo-3',
        title: 'Demon Realm Scout',
        cpDelta: -7,
        summary:
          'An agile infiltrator adapted to harsh volcanic territories, combining stealth skills and monster-tracking wits amidst escalating war.',
      },
      {
        id: 'kumo-4',
        title: 'Upper Stratum Hatchling',
        cpDelta: 10,
        summary:
          'A fragile newborn monster scrambling across the Great Elroe Labyrinth, relying on webcraft, scavenging, and sheer panic to earn every single level.',
      },
      {
        id: 'kumo-5',
        title: 'Church Tithe Villager',
        cpDelta: 9,
        summary:
          'A humble rural laborer scraping by under strict divine-religion taxes and distant rumors of colossal beasts stirring underground.',
      },
      {
        id: 'kumo-6',
        title: 'Caravan Guard Recruit',
        cpDelta: 8,
        summary:
          'An underpaid escort waving a dull iron spear along monster-infested passes, hoping experience points arrive faster than trouble.',
      },
    ],
  },
  {
    id: 'exalted-creation',
    name: 'Exalted: Creation & Celestials',
    genre: 'Mythic Epic Fantasy',
    origins: [
      {
        id: 'Exalted-1',
        title: 'Solar Character',
        cpDelta: -18,
        isListedArchetype: true,
        summary:
          'Chosen of the Unconquered Sun wielding golden Anima banners, peerless Excellency charms, and heroic legend.',
      },
      {
        id: 'Exalted-2',
        title: 'Terrestrial Character',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'Dragon-Blooded scion of the Scarlet Realm commanding elemental Essence and Dynastic House networks.',
      },
      {
        id: 'Exalted-3',
        title: 'Spirit Character',
        cpDelta: -12,
        isListedArchetype: true,
        summary:
          'Celestial or elemental deity woven from pure Essence, governing shrines, weather, or bureaucratic Yu-Shan offices.',
      },
      {
        id: 'Exalted-4',
        title: 'Godblooded Character',
        cpDelta: 4,
        isListedArchetype: true,
        summary:
          'Half-mortal, half-divine progeny often bound by celestial court etiquette, allure mutations, or patron whims.',
      },
      {
        id: 'Exalted-5',
        title: 'Mortal Character',
        cpDelta: 12,
        isListedArchetype: true,
        summary:
          'Un-Exalted mortal navigating a world of demigods, relying on wit or serving inside extravagant Dynastic courts.',
      },
      {
        id: 'Exalted-6',
        title: 'Raksha Character',
        cpDelta: 6,
        isListedArchetype: true,
        summary:
          'Fair Folk glamour weaver feeding on mortal dreams and passions through intoxicating Wyld masquerades.',
      },
      {
        id: 'Exalted-7',
        title: 'Lunar Character',
        cpDelta: -15,
        isListedArchetype: true,
        summary:
          'Shapeshifting Steward of Luna sporting silver moonsilver tattoos and fierce wilderness totems.',
      },
      {
        id: 'Exalted-8',
        title: 'Dragon King Character',
        cpDelta: -12,
        isListedArchetype: true,
        summary:
          'Ancient primordial saurian sage wielding crystal-starlight Essence Paths from forgotten First Age jungles.',
      },
      {
        id: 'Exalted-9',
        title: 'Ghost Character',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Resolute shade anchored in the Underworld by Fetters and Passions, mastering Arcanoi arts.',
      },
      {
        id: 'Exalted-10',
        title: 'Abyssal Character',
        cpDelta: 8,
        isListedArchetype: true,
        summary:
          'Deathknight bound to a Neverborn’s dark whispers, clad in soulsteel regalia and tragic crimson beauty.',
      },
      {
        id: 'Exalted-11',
        title: 'Akuma Character',
        cpDelta: 12,
        isListedArchetype: true,
        summary:
          'Exalt who surrendered autonomy to a Yozi’s demonic Urge in exchange for forbidden Infernal might.',
      },
      {
        id: 'Exalted-12',
        title: 'Infernal Character',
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
    origins: [
      {
        id: 'Domination-1',
        title: 'Citizen',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Archon-educated member of the Draka elite trained in military tactics, industrial administration, and hard-nosed statecraft.',
      },
      {
        id: 'Domination-2',
        title: 'Alliance Intelligence Liaison',
        cpDelta: -7,
        summary:
          'Covert Alliance operative deploying counter-espionage tech and emancipation networks across contested borders.',
      },
      {
        id: 'Domination-3',
        title: 'Asteroid Belt Pilot',
        cpDelta: -5,
        summary:
          'Zero-G astrogator maneuvering kinetic freighters between Earth orbit and outer colonies.',
      },
      {
        id: 'Domination-4',
        title: 'Serf',
        cpDelta: 12,
        isListedArchetype: true,
        summary:
          'Legally categorized estate subject trained from youth to obey Citizen mandates without question.',
      },
      {
        id: 'Domination-5',
        title: 'Conditioned Household Attendant',
        cpDelta: 10,
        summary:
          'Assigned to an Archona’s villa with strict curfews, biometric collar tags, and ceremonial bowing etiquette.',
      },
      {
        id: 'Domination-6',
        title: 'Captured Alliance Envoy',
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
    origins: [
      {
        id: '12m-1',
        title: 'Splinter Operative',
        cpDelta: -9,
        isListedArchetype: true,
        summary:
          'Tethered chrono-traveler jumping across fractured timelines with Paradox immunity and Raritan lab backing.',
      },
      {
        id: '12m-2',
        title: 'The Witness',
        cpDelta: -11,
        isListedArchetype: true,
        summary:
          'Temporal prophet seeing causal loops out of linear order through Red Forest visions and prophetic journals.',
      },
      {
        id: '12m-3',
        title: 'CDC Temporal Virologist',
        cpDelta: -5,
        summary:
          'Relentless medical investigator tracking engineered strains through archival records and quarantine zones.',
      },
      {
        id: '12m-4',
        title: 'Splinter Lab Test Subject',
        cpDelta: 8,
        summary:
          'An unstable volunteer surviving experimental temporal jumps with aching static memory, hazy timeline bleed, and minimal protective gear.',
      },
      {
        id: '12m-5',
        title: 'Timeline-Locked Trophy',
        cpDelta: 9,
        summary:
          'A displaced bystander tethered to an unyielding paradox point, pursued by enigmatic Watchers while carrying fragmented echoes of erased decades.',
      },
      {
        id: '12m-6',
        title: 'Titan Citadel Attendant',
        cpDelta: 7,
        summary:
          'A weary courier serving deep inside the fortress of Titan, quietly memorizing corridors and prophecies while dreaming of slipping out.',
      },
    ],
  },
  {
    id: 'lost-girl',
    name: 'Lost Girl',
    genre: 'Urban Supernatural Noir',
    origins: [
      {
        id: 'LostGirl-1',
        title: 'Light Fae',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'Sworn citizen of the Ash’s gilded Fae society wielding elemental gifts, courtly immunity, and ancient oaths.',
      },
      {
        id: 'LostGirl-2',
        title: 'Dark Fae',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'Unapologetic Morrigan-aligned Fae thriving on ruthless ambition, shadow bargains, and nocturnal hunts.',
      },
      {
        id: 'LostGirl-3',
        title: 'Dal Riata Broker',
        cpDelta: -6,
        summary:
          'Neutral underworld fixer operating out of Trick’s tavern, keeping peace between rival Fae clans.',
      },
      {
        id: 'LostGirl-4',
        title: 'Unaligned Street Fae',
        cpDelta: 10,
        summary:
          'A stubborn independent caught between Light and Dark clan recruiters, juggling unpaid favors and perilous turf rules just to stay free.',
      },
      {
        id: 'LostGirl-5',
        title: 'Dal Riata Regular',
        cpDelta: 9,
        summary:
          'An observant bartender or local gossip witnessing supernatural brawls every weekend while trying to keep ordinary tabs paid and glass intact.',
      },
      {
        id: 'LostGirl-6',
        title: 'Norn-Marked Thrall',
        cpDelta: 8,
        summary:
          'A reluctant pawn bearing a faint mystic mark, drawn into tangled prophecies and tense bargains that demand sharp wit to unwind.',
      },
    ],
  },
  {
    id: 'shield-hero',
    name: 'Rising of the Shield Hero',
    genre: 'Dark Fantasy Isekai',
    origins: [
      {
        id: 'shield-hero-1',
        title: 'Noble',
        cpDelta: -7,
        isListedArchetype: true,
        summary:
          'Titled aristocrat of Melromarc or Siltvelt commanding estate guards, royal court etiquette, and Dragon Hourglass funds.',
      },
      {
        id: 'shield-hero-2',
        title: 'Melromarc Guild Adventurer',
        cpDelta: -5,
        summary:
          'A reliable frontier specialist earning steady coin hunting wave beasts, repairing party gear, and trading hard-won regional maps.',
      },
      {
        id: 'shield-hero-3',
        title: 'Siltvelt Envoy',
        cpDelta: -6,
        summary:
          'A shrewd diplomatic representative skilled in court etiquette, demi-human alliances, and maneuvering around hostile religious factions.',
      },
      {
        id: 'shield-hero-4',
        title: 'Slave-Crested Demi-Human',
        cpDelta: 12,
        isListedArchetype: true,
        summary:
          'A fiercely resilient demi-human survivor fighting to reclaim freedom and dignity amidst Wave disasters and prejudiced noble courts.',
      },
      {
        id: 'shield-hero-5',
        title: 'Wave Refugee',
        cpDelta: 10,
        summary:
          'A displaced townsfolk fleeing shattered border villages, relying on resourcefulness, communal solidarity, and stubborn hope.',
      },
      {
        id: 'shield-hero-6',
        title: 'Royal Court Scapegoat',
        cpDelta: 11,
        summary:
          'A freshly summoned outsider saddled with hostile rumors and skimpy starting gear, forced to earn every scrap of trust the hard way.',
      },
    ],
  },
  {
    id: 'the-witcher',
    name: 'The Witcher',
    genre: 'Grimdark Slavic Fantasy',
    origins: [
      {
        id: 'witcher-1',
        title: 'Witcher',
        cpDelta: -12,
        isListedArchetype: true,
        summary:
          'Trial-of-the-Grasses survivor bearing cat-like eyes, silver-sword mastery, Signs, and alchemy tolerance.',
      },
      {
        id: 'witcher-2',
        title: 'Sorceress',
        cpDelta: -14,
        isListedArchetype: true,
        summary:
          'Aretuza-trained Chaos wielder commanding portals, illusions, ageless glamour, and Lodge intrigue.',
      },
      {
        id: 'witcher-3',
        title: 'Oxenfurt Scholar',
        cpDelta: -5,
        summary:
          'An educated researcher versed in monster bestiaries, alchemy formulas, and continental history, handy with contracts and stubborn skepticism.',
      },
      {
        id: 'witcher-4',
        title: 'Velen Peasant',
        cpDelta: 11,
        summary:
          'A tough boglands survivor enduring war-torn mud villages, hungry drowners, and ruthless tax collectors with nothing but grit.',
      },
      {
        id: 'witcher-5',
        title: 'Scoia’tael Fugitive',
        cpDelta: 8,
        summary:
          'A wary forest guerrilla hiding among wary elder-folk camps, trading open safety for sharp archery and survival paranoia.',
      },
      {
        id: 'witcher-6',
        title: 'Cursed Noble Heir',
        cpDelta: 7,
        summary:
          'A fallen aristocrat burdened by a lingering family hex, stripped of estates and forced to barter secrets for witcher aid.',
      },
    ],
  },
  {
    id: 'american-horror-story',
    name: 'American Horror Story',
    genre: 'Gothic Anthology Horror',
    origins: [
      {
        id: 'ahs-1',
        title: 'Coven Academy Initiate',
        cpDelta: -9,
        isListedArchetype: true,
        summary:
          'Student at Miss Robichaux’s Academy awakening the Seven Wonders—telekinesis, concilium, and pyrokinesis.',
      },
      {
        id: 'ahs-2',
        title: 'Asylum Orderly',
        cpDelta: -4,
        isListedArchetype: true,
        summary:
          'A jaded attendant walking echoing asylum corridors, keeping steady nerves through erratic staff politics, flickering bulbs, and whispered hauntings.',
      },
      {
        id: 'ahs-3',
        title: 'Occult Detective',
        cpDelta: -6,
        summary:
          'A sharp-eyed investigator tracking cursed artifacts, unsolved disappearances, and sinister local legends across uncanny American towns.',
      },
      {
        id: 'ahs-4',
        title: 'Haunted House Buyer',
        cpDelta: 9,
        summary:
          'An unsuspecting newcomer who signed the deed for a gorgeous bargain manor before learning the ghosts refuse to let tenants leave.',
      },
      {
        id: 'ahs-5',
        title: 'Freakshow Stagehand',
        cpDelta: 10,
        summary:
          'A loyal backstage worker rigging canvas tents and guarding eccentric performers from nosy townsfolk and escalating tragedies.',
      },
      {
        id: 'ahs-6',
        title: 'Coven Probationer',
        cpDelta: 8,
        summary:
          'A nervous rookie witch barely controlling one unpredictable talent while older sisters test your loyalty every single night.',
      },
    ],
  },
  {
    id: 'sword-of-truth',
    name: 'Sword of Truth',
    genre: 'Epic Fantasy',
    origins: [
      {
        id: 'sot-1',
        title: 'Seeker of Truth',
        cpDelta: -12,
        isListedArchetype: true,
        summary:
          'Bearer of the Sword of Truth guided by righteous intuition, battle-fury precision, and moral clarity.',
      },
      {
        id: 'sot-2',
        title: 'Wizard of the First Order',
        cpDelta: -14,
        isListedArchetype: true,
        summary:
          'Master of both Additive and Subtractive Magic trained in the Keep of the Wizards’ ancient wards.',
      },
      {
        id: 'sot-3',
        title: 'Confessor',
        cpDelta: -11,
        isListedArchetype: true,
        summary:
          'White-gowned Midland arbiter whose touch commands absolute devotion, balanced by razor-sharp diplomatic authority.',
      },
      {
        id: 'sot-4',
        title: 'Mord-Sith Novice',
        cpDelta: 9,
        isListedArchetype: true,
        summary:
          'A grimly disciplined novice enduring brutal training to wield the Agiel and bind gifted mages, balancing fearsome resilience with buried humanity.',
      },
      {
        id: 'sot-5',
        title: 'Sisters of the Dark',
        cpDelta: 12,
        summary:
          'An ambitious sorceress entangled in secret covenants tied to the Keeper, trading ruthless cunning and dark magic amidst dangerous betrayals.',
      },
      {
        id: 'sot-6',
        title: 'Sisters of the Light',
        cpDelta: 10,
        summary:
          'A dedicated scholar of the Palace of the Prophets mastering subtle Han control, patience, and centuries-old prophetic archives.',
      },
    ],
  },
  {
    id: 'lexx',
    name: 'Lexx',
    genre: 'Surreal Sci-Fi',
    origins: [
      {
        id: 'lexx-1',
        title: 'Cluster Archivist',
        cpDelta: -6,
        summary:
          'A calculating technician maintaining bizarre bio-mechanical terminals across the League of Twenty Thousand Planets, skilled at escaping purges.',
      },
      {
        id: 'lexx-2',
        title: 'Brunnen-G Warrior',
        cpDelta: -8,
        summary:
          'A poised, lethal fighter carrying ancient martial poise and haunting resilience from a civilization that dared defy His Shadow.',
      },
      {
        id: 'lexx-3',
        title: 'Freighter Engineer',
        cpDelta: -3,
        summary:
          'A practical salvage mechanic patching leaky hulls and erratic organic controls across absurd corners of the Light Universe.',
      },
      {
        id: 'lexx-4',
        title: 'Love Slave',
        cpDelta: 12,
        isListedArchetype: true,
        summary:
          'A fiercely stubborn survivor subjected to bizarre Cluster tribunal decrees, escaping tyrannical machinery through daring grit and uncanny luck.',
      },
      {
        id: 'lexx-5',
        title: 'Janitor Class 4',
        cpDelta: 10,
        summary:
          'A perpetually overwhelmed maintenance worker cleaning giant corridors while somehow stumbling into cosmic crises and stolen starships.',
      },
      {
        id: 'lexx-6',
        title: 'Cluster Debtor',
        cpDelta: 9,
        summary:
          'An unlucky citizen buried under absurd bureaucratic citations, running fast to stay clear of organ-tax courts and insectoid patrols.',
      },
    ],
  },
  {
    id: 'stargate',
    name: 'Stargate',
    genre: 'Military Sci-Fi',
    origins: [
      {
        id: 'Stargate-1',
        title: 'SG Team Specialist',
        cpDelta: -9,
        isListedArchetype: true,
        summary:
          'Cheyenne Mountain off-world operative fluent in Ancient dialects, P90 tactics, and dialing protocols.',
      },
      {
        id: 'Stargate-2',
        title: 'Jaffa',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'Staff-weapon-wielding warrior possessing kelno’reem meditative healing and fierce Free Jaffa pride.',
      },
      {
        id: 'Stargate-3',
        title: "Tok'ra",
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'True symbiotic partnership granting centuries of intelligence, crystal-tunnel craft, and poison immunity.',
      },
      {
        id: 'Stargate-4',
        title: "Goa'uld",
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'System Lord or ambitious underlord.',
      },
      {
        id: 'Stargate-5',
        title: 'Off-World Villager',
        cpDelta: 11,
        summary:
          'A resourceful agrarian colonist tending quiet fields beside an ancient stone ring, startled when shimmering wormholes bring sudden armies.',
      },
      {
        id: 'Stargate-6',
        title: 'Goa’uld Jaffa Conscript',
        cpDelta: 9,
        summary:
          'A young recruit questioning harsh false-god masters, carrying meager equipment alongside quiet determination to claim true freedom.',
      },
    ],
  },
  {
    id: 'avatar',
    name: 'Avatar',
    genre: 'Planetary Sci-Fi',
    origins: [
      {
        id: 'Avatar-1',
        title: 'Avatar Driver',
        cpDelta: -9,
        isListedArchetype: true,
        summary:
          'A skilled neural-link pilot operating a hybrid Na’vi body across Pandora’s wild canopy, blending scientific training with growing tribal loyalty.',
      },
      {
        id: 'Avatar-2',
        title: 'Omatikaya Ikran',
        cpDelta: -8,
        summary:
          'An agile cliff-dwelling hunter bonded with a mountain banshee, soaring effortlessly across floating arches and fiercely defending Eywa’s balance.',
      },
      {
        id: 'Avatar-3',
        title: 'Bio-Lab Field Botanist',
        cpDelta: -7,
        summary:
          'A curious scientist charting Pandora’s glowing fungal networks, carrying rugged sample kits and deep empathy for the living moon.',
      },
      {
        id: 'Avatar-4',
        title: 'Hell’s Gate Cargo Grunt',
        cpDelta: 9,
        summary:
          'An exhausted contractor hauling heavy ore crates inside choked toxic mist, scrambling to keep oxygen masks sealed when alarms blare.',
      },
      {
        id: 'Avatar-5',
        title: 'Reef Clan Gatherer',
        cpDelta: 7,
        summary:
          'A patient free-diver harvesting coastal flora and shells along shallow coral lagoons, far from heavy off-world weaponry.',
      },
      {
        id: 'Avatar-6',
        title: 'RDA Intern Analyst',
        cpDelta: 8,
        summary:
          'A freshly transferred desk clerk staring at escalating conflict metrics from behind thin prefab glass as tensions erupt outside.',
      },
    ],
  },
  {
    id: 'buffy',
    name: 'Buffy the Vampire Slayer',
    genre: 'Urban Fantasy',
    origins: [
      {
        id: 'buffy-1',
        title: 'Sunnydale High Survivor',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'A quick-witted teen who somehow makes it past graduation in Sunnydale, balancing homework, sharp banter, and unexpected midnight stakes.',
      },
      {
        id: 'buffy-2',
        title: 'Hellgod',
        cpDelta: -7,
        summary:
          'A deposed dimensional sovereign radiating overwhelming mystical presence and arrogance while navigating a mortal shell full of fragile limitations.',
      },
      {
        id: 'buffy-3',
        title: 'Watcher Field Librarian',
        cpDelta: -8,
        summary:
          'A deeply read archivist fluent in dusty demonology tomes, prophecy translation, and quietly supplying reckless heroes with vital intel.',
      },
      {
        id: 'buffy-4',
        title: 'Vengeance Demon Rookie',
        cpDelta: 9,
        summary:
          'A dramatic wish-granter still learning cosmic fine print, turning minor breakups into messy supernatural headaches.',
      },
      {
        id: 'buffy-5',
        title: 'Bronze Barista',
        cpDelta: 8,
        summary:
          'A sleepy night-shift worker sweeping up broken pool cues while oddly pale regulars vanish into misty alleys right outside.',
      },
      {
        id: 'buffy-6',
        title: 'Initiative Lab Tech',
        cpDelta: 10,
        summary:
          'A flustered junior engineer monitoring flickering subterranean cages, realizing way too late that brass orders miss the supernatural picture.',
      },
    ],
  },
  {
    id: 'scream-queens',
    name: 'Scream Queens',
    genre: 'Satirical Slasher Comedy',
    origins: [
      {
        id: 'ScreamQueens-1',
        title: 'Sorority Pledge',
        cpDelta: -4,
        isListedArchetype: true,
        summary:
          'Pastel-clad Wallace University pledge navigating brutal social hierarchies, secret tunnels, and Red Devil ambushes.',
      },
      {
        id: 'ScreamQueens-2',
        title: 'Numbered Chanel',
        cpDelta: -5,
        summary:
          'A hyper-competitive sorority insider armed with immaculate outfits, ruthless gossip networks, and absurdly dramatic crisis management.',
      },
      {
        id: 'ScreamQueens-3',
        title: 'Campus True-Crime Podcaster',
        cpDelta: -6,
        summary:
          'An obsessed amateur sleuth tracking masked killer clues, secret diaries, and chaotic dean announcements with surprising nerve.',
      },
      {
        id: 'ScreamQueens-4',
        title: 'Numbered Chanel Attendant',
        cpDelta: 8,
        summary:
          'An endlessly put-upon pledge juggling impossible coffee orders, bizarre house rules, and dodging suspiciously sharp props every evening.',
      },
      {
        id: 'ScreamQueens-5',
        title: 'Dorm Night Security',
        cpDelta: 9,
        summary:
          'An underpaid flashlight guard wandering dimly lit halls during absurd campus curfews with zero backup and terrible intuition.',
      },
      {
        id: 'ScreamQueens-6',
        title: 'Transfer Student',
        cpDelta: 10,
        summary:
          'A bewildered newcomer arriving mid-semester during peak sorority warfare, trying to graduate without becoming a dramatic headline.',
      },
    ],
  },
  {
    id: 'motherland-fort-salem',
    name: 'Motherland: Fort Salem',
    genre: 'Alternate Military Fantasy',
    origins: [
      {
        id: 'mfs-1',
        title: 'Fort Salem Cadet',
        cpDelta: -9,
        isListedArchetype: true,
        summary:
          'Trained at War College in vocal Seed-work, storm-calling Scourge chants, and military witchcraft.',
      },
      {
        id: 'mfs-2',
        title: 'Spree Infiltrator',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'A covert harmonic rebel slipping past military wards using stolen disguises, subversive vocal charms, and fiercely coordinated cell networks.',
      },
      {
        id: 'mfs-3',
        title: 'Fort Salem Cadet',
        cpDelta: -7,
        summary:
          'A disciplined recruit training daily in battle chants, Salvo cords, and tactical weather-weaving beneath watchful drill instructors.',
      },
      {
        id: 'mfs-4',
        title: 'Biddy Attendant',
        cpDelta: 8,
        summary:
          'A selfless caretaker linked to elder commanders inside quiet infirmary wings, preserving ancient songs while carrying heavy burdens.',
      },
      {
        id: 'mfs-5',
        title: 'Dodger Runaway',
        cpDelta: 11,
        summary:
          'A wary unregistered witch living off-grid outside federal borders, dodging scrying patrols with makeshift wards and fast boots.',
      },
      {
        id: 'mfs-6',
        title: 'Civilian Witness',
        cpDelta: 7,
        summary:
          'An ordinary citizen startled awake by strange sonic anomalies, dragged into fierce national debates between army loyalty and dissent.',
      },
    ],
  },
  {
    id: 'the-100',
    name: 'The 100',
    genre: 'Post-Apocalyptic Sci-Fi',
    origins: [
      {
        id: 't100-1',
        title: 'Ark',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Orbital station engineer raised on zero-waste rationing, oxygen scrubbers, and drop-ship survival.',
      },
      {
        id: 't100-2',
        title: 'Grounder',
        cpDelta: -7,
        isListedArchetype: true,
        summary:
          'Trikru or Azgeda warrior fluent in Trigedasleng, lethal forest ambushes, and radiation-hardened grit.',
      },
      {
        id: 't100-3',
        title: 'Mount Weather',
        cpDelta: -5,
        isListedArchetype: true,
        summary:
          'Subterranean bunker specialist possessing pre-war archival tech, filtration systems, and tactical logistics.',
      },
      {
        id: 't100-4',
        title: 'Sky People Drop-Ship Kid',
        cpDelta: 10,
        summary:
          'A startled orbital teen dumped onto glowing radioactive forests with zero adult guidance, fierce rival tribes, and fading radio batteries.',
      },
      {
        id: 't100-5',
        title: 'Grounder Scout',
        cpDelta: 9,
        summary:
          'A nimble woodland tracker patrolling contested clan borders with scavenged blades, sharp silence, and iron clan loyalty.',
      },
      {
        id: 't100-6',
        title: 'Rad-Zone Scavenger',
        cpDelta: 11,
        summary:
          'A desperate loner combing crumbling highway wrecks for clean filters and tinned rations while watching storms roll red across the horizon.',
      },
    ],
  },
  {
    id: 'bobiverse',
    name: 'Bobiverse',
    genre: 'Hard Sci-Fi / Von Neumann',
    origins: [
      {
        id: 'bob-1',
        title: 'Replicant',
        cpDelta: -12,
        isListedArchetype: true,
        summary:
          'Digitized human mind inside a Heaven-series Von Neumann probe with frame-jacking speed and autofactory printers.',
      },
      {
        id: 'bob-2',
        title: 'GUPPI Core Architect',
        cpDelta: -6,
        summary:
          'A brilliant probe engineer specializing in virtual habitat sims, autofactory scheduling, and crisp orbital navigation calculations.',
      },
      {
        id: 'bob-3',
        title: 'Colony Ship Specialist',
        cpDelta: -5,
        summary:
          'A steady systems officer guiding fragile cryo-sleep transports toward fresh habitable worlds while debugging stubborn hull failures.',
      },
      {
        id: 'bob-4',
        title: 'Frozen Cryo-Candidate',
        cpDelta: 10,
        summary:
          'A displaced Earth citizen waking decades late in an unfamiliar orbital era, rebuilding life from scratch with nothing but curiosity.',
      },
      {
        id: 'bob-5',
        title: 'Deltan Settlement Hand',
        cpDelta: 7,
        summary:
          'A grounded pioneer working wooden huts and primitive traps under vast foreign skies, gradually unraveling cryptic metallic watchers.',
      },
      {
        id: 'bob-6',
        title: 'Faith-Tech Mechanic',
        cpDelta: 8,
        summary:
          'A cautious orbital worker scraping by under tense faction politics and dwindling fuel reserves while dreaming of peaceful open stars.',
      },
    ],
  },
  {
    id: 'primal-hunter',
    name: 'The Primal Hunter',
    genre: 'System Apocalypse LitRPG',
    origins: [
      {
        id: 'PrimalHunter-1',
        title: 'Alchemist',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'System-blessed herbalist and poison-brewer crafting transcendent elixirs with Malefic Viper patronage.',
      },
      {
        id: 'PrimalHunter-2',
        title: 'Apex Beast Hunter',
        cpDelta: -9,
        summary:
          'A lethal solitary tracker thriving deep inside freshly merged tutorial forests, wielding sharp perception, steady bows, and relentless instinct.',
      },
      {
        id: 'PrimalHunter-3',
        title: 'Order of the Viper Scribe',
        cpDelta: -8,
        summary:
          'A meticulous scholar transcribing potent runes, beast anatomies, and primordial secrets for the secretive halls of the Order of the Viper.',
      },
      {
        id: 'PrimalHunter-4',
        title: 'Haven Town Crafter',
        cpDelta: 9,
        summary:
          'A practical newcomer hammering starter armor and brewing minor potions behind palisade walls while monsters prowl just past the treeline.',
      },
      {
        id: 'PrimalHunter-5',
        title: 'Tutorial Camp Survivor',
        cpDelta: 8,
        summary:
          'A rattled earthling clinging tightly to makeshift shelters and party rations, fighting sheer panic to adapt before the tutorial closes.',
      },
      {
        id: 'PrimalHunter-6',
        title: 'Dungeon Errand Runner',
        cpDelta: 10,
        summary:
          'A scrappy rookie hauling glowing mana cores and spare arrows for stronger guilds while hoping to unlock a decent class evolution.',
      },
    ],
  },
];

/* PERSISTED_EDITS_START -- Auto-written by the MultiverseCodex exe when in-app edits change. Do not edit manually. */
export const PERSISTED_EDITS: PersistedEdits = {
  "entryOverrides": {},
  "customGroups": [],
  "customSectionEntries": [],
  "deletedIds": []
};
/* PERSISTED_EDITS_END */
