import type { CyoaGroup } from '../../types/cyoa';

/** Hand-authored groups for the "Wardrobe & Restraint" chapter. */
export const WARDROBE_AND_RESTRAINT_GROUPS: CyoaGroup[] = [
  {
    "id": "group-3",
    "number": "03",
    "title": "Wardrobe Malfunction",
    "subtitle": "Textile constraints and sartorial laws that refuse compromise",
    "chapter": "Wardrobe & Restraint",
    "options": [
      {
        "id": "Wardrobe-Malfunction-1",
        "title": "Chafing Fit",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 4,
        "description": "Every garment you wear fits slightly off-cut at seams and collars, nagging your posture and demanding constant adjustment."
      },
      {
        "id": "Wardrobe-Malfunction-2",
        "title": "One Color Law",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 3,
        "description": "All clothing, accessories, and gear you equip must adhere to a single uniform color palette or refuse to stay fastened."
      },
      {
        "id": "Wardrobe-Malfunction-3",
        "title": "Snug Fit",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 3,
        "description": "No matter what you wear, any clothing will now become tightly fitted to your body."
      }
    ]
  },
  {
    "id": "group-6",
    "number": "06",
    "title": "Humiliation",
    "subtitle": "Visible social telltales, ink ledgers, and involuntary crimson flushes",
    "chapter": "Wardrobe & Restraint",
    "options": [
      {
        "id": "Humiliation-1",
        "title": "Womb Tattoo",
        "universe": "Universal",
        "tags": [
          "Social"
        ],
        "cpDelta": 7,
        "description": "Ornate arcane script along your collarbones and wrists openly displays your current station, allegiance, and active vows."
      },
      {
        "id": "Humiliation-2",
        "title": "Blush of Shame",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "description": "Your entire face, chest, and ears turn bright crimson at the slightest teasing or praise, betraying every flicker of flustered emotion."
      },
      {
        "id": "Humiliation-3",
        "title": "Character Sheet",
        "universe": "Universal",
        "tags": [
          "Social"
        ],
        "cpDelta": 1,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "You can read the mark to see generic information about the subject, like how old or strong they are, what their skill set might be, and even their moral leanings."
      },
      {
        "id": "Humiliation-4",
        "title": "Stats",
        "universe": "Universal",
        "tags": [
          "Social"
        ],
        "cpDelta": 2,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "The mark will keep track of a statistic you decide upon when activated. For example, it could tell you how many hours it has been since they last had sex, or a running total of orgasms."
      },
      {
        "id": "Humiliation-5",
        "title": "Fetish Sign",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 2,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "A mark that shows every kink you’re into. It displays a collection of distinct symbols—each representing a different fetish—whose meanings are instantly understood by anyone who sees them."
      },
      {
        "id": "Humiliation-6",
        "title": "Glowing",
        "universe": "Universal",
        "tags": [
          "Social"
        ],
        "cpDelta": 1,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "The mark glows noticeably, enough to make it obviously unnatural and visible through at least thin clothing."
      },
      {
        "id": "Humiliation-7",
        "title": "Holo Mark",
        "universe": "Universal",
        "tags": [
          "Social"
        ],
        "cpDelta": 7,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "Instead of a typical tattoo, the mark manifests as a projection a few inches away from the skin where it would be. This means that it can be seen \"through\" almost any clothing."
      },
      {
        "id": "Humiliation-8",
        "title": "Mood",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "It’s like a mood ring, except it actually works."
      },
      {
        "id": "Humiliation-9",
        "title": "Orgasm Meter",
        "universe": "Universal",
        "tags": [
          "Social"
        ],
        "cpDelta": 1,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "Real simple: the mark either fills up or glows brighter the closer to the big O you get. Turn it on to help get her off."
      },
      {
        "id": "Humiliation-10",
        "title": "Arousal",
        "universe": "Universal",
        "tags": [
          "Social"
        ],
        "cpDelta": 7,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "When you get turned on, so does the mark. It either glows or fills out or somehow shows up on the mark itself."
      },
      {
        "id": "Humiliation-11",
        "title": "Moist",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "You are always wet and ready to go with this enchantment. Does not actually affect your arousal, though, which can lead to some unpleasantness."
      },
      {
        "id": "Humiliation-12",
        "title": "Edging",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "You’re completely incapable of orgasm. You can get close, but nothing will ever bring you over the edge. This one can be particularly cruel. Some people would probably seek revenge. Counts as a Mind Control enchantment."
      },
      {
        "id": "Humiliation-13",
        "title": "Unhidable Mark",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "Attempting to hide or conceal the mark will cause an increasing and irresistible desire to reveal it."
      },
      {
        "id": "Humiliation-14",
        "title": "Femininity",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "The base purchase makes the bearer of the mark almost androgynous and cute, regardless of what they were to begin with. Enhanced makes them unmistakably feminine and gorgeous, especially the face."
      },
      {
        "id": "Humiliation-15",
        "title": "Stretchy",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "Allows your orifices to magically stretch to take almost any size without any loss of sensation or tightness for smaller sizes. That includes those that aren’t usually penetrable."
      },
      {
        "id": "Humiliation-16",
        "title": "Luminous Sigil",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "Whenever your pulse spikes from nerves, excitement, or embarrassment, your sigil casts a soft amber glow that shines faintly through thin fabrics and ruins attempts at staying unnoticed in dim rooms."
      },
      {
        "id": "Humiliation-17",
        "title": "Resonant Pulse",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "Nearby magical wards, sensing charms, and enchanted trinkets gently vibrate whenever you walk past, drawing puzzled glances from mages and security checkpoints alike."
      },
      {
        "id": "Humiliation-18",
        "title": "Chime Echo",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "Whenever someone successfully flatters you or catches you in a fib, your mark emits a faint crystalline chime audible to everyone within arm’s reach."
      },
      {
        "id": "Humiliation-19",
        "title": "Blush Flare",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "Your enchantment exaggerates every spark of embarrassment, flushing your cheeks and ears bright crimson for a full minute and making poker faces nearly impossible."
      },
      {
        "id": "Humiliation-20",
        "title": "Arcane Ink Drift",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "Fine swirling flourishes briefly creep out from beneath your collar or wrists whenever you cast magic, exert heavy effort, or break composure."
      },
      {
        "id": "Humiliation-21",
        "title": "Mirror Reveal",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "Illusions and mundane disguises wobble around your mark when viewed in polished glass, silver mirrors, or clear still water."
      },
      {
        "id": "Humiliation-22",
        "title": "Restless Posture",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "The sigil subtly nudges your stance into overly dramatic, theatrical poses during formal introductions, stripping away your gravitas at the worst possible moments."
      },
      {
        "id": "Humiliation-23",
        "title": "Warmth Tell",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "Your skin radiates unmistakable gentle heat whenever someone confronts you with an awkward secret, alerting perceptive rivals and thermal sensors alike."
      },
      {
        "id": "Humiliation-24",
        "title": "Gilded Trace",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 4,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "You leave faint, harmless flecks of shimmering rune-dust on chairs, cushions, and doorways you linger near, making it trivially easy for trackers to confirm you were there."
      },
      {
        "id": "Humiliation-25",
        "title": "Whispered Rumor",
        "universe": "Universal",
        "tags": [
          "Social"
        ],
        "cpDelta": 1,
        "requires": [
          "Womb Tattoo"
        ],
        "description": "Idle gossip about your glowing arcane mark spreads slightly faster than usual in taverns, courts, and social feeds, earning curious looks before you even introduce yourself."
      }
    ]
  },
  {
    "id": "group-10",
    "number": "10",
    "title": "Pet Play",
    "subtitle": "Canine/feline accessories and conditioned dining instincts",
    "chapter": "Wardrobe & Restraint",
    "options": [
      {
        "id": "Pet-Play-1",
        "title": "Ear Headband",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 3,
        "description": "A velvet or lacquered ear headband snaps onto your brow and refuses removal in social spaces."
      },
      {
        "id": "Pet-Play-2",
        "title": "Kibble Craving",
        "universe": "Universal",
        "tags": [
          "Behavior"
        ],
        "cpDelta": 5,
        "description": "You can only taste food properly when served from a bowl on the floor; plated meals taste like dry ash."
      }
    ]
  },
  {
    "id": "group-12",
    "number": "12",
    "title": "Objectification",
    "subtitle": "Protocol conditioning, host classifications, and articulated joints",
    "chapter": "Wardrobe & Restraint",
    "options": [
      {
        "id": "Objectification-1",
        "title": "Dronification",
        "universe": "Universal",
        "tags": [
          "Mental",
          "Wardrobe"
        ],
        "cpDelta": 10,
        "description": "Visor-assisted conditioning reduces emotional noise into crisp numbered directives and obedient protocol states."
      },
      {
        "id": "Objectification-2",
        "title": "Host Classification",
        "universe": "Westworld",
        "tags": [
          "System",
          "Mental"
        ],
        "cpDelta": 12,
        "description": "Diagnostic loops, narrative script hooks, and voice-command freeze privileges treat you as a park Host."
      },
      {
        "id": "Objectification-3",
        "title": "Doll Joints",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 6,
        "description": "Visible ball-and-socket seams ring your wrists, knees, and shoulders, giving your limbs porcelain-like articulation."
      }
    ]
  },
  {
    "id": "group-13",
    "number": "13",
    "title": "Encasement",
    "subtitle": "Clinging polymers and fossilized amber slumber",
    "chapter": "Wardrobe & Restraint",
    "options": [
      {
        "id": "Encasement-1",
        "title": "Latex Magnet",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 6,
        "description": "Any protective suit, liner, or rainwear you acquire morphs into high-gloss, form-fitting synthetic latex."
      },
      {
        "id": "Encasement-2",
        "title": "Resin Nap",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 8,
        "description": "Sleep encases you in translucent golden amber within minutes; you remain safely preserved until someone chips or dissolves you free."
      }
    ]
  },
  {
    "id": "group-14",
    "number": "14",
    "title": "Exhibitionism",
    "subtitle": "Unwanted stage illumination in every crowded room",
    "chapter": "Wardrobe & Restraint",
    "options": [
      {
        "id": "Exhibitionism-1",
        "title": "Spotlight Curse",
        "universe": "Universal",
        "tags": [
          "Social"
        ],
        "cpDelta": 6,
        "description": "Whenever you attempt to slip past unnoticed, ambient light and bystander attention converge squarely on you."
      }
    ]
  },
  {
    "id": "group-15",
    "number": "15",
    "title": "Light Bondage",
    "subtitle": "Restrictive couture, cuffs, and weighted ornaments",
    "chapter": "Wardrobe & Restraint",
    "options": [
      {
        "id": "Light-Bondage-1",
        "title": "Hobble Skirt",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 4,
        "description": "All lower garments taper sharply below the knee, restricting your pace to short, measured steps."
      },
      {
        "id": "Light-Bondage-2",
        "title": "Ankle Shackle",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 5,
        "description": "Linked silvered cuffs circle your ankles with a short chain that chimes lightly whenever you run or jump."
      },
      {
        "id": "Light-Bondage-3",
        "title": "Leather Mitts",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 5,
        "description": "Laced fingerless-free leather mitts enclose your hands, forcing reliance on allies for locks, knots, and fine tools."
      },
      {
        "id": "Light-Bondage-4",
        "title": "Wrist Cuffs",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 4,
        "description": "Matched padded cuffs with small D-rings remain clasped to your wrists as permanent wardrobe hardware."
      },
      {
        "id": "Light-Bondage-5",
        "title": "Thigh Straps",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 3,
        "description": "Buckled harness straps encircle each thigh, drawing eyes and offering convenient tether anchor points."
      }
    ]
  },
  {
    "id": "group-17",
    "number": "17",
    "title": "Ownership & Servitude",
    "subtitle": "Homing instincts, hierarchy marks, and Gorean protocol",
    "chapter": "Wardrobe & Restraint",
    "options": [
      {
        "id": "OS-1",
        "title": "Owner Radar",
        "universe": "Universal",
        "tags": [
          "Mental"
        ],
        "cpDelta": 4,
        "description": "You always know the exact direction and distance to your nearest designated owner or contract holder."
      },
      {
        "id": "OS-2",
        "title": "Slaver's Favorite",
        "universe": "Universal",
        "tags": [
          "Enemy",
          "Social"
        ],
        "cpDelta": 9,
        "description": "Guilds, syndicates, and traffickers across worlds consider you a prized acquisition and prioritize capturing you alive."
      },
      {
        "id": "downcast-eyes",
        "title": "Downcast Eyes",
        "universe": "Gor",
        "tags": [
          "Behavior"
        ],
        "cpDelta": 5,
        "requires": [
          "Kajira"
        ],
        "description": "Strict Gorean discipline locks your gaze politely downward in the presence of free citizens unless explicitly commanded to look up."
      }
    ]
  },
  {
    "id": "group-20",
    "number": "20",
    "title": "Devices",
    "subtitle": "Arcane suppression collars and Seanchan linking leashes",
    "chapter": "Wardrobe & Restraint",
    "options": [
      {
        "id": "Devices-1",
        "title": "Dimeritium Collar & Shackle",
        "universe": "The Witcher",
        "tags": [
          "Device",
          "Wardrobe"
        ],
        "cpDelta": 10,
        "description": "Heavy dimeritium bands lock around your neck and wrists, dampening all supernatural channeling while leaving skin cold to the touch."
      },
      {
        "id": "Devices-2",
        "title": "Leashed Damane",
        "universe": "Wheel of Time",
        "tags": [
          "Device",
          "Wardrobe"
        ],
        "cpDelta": 14,
        "description": "An intricate segmented silver a’dam encircles your throat, linking your channeling ability exclusively to whoever holds the matching bracelet."
      }
    ]
  },
  {
    "id": "group-22",
    "number": "22",
    "title": "Clothing Constraints",
    "subtitle": "Strict textile bans, forced hues, and missing storage",
    "chapter": "Wardrobe & Restraint",
    "options": [
      {
        "id": "Clothing-Constraints-1",
        "title": "Silk Only",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 4,
        "description": "Rough wool, denim, or Kevlar triggers fierce irritation; only fine silk may touch your skin."
      },
      {
        "id": "Clothing-Constraints-2",
        "title": "No Pants Mandate",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 5,
        "description": "Trousers and leggings refuse to stay fastened; you are restricted to skirts, tunics, robes, or dresses."
      },
      {
        "id": "Clothing-Constraints-3",
        "title": "Color of the Day",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 3,
        "description": "Each dawn assigns an arbitrary color mandate; wearing any other shade turns garments stiff and uncomfortable."
      },
      {
        "id": "Clothing-Constraints-4",
        "title": "Pure White Attire",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 3,
        "description": "All outfits bleach to stark ceremonial white, showing every drop of dust, rain, or ink."
      },
      {
        "id": "Clothing-Constraints-5",
        "title": "Gloves Always",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 2,
        "description": "Removing your gloves in public feels deeply improper and leaves your fingers trembling."
      },
      {
        "id": "Clothing-Constraints-6",
        "title": "Long Sleeves Mandate",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 2,
        "description": "Your forearms must remain covered at all times regardless of summer heat or physical labor."
      },
      {
        "id": "Clothing-Constraints-7",
        "title": "No Pockets",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 3,
        "description": "Every garment you put on has its pockets sewn shut or vanishes them outright, forcing reliance on satchels or companions."
      }
    ]
  },
  {
    "id": "group-23",
    "number": "23",
    "title": "Cages & Crates",
    "subtitle": "Containment protocols, display pedestals, and transit enclosures",
    "chapter": "Wardrobe & Restraint",
    "options": [
      {
        "id": "Cages-Crates-1",
        "title": "Gilded Birdcage",
        "universe": "Universal",
        "tags": [
          "Social",
          "Device"
        ],
        "cpDelta": 6,
        "description": "High-ranking patrons prefer housing you in ornate locked parlors or suspended conservatory cages rather than open quarters."
      },
      {
        "id": "Cages-Crates-2",
        "title": "Transit Crate Protocol",
        "universe": "Universal",
        "tags": [
          "Movement",
          "Device"
        ],
        "cpDelta": 5,
        "description": "Custom regulations require you to travel in sealed cargo stasis or secured transport crates during interstellar crossings."
      }
    ]
  },
  {
    "id": "group-28",
    "number": "28",
    "title": "Costume Transformation",
    "subtitle": "Living symbiotes, uniform mandates, and ceremonial ensembles",
    "chapter": "Wardrobe & Restraint",
    "options": [
      {
        "id": "Costume-Transformation-1",
        "title": "Maid",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 4,
        "description": "A crisp starched apron, ribboned headpiece, and tailored service uniform replace casual outfits whenever indoors."
      },
      {
        "id": "Costume-Transformation-2",
        "title": "Bunny-Suit",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 5,
        "description": "Satin strapless corset, starched cuffs, bow collar, and rabbit ears manifest as your default evening wear."
      },
      {
        "id": "Costume-Transformation-3",
        "title": "Symbiote Suit",
        "universe": "Universal",
        "tags": [
          "Wardrobe",
          "Physical"
        ],
        "cpDelta": -8,
        "grantsTags": [
          "Symbiote Suit"
        ],
        "description": "A living, shifting suit adapts to any environment and mends minor tears."
      },
      {
        "id": "Costume-Transformation-4",
        "title": "Symbiotes: Klyntar",
        "universe": "Marvel",
        "tags": [
          "Power"
        ],
        "cpDelta": -20,
        "requires": [
          "Symbiote Suit"
        ],
        "description": "The Symbiotes, or Klyntars, are an inorganic, amorphous, and symbiotic species created from the Living Abyss at the dawn of the universe by the elder god of darkness, Knull. An incident that destabilized the symbiote hive-mind led to the Klyntars rebelling against their creator, ultimately imprisoning him within an artificial planet. They named both the planet and themselves \"Klyntar,\" meaning \"cage\" in their language. Symbiotes are genderless beings that reproduce asexually, and while they lack individual names without a host, they differentiate themselves through unique emotional patterns. They feed on their host’s adrenaline and have a craving for phenethylamine, a chemical found in brains, which has led some symbiotes to consume the brains of other creatures. Fortunately, phenethylamine is also found in chocolate. When bonded with a host, Klyntars enhance their partner’s physical abilities and powers. They boost strength, durability, stamina, speed, agility, and can even provide a healing factor. For example, a normal human bonded with a symbiote could match or even surpass Spider-Man in strength. They also possess a range of other abilities, including ageless immortality, shapeshifting, mental communication with their host, reading the host’s memories, and controlling the host’s actions to some degree (although strong-willed hosts can resist and even reverse this control). Klyntars can provide survival in extreme environments like space or underwater and possess a danger sense. Their latent psychic abilities make them resistant to telepaths as well. You can choose which symbiote to bond with, whether it’s an established one like Venom or Sleeper, or even create your own. Rest assured, your symbiote will never betray you."
      },
      {
        "id": "Costume-Transformation-5",
        "title": "Hungry Symbiote",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 7,
        "requires": [
          "Symbiote Suit"
        ],
        "description": "Your living suit’s caloric intake is increased threefold."
      },
      {
        "id": "Costume-Transformation-6",
        "title": "Symbiote Choke",
        "universe": "Universal",
        "tags": [
          "Physical"
        ],
        "cpDelta": 5,
        "requires": [
          "Symbiote Suit"
        ],
        "description": "Whenever the suit is hungry, it tightens around your neck."
      },
      {
        "id": "Costume-Transformation-7",
        "title": "Battle Bikini",
        "universe": "Universal",
        "tags": [
          "Wardrobe"
        ],
        "cpDelta": 6,
        "description": "Any armor you equip trims itself down to the bare minimum while preserving full deflection."
      }
    ]
  }
];
