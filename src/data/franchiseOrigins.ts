import type { FranchiseEntry } from '../types/cyoa';

export const FRANCHISE_ORIGINS: FranchiseEntry[] = [
  {
    id: 'wheel-of-time',
    name: 'The Wheel of Time',
    genre: 'High Fantasy',
    sfwOrigins: [
      {
        id: 'wot-white-tower-novice',
        title: 'White Tower Novice',
        rating: 'sfw',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Admitted to Tar Valon in crisp white novice robes, training safely in Saidar weaves, Tower politics, and Warder lore.',
      },
      {
        id: 'wot-seanchan',
        title: 'Seanchan',
        rating: 'sfw',
        cpDelta: -4,
        isListedArchetype: true,
        grantsTags: ['Seanchan'],
        summary:
          'Raised within the disciplined hierarchy of the Seanchan Empire as a Low Blood officer, sul’dam candidate, or imperial archivist.',
      },
      {
        id: 'wot-aiel-apprentice',
        title: 'Aiel Wise One Apprentice',
        rating: 'sfw',
        cpDelta: -8,
        summary:
          'Trained across the Three-fold Land in ji’e’toh honor codes, Dreamwalking discipline, and harsh desert survival.',
      },
    ],
    matureOrigins: [
      {
        id: 'wot-damane-leash',
        title: 'Newly Collared Damane',
        rating: 'mature',
        cpDelta: 12,
        summary:
          'Bound by a silver a’dam to a stern sul’dam handler, conditioned to equate channeling autonomy with terrifying taboo.',
      },
      {
        id: 'wot-dacovale-attendant',
        title: "Da'covale Court Property",
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Garbed in sheer Seandar silk as an aristocratic household attendant navigating High Blood intrigue and strict obedience.',
      },
      {
        id: 'wot-shaido-gai-shain',
        title: 'Perpetual Gai’shain',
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
        id: 'culture-pan-human',
        title: 'Pan-Human Citizen',
        rating: 'sfw',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Born on an Orbital ring with optimized longevity, neural lace readiness, and friendly Mind stewardship.',
      },
      {
        id: 'culture-contact-envoy',
        title: 'Contact Diplomatic Liaison',
        rating: 'sfw',
        cpDelta: -10,
        summary:
          'Assigned to General Systems Vehicles observing emerging civilizations with discreet drone backup and cultural fluency.',
      },
      {
        id: 'culture-plate-architect',
        title: 'GSV Orbital Architect',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'A leisured artisan crafting megastructure parks, gravity sculptures, and simulation worlds alongside eccentric Minds.',
      },
    ],
    matureOrigins: [
      {
        id: 'culture-pleasure-barge',
        title: 'Hedonist Pleasure-Barge Resident',
        rating: 'mature',
        cpDelta: 4,
        summary:
          'Living aboard an indulgent floating salon with unlocked sensory glands, bold body mods, and zero social inhibition.',
      },
      {
        id: 'culture-gland-test',
        title: 'Experimental Gland Volunteer',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'Equipped with overactive prototype drug glands that flood your bloodstream with euphoria and compliance under stress.',
      },
      {
        id: 'culture-sc-honeytrap',
        title: 'Special Circumstances Captive Agent',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Infiltrating decadent off-world courts under deep cover where maintaining persona requires enduring aristocratic whims.',
      },
    ],
  },
  {
    id: 'eclipse-phase',
    name: 'Eclipse Phase',
    genre: 'Transhumanist Biopunk',
    sfwOrigins: [
      {
        id: 'ep-firewall-sentinel',
        title: 'Firewall Sentinel',
        rating: 'sfw',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'Covert transhuman operative countering existential TITAN threats across habitats via ego-casting and encrypted dead-drops.',
      },
      {
        id: 'ep-gatecrasher',
        title: 'Gatecrasher Explorer',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'Frontier exoplanet surveyor stepping through Pandora Gates in custom environmental morphs to chart alien ruins.',
      },
      {
        id: 'ep-hypercorp-mesh-engineer',
        title: 'Mesh Security Architect',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'Stationed on Luna or Mars maintaining cortical stacks, augmented-reality meshes, and habitat life-support firewalls.',
      },
    ],
    matureOrigins: [
      {
        id: 'ep-indentured-fork',
        title: 'Indentured Sleeve Fork',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'An alpha-forked ego leased into a debt-locked synthetic morph on a Jovian moon until contract credits are repaid.',
      },
      {
        id: 'ep-pleasure-pod',
        title: 'Exsurgent-Touched Pleasure Pod',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Resleeved into an upscale Extropian hospitality morph carrying subtle neural backdoors and heightened tactile sensitivity.',
      },
      {
        id: 'ep-black-market-ego',
        title: 'Auctioned Cortical Stack',
        rating: 'mature',
        cpDelta: 11,
        summary:
          'Recovered by Nine Lives ego-brokers who trade rare minds and custom behavioral overlays to clandestine collectors.',
      },
    ],
  },
  {
    id: 'hazbin-hotel',
    name: 'Hazbin Hotel',
    genre: 'Infernal Musical Comedy',
    sfwOrigins: [
      {
        id: 'hh-sinner',
        title: 'Sinner',
        rating: 'sfw',
        cpDelta: -4,
        isListedArchetype: true,
        summary:
          'Manifested in Pentagram City with a thematic demonic silhouette, turf instincts, and a chance at redemption.',
      },
      {
        id: 'hh-hotel-staff',
        title: 'Hazbin Redemption Resident',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'Enrolled under Charlie Morningstar’s wing, juggling trust-fall exercises, bizarre roommates, and Extermination survival.',
      },
      {
        id: 'hh-imp-stagehand',
        title: 'Hellborn Theater Artisan',
        rating: 'sfw',
        cpDelta: -3,
        summary:
          'Backstage pyrotechnics and wardrobe craftsperson navigating Overlord rivalries without risking your soul.',
      },
    ],
    matureOrigins: [
      {
        id: 'hh-vee-contract',
        title: 'Soul-Contracted Studio Star',
        rating: 'mature',
        cpDelta: 12,
        summary:
          'Bound by glowing chain-script to one of the Vees, obligated to perform on stage and camera whenever summoned.',
      },
      {
        id: 'hh-overlord-pet',
        title: 'Overlord Salon Trophy',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'Kept as a prized ornamental companion in Cannibal Town or a Neon Tower penthouse under an immutable soul pact.',
      },
      {
        id: 'hh-lust-ring-courier',
        title: 'Lust Ring Velvet Courier',
        rating: 'mature',
        cpDelta: 7,
        summary:
          'Working Asmodeus’s neon clubs delivering arcane tonics and navigating intoxicating enchantments nightly.',
      },
    ],
  },
  {
    id: 'dune',
    name: 'Dune',
    genre: 'Feudal Space Opera',
    sfwOrigins: [
      {
        id: 'dune-mentat',
        title: 'Mentat',
        rating: 'sfw',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'Human computer trained in Sapho-fueled deduction, strategic probability modeling, and flawless archival recall.',
      },
      {
        id: 'dune-bene-gesserit',
        title: 'Bene Gesserit',
        rating: 'sfw',
        cpDelta: -12,
        isListedArchetype: true,
        grantsTags: ['Bene Gesserit'],
        summary:
          'Sisterhood adept versed in prana-bindu muscle mastery, Truthsay perception, and the commanding Voice.',
      },
      {
        id: 'dune-fremen-naib-scout',
        title: 'Sietch Water-Scout',
        rating: 'sfw',
        cpDelta: -7,
        summary:
          'Blue-within-blue spice-adapted desert tracker skilled in stillsuit discipline, crysknife duels, and sandworm riding.',
      },
    ],
    matureOrigins: [
      {
        id: 'dune-honored-matre-thrall',
        title: 'Honored Matre Imprinted Envoy',
        rating: 'mature',
        cpDelta: 11,
        summary:
          'Ensnared by the Scattering’s ruthless sisterhood through intense biochemical imprinting and relentless obedience drills.',
      },
      {
        id: 'dune-harkonnen-pleasure-slave',
        title: 'Giedi Prime Court Captive',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'Ornamental attendant navigating Baron Harkonnen’s treacherous obsidian halls under constant surveillance.',
      },
      {
        id: 'dune-tleilaxu-conditioned',
        title: 'Tleilaxu Conditioned Doll',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Deeply programmed by Bene Tleilax masters with hidden whistle-triggers and engineered emotional pliability.',
      },
    ],
  },
  {
    id: 'riordanverse',
    name: 'Riordanverse',
    genre: 'Modern Mythology',
    sfwOrigins: [
      {
        id: 'riordan-demigod',
        title: 'Demigod',
        rating: 'sfw',
        cpDelta: -10,
        isListedArchetype: true,
        grantsTags: ['Demigod'],
        summary:
          'Claimed child of an Olympian or ancient deity, wielding Celestial Bronze reflexes and innate domain affinity.',
      },
      {
        id: 'riordan-brooklyn-magician',
        title: 'House of Life Initiate',
        rating: 'sfw',
        cpDelta: -8,
        summary:
          'Path-of-the-Gods Egyptian scribe channeling hieroglyphic divine words and shabti servants.',
      },
      {
        id: 'riordan-einherjar',
        title: 'Hotel Valhalla Einherjar',
        rating: 'sfw',
        cpDelta: -7,
        summary:
          'Heroic warrior training daily on Floor Nineteen with immortal combat recovery until Ragnarok.',
      },
    ],
    matureOrigins: [
      {
        id: 'riordan-aphrodite-curse',
        title: 'Aphrodite-Cursed Heartbreaker',
        rating: 'mature',
        cpDelta: 7,
        grantsTags: ['Demigod'],
        summary:
          'Marked by divine mischief so mortal and mythical observers alike fixate obsessively on your every gesture.',
      },
      {
        id: 'riordan-circe-island-pet',
        title: "Circe's Island Menagerie",
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Transformed or bound as an ornamental ward of Sea-of-Monsters enchantresses who collect stray heroes.',
      },
      {
        id: 'riordan-calypso-exile',
        title: 'Ogygian Companion',
        rating: 'mature',
        cpDelta: 6,
        summary:
          'Tethered to a hidden mythological sanctuary where departure is impossible until the Fates decree otherwise.',
      },
    ],
  },
  {
    id: 'pokegirl-world-project',
    name: 'Pokegirl World Project',
    genre: 'Urban Fantasy / Monster Taming',
    sfwOrigins: [
      {
        id: 'pwp-licensed-tamer',
        title: 'Licensed Tamer',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'Certified League field researcher and partner-trainer equipped with containment gear and elemental strategy.',
      },
      {
        id: 'pwp-sanctuary-caretaker',
        title: 'Breeding Reserve Ranger',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'Dedicated conservationist tending rare elemental breeds across protected parkland habitats.',
      },
      {
        id: 'pwp-league-medic',
        title: 'Center Field Physician',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'Rapid-response healer versed in aura restoration, status antidotes, and emergency threshold containment.',
      },
    ],
    matureOrigins: [
      {
        id: 'pwp-pokegirl',
        title: 'Pokegirl',
        rating: 'mature',
        cpDelta: 12,
        isListedArchetype: true,
        grantsTags: ['Pokegirl', 'Demi-Human'],
        summary:
          'Elemental humanoid breed governed by League taming instincts, collar registration, and fierce bond loyalty.',
      },
      {
        id: 'pwp-threshold-feral',
        title: 'Threshold-Drunk Stray',
        rating: 'mature',
        cpDelta: 10,
        grantsTags: ['Pokegirl', 'Demi-Human'],
        summary:
          'Freshly emerged from an elemental rift with uncalibrated instincts and heightened susceptibility to Alpha commands.',
      },
      {
        id: 'pwp-dark-tamer-prize',
        title: 'Black-Market Prize Breed',
        rating: 'mature',
        cpDelta: 11,
        grantsTags: ['Pokegirl', 'Demi-Human'],
        summary:
          'Sought relentlessly by rogue syndicates for rare shiny coloration and obedient conditioning.',
      },
    ],
  },
  {
    id: 'monster-girl-encyclopedia',
    name: 'Monster Girl Encyclopedia',
    genre: 'Dark-Comedic Monster Fantasy',
    sfwOrigins: [
      {
        id: 'mge-order',
        title: 'Order',
        rating: 'sfw',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Sworn paladin, cleric, or inquisitor of the Chief God’s Order defending frontier towns with purified steel and wards.',
      },
      {
        id: 'mge-wandering',
        title: 'Wandering',
        rating: 'sfw',
        cpDelta: -4,
        isListedArchetype: true,
        summary:
          'Unaligned caravan scholar and mapmaker navigating neutral trade roads between Lescatie and Zipangu.',
      },
      {
        id: 'mge-lescatie-herbalist',
        title: 'Guild Apothecary',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'Skilled brewer of resistance tonics and barrier charms who keeps travelers safe from ambient demonic mana.',
      },
    ],
    matureOrigins: [
      {
        id: 'mge-mamono',
        title: 'Mamono',
        rating: 'mature',
        cpDelta: 6,
        isListedArchetype: true,
        grantsTags: ['Mamono'],
        summary:
          'Reborn as an enchanting demon-realm species driven by mana magnetism, playful obsession, and devotion to a chosen partner.',
      },
      {
        id: 'mge-incubus-transformed',
        title: 'Sabbath-Bound Consort',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Claimed inside a Demon Lord’s court where demonic mana continuously softens resistance and deepens loyalty.',
      },
      {
        id: 'mge-cursed-hero',
        title: 'Corrupted Knight-Errant',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'An Order champion whose enchanted armor now carries persistent warmth and irresistible allure to wandering monsters.',
      },
    ],
  },
  {
    id: 'the-magicians',
    name: 'The Magicians',
    genre: 'Contemporary Dark Fantasy',
    sfwOrigins: [
      {
        id: 'mag-brakebills',
        title: 'Magician',
        rating: 'sfw',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'Brakebills graduate mastering intricate finger-tutting Circumstances, disciplinary wards, and Fillory lore.',
      },
      {
        id: 'mag-hedge-witch',
        title: 'Hedge Witch Outsider',
        rating: 'sfw',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Self-taught safehouse spellcaster trading underground stars and improvised street-magic rituals.',
      },
      {
        id: 'mag-fillory-royal-archivist',
        title: 'Whitespire Chronicler',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'Keeper of talking-animal treaties, clock-tree maps, and enchanted Wellspring ledgers across Fillory.',
      },
    ],
    matureOrigins: [
      {
        id: 'mag-fairy-bargain',
        title: 'Fairy-Bargained Thrall',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Bound by ironclad Fair Realm contracts where every whispered favor leaves you indebted to unseen monarchs.',
      },
      {
        id: 'mag-ember-devotee',
        title: 'Dionysian Bacchanal Initiate',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'Marked by old-god revelry magic that dissolves inhibitions whenever ambient music or wine flows.',
      },
      {
        id: 'mag-niffin-vessel',
        title: 'Captured Shade-Split Apprentice',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'Operating with a dampened shade and binding sigil tattoos used by ruthless Library wardens.',
      },
    ],
  },
  {
    id: 'gor',
    name: 'Gor',
    genre: 'Sword & Planet',
    sfwOrigins: [
      {
        id: 'gor-scribe-caste',
        title: 'Blue-Caste Scribe',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'Free citizen of the Caste of Scribes preserving Counter-Earth geometry, cylinder politics, and High City treaties.',
      },
      {
        id: 'gor-tarnsman',
        title: 'Scarlet-Caste Tarnsman',
        rating: 'sfw',
        cpDelta: -7,
        summary:
          'Free warrior trained to mount giant war-tarns and uphold the proud code of the Home Stone.',
      },
      {
        id: 'gor-initiate-envoy',
        title: 'Voyage Merchant',
        rating: 'sfw',
        cpDelta: -4,
        summary:
          'Sea-rover of Port Kar trading paga, silks, and navigation charts across the Thassa.',
      },
    ],
    matureOrigins: [
      {
        id: 'gor-kajira',
        title: 'Kajira',
        rating: 'mature',
        cpDelta: 12,
        isListedArchetype: true,
        grantsTags: ['Kajira'],
        summary:
          'Collared bond-servant draped in scarlet silk, trained in graceful kneeling, serving rituals, and total deference.',
      },
      {
        id: 'gor-panther-captive',
        title: 'Captured Panther Girl',
        rating: 'mature',
        cpDelta: 10,
        grantsTags: ['Kajira'],
        summary:
          'Once a fierce forest huntress, now newly collared and struggling against Gorean obedience training.',
      },
      {
        id: 'gor-pleasure-silk',
        title: 'High-Silk House Companion',
        rating: 'mature',
        cpDelta: 11,
        grantsTags: ['Kajira'],
        summary:
          'Prized trained dancer in Ar’s gilded pleasure houses whose every glance obeys a strict etiquette bell.',
      },
    ],
  },
  {
    id: 'handmaids-tale',
    name: "The Handmaid's Tale",
    genre: 'Dystopian Speculative',
    sfwOrigins: [
      {
        id: 'ht-mayday-courier',
        title: 'Mayday Underground Courier',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'Clandestine resistance operative smuggling letters, forged transit passes, and refugees north across borders.',
      },
      {
        id: 'ht-little-america-archivist',
        title: 'Toronto Archival Witness',
        rating: 'sfw',
        cpDelta: -4,
        summary:
          'Human-rights researcher assembling smuggled testimony and satellite intelligence from beyond the border.',
      },
      {
        id: 'ht-martha-network',
        title: 'Kitchen Network Strategist',
        rating: 'sfw',
        cpDelta: -3,
        summary:
          'Discreet domestic staff member coordinating coded pantry messages right under Guardians’ noses.',
      },
    ],
    matureOrigins: [
      {
        id: 'ht-handmaid',
        title: 'Handmaid',
        rating: 'mature',
        cpDelta: 12,
        isListedArchetype: true,
        summary:
          'Clad in crimson robes and white wings under Red Center surveillance, navigating strict household scrutiny.',
      },
      {
        id: 'ht-jezebels-host',
        title: "Jezebel's Club Attendant",
        rating: 'mature',
        cpDelta: 11,
        summary:
          'Confined to an illicit velvet-curtained lounge frequented by hypocritical Commanders while trading secrets for survival.',
      },
      {
        id: 'ht-econowife-ward',
        title: 'Probationary Household Ward',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Assigned under punitive guardian decree where a single misstep risks permanent posting to the Colonies.',
      },
    ],
  },
  {
    id: 'vampire-diaries',
    name: 'The Vampire Diaries',
    genre: 'Supernatural Romance',
    sfwOrigins: [
      {
        id: 'tvd-bennett-witch',
        title: 'Bennett Line Witch',
        rating: 'sfw',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'Heir to one of Mystic Falls’ oldest ancestral covens, channeling Earth magic, pain infliction, and boundary spells.',
      },
      {
        id: 'tvd-siphoner',
        title: 'Siphoner',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'Rare Gemini-covens variant able to drain external magic from enchanted artifacts, wards, or immortals.',
      },
      {
        id: 'tvd-vampire',
        title: 'Vampire',
        rating: 'sfw',
        cpDelta: -11,
        isListedArchetype: true,
        summary:
          'Daylight-ringed immortal possessing super-speed, mind compulsion, and heightened sensory acuity.',
      },
    ],
    matureOrigins: [
      {
        id: 'tvd-sired-bloodline',
        title: 'Sire-Bonded Fledgling',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Overwhelmingly devoted to your maker’s whims due to a rare psychological sire bond.',
      },
      {
        id: 'tvd-blood-donor-pet',
        title: 'Compelled Blood Vessel',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'Kept in an Original’s opulent manor under subtle compulsion as an ever-compliant private source.',
      },
      {
        id: 'tvd-siren-thrall',
        title: 'Siren-Tuned Servant',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'Psychically linked to ancient Arcadian sirens whose melodic commands override your hesitation.',
      },
    ],
  },
  {
    id: 'sabrina',
    name: 'Chilling Adventures of Sabrina',
    genre: 'Gothic Occult',
    sfwOrigins: [
      {
        id: 'cas-academy-student',
        title: 'Academy of Unseen Arts Student',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'Enrolled in Greendale’s gothic Academy studying conjuration, necromancy, and familiar bonding.',
      },
      {
        id: 'cas-baxter-occultist',
        title: 'Baxter High Fright Club',
        rating: 'sfw',
        cpDelta: -4,
        summary:
          'Clever mortal sleuth armed with wards, salt circles, and fierce loyalty to your coven allies.',
      },
      {
        id: 'cas-hedge-familiar',
        title: 'Cerberus Books Assistant',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'Custodian of banned grimoires and astral mirrors tucked behind Greendale’s quietest bookshop.',
      },
    ],
    matureOrigins: [
      {
        id: 'cas-dark-baptism-ward',
        title: 'Book-Signed Choir Ward',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'Bound by blood signature in the Book of the Beast, owed regular nocturnal attendance at Academy revels.',
      },
      {
        id: 'cas-weird-sister-pet',
        title: 'Harrowing Initiate',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Subjected to relentless hazing rituals and obedience charms by the Weird Sisters.',
      },
      {
        id: 'cas-pandemonium-performer',
        title: 'Pandemonium Throne Attendant',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'Serving in Hell’s courtly masquerade under strict sumptuary dress and courtly bowing decrees.',
      },
    ],
  },
  {
    id: 'spider-so-what',
    name: "So I'm a Spider, So What?",
    genre: 'LitRPG Isekai',
    sfwOrigins: [
      {
        id: 'kumo-reincarnated-student',
        title: 'Reincarnated Student',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'Reborn into the System world with modern memories, unique Skill titles, and rapidly scaling Appraisal.',
      },
      {
        id: 'kumo-labyrinth-scout',
        title: 'Elroe Labyrinth Cartographer',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'Resourceful human delver mastering Poison Resistance, thread-traps, and Middle Stratum evasion.',
      },
      {
        id: 'kumo-academy-mage',
        title: 'Analeit Royal Mage',
        rating: 'sfw',
        cpDelta: -7,
        summary:
          'Scholar of the Word of God religion refining spatial magic and sword-mage formations.',
      },
    ],
    matureOrigins: [
      {
        id: 'kumo-ruler-of-lust-touched',
        title: 'Ruler-Skill Enthrallment',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'Influenced by a Seven Deadly Sins Skill holder whose aura inspires irresistible adoration and submission.',
      },
      {
        id: 'kumo-puppet-taratect-ward',
        title: 'Thread-Bound Puppet Companion',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Articulated silk threads drape invisibly over your wrists, guiding posture whenever a Taratect master commands.',
      },
      {
        id: 'kumo-demon-court-captive',
        title: 'Demon Territory Tribute',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'Kept in high-rank demon quarters under mana-draining bracelets during border negotiations.',
      },
    ],
  },
  {
    id: 'exalted-creation',
    name: 'Exalted: Creation & Celestials',
    genre: 'Mythic Epic Fantasy',
    sfwOrigins: [
      {
        id: 'ex-solar',
        title: 'Solar Character',
        rating: 'sfw',
        cpDelta: -18,
        isListedArchetype: true,
        summary:
          'Chosen of the Unconquered Sun wielding golden Anima banners, peerless Excellency charms, and heroic legend.',
      },
      {
        id: 'ex-terrestrial',
        title: 'Terrestrial Character',
        rating: 'sfw',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'Dragon-Blooded scion of the Scarlet Realm commanding elemental Essence and Dynastic House networks.',
      },
      {
        id: 'ex-spirit',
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
        id: 'ex-godblooded',
        title: 'Godblooded Character',
        rating: 'mature',
        cpDelta: 4,
        isListedArchetype: true,
        summary:
          'Half-mortal, half-divine progeny often bound by celestial court etiquette, allure mutations, or patron whims.',
      },
      {
        id: 'ex-mortal',
        title: 'Mortal Character',
        rating: 'mature',
        cpDelta: 12,
        isListedArchetype: true,
        summary:
          'Un-Exalted mortal navigating a world of demigods, relying on wit or serving inside extravagant Dynastic courts.',
      },
      {
        id: 'ex-raksha',
        title: 'Raksha Character',
        rating: 'mature',
        cpDelta: 6,
        isListedArchetype: true,
        summary:
          'Fair Folk glamour weaver feeding on mortal dreams and passions through intoxicating Wyld masquerades.',
      },
    ],
  },
  {
    id: 'exalted-shadow',
    name: 'Exalted: Shadowlands & Malfeas',
    genre: 'Mythic Dark Fantasy',
    sfwOrigins: [
      {
        id: 'ex-lunar',
        title: 'Lunar Character',
        rating: 'sfw',
        cpDelta: -15,
        isListedArchetype: true,
        summary:
          'Shapeshifting Steward of Luna sporting silver moonsilver tattoos and fierce wilderness totems.',
      },
      {
        id: 'ex-dragon-king',
        title: 'Dragon King Character',
        rating: 'sfw',
        cpDelta: -12,
        isListedArchetype: true,
        summary:
          'Ancient primordial saurian sage wielding crystal-starlight Essence Paths from forgotten First Age jungles.',
      },
      {
        id: 'ex-ghost',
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
        id: 'ex-abyssal',
        title: 'Abyssal Character',
        rating: 'mature',
        cpDelta: 8,
        isListedArchetype: true,
        summary:
          'Deathknight bound to a Neverborn’s dark whispers, clad in soulsteel regalia and tragic crimson beauty.',
      },
      {
        id: 'ex-akuma',
        title: 'Akuma Character',
        rating: 'mature',
        cpDelta: 12,
        isListedArchetype: true,
        summary:
          'Exalt who surrendered autonomy to a Yozi’s demonic Urge in exchange for forbidden Infernal might.',
      },
      {
        id: 'ex-infernal',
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
        id: 'dom-citizen',
        title: 'Citizen',
        rating: 'sfw',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Archon-educated member of the Draka elite trained in military tactics, industrial administration, and hard-nosed statecraft.',
      },
      {
        id: 'dom-alliance-agent',
        title: 'Alliance Intelligence Liaison',
        rating: 'sfw',
        cpDelta: -7,
        summary:
          'Covert Alliance operative deploying counter-espionage tech and emancipation networks across contested borders.',
      },
      {
        id: 'dom-orbital-navigator',
        title: 'Asteroid Belt Pilot',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'Zero-G astrogator maneuvering kinetic freighters between Earth orbit and outer colonies.',
      },
    ],
    matureOrigins: [
      {
        id: 'dom-serf',
        title: 'Serf',
        rating: 'mature',
        cpDelta: 12,
        isListedArchetype: true,
        summary:
          'Legally categorized estate subject trained from youth to obey Citizen mandates without question.',
      },
      {
        id: 'dom-janissary-ward',
        title: 'Conditioned Household Attendant',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'Assigned to an Archona’s villa with strict curfews, biometric collar tags, and ceremonial bowing etiquette.',
      },
      {
        id: 'dom-captive-defector',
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
        id: '12m-splinter-operative',
        title: 'Splinter Operative',
        rating: 'sfw',
        cpDelta: -9,
        isListedArchetype: true,
        summary:
          'Tethered chrono-traveler jumping across fractured timelines with Paradox immunity and Raritan lab backing.',
      },
      {
        id: '12m-the-witness',
        title: 'The Witness',
        rating: 'sfw',
        cpDelta: -11,
        isListedArchetype: true,
        summary:
          'Temporal prophet seeing causal loops out of linear order through Red Forest visions and prophetic journals.',
      },
      {
        id: '12m-virologist',
        title: 'CDC Temporal Virologist',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'Relentless medical investigator tracking engineered strains through archival records and quarantine zones.',
      },
    ],
    matureOrigins: [
      {
        id: '12m-red-tea-initiate',
        title: 'Red Forest Tea Thrall',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'Conditioned by crimson hallucinogenic brews so your devotion belongs irrevocably to the Army of the 12 Monkeys.',
      },
      {
        id: '12m-emerson-captive',
        title: 'Timeline-Locked Trophy',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Stolen out of your native era by a temporal collector who holds your tether device as leverage.',
      },
      {
        id: '12m-pallid-attendant',
        title: 'Titan Citadel Attendant',
        rating: 'mature',
        cpDelta: 7,
        summary:
          'Garbed in ceremonial robes inside Titan’s shifting corridors, serving as a quiet witness to paradoxes.',
      },
    ],
  },
  {
    id: 'lost-girl',
    name: 'Lost Girl',
    genre: 'Urban Supernatural Noir',
    sfwOrigins: [
      {
        id: 'lg-light-fae',
        title: 'Light Fae',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'Sworn citizen of the Ash’s gilded Fae society wielding elemental gifts, courtly immunity, and ancient oaths.',
      },
      {
        id: 'lg-dark-fae',
        title: 'Dark Fae',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'Unapologetic Morrigan-aligned Fae thriving on ruthless ambition, shadow bargains, and nocturnal hunts.',
      },
      {
        id: 'lg-unaligned-investigator',
        title: 'Dal Riata Broker',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'Neutral underworld fixer operating out of Trick’s tavern, keeping peace between rival Fae clans.',
      },
    ],
    matureOrigins: [
      {
        id: 'lg-succubus-enthrallment',
        title: 'Chi-Starved Unaligned',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'Driven by relentless supernatural hunger that compels close physical contact to recharge your vitality.',
      },
      {
        id: 'lg-morrigan-pet',
        title: 'Morrigan Salon Companion',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Bound by a blood-inked Dark Fae favor, obligated to grace velvet VIP booths on command.',
      },
      {
        id: 'lg-una-mens-vessel',
        title: 'Norn-Marked Thrall',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'Enchanted by ancient Fae glamour so rivals’ whispered commands feel impossibly persuasive.',
      },
    ],
  },
  {
    id: 'shield-hero',
    name: 'Rising of the Shield Hero',
    genre: 'Dark Fantasy Isekai',
    sfwOrigins: [
      {
        id: 'sh-noble',
        title: 'Noble',
        rating: 'sfw',
        cpDelta: -7,
        isListedArchetype: true,
        summary:
          'Titled aristocrat of Melromarc or Siltvelt commanding estate guards, royal court etiquette, and Dragon Hourglass funds.',
      },
      {
        id: 'sh-vassal-scholar',
        title: 'Adventurer Guild Tactician',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'Wave-preparation veteran skilled in magic-crystal crafting, Soul Eater defense, and monster-material forging.',
      },
      {
        id: 'sh-siltvelt-envoy',
        title: 'Siltvelt Free Envoy',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'Proud demi-human emissary bearing diplomatic seals and ancestral martial-arts lineages.',
      },
    ],
    matureOrigins: [
      {
        id: 'sh-slave-crested',
        title: 'Slave-Crested Demi-Human',
        rating: 'mature',
        cpDelta: 12,
        isListedArchetype: true,
        summary:
          'Marked across the chest by an arcane slave crest that enforces direct orders and boosts shared combat growth.',
      },
      {
        id: 'sh-disgraced-noble',
        title: 'Crested Fallen Noble',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'Stripped of titles after court betrayal and bound under punitive royal servitude.',
      },
      {
        id: 'sh-zeltoble-arena-ward',
        title: 'Zeltoble Coliseum Prize',
        rating: 'mature',
        cpDelta: 11,
        summary:
          'Exhibited under gilded merchant contracts in Zeltoble’s grand auction halls.',
      },
    ],
  },
  {
    id: 'the-witcher',
    name: 'The Witcher',
    genre: 'Grimdark Slavic Fantasy',
    sfwOrigins: [
      {
        id: 'witcher-witcher',
        title: 'Witcher',
        rating: 'sfw',
        cpDelta: -12,
        isListedArchetype: true,
        summary:
          'Trial-of-the-Grasses survivor bearing cat-like eyes, silver-sword mastery, Signs, and alchemy tolerance.',
      },
      {
        id: 'witcher-sorceress',
        title: 'Sorceress',
        rating: 'sfw',
        cpDelta: -14,
        isListedArchetype: true,
        summary:
          'Aretuza-trained Chaos wielder commanding portals, illusions, ageless glamour, and Lodge intrigue.',
      },
      {
        id: 'witcher-skellige-skald',
        title: 'Skellige Skald & Navigator',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'Hardy sea-raider and chronicler immune to harsh northern gales and political cowardice.',
      },
    ],
    matureOrigins: [
      {
        id: 'witcher-dimeritium-captive',
        title: 'Dimeritium-Collared Mage',
        rating: 'mature',
        cpDelta: 11,
        summary:
          'Apprehended by Witch Hunters and kept under cold dimeritium shackles that suppress Chaos and force compliance.',
      },
      {
        id: 'witcher-passiflora-confidant',
        title: 'Passiflora Velvet Informant',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'Novigrad’s most coveted high-society courtesan-spy trading secrets with kings and syndicate bosses.',
      },
      {
        id: 'witcher-dryad-captive',
        title: 'Brokilon Forest Ward',
        rating: 'mature',
        cpDelta: 7,
        summary:
          'Altered by Waters of Brokilon into a forest-bound companion devoted to dryad queens.',
      },
    ],
  },
  {
    id: 'american-horror-story',
    name: 'American Horror Story',
    genre: 'Gothic Anthology Horror',
    sfwOrigins: [
      {
        id: 'ahs-coven-initiate',
        title: 'Coven Academy Initiate',
        rating: 'sfw',
        cpDelta: -9,
        isListedArchetype: true,
        summary:
          'Student at Miss Robichaux’s Academy awakening the Seven Wonders—telekinesis, concilium, and pyrokinesis.',
      },
      {
        id: 'ahs-asylum-orderly',
        title: 'Asylum Orderly',
        rating: 'sfw',
        cpDelta: -4,
        isListedArchetype: true,
        summary:
          'Steel-nerved Briarcliff staff survivor skilled in crisis de-escalation, lockpicking, and seeing through gaslighting.',
      },
      {
        id: 'ahs-cortez-investigator',
        title: 'Occult Detective',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'Paranormal journalist tracking haunted architecture with silver wards and unflinching composure.',
      },
    ],
    matureOrigins: [
      {
        id: 'ahs-rubber-suit-bound',
        title: 'Murder House Fetish Specter',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Bound to an infamous haunted estate inside glossy dark attire that draws living guests into obsessive drama.',
      },
      {
        id: 'ahs-cortez-pet',
        title: 'Hotel Cortez Suite Companion',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'Kept in the Countess’s velvet penthouse under blood-oath glamour and strict nocturnal dress codes.',
      },
      {
        id: 'ahs-freakshow-curio',
        title: 'Cabinet of Curiosities Headliner',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'Exhibited beneath carnival spotlights in ornate costume while eccentric patrons bid for private viewings.',
      },
    ],
  },
  {
    id: 'sword-of-truth',
    name: 'Sword of Truth',
    genre: 'Epic Fantasy',
    sfwOrigins: [
      {
        id: 'sot-seeker',
        title: 'Seeker of Truth',
        rating: 'sfw',
        cpDelta: -12,
        isListedArchetype: true,
        summary:
          'Bearer of the Sword of Truth guided by righteous intuition, battle-fury precision, and moral clarity.',
      },
      {
        id: 'sot-wizard',
        title: 'Wizard of the First Order',
        rating: 'sfw',
        cpDelta: -14,
        isListedArchetype: true,
        summary:
          'Master of both Additive and Subtractive Magic trained in the Keep of the Wizards’ ancient wards.',
      },
      {
        id: 'sot-confessor',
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
        id: 'sot-mord-sith-novice',
        title: 'Mord-Sith Novice',
        rating: 'mature',
        cpDelta: 9,
        isListedArchetype: true,
        summary:
          'Clad in tight red leather and wielding an Agiel, conditioned through agonizing loyalty trials to serve Lord Rahl.',
      },
      {
        id: 'sot-rada-han-captive',
        title: "Rada'Han Collared Gifted",
        rating: 'mature',
        cpDelta: 12,
        summary:
          'Fitted with a Sister-of-the-Light iron Rada’Han collar that answers unapproved spellcasting with searing discipline.',
      },
      {
        id: 'sot-broken-confessor-thrall',
        title: 'Confessed Devotee',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'Touched by a Confessor’s power, leaving your entire will blissfully dedicated to protecting and obeying your mistress.',
      },
    ],
  },
  {
    id: 'lexx',
    name: 'Lexx',
    genre: 'Surreal Sci-Fi',
    sfwOrigins: [
      {
        id: 'lexx-bridge-pilot',
        title: 'Organic Moth Navigator',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'Clever Light-Zone pilot commanding bio-mechanical vessels across bizarre twin universes.',
      },
      {
        id: 'lexx-brunnen-g-duelist',
        title: 'Brunnen-G Poet Warrior',
        rating: 'sfw',
        cpDelta: -8,
        summary:
          'Resplendent space-opera duelist wielding high-tech blades and haunting martial ballads.',
      },
      {
        id: 'lexx-cluster-archivist',
        title: 'League Sub-Bureaucrat',
        rating: 'sfw',
        cpDelta: -3,
        summary:
          'Wry survivor of the Divine Order’s absurd paperwork who always keeps an emergency escape pod fueled.',
      },
    ],
    matureOrigins: [
      {
        id: 'lexx-love-slave',
        title: 'Love Slave',
        rating: 'mature',
        cpDelta: 12,
        isListedArchetype: true,
        summary:
          'Processed through the Cluster’s Lusticon chamber with heightened devotion drives and whimsical sci-fi conditioning.',
      },
      {
        id: 'lexx-cluster-specimen',
        title: 'Divine Shadow Trophy',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'Preserved inside shimmering bio-amber chambers aboard the Cluster for eccentric Court spectacles.',
      },
      {
        id: 'lexx-giggerota-banquet',
        title: 'Lust-District Entertainer',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Stranded on a decadent Dark Zone pleasure station wearing futuristic vinyl couture.',
      },
    ],
  },
  {
    id: 'stargate',
    name: 'Stargate',
    genre: 'Military Sci-Fi',
    sfwOrigins: [
      {
        id: 'sg-team-specialist',
        title: 'SG Team Specialist',
        rating: 'sfw',
        cpDelta: -9,
        isListedArchetype: true,
        summary:
          'Cheyenne Mountain off-world operative fluent in Ancient dialects, P90 tactics, and dialing protocols.',
      },
      {
        id: 'sg-jaffa',
        title: 'Jaffa',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'Staff-weapon-wielding warrior possessing kelno’reem meditative healing and fierce Free Jaffa pride.',
      },
      {
        id: 'sg-tokra',
        title: "Tok'ra Infiltrator",
        rating: 'sfw',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'True symbiotic partnership granting centuries of intelligence, crystal-tunnel craft, and poison immunity.',
      },
    ],
    matureOrigins: [
      {
        id: 'sg-goauld',
        title: "Goa'uld",
        rating: 'mature',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Gold-robed System Lord or ambitious underlord ruling decadent palace barges with hand-device dominance and sarcophagus vanity.',
      },
      {
        id: 'sg-harcesis-ward',
        title: 'System Lord Palace Host',
        rating: 'mature',
        cpDelta: 11,
        summary:
          'Pressed into golden ceremonial silks inside a Goa’uld harem-court under mesmerizing Nish’ta mist.',
      },
      {
        id: 'sg-hathor-thrall',
        title: 'Hathor Vapor Thrall',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Exposed to crimson Goa’uld pheromones that render you eagerly obedient to royal commanders.',
      },
    ],
  },
  {
    id: 'avatar',
    name: 'Avatar',
    genre: 'Planetary Sci-Fi',
    sfwOrigins: [
      {
        id: 'av-avatar-driver',
        title: 'Avatar Driver',
        rating: 'sfw',
        cpDelta: -9,
        isListedArchetype: true,
        summary:
          'Psionically linked RDA scientist piloting a bespoke ten-foot Na’vi hybrid body through Pandora’s jungles.',
      },
      {
        id: 'av-ometikaya-hunter',
        title: 'Omatikaya Ikran Rider',
        rating: 'sfw',
        cpDelta: -8,
        summary:
          'Native Pandora scout bonded via Tsaheylu to a mountain banshee and guided by Eywa’s bioluminescent web.',
      },
      {
        id: 'av-metkayina-diver',
        title: 'Metkayina Reef Weaver',
        rating: 'sfw',
        cpDelta: -7,
        summary:
          'Oceanic clan swimmer sharing deep breath-hold mastery and spiritual kinship with Tulkun whales.',
      },
    ],
    matureOrigins: [
      {
        id: 'av-neural-lock',
        title: 'Permanent Link-Pod Specimen',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Your human body remains suspended in a closely monitored RDA stasis cradle while handlers regulate your Avatar.',
      },
      {
        id: 'av-tsahik-enchanted',
        title: 'Tsaheylu-Bound Consort',
        rating: 'mature',
        cpDelta: 7,
        summary:
          'Deep neural-queue resonance ties your mood and obedience inextricably to a fierce clan leader.',
      },
      {
        id: 'av-bioluminescent-captive',
        title: 'Bridgehead Collector Trophy',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'Kept inside an atmospheric botanical dome as a prized genetic rarity under polite observation.',
      },
    ],
  },
  {
    id: 'buffy',
    name: 'Buffy the Vampire Slayer',
    genre: 'Urban Fantasy',
    sfwOrigins: [
      {
        id: 'buffy-sunnydale-survivor',
        title: 'Sunnydale High Survivor',
        rating: 'sfw',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Hellmouth veteran who reads Latin backwards, carries stakes in every jacket, and treats apocalypses as Tuesday.',
      },
      {
        id: 'buffy-watcher-scholar',
        title: 'Watchers Council Archivist',
        rating: 'sfw',
        cpDelta: -7,
        summary:
          'Library tactician armed with ancient demon compendiums, crossbow drills, and dry British sarcasm.',
      },
      {
        id: 'buffy-wicca-group',
        title: 'UC Sunnydale Coven Member',
        rating: 'sfw',
        cpDelta: -8,
        summary:
          'Versatile spellcaster balancing protective locator spells with cautionary respect for dark magic.',
      },
    ],
    matureOrigins: [
      {
        id: 'buffy-drusilla-thrall',
        title: "Drusilla's Velvet Doll",
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Hypnotized by swirling vampire eyes into believing you are a cherished porcelain keepsake at their manor.',
      },
      {
        id: 'buffy-love-spell-target',
        title: 'Misfired Devotion Hex',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'A botched Sunnydale love charm leaves admirers fiercely possessive and leaves you embarrassingly susceptible to flattery.',
      },
      {
        id: 'buffy-glory-minion',
        title: "Glory's Silk-Robed Worshipper",
        rating: 'mature',
        cpDelta: 10,
        summary:
          'Compelled to attend a vain Hellgod’s penthouse wardrobe and sing breathless praises on cue.',
      },
    ],
  },
  {
    id: 'scream-queens',
    name: 'Scream Queens',
    genre: 'Satirical Slasher Comedy',
    sfwOrigins: [
      {
        id: 'sq-sorority-pledge',
        title: 'Sorority Pledge',
        rating: 'sfw',
        cpDelta: -4,
        isListedArchetype: true,
        summary:
          'Pastel-clad Wallace University pledge navigating brutal social hierarchies, secret tunnels, and Red Devil ambushes.',
      },
      {
        id: 'sq-campus-sleuth',
        title: 'Campus Newspaper Investigator',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'Unflappable journalist tracking masked killers across Greek Row with pepper spray and sharp alibis.',
      },
      {
        id: 'sq-cure-institutue-intern',
        title: 'C.U.R.E. Institute Resident',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'Quirky medical prodigy thriving in absurd luxury hospital wards under Dean Munsch.',
      },
    ],
    matureOrigins: [
      {
        id: 'sq-chanel-minion',
        title: 'Numbered Chanel Attendant',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'Stripped of your real name and assigned a number, forced into humiliating errands and pastel dress codes.',
      },
      {
        id: 'sq-pledge-hazing',
        title: 'Eternal Hell-Week Pledge',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Bound by Kappa pledge vows that subject you to absurd public dares, spray tans, and curtsy inspections.',
      },
      {
        id: 'sq-masked-stalker-obsession',
        title: 'Red Devil Obsession',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'Spared from elimination because the masked killer insists on keeping you in a velvet-lined secret room.',
      },
    ],
  },
  {
    id: 'motherland-fort-salem',
    name: 'Motherland: Fort Salem',
    genre: 'Alternate Military Fantasy',
    sfwOrigins: [
      {
        id: 'mfs-cadet',
        title: 'Fort Salem Cadet',
        rating: 'sfw',
        cpDelta: -9,
        isListedArchetype: true,
        summary:
          'Trained at War College in vocal Seed-work, storm-calling Scourge chants, and military witchcraft.',
      },
      {
        id: 'mfs-spree-infiltrator',
        title: 'Spree Infiltrator',
        rating: 'sfw',
        cpDelta: -8,
        isListedArchetype: true,
        summary:
          'Master of balloon-face identity disguises and subversive vocal frequencies operating inside rebel cells.',
      },
      {
        id: 'mfs-mycelium-tender',
        title: 'Necro & Mycelium Scholar',
        rating: 'sfw',
        cpDelta: -7,
        summary:
          'Keeper of the living fungal archive deep beneath Fort Salem, reading whispers of fallen witches.',
      },
    ],
    matureOrigins: [
      {
        id: 'mfs-beltane-bound',
        title: 'Perpetual Beltane Resonance',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'Your vocal cords hum continuously with intoxicating fertility-rite harmonics that overwhelm nearby squads.',
      },
      {
        id: 'mfs-camarilla-captive',
        title: 'Camarilla Muzzle Captive',
        rating: 'mature',
        cpDelta: 11,
        summary:
          'Fitted with an acoustic-dampening collar by witch-hunters, silencing your Seeds while under heavy guard.',
      },
      {
        id: 'mfs-biddy-oath',
        title: 'Bound High-General Attendant',
        rating: 'mature',
        cpDelta: 7,
        summary:
          'Linked through vitality-sharing vows to an imperious matriarch whose slightest whisper commands obedience.',
      },
    ],
  },
  {
    id: 'the-100',
    name: 'The 100',
    genre: 'Post-Apocalyptic Sci-Fi',
    sfwOrigins: [
      {
        id: 't100-ark',
        title: 'Ark',
        rating: 'sfw',
        cpDelta: -6,
        isListedArchetype: true,
        summary:
          'Orbital station engineer raised on zero-waste rationing, oxygen scrubbers, and drop-ship survival.',
      },
      {
        id: 't100-grounder',
        title: 'Grounder',
        rating: 'sfw',
        cpDelta: -7,
        isListedArchetype: true,
        summary:
          'Trikru or Azgeda warrior fluent in Trigedasleng, lethal forest ambushes, and radiation-hardened grit.',
      },
      {
        id: 't100-mount-weather',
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
        id: 't100-harvest-ward',
        title: 'Mount Weather Medical Ward',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'Confined within pristine white quarantine glass as a prized radiation-immune donor under Cage’s doctors.',
      },
      {
        id: 't100-azgeda-tribute',
        title: 'Ice Nation Chained Tribute',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Taken during coalition winter parleys, forced to kneel in fur-trimmed collars before Queen Nia’s court.',
      },
      {
        id: 't100-city-of-light-chip',
        title: 'ALIE-Chipped Devotee',
        rating: 'mature',
        cpDelta: 11,
        summary:
          'Smiling serenely under the Key wafer’s influence, compelled to obey the City of Light’s calm directives.',
      },
    ],
  },
  {
    id: 'bobiverse',
    name: 'Bobiverse',
    genre: 'Hard Sci-Fi / Von Neumann',
    sfwOrigins: [
      {
        id: 'bob-replicant',
        title: 'Replicant',
        rating: 'sfw',
        cpDelta: -12,
        isListedArchetype: true,
        summary:
          'Digitized human mind inside a Heaven-series Von Neumann probe with frame-jacking speed and autofactory printers.',
      },
      {
        id: 'bob-deltan-observer',
        title: 'Buster Drone Cartographer',
        rating: 'sfw',
        cpDelta: -6,
        summary:
          'Remote field operator guiding android avatars and SCUT relays across newly discovered habitable worlds.',
      },
      {
        id: 'bob-colony-engineer',
        title: 'Poseidon Habitat Architect',
        rating: 'sfw',
        cpDelta: -5,
        summary:
          'Human colonist collaborating closely with the Bob-net to build orbital shipyards and terraforming domes.',
      },
    ],
    matureOrigins: [
      {
        id: 'bob-faith-restricted-cube',
        title: 'FAITH-Locked Replicant Matrix',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'Booted inside a heavily shackled government cube equipped with obedience overrides and emotion throttles.',
      },
      {
        id: 'bob-vr-salon-avatar',
        title: 'Moot VR Pleasure Avatar',
        rating: 'mature',
        cpDelta: 7,
        summary:
          'Existing strictly inside an indulgent virtual library lounge with tactile sliders locked to high sensitivity.',
      },
      {
        id: 'bob-pav-tribute',
        title: 'Obedient Manny Chassis',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'Restricted to a delicate android Manny body while an eccentric Bob clone holds administrative root access.',
      },
    ],
  },
  {
    id: 'primal-hunter',
    name: 'The Primal Hunter',
    genre: 'System Apocalypse LitRPG',
    sfwOrigins: [
      {
        id: 'ph-alchemist',
        title: 'Alchemist',
        rating: 'sfw',
        cpDelta: -10,
        isListedArchetype: true,
        summary:
          'System-blessed herbalist and poison-brewer crafting transcendent elixirs with Malefic Viper patronage.',
      },
      {
        id: 'ph-arcane-ranger',
        title: 'Haven Bloodline Scout',
        rating: 'sfw',
        cpDelta: -9,
        summary:
          'Sharp-eyed hunter honing perception spheres, stealth steps, and solo dungeon clear instincts.',
      },
      {
        id: 'ph-order-enchanter',
        title: 'Order of the Viper Scribe',
        rating: 'sfw',
        cpDelta: -8,
        summary:
          'Multiverse record-keeper inscribing spatial storage rings and defensive arrays for Haven City.',
      },
    ],
    matureOrigins: [
      {
        id: 'ph-slave-contract-alt',
        title: 'Risen-Empire Mana Bonded',
        rating: 'mature',
        cpDelta: 9,
        summary:
          'Marked by a binding System soul-seal owed to a C-grade noble house in exchange for cultivation resources.',
      },
      {
        id: 'ph-valhal-valkyrie-prize',
        title: 'Valhal Feast-Hall Trophy',
        rating: 'mature',
        cpDelta: 8,
        summary:
          'Claimed during an integration tournament by boastful battle-maidens who dote possessively on favored captives.',
      },
      {
        id: 'ph-curse-of-allure',
        title: 'Alchemical Pheromone Mishap',
        rating: 'mature',
        cpDelta: 10,
        summary:
          'A botched D-grade cauldron explosion permanently infused your aura with rare monster-attracting nectar.',
      },
    ],
  },
];
