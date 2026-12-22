import type { CyoaGroup } from '../../types/cyoa';

/** Hand-authored groups for the "Form & Species" chapter. */
export const FORM_AND_SPECIES_GROUPS: CyoaGroup[] = [
  {
    "id": "group-2",
    "number": "02",
    "title": "Monster Appearance",
    "subtitle": "Anatomical anomalies, extra sensory organs, and shifting visages",
    "chapter": "Form & Species",
    "polarity": "drawback",
    "options": [
      {
        "id": "case-53-visage",
        "title": "Case 53 Visage",
        "universe": "Parahumans",
        "tags": [
          "Physical"
        ],
        "cpDelta": 10,
        "description": "Your physiology bears unmistakable inhuman alterations—asymmetrical plating, unusual coloration, or a stark anomalous mark impossible to conceal easily."
      },
      {
        "id": "Monster-Appearance-2",
        "title": "Extra Eyes",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "description": "Additional functional eyes open across your brow or temples."
      },
      {
        "id": "Monster-Appearance-3",
        "title": "Compound Eyes",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 5,
        "description": "Your eyes shift into large, faceted compound lenses granting nearly panoramic motion detection at the cost of softer distant focus and an unmistakably inhuman silhouette impossible to pass off with ordinary sunglasses."
      },
      {
        "id": "Monster-Appearance-4",
        "title": "Cyclops Eye",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 6,
        "description": "Your binocular eyes merge into a single prominent eye centered above the bridge of your nose. It sees sharply straight ahead, but narrows your depth perception and draws instant stares in any crowd."
      },
      {
        "id": "Monster-Appearance-5",
        "title": "Tendril Hair",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 5,
        "description": "Your hair shifts into prehensile, mildly responsive tendrils that coil independently when you are startled or distracted."
      },
      {
        "id": "Monster-Appearance-6",
        "title": "Detachable Limbs",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 6,
        "description": "Your joints separate cleanly without bleeding and reattach on contact, though stray limbs have a habit of being misplaced or borrowed."
      },
      {
        "id": "Monster-Appearance-7",
        "title": "Sensitive Ears",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "description": "Now your ears are a sensitive erogenous zone. You can even get a mild climax just by fiddling with your ears."
      },
      {
        "id": "Monster-Appearance-8",
        "title": "Borrowed Face",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 7,
        "description": "Your features shift toward whoever last touched you, Until another contact overwrites them."
      }
    ]
  },
  {
    "id": "group-8",
    "number": "08",
    "title": "Transformation",
    "subtitle": "Periodic shifts, demi-human traits, and monster-tamer lineages",
    "chapter": "Form & Species",
    "options": [
      {
        "id": "Transformation-1",
        "title": "Gender Flux",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 11,
        "description": "Your biological sex shifts reliably between male and female once every week, regardless of current wardrobe or circumstances."
      },
      {
        "id": "Transformation-2",
        "title": "Demi-Human",
        "universe": "Universal",
        "tags": [
          "Species"
        ],
        "cpDelta": 1,
        "description": "Animal ears, tail, or subtle bestial markers mark you as part of a demi-human caste across most worlds."
      },
      {
        "id": "Transformation-3",
        "title": "Pokegirl",
        "universe": "Pokegirls",
        "tags": [
          "Species"
        ],
        "cpDelta": 29,
        "requires": [
          "Demi-Human"
        ],
        "description": "Elemental breed physiology tied to tamer instincts, high loyalty drives, and strict league registration protocols."
      }
    ]
  },
  {
    "id": "group-16",
    "number": "16",
    "title": "Body Horror & Quirks",
    "subtitle": "Regenerative quirks and relentless capillary growth",
    "chapter": "Form & Species",
    "options": [
      {
        "id": "rapunzel-hair",
        "title": "Rapunzel, Rapunzel, Let Down Your Hair",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 2,
        "maxRank": 5,
        "rankLabels": [
          "Shoulder length",
          "Mid-back length",
          "Hip length",
          "Thigh length",
          "Ankle length"
        ],
        "description": "Your hair must remain at your chosen tier length; if cut, it regrows to that threshold within seconds. Styling into buns or braids is permitted as long as total length stays intact."
      }
    ]
  },
  {
    "id": "group-19",
    "number": "19",
    "title": "Species Transformation",
    "subtitle": "Full morphological conversion across celestial, alien, and mythic clades",
    "chapter": "Form & Species",
    "options": [
      {
        "id": "species-1",
        "title": "Angel",
        "universe": "Universal",
        "tags": [
          "Species"
        ],
        "cpDelta": -12,
        "description": "You become an Angel. Luminous wings, resonant voice, and incorruptible radiance reshape your silhouette around your baseline physique."
      },
      {
        "id": "species-2",
        "title": "Demon",
        "universe": "Universal",
        "tags": [
          "Species"
        ],
        "cpDelta": -10,
        "description": "You become a Demon. Horns, tail, or ember-marked eyes shift unpredictably while preserving your preferred body type as their base."
      },
      {
        "id": "species-3",
        "title": "Quarian",
        "universe": "Mass Effect",
        "tags": [
          "Species"
        ],
        "cpDelta": -4,
        "grantsTags": [
          "Quarian"
        ],
        "description": "So you’re a Quarian. I’m sorry this happened to you. It’s a shame to be one of the individuals who lost their home to their own mismanagement of their AI and have since spent your days living on cobbled-together ships with species naturally weak immune system meaning you all need to wear pressurized suits to survive. If people know how human you looked under the mask, you might not be called suit-rat so much. Be careful with eating human food; similar to a Turian, you’re a dextro-protein race."
      },
      {
        "id": "species-4",
        "title": "Mamono",
        "universe": "Monster Girl Encyclopedia",
        "tags": [
          "Species"
        ],
        "cpDelta": -6,
        "grantsTags": [
          "Mamono"
        ],
        "description": "Mana-infused monster-lineage anatomy carrying enchanting presence and supernatural resilience."
      },
      {
        "id": "species-5",
        "title": "Drow",
        "universe": "Dungeons & Dragons",
        "tags": [
          "Species"
        ],
        "cpDelta": -8,
        "grantsTags": [
          "Drow"
        ],
        "description": "Underdark elven heritage granting obsidian skin, silver hair, darkvision, and innate faerie-fire sorcery."
      },
      {
        "id": "species-6",
        "title": "Program",
        "universe": "Tron",
        "tags": [
          "Species"
        ],
        "cpDelta": -8,
        "description": "Digital circuitry lines trace across your skin, paired with an identity disc capable of storing memories and subroutines."
      },
      {
        "id": "species-7",
        "title": "Vulcan",
        "universe": "Star Trek",
        "tags": [
          "Species"
        ],
        "cpDelta": -10,
        "grantsTags": [
          "Vulcan"
        ],
        "description": "Pointed ears, copper-based blood, superior strength, and touch-telepathic discipline rooted in Surakian logic."
      },
      {
        "id": "species-8",
        "title": "Krogan",
        "universe": "Mass Effect",
        "tags": [
          "Species"
        ],
        "cpDelta": -14,
        "description": "Your race is idiots. Growing up on a harsh world granting your kind exponential reproductive on top of rapid healing, lifespan potentially exceeding an Asari, great strength, the ability to survive with barely any little water and multiple redundant organs... and they screwed it all up. Intentionally breeding rapidly, demanding more worlds after helping with the Rachni, then starting a war against all of the other races, it was bound for them to drop the Genophage on your kind. Though god was it overtop to set it in a way that makes your kind birth thousands of stillborn instead of just reducing fertility. If you happen to be a biotic, you will likely be a monster most cannot stop once you’ve become a fully trained Battlemaster. You can actually eat any kind of food because of your redundant biology, including drinking alcohol that would be radioactive to others."
      },
      {
        "id": "species-9",
        "title": "Asari",
        "universe": "Mass Effect",
        "tags": [
          "Species"
        ],
        "cpDelta": -12,
        "grantsTags": [
          "Asari"
        ],
        "description": "You’re an Asari? Assuming female unless you’ve done something very interesting and turned yourself into the first-ever male Asari. Your kind mates by melding your minds together, right and pulling the best genetic traits from your partner to make more Asari. Must be nice knowing you’re automatically a biotic, though an amp can still help. With proper training of your abilities and spending a few centuries growing your power, you might become one of the more biotically powerful individuals in the galaxy."
      },
      {
        "id": "species-10",
        "title": "Turian",
        "universe": "Mass Effect",
        "tags": [
          "Species"
        ],
        "cpDelta": -8,
        "description": "Ah, yes, a Turian. One of the avian like aliens from the world of Palaven, heard your kind were uplifted by the Salarians to deal with the Krogans and became the military arm of the Citadel. Be careful with human food, as your dextro-protein race makes it poisonous to you."
      },
      {
        "id": "species-11",
        "title": "Salarian",
        "universe": "Mass Effect",
        "tags": [
          "Species"
        ],
        "cpDelta": -8,
        "description": "Hello, little froggy, what are you doing here? Hopefully you know wasting your valuable 40 years of life here is not optimal, right? As a Salarian you hail from the planet Sur’Kesh and are the second species to find and join the Citadel after the Asari. Your kind are noted for extremely fast metabolisms, which grant you increased speed in talking, speaking, and somewhat movement. This runs counter to the fact that it also means you only live 40 years and are notably frailer than other species. There are not a lot of females in your species, because your society decided to make it so only 10% of eggs laid by a female can be fertilized by a male. This does somewhat stop the same situation the Krogans caused by overpopulating."
      },
      {
        "id": "species-12",
        "title": "Saiyan",
        "universe": "Dragon Ball",
        "tags": [
          "Species"
        ],
        "cpDelta": -18,
        "grantsTags": [
          "Saiyan"
        ],
        "description": "Warrior primate biology with ki mastery, adaptive combat growth, and a prehensile brown tail."
      },
      {
        "id": "species-13",
        "title": "Namekian",
        "universe": "Dragon Ball",
        "tags": [
          "Species"
        ],
        "cpDelta": -14,
        "description": "Water-sustained physiology with limb regeneration, acute hearing, and mystical Dragon Clan potential."
      },
      {
        "id": "species-14",
        "title": "Hollow",
        "universe": "Bleach",
        "tags": [
          "Species"
        ],
        "cpDelta": -10,
        "description": "Spectral mask, chest hollow-hole, and raw spiritual pressure shaped by lingering hunger."
      },
      {
        "id": "species-15",
        "title": "Arrancar",
        "universe": "Bleach",
        "tags": [
          "Species"
        ],
        "cpDelta": -16,
        "description": "Shattered-mask form uniting humanoid agility with a sealed Zanpakuto release state."
      },
      {
        "id": "species-16",
        "title": "Titan",
        "universe": "Attack on Titan",
        "tags": [
          "Species"
        ],
        "cpDelta": -15,
        "description": "Steam-venting regenerative shifter lineage able to manifest a towering colossal chassis."
      },
      {
        "id": "species-17",
        "title": "Betazoid",
        "universe": "Star Trek",
        "tags": [
          "Species"
        ],
        "cpDelta": -9,
        "grantsTags": [
          "Betazoid"
        ],
        "description": "Pitch-black irises and innate telepathic/empathic perception of sentient minds around you."
      },
      {
        "id": "species-18",
        "title": "Twi'lek",
        "universe": "Star Wars",
        "tags": [
          "Species"
        ],
        "cpDelta": -4,
        "description": "Expressive twin lekku head-tails and striking Ryloth coloration adapted for hot or arid worlds."
      },
      {
        "id": "species-19",
        "title": "Na'vi",
        "universe": "Avatar",
        "tags": [
          "Species"
        ],
        "cpDelta": -9,
        "description": "Ten-foot bioluminescent frame with carbon-fiber-reinforced bones and a neural queue for bonding."
      }
    ]
  },
  {
    "id": "group-24",
    "number": "24",
    "title": "Aphrodisiacs & Pheromones",
    "subtitle": "Biochemical cocktails, monster-attracting scents, and spiced cuisine",
    "chapter": "Form & Species",
    "options": [
      {
        "id": "A-P-1",
        "title": "Demigod Scent",
        "universe": "Riordanverse",
        "tags": [
          "Enemy"
        ],
        "cpDelta": 8,
        "requires": [
          "Demigod"
        ],
        "description": "Your divine lineage emits an unmistakable aura that draws mythological monsters from miles around whenever you use technology or power."
      },
      {
        "id": "A-P-2",
        "title": "Gland Flood",
        "universe": "Culture",
        "tags": [
          "Physical"
        ],
        "cpDelta": 8,
        "description": "Culture drug glands secrete an intoxicating aphrodisiac cocktail under acute stress, and the voluntary cutoff switch is stuck open."
      },
      {
        "id": "A-P-3",
        "title": "Ambient Arousal Field",
        "universe": "Universal",
        "tags": [
          "Enemy",
          "Social"
        ],
        "cpDelta": 7,
        "description": "An involuntary pheromone haze radiates outward in closed rooms, lowering inhibitions and sparking chaotic distractions."
      },
      {
        "id": "A-P-4",
        "title": "Taste Trap",
        "universe": "Universal",
        "tags": [
          "Social"
        ],
        "cpDelta": 6,
        "description": "Any food or drink you prepare or share becomes infused with a potent warming elixir affecting both cook and guest."
      }
    ]
  },
  {
    "id": "group-26",
    "number": "26",
    "title": "Body Modification",
    "subtitle": "Cybernetic frames, modular limb sockets, and Night City overhauls",
    "chapter": "Form & Species",
    "options": [
      {
        "id": "Body-Modification-1",
        "title": "Cyborg",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": -10,
        "grantsTags": [
          "Cyborg"
        ],
        "description": "Portions of your body become precision-engineered mechanical assemblies with upgradeable ports—your heart stays human while your nervous system gains machine speed."
      },
      {
        "id": "Body-Modification-2",
        "title": "DLO (Detachable Modular Limbs)",
        "universe": "Universal",
        "tags": [
          "Physical",
          "Device"
        ],
        "cpDelta": 8,
        "requires": [
          "Cyborg"
        ],
        "description": "Your limbs become robotic quick-release attachments operated by switch or vocal command; detached sockets end in sturdy suspension hooks for harmless restraint and easy reattachment."
      },
      {
        "id": "Body-Modification-3",
        "title": "Joytoy Overhaul",
        "universe": "Cyberpunk 2077",
        "tags": [
          "Physical",
          "Social"
        ],
        "cpDelta": 10,
        "description": "Chrome-laced sensory boosters, neon subdermal markings, and behavioral doll-chip routing designed for Night City pleasure districts."
      }
    ]
  },
  {
    "id": "group-27",
    "number": "27",
    "title": "Species Quirks",
    "subtitle": "Lineage-bound vulnerabilities requiring matching species traits",
    "chapter": "Form & Species",
    "options": [
      {
        "id": "Species-Quirks-1",
        "title": "Quarian Immune Compromise",
        "universe": "Mass Effect",
        "tags": [
          "Physical"
        ],
        "cpDelta": 8,
        "requires": [
          "Quarian"
        ],
        "description": "Your immune system reacts severely to foreign allergens and bacteria, requiring a sealed enviro-suit outside sterile habitats."
      },
      {
        "id": "Species-Quirks-2",
        "title": "Sunlight Sensitivity",
        "universe": "Dungeons & Dragons",
        "tags": [
          "Physical"
        ],
        "cpDelta": 6,
        "requires": [
          "Drow"
        ],
        "description": "Direct daylight dazzles your eyes and drains precision until twilight or subterranean shadow returns."
      },
      {
        "id": "Species-Quirks-3",
        "title": "Tail Weakness",
        "universe": "Dragon Ball",
        "tags": [
          "Physical"
        ],
        "cpDelta": 5,
        "requires": [
          "Saiyan"
        ],
        "description": "Grasping or squeezing your unconditioned tail instantaneously saps your strength and balance."
      },
      {
        "id": "Species-Quirks-4",
        "title": "Unfiltered Empathy",
        "universe": "Star Trek",
        "tags": [
          "Mental"
        ],
        "cpDelta": 7,
        "requires": [
          "Betazoid"
        ],
        "description": "You cannot shut out intense emotional storms in crowded arenas or starships, risking sensory overload."
      },
      {
        "id": "Species-Quirks-5",
        "title": "Pon Farr",
        "universe": "Star Trek",
        "tags": [
          "Physical",
          "Mental"
        ],
        "cpDelta": 6,
        "requires": [
          "Vulcan"
        ],
        "description": "Periodic biochemical fever erodes Vulcan emotional control, demanding ritual resolution or isolation."
      },
      {
        "id": "Species-Quirks-6",
        "title": "Ardat-Yakshi",
        "universe": "Mass Effect",
        "tags": [
          "Mental",
          "Physical"
        ],
        "cpDelta": 10,
        "requires": [
          "Asari"
        ],
        "description": "You are not a typical Asari, but one of the Demons of the Night Winds who was born with a genetic condition in your nervous system.This causes you to kill anyone who you meld with as your own nervous system overwhelms theirs and causes hemorrhaging in their brain. But in exchange, each time you do it, you become smarter, stronger, and more powerful.This condition furthermore makes you sterile and is manifested through Asari having children with other Asari."
      }
    ]
  }
];
