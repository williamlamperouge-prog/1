import type { CyoaGroup, PersistedEdits } from '../types/cyoa';

export const CYOA_GROUPS: CyoaGroup[] = [
  {
    id: 'group-1',
    number: '01',
    title: 'Psychic Vulnerability',
    subtitle: 'Mental fortresses, cognitive discipline, and involuntary telepathic leaks',
    chapter: 'Mind & Psyche',
    plateImage: '/src/assets/images/plate_mind_palace_1797141549766.jpg',
    plateCaption: 'Plate I — Architectural Mnemonics and Cognitive Chambers',
    options: [
      {
        id: 'mind-palace',
        title: 'Mind-Palace',
        universe: 'Universal',
        tags: ['Mental'],
        cpDelta: -15,
        rating: 'sfw',
        description:
          'Your mind is a palace you have absolute control over; you are immune to all Mental abilities below Mythical level, and you can freely control your own mind, possess enhanced thought speed and perfect memory. In addition, you learn things much faster than the average person and can freely change your own mental scape.',
      },
      {
        id: 'open-book',
        title: 'Open Book (Surface Thoughts Only)',
        universe: 'Universal',
        tags: ['Mental'],
        cpDelta: 5,
        requires: ['Mind-Palace'],
        rating: 'sfw',
        description:
          'Despite your inner sanctum, your outermost cognitive courtyard broadcasts unguarded surface impressions to nearby telepaths and perceptive observers.',
      },
      {
        id: 'empathic-sponge',
        title: 'Empathic Sponge',
        universe: 'Universal',
        tags: ['Mental'],
        cpDelta: 6,
        requires: ['Mind-Palace'],
        rating: 'sfw',
        description:
          'You absorb the negative emotions of everyone within a 50-meter radius, forcing your mental palace to constantly process ambient distress.',
      },
      {
        id: 'bene-gesserit-mental',
        title: 'Bene Gesserit',
        universe: 'Dune',
        tags: ['Mental'],
        cpDelta: -12,
        rating: 'sfw',
        grantsTags: ['Bene Gesserit'],
        description:
          'Prana-bindu neural conditioning, Voice harmonic command, and heightened micro-expression reading honed to Sisterhood standards.',
      },
    ],
  },
  {
    id: 'group-2',
    number: '02',
    title: 'Monster Appearance',
    subtitle: 'Anatomical anomalies, extra sensory organs, and shifting visages',
    chapter: 'Form & Species',
    options: [
      {
        id: 'case-53-visage',
        title: 'Case 53 Visage',
        universe: 'Parahumans',
        tags: ['Physical'],
        cpDelta: 10,
        rating: 'sfw',
        description:
          'Your physiology bears unmistakable inhuman alterations—asymmetrical plating, unusual coloration, or a stark anomalous mark impossible to conceal easily.',
      },
      {
        id: 'extra-eyes',
        title: 'Extra Eyes',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        rating: 'sfw',
        description:
          'Additional functional eyes open across your brow or temples, widening your field of view while drawing immediate stares in polite company.',
      },
      {
        id: 'compound-eyes',
        title: 'Compound Eyes',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 5,
        rating: 'sfw',
        description:
          'Faceted insectoid lenses replace your standard irises and sclera, granting rapid motion tracking at the cost of uncanny expressionlessness.',
      },
      {
        id: 'cyclops-eye',
        title: 'Cyclops Eye',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 6,
        rating: 'sfw',
        description:
          'A single prominent central eye dominates your face, altering depth perception and making standard eyewear useless.',
      },
      {
        id: 'tendril-hair',
        title: 'Tendril Hair',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 5,
        rating: 'sfw',
        description:
          'Your hair shifts into prehensile, mildly responsive tendrils that coil independently when you are startled or distracted.',
      },
      {
        id: 'detachable-limbs',
        title: 'Detachable Limbs',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 6,
        rating: 'sfw',
        description:
          'Your joints separate cleanly without bleeding and reattach on contact, though stray limbs have a habit of being misplaced or borrowed.',
      },
      {
        id: 'sensitive-ears',
        title: 'Sensitive Ears',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        rating: 'sfw',
        description:
          'Elongated or hyper-receptive ears amplify whispers and subtle touches alike, reacting visibly to temperature and tone.',
      },
      {
        id: 'borrowed-face',
        title: 'Borrowed Face',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 7,
        rating: 'sfw',
        description:
          'Your features shift toward whoever last touched you, blending bone structure and voice cadence until another contact overwrites them.',
      },
    ],
  },
  {
    id: 'group-3',
    number: '03',
    title: 'Wardrobe Malfunction',
    subtitle: 'Textile constraints and sartorial laws that refuse compromise',
    chapter: 'Wardrobe & Restraint',
    options: [
      {
        id: 'chafing-fit',
        title: 'Chafing Fit',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 4,
        rating: 'sfw',
        description:
          'Every garment you wear fits slightly off-cut at seams and collars, nagging your posture and demanding constant adjustment.',
      },
      {
        id: 'one-colour-law',
        title: 'One Colour Law',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 3,
        rating: 'sfw',
        description:
          'All clothing, accessories, and gear you equip must adhere to a single uniform colour palette or refuse to stay fastened.',
      },
    ],
  },
  {
    id: 'group-4',
    number: '04',
    title: 'Summoning',
    subtitle: 'Ritual interference, zealous cabals, and misdirected conjurations',
    chapter: 'Fate & Systems',
    options: [
      {
        id: 'cultist-magnet',
        title: 'Cultist Magnet',
        universe: 'Universal',
        tags: ['Enemy'],
        cpDelta: 10,
        rating: 'sfw',
        description:
          'Zealots try to summon you; secretive orders treat your name or metaphysical signature as an irresistible beacon.',
      },
      {
        id: 'wrong-number',
        title: 'Wrong Number',
        universe: 'Universal',
        tags: ['Movement'],
        cpDelta: 25,
        rating: 'mature',
        description:
          'Every ritual within a kilometre has a one-in-ten chance of pulling you instead of the intended target, unequipped and unprepared.',
      },
    ],
  },
  {
    id: 'group-5',
    number: '05',
    title: 'Teleportation & Portal Mishaps',
    subtitle: 'Transit hazards between thresholds and dimensional gates',
    chapter: 'Fate & Systems',
    options: [
      {
        id: 'naked-arrival',
        title: 'Naked Arrival',
        universe: 'Universal',
        tags: ['Movement'],
        cpDelta: 6,
        rating: 'mature',
        description:
          'Portals, teleports, and spatial jumps consistently leave worn garments and carried satchels behind at the point of departure.',
      },
      {
        id: 'sticky-gel',
        title: 'Sticky Gel',
        universe: 'Universal',
        tags: ['Movement'],
        cpDelta: 9,
        rating: 'mature',
        description:
          'Spatial transit leaves you coated from head to toe in a thick, clinging translucent gel that heightens tactile sensitivity.',
      },
    ],
  },
  {
    id: 'group-6',
    number: '06',
    title: 'Humiliation',
    subtitle: 'Visible social telltales, ink ledgers, and involuntary crimson flushes',
    chapter: 'Wardrobe & Restraint',
    options: [
      {
        id: 'status-tattoos',
        title: 'Status Tattoos',
        universe: 'Universal',
        tags: ['Social'],
        cpDelta: 7,
        rating: 'mature',
        description:
          'Ornate arcane script along your collarbones and wrists openly displays your current station, allegiance, and active vows.',
      },
      {
        id: 'blush-of-shame',
        title: 'Blush of Shame',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        rating: 'sfw',
        description:
          'Your entire face, chest, and ears turn bright crimson at the slightest teasing or praise, betraying every flicker of flustered emotion.',
      },
      {
        id: 'scoreboard',
        title: 'Scoreboard',
        universe: 'Universal',
        tags: ['Social'],
        cpDelta: 1,
        requires: ['Status Tattoos'],
        rating: 'mature',
        description:
          'Your tattoos update in real time with live tallies: Current Arousal %, Embarrassment Level %, Rules Broken Today, Peak Moments Today, Stray Thoughts Today, and Rulebook Violations.',
      },
    ],
  },
  {
    id: 'group-7',
    number: '07',
    title: 'Feminisation',
    subtitle: 'Etiquette conditioning, courtly bearing, and automatic social reflexes',
    chapter: 'Mind & Psyche',
    options: [
      {
        id: 'sissy-protocol',
        title: 'Sissy Protocol',
        universe: 'Universal',
        tags: ['Behaviour'],
        cpDelta: 10,
        rating: 'mature',
        description:
          'A foundational conditioning suite rewriting habits, self-presentation, and deference cues toward delicate, theatrical femininity.',
      },
      {
        id: 'princess-training',
        title: 'Princess Training',
        universe: 'Universal',
        tags: ['Behaviour'],
        cpDelta: 3,
        requires: ['Sissy Protocol'],
        rating: 'mature',
        description:
          'Instinctive familiarity with formal tea service, high-society deference, and ornamental poise under scrutiny.',
      },
      {
        id: 'maidens-voice',
        title: "Maiden's Voice",
        universe: 'Universal',
        tags: ['Behaviour'],
        cpDelta: 3,
        requires: ['Sissy Protocol'],
        rating: 'mature',
        description:
          'Your vocal pitch and cadence settle permanently into a light, melodious register that rises slightly when flustered.',
      },
      {
        id: 'etiquette-rewrite',
        title: 'Etiquette Rewrite',
        universe: 'Universal',
        tags: ['Behaviour'],
        cpDelta: 3,
        requires: ['Sissy Protocol'],
        rating: 'mature',
        description:
          'Blunt phrasing is filtered into polite deferential speech; interruptions and coarse slang become physically awkward to utter.',
      },
      {
        id: 'courtly-posture',
        title: 'Courtly Posture',
        universe: 'Universal',
        tags: ['Behaviour'],
        cpDelta: 3,
        requires: ['Sissy Protocol'],
        rating: 'mature',
        description:
          'Spine aligned, shoulders drawn neatly back, knees together when seated—your muscle memory enforces salon posture.',
      },
      {
        id: 'graceful-gait',
        title: 'Graceful Gait',
        universe: 'Universal',
        tags: ['Behaviour'],
        cpDelta: 3,
        requires: ['Sissy Protocol'],
        rating: 'mature',
        description:
          'Your stride shortens into measured, swaying steps suited for heeled footwear and narrow hems.',
      },
      {
        id: 'compliment-magnet',
        title: 'Compliment Magnet',
        universe: 'Universal',
        tags: ['Enemy'],
        cpDelta: 3,
        rating: 'sfw',
        description:
          'Rivals and strangers alike feel compelled to deliver pointed, patronizing praise about your appearance at inopportune moments.',
      },
      {
        id: 'princess-aura',
        title: 'Princess Aura',
        universe: 'Universal',
        tags: ['Social'],
        cpDelta: 5,
        rating: 'sfw',
        description:
          'People instinctively treat you as high-maintenance royalty in need of chaperoning, pampering, or protective escort.',
      },
      {
        id: 'curtsy-reflex',
        title: 'Curtsy Reflex',
        universe: 'Universal',
        tags: ['Behaviour'],
        cpDelta: 7,
        rating: 'sfw',
        description:
          'You automatically curtsy when greeted by anyone you find attractive, regardless of setting, armor, or tactical urgency.',
      },
    ],
  },
  {
    id: 'group-8',
    number: '08',
    title: 'Transformation',
    subtitle: 'Periodic shifts, demi-human traits, and monster-tamer lineages',
    chapter: 'Form & Species',
    options: [
      {
        id: 'gender-flux',
        title: 'Gender Flux',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 11,
        rating: 'mature',
        description:
          'Your biological sex shifts reliably between male and female once every week, regardless of current wardrobe or circumstances.',
      },
      {
        id: 'demi-human',
        title: 'Demi-Human',
        universe: 'Universal',
        tags: ['Species'],
        cpDelta: 1,
        rating: 'sfw',
        description:
          'Animal ears, tail, or subtle bestial markers mark you as part of a demi-human caste across most worlds.',
      },
      {
        id: 'pokegirl-trait',
        title: 'Pokegirl',
        universe: 'Pokegirls',
        tags: ['Species'],
        cpDelta: 29,
        requires: ['Demi-Human'],
        rating: 'mature',
        description:
          'Elemental breed physiology tied to tamer instincts, high loyalty drives, and strict league registration protocols.',
      },
    ],
  },
  {
    id: 'group-9',
    number: '09',
    title: 'Romance',
    subtitle: 'Obsessive admirers and perilous romantic entanglements',
    chapter: 'Fate & Systems',
    options: [
      {
        id: 'yandere-magnet',
        title: 'Yandere Magnet',
        universe: 'Universal',
        tags: ['Enemy'],
        cpDelta: 7,
        rating: 'mature',
        description:
          'Fixated, dangerously possessive admirers gravitate toward you and treat polite distance as a challenge.',
      },
      {
        id: 'bad-boy-girl-magnet',
        title: 'Bad-Boy/Girl Magnet',
        universe: 'Universal',
        tags: ['Enemy'],
        cpDelta: 7,
        rating: 'sfw',
        description:
          'Reckless rogues, syndicate heirs, and trouble-prone antiheroes relentlessly pursue your attention.',
      },
    ],
  },
  {
    id: 'group-10',
    number: '10',
    title: 'Pet Play',
    subtitle: 'Canine/feline accessories and conditioned dining instincts',
    chapter: 'Wardrobe & Restraint',
    options: [
      {
        id: 'ear-headband',
        title: 'Ear Headband',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 3,
        rating: 'sfw',
        description:
          'A velvet or lacquered ear headband snaps onto your brow and refuses removal in social spaces.',
      },
      {
        id: 'kibble-craving',
        title: 'Kibble Craving',
        universe: 'Universal',
        tags: ['Behaviour'],
        cpDelta: 5,
        rating: 'mature',
        description:
          'You can only taste food properly when served from a bowl on the floor; plated meals taste like dry ash.',
      },
    ],
  },
  {
    id: 'group-11',
    number: '11',
    title: 'Mind Control',
    subtitle: 'Cognitive overlays, trigger phrases, and shifting self-appellation',
    chapter: 'Mind & Psyche',
    options: [
      {
        id: 'personality-overlay',
        title: 'Personality Overlay',
        universe: 'Universal',
        tags: ['Mental'],
        cpDelta: 8,
        rating: 'mature',
        description:
          'A secondary persona template rests atop your baseline temperament, softening defiance and foregrounding compliance.',
      },
      {
        id: 'trigger-word',
        title: 'Trigger Word',
        universe: 'Universal',
        tags: ['Mental'],
        cpDelta: 7,
        rating: 'mature',
        customInputLabel: 'Chosen Trigger Word',
        customInputPlaceholder: 'e.g., Please, Velvet, Good, Listen',
        description:
          'A common everyday word drops you immediately into a quiet, suggestible trance for several minutes. Choose it carefully.',
      },
      {
        id: 'name-drift',
        title: 'Name Drift',
        universe: 'Universal',
        tags: ['Mental'],
        cpDelta: 4,
        rating: 'mature',
        description:
          'Your true name and legal documents gradually rewrite themselves to match whatever pet name or title a partner calls you.',
      },
    ],
  },
  {
    id: 'group-12',
    number: '12',
    title: 'Objectification',
    subtitle: 'Protocol conditioning, host classifications, and articulated joints',
    chapter: 'Wardrobe & Restraint',
    options: [
      {
        id: 'dronification',
        title: 'Dronification',
        universe: 'Universal',
        tags: ['Mental', 'Wardrobe'],
        cpDelta: 10,
        rating: 'mature',
        description:
          'Visor-assisted conditioning reduces emotional noise into crisp numbered directives and obedient protocol states.',
      },
      {
        id: 'host-classification',
        title: 'Host Classification',
        universe: 'Westworld',
        tags: ['System', 'Mental'],
        cpDelta: 12,
        rating: 'mature',
        description:
          'Diagnostic loops, narrative script hooks, and voice-command freeze privileges treat you as a park Host.',
      },
      {
        id: 'doll-joints',
        title: 'Doll Joints',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 6,
        rating: 'sfw',
        description:
          'Visible ball-and-socket seams ring your wrists, knees, and shoulders, giving your limbs porcelain-like articulation.',
      },
    ],
  },
  {
    id: 'group-13',
    number: '13',
    title: 'Encasement',
    subtitle: 'Clinging polymers and fossilized amber slumber',
    chapter: 'Wardrobe & Restraint',
    options: [
      {
        id: 'latex-magnet',
        title: 'Latex Magnet',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 6,
        rating: 'mature',
        description:
          'Any protective suit, liner, or rainwear you acquire morphs into high-gloss, form-fitting synthetic latex.',
      },
      {
        id: 'resin-nap',
        title: 'Resin Nap',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 8,
        rating: 'sfw',
        description:
          'Sleep encases you in translucent golden amber within minutes; you remain safely preserved until someone chips or dissolves you free.',
      },
    ],
  },
  {
    id: 'group-14',
    number: '14',
    title: 'Exhibitionism',
    subtitle: 'Unwanted stage illumination in every crowded room',
    chapter: 'Wardrobe & Restraint',
    options: [
      {
        id: 'spotlight-curse',
        title: 'Spotlight Curse',
        universe: 'Universal',
        tags: ['Social'],
        cpDelta: 6,
        rating: 'mature',
        description:
          'Whenever you attempt to slip past unnoticed, ambient light and bystander attention converge squarely on you.',
      },
    ],
  },
  {
    id: 'group-15',
    number: '15',
    title: 'Light Bondage',
    subtitle: 'Restrictive couture, cuffs, and weighted ornaments',
    chapter: 'Wardrobe & Restraint',
    plateImage: '/src/assets/images/plate_curio_cabinet_1797141550382.jpg',
    plateCaption: 'Plate III — Curio Cabinet of Restraints, Ribbons, and Amber Seals',
    options: [
      {
        id: 'hobble-skirt',
        title: 'Hobble Skirt',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 4,
        rating: 'sfw',
        description:
          'All lower garments taper sharply below the knee, restricting your pace to short, measured steps.',
      },
      {
        id: 'ankle-shackle',
        title: 'Ankle Shackle',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 5,
        rating: 'mature',
        description:
          'Linked silvered cuffs circle your ankles with a short chain that chimes lightly whenever you run or jump.',
      },
      {
        id: 'leather-mitts',
        title: 'Leather Mitts',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 5,
        rating: 'mature',
        description:
          'Laced fingerless-free leather mitts enclose your hands, forcing reliance on allies for locks, knots, and fine tools.',
      },
      {
        id: 'wrist-cuffs',
        title: 'Wrist Cuffs',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 4,
        rating: 'mature',
        description:
          'Matched padded cuffs with small D-rings remain clasped to your wrists as permanent wardrobe hardware.',
      },
      {
        id: 'thigh-straps',
        title: 'Thigh Straps',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 3,
        rating: 'mature',
        description:
          'Buckled harness straps encircle each thigh, drawing eyes and offering convenient tether anchor points.',
      },
    ],
  },
  {
    id: 'group-16',
    number: '16',
    title: 'Body Horror & Quirks',
    subtitle: 'Regenerative quirks and relentless capillary growth',
    chapter: 'Form & Species',
    options: [
      {
        id: 'rapunzel-hair',
        title: 'Rapunzel, Rapunzel, Let Down Your Hair',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 2,
        rating: 'sfw',
        maxRank: 5,
        rankLabels: [
          'Shoulder length',
          'Mid-back length',
          'Hip length',
          'Thigh length',
          'Ankle length',
        ],
        description:
          'Your hair must remain at your chosen tier length; if cut, it regrows to that threshold within seconds. Styling into buns or braids is permitted as long as total length stays intact.',
      },
    ],
  },
  {
    id: 'group-17',
    number: '17',
    title: 'Ownership & Servitude',
    subtitle: 'Homing instincts, hierarchy marks, and Gorean protocol',
    chapter: 'Wardrobe & Restraint',
    options: [
      {
        id: 'owner-radar',
        title: 'Owner Radar',
        universe: 'Universal',
        tags: ['Mental'],
        cpDelta: 4,
        rating: 'mature',
        description:
          'You always know the exact direction and distance to your nearest designated owner or contract holder.',
      },
      {
        id: 'slavers-favourite',
        title: "Slaver's Favourite",
        universe: 'Universal',
        tags: ['Enemy', 'Social'],
        cpDelta: 9,
        rating: 'mature',
        description:
          'Guilds, syndicates, and traffickers across worlds consider you a prized acquisition and prioritize capturing you alive.',
      },
      {
        id: 'downcast-eyes',
        title: 'Downcast Eyes',
        universe: 'Gor',
        tags: ['Behaviour'],
        cpDelta: 5,
        requires: ['Kajira'],
        rating: 'mature',
        description:
          'Strict Gorean discipline locks your gaze politely downward in the presence of free citizens unless explicitly commanded to look up.',
      },
    ],
  },
  {
    id: 'group-18',
    number: '18',
    title: 'Power',
    subtitle: 'Foundational supernatural gifts and arcane reserves',
    chapter: 'Fate & Systems',
    options: [
      {
        id: 'aegis-ward',
        title: 'Aegis Ward',
        universe: 'Universal',
        tags: ['Power'],
        cpDelta: -14,
        rating: 'sfw',
        description:
          'A reactive kinetic and metaphysical barrier absorbs sudden lethal blows and stabilizes harsh environmental hazards.',
      },
      {
        id: 'arcane-conduit',
        title: 'Arcane Conduit',
        universe: 'Universal',
        tags: ['Power'],
        cpDelta: -16,
        rating: 'sfw',
        description:
          'Deep internal reserves allow you to learn, channel, and harmonize local magic systems without burning out.',
      },
      {
        id: 'step-between-shadows',
        title: 'Shadow Blink',
        universe: 'Universal',
        tags: ['Power', 'Movement'],
        cpDelta: -10,
        rating: 'sfw',
        description:
          'Short-range line-of-sight spatial slips let you bypass locked thresholds and evade encirclement.',
      },
    ],
  },
  {
    id: 'group-19',
    number: '19',
    title: 'Species Transformation',
    subtitle: 'Full morphological conversion across celestial, alien, and mythic clades',
    chapter: 'Form & Species',
    plateImage: '/src/assets/images/plate_species_atlas_1797141550813.jpg',
    plateCaption: 'Plate II — Comparative Morphology of Outer-Realm Lineages',
    options: [
      {
        id: 'species-angel',
        title: 'Angel',
        universe: 'Universal',
        tags: ['Species'],
        cpDelta: -12,
        rating: 'sfw',
        description:
          'You become an Angel. Luminous wings, resonant voice, and incorruptible radiance reshape your silhouette around your baseline physique.',
      },
      {
        id: 'species-demon',
        title: 'Demon',
        universe: 'Universal',
        tags: ['Species'],
        cpDelta: -10,
        rating: 'mature',
        description:
          'You become a Demon. Horns, tail, or ember-marked eyes shift unpredictably while preserving your preferred body type as their base.',
      },
      {
        id: 'species-quarian',
        title: 'Quarian',
        universe: 'Mass Effect',
        tags: ['Species'],
        cpDelta: -4,
        rating: 'sfw',
        grantsTags: ['Quarian'],
        description:
          'Dextro-amino migrant physiology with three-fingered dexterity, digitigrade legs, and lifelong technical intuition.',
      },
      {
        id: 'species-mamono',
        title: 'Mamono',
        universe: 'Monster Girl Encyclopedia',
        tags: ['Species'],
        cpDelta: -6,
        rating: 'mature',
        grantsTags: ['Mamono'],
        description:
          'Mana-infused monster-lineage anatomy carrying enchanting presence and supernatural resilience.',
      },
      {
        id: 'species-drow',
        title: 'Drow',
        universe: 'Dungeons & Dragons',
        tags: ['Species'],
        cpDelta: -8,
        rating: 'sfw',
        grantsTags: ['Drow'],
        description:
          'Underdark elven heritage granting obsidian skin, silver hair, darkvision, and innate faerie-fire sorcery.',
      },
      {
        id: 'species-program',
        title: 'Program',
        universe: 'Tron',
        tags: ['Species'],
        cpDelta: -8,
        rating: 'sfw',
        description:
          'Digital circuitry lines trace across your skin, paired with an identity disc capable of storing memories and subroutines.',
      },
      {
        id: 'species-vulcan',
        title: 'Vulcan',
        universe: 'Star Trek',
        tags: ['Species'],
        cpDelta: -10,
        rating: 'sfw',
        grantsTags: ['Vulcan'],
        description:
          'Pointed ears, copper-based blood, superior strength, and touch-telepathic discipline rooted in Surakian logic.',
      },
      {
        id: 'species-krogan',
        title: 'Krogan',
        universe: 'Mass Effect',
        tags: ['Species'],
        cpDelta: -14,
        rating: 'sfw',
        description:
          'Redundant organ suites, armored cranial crest, and legendary battlefield durability.',
      },
      {
        id: 'species-asari',
        title: 'Asari',
        universe: 'Mass Effect',
        tags: ['Species'],
        cpDelta: -12,
        rating: 'sfw',
        grantsTags: ['Asari'],
        description:
          'Millennium lifespan, neural melding affinity, and natural biotic potential with azure crest plumage.',
      },
      {
        id: 'species-turian',
        title: 'Turian',
        universe: 'Mass Effect',
        tags: ['Species'],
        cpDelta: -8,
        rating: 'sfw',
        description:
          'Metallic carapace plating evolved against solar radiation and disciplined military bearing.',
      },
      {
        id: 'species-salarian',
        title: 'Salarian',
        universe: 'Mass Effect',
        tags: ['Species'],
        cpDelta: -8,
        rating: 'sfw',
        description:
          'Hyper-accelerated metabolism, photographic recall, and rapid-fire analytical thought.',
      },
      {
        id: 'species-saiyan',
        title: 'Saiyan',
        universe: 'Dragon Ball',
        tags: ['Species'],
        cpDelta: -18,
        rating: 'sfw',
        grantsTags: ['Saiyan'],
        description:
          'Warrior primate biology with ki mastery, adaptive combat growth, and a prehensile brown tail.',
      },
      {
        id: 'species-namekian',
        title: 'Namekian',
        universe: 'Dragon Ball',
        tags: ['Species'],
        cpDelta: -14,
        rating: 'sfw',
        description:
          'Water-sustained physiology with limb regeneration, acute hearing, and mystical Dragon Clan potential.',
      },
      {
        id: 'species-hollow',
        title: 'Hollow',
        universe: 'Bleach',
        tags: ['Species'],
        cpDelta: -10,
        rating: 'sfw',
        description:
          'Spectral mask, chest hollow-hole, and raw spiritual pressure shaped by lingering hunger.',
      },
      {
        id: 'species-arrancar',
        title: 'Arrancar',
        universe: 'Bleach',
        tags: ['Species'],
        cpDelta: -16,
        rating: 'sfw',
        description:
          'Shattered-mask form uniting humanoid agility with a sealed Zanpakuto release state.',
      },
      {
        id: 'species-titan',
        title: 'Titan',
        universe: 'Attack on Titan',
        tags: ['Species'],
        cpDelta: -15,
        rating: 'sfw',
        description:
          'Steam-venting regenerative shifter lineage able to manifest a towering colossal chassis.',
      },
      {
        id: 'species-betazoid',
        title: 'Betazoid',
        universe: 'Star Trek',
        tags: ['Species'],
        cpDelta: -9,
        rating: 'sfw',
        grantsTags: ['Betazoid'],
        description:
          'Pitch-black irises and innate telepathic/empathic perception of sentient minds around you.',
      },
      {
        id: 'species-twilek',
        title: "Twi'lek",
        universe: 'Star Wars',
        tags: ['Species'],
        cpDelta: -4,
        rating: 'sfw',
        description:
          'Expressive twin lekku head-tails and striking Ryloth coloration adapted for hot or arid worlds.',
      },
      {
        id: 'species-navi',
        title: "Na'vi",
        universe: 'Avatar',
        tags: ['Species'],
        cpDelta: -9,
        rating: 'sfw',
        description:
          'Ten-foot bioluminescent frame with carbon-fiber-reinforced bones and a neural queue for bonding.',
      },
    ],
  },
  {
    id: 'group-20',
    number: '20',
    title: 'Devices',
    subtitle: 'Arcane suppression collars and Seanchan linking leashes',
    chapter: 'Wardrobe & Restraint',
    options: [
      {
        id: 'dimeritium-collar',
        title: 'Dimeritium Collar & Shackle',
        universe: 'The Witcher',
        tags: ['Device', 'Wardrobe'],
        cpDelta: 10,
        rating: 'sfw',
        description:
          'Heavy dimeritium bands lock around your neck and wrists, dampening all supernatural channeling while leaving skin cold to the touch.',
      },
      {
        id: 'leashed-damane',
        title: 'Leashed Damane',
        universe: 'Wheel of Time',
        tags: ['Device', 'Wardrobe'],
        cpDelta: 14,
        rating: 'mature',
        description:
          'An intricate segmented silver a’dam encircles your throat, linking your channeling ability exclusively to whoever holds the matching bracelet.',
      },
    ],
  },
  {
    id: 'group-21',
    number: '21',
    title: 'Capture',
    subtitle: 'Subdermal beacons and inescapable bounty tracking',
    chapter: 'Fate & Systems',
    options: [
      {
        id: 'tracker-implant',
        title: 'Tracker Implant',
        universe: 'Universal',
        tags: ['Device'],
        cpDelta: 6,
        rating: 'sfw',
        description:
          'A concealed telemetry transponder broadcasts your coordinates across local planetary networks.',
      },
    ],
  },
  {
    id: 'group-22',
    number: '22',
    title: 'Clothing Constraints',
    subtitle: 'Strict textile bans, forced hues, and missing storage',
    chapter: 'Wardrobe & Restraint',
    options: [
      {
        id: 'silk-only',
        title: 'Silk Only',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 4,
        rating: 'sfw',
        description:
          'Rough wool, denim, or Kevlar triggers fierce irritation; only fine silk may touch your skin.',
      },
      {
        id: 'no-pants-mandate',
        title: 'No Pants Mandate',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 5,
        rating: 'mature',
        description:
          'Trousers and leggings refuse to stay fastened; you are restricted to skirts, tunics, robes, or dresses.',
      },
      {
        id: 'colour-of-the-day',
        title: 'Colour of the Day',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 3,
        rating: 'sfw',
        description:
          'Each dawn assigns an arbitrary colour mandate; wearing any other shade turns garments stiff and uncomfortable.',
      },
      {
        id: 'pure-white-attire',
        title: 'Pure White Attire',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 3,
        rating: 'sfw',
        description:
          'All outfits bleach to stark ceremonial white, showing every drop of dust, rain, or ink.',
      },
      {
        id: 'gloves-always',
        title: 'Gloves Always',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 2,
        rating: 'sfw',
        description:
          'Removing your gloves in public feels deeply improper and leaves your fingers trembling.',
      },
      {
        id: 'long-sleeves-mandate',
        title: 'Long Sleeves Mandate',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 2,
        rating: 'sfw',
        description:
          'Your forearms must remain covered at all times regardless of summer heat or physical labor.',
      },
      {
        id: 'no-pockets',
        title: 'No Pockets',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 3,
        rating: 'sfw',
        description:
          'Every garment you put on has its pockets sewn shut or vanishes them outright, forcing reliance on satchels or companions.',
      },
    ],
  },
  {
    id: 'group-23',
    number: '23',
    title: 'Cages & Crates',
    subtitle: 'Containment protocols, display pedestals, and transit enclosures',
    chapter: 'Wardrobe & Restraint',
    options: [
      {
        id: 'gilded-aviary',
        title: 'Gilded Birdcage',
        universe: 'Universal',
        tags: ['Social', 'Device'],
        cpDelta: 6,
        rating: 'mature',
        description:
          'High-ranking patrons prefer housing you in ornate locked parlors or suspended conservatory cages rather than open quarters.',
      },
      {
        id: 'transit-crate',
        title: 'Transit Crate Protocol',
        universe: 'Universal',
        tags: ['Movement', 'Device'],
        cpDelta: 5,
        rating: 'sfw',
        description:
          'Custom regulations require you to travel in sealed cargo stasis or secured transport crates during interstellar crossings.',
      },
    ],
  },
  {
    id: 'group-24',
    number: '24',
    title: 'Aphrodisiacs & Pheromones',
    subtitle: 'Biochemical cocktails, monster-attracting scents, and spiced cuisine',
    chapter: 'Form & Species',
    options: [
      {
        id: 'demigod-scent',
        title: 'Demigod Scent',
        universe: 'Riordanverse',
        tags: ['Enemy'],
        cpDelta: 8,
        requires: ['Demigod'],
        rating: 'sfw',
        description:
          'Your divine lineage emits an unmistakable aura that draws mythological monsters from miles around whenever you use technology or power.',
      },
      {
        id: 'gland-flood',
        title: 'Gland Flood',
        universe: 'Culture',
        tags: ['Physical'],
        cpDelta: 8,
        rating: 'mature',
        description:
          'Culture drug glands secrete an intoxicating aphrodisiac cocktail under acute stress, and the voluntary cutoff switch is stuck open.',
      },
      {
        id: 'ambient-arousal-field',
        title: 'Ambient Arousal Field',
        universe: 'Universal',
        tags: ['Enemy', 'Social'],
        cpDelta: 7,
        rating: 'mature',
        description:
          'An involuntary pheromone haze radiates outward in closed rooms, lowering inhibitions and sparking chaotic distractions.',
      },
      {
        id: 'taste-trap',
        title: 'Taste Trap',
        universe: 'Universal',
        tags: ['Social'],
        cpDelta: 6,
        rating: 'mature',
        description:
          'Any food or drink you prepare or share becomes infused with a potent warming elixir affecting both cook and guest.',
      },
    ],
  },
  {
    id: 'group-25',
    number: '25',
    title: 'Superhero',
    subtitle: 'Arch-nemesis magnetism and theatrical transformation sequences',
    chapter: 'Fate & Systems',
    options: [
      {
        id: 'nemesis-beacon',
        title: 'Nemesis Beacon',
        universe: 'Universal',
        tags: ['Enemy'],
        cpDelta: 10,
        rating: 'sfw',
        description:
          'Every city you settle in rapidly breeds a theatrical supervillain personally obsessed with ruining your schedule.',
      },
      {
        id: 'magical-girl-sequence',
        title: 'Magical Girl Transformation Sequence',
        universe: 'Universal',
        tags: ['Wardrobe', 'Social'],
        cpDelta: 4,
        rating: 'sfw',
        description:
          'Activating combat gear triggers a 12-second ribbon-and-spotlight transformation sequence visible to everyone nearby.',
      },
    ],
  },
  {
    id: 'group-26',
    number: '26',
    title: 'Body Modification',
    subtitle: 'Cybernetic frames, modular limb sockets, and Night City overhauls',
    chapter: 'Form & Species',
    options: [
      {
        id: 'cyborg-frame',
        title: 'Cyborg',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: -10,
        rating: 'sfw',
        grantsTags: ['Cyborg'],
        description:
          'Portions of your body become precision-engineered mechanical assemblies with upgradeable ports—your heart stays human while your nervous system gains machine speed.',
      },
      {
        id: 'dlo-modular',
        title: 'DLO (Detachable Modular Limbs)',
        universe: 'Universal',
        tags: ['Physical', 'Device'],
        cpDelta: 8,
        requires: ['Cyborg'],
        rating: 'mature',
        description:
          'Your limbs become robotic quick-release attachments operated by switch or vocal command; detached sockets end in sturdy suspension hooks for harmless restraint and easy reattachment.',
      },
      {
        id: 'joytoy-overhaul',
        title: 'Joytoy Overhaul',
        universe: 'Cyberpunk 2077',
        tags: ['Physical', 'Social'],
        cpDelta: 10,
        rating: 'mature',
        description:
          'Chrome-laced sensory boosters, neon subdermal markings, and behavioral doll-chip routing designed for Night City pleasure districts.',
      },
    ],
  },
  {
    id: 'group-27',
    number: '27',
    title: 'Species Quirks',
    subtitle: 'Lineage-bound vulnerabilities requiring matching species traits',
    chapter: 'Form & Species',
    options: [
      {
        id: 'quarian-immune',
        title: 'Quarian Immune Compromise',
        universe: 'Mass Effect',
        tags: ['Physical'],
        cpDelta: 8,
        requires: ['Quarian'],
        rating: 'sfw',
        description:
          'Your immune system reacts severely to foreign allergens and bacteria, requiring a sealed enviro-suit outside sterile habitats.',
      },
      {
        id: 'sunlight-sensitivity',
        title: 'Sunlight Sensitivity',
        universe: 'Dungeons & Dragons',
        tags: ['Physical'],
        cpDelta: 6,
        requires: ['Drow'],
        rating: 'sfw',
        description:
          'Direct daylight dazzles your eyes and drains precision until twilight or subterranean shadow returns.',
      },
      {
        id: 'tail-weakness',
        title: 'Tail Weakness',
        universe: 'Dragon Ball',
        tags: ['Physical'],
        cpDelta: 5,
        requires: ['Saiyan'],
        rating: 'sfw',
        description:
          'Grasping or squeezing your unconditioned tail instantaneously saps your strength and balance.',
      },
      {
        id: 'unfiltered-empathy',
        title: 'Unfiltered Empathy',
        universe: 'Star Trek',
        tags: ['Mental'],
        cpDelta: 7,
        requires: ['Betazoid'],
        rating: 'sfw',
        description:
          'You cannot shut out intense emotional storms in crowded arenas or starships, risking sensory overload.',
      },
      {
        id: 'pon-farr',
        title: 'Pon Farr',
        universe: 'Star Trek',
        tags: ['Physical', 'Mental'],
        cpDelta: 6,
        requires: ['Vulcan'],
        rating: 'mature',
        description:
          'Periodic biochemical fever erodes Vulcan emotional control, demanding ritual resolution or isolation.',
      },
      {
        id: 'ardat-yakshi',
        title: 'Ardat-Yakshi',
        universe: 'Mass Effect',
        tags: ['Mental', 'Physical'],
        cpDelta: 10,
        requires: ['Asari'],
        rating: 'mature',
        description:
          'A rare genetic anomaly turns neural melding fatally addictive to yourself and lethal to partners.',
      },
    ],
  },
  {
    id: 'group-28',
    number: '28',
    title: 'Costume Transformation',
    subtitle: 'Living symbiotes, uniform mandates, and ceremonial ensembles',
    chapter: 'Wardrobe & Restraint',
    options: [
      {
        id: 'costume-maid',
        title: 'Maid',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 4,
        rating: 'sfw',
        description:
          'A crisp starched apron, ribboned headpiece, and tailored service uniform replace casual outfits whenever indoors.',
      },
      {
        id: 'costume-bunny-suit',
        title: 'Bunny-Suit',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 5,
        rating: 'mature',
        description:
          'Satin strapless corset, starched cuffs, bow collar, and rabbit ears manifest as your default evening wear.',
      },
      {
        id: 'symbiote-suit',
        title: 'Symbiote Suit',
        universe: 'Universal',
        tags: ['Wardrobe', 'Physical'],
        cpDelta: -8,
        rating: 'sfw',
        grantsTags: ['Symbiote Suit'],
        description:
          'A living, shifting carapace-fabric suit adapts instantaneously to any environment and mends minor tears.',
      },
      {
        id: 'symbiotes-klyntar',
        title: 'Symbiotes: Klyntar',
        universe: 'Marvel',
        tags: ['Power'],
        cpDelta: -10,
        requires: ['Symbiote Suit'],
        rating: 'sfw',
        description:
          'True Klyntar heritage grants tendrils, wall-crawling, shape-shifted blades, and shared combat reflexes.',
      },
      {
        id: 'hungry-symbiote',
        title: 'Hungry Symbiote',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 7,
        requires: ['Symbiote Suit'],
        rating: 'mature',
        description:
          'Your living suit constantly craves ambient energy or caloric intake, growing restless and possessive when unfed.',
      },
      {
        id: 'symbiote-choke',
        title: 'Symbiote Choke',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 5,
        requires: ['Symbiote Suit'],
        rating: 'mature',
        description:
          'Whenever you hesitate or disobey your suit’s instincts, its collar tightens gently to remind you of its grip.',
      },
      {
        id: 'battle-bikini-mandate',
        title: 'Battle Bikini Mandate',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 6,
        rating: 'mature',
        description:
          'Any armor or protective plating you equip trims itself down to minimal metallic plates while preserving full deflection.',
      },
    ],
  },
  {
    id: 'group-29',
    number: '29',
    title: 'Memory',
    subtitle: 'Reincarnated echoes and ancestral skill recall',
    chapter: 'Mind & Psyche',
    options: [
      {
        id: 'past-life',
        title: 'Past Life',
        universe: 'Universal',
        tags: ['Mental'],
        cpDelta: -8,
        rating: 'sfw',
        description:
          'Clear memories, muscle reflexes, and linguistic fluency from a complete prior incarnation surface whenever needed.',
      },
    ],
  },
  {
    id: 'group-30',
    number: '30',
    title: 'System Interfaces',
    subtitle: 'Heads-up character sheets and quantifiable attribute overlays',
    chapter: 'Fate & Systems',
    options: [
      {
        id: 'status-window',
        title: 'Status Window',
        universe: 'Universal',
        tags: ['System'],
        cpDelta: -10,
        rating: 'sfw',
        description:
          'A private, crisp diegetic interface tracks your health, skills, active statuses, and inventory across any universe.',
      },
    ],
  },
  {
    id: 'group-31',
    number: '31',
    title: 'Drawbacks Meta',
    subtitle: 'High-order meta rules governing drawback duration, victory waivers, and acclimation',
    chapter: 'Drawbacks Meta',
    polarity: 'perk',
    options: [
      {
        id: 'meta-countdown',
        title: 'Countdown',
        universe: 'Universal',
        tags: ['Meta Perk'],
        cpDelta: -40,
        rating: 'sfw',
        description:
          'Once you have defeated Zion or any equivalent enemy in threat (not necessarily power) to whatever universe you’re in, any self-targeted drawbacks you have chosen will be removed. (Examples: Monologue, Trouble Magnet, etc.) This specifically targets the side effects, limitations, and other adverse consequences associated with the selected drawbacks. Certain drawbacks may require the achievement of specific goals for complete removal and will persist until accomplished (Examples: CUI Summer Camp, Endbringer Target, etc.). This perk will also activate after 25 years even if you don’t defeat Zion or an equivalent enemy. (Does not apply to drawbacks involving environmental changes or the acclimation drawback).',
      },
      {
        id: 'meta-acclimation-grace',
        title: 'Soft Acclimation Buffer',
        universe: 'Universal',
        tags: ['Meta Perk'],
        cpDelta: -10,
        rating: 'sfw',
        description:
          'Grants a 30-day transition buffer upon arrival where sudden physiological or behavioral drawbacks ease in gradually instead of striking mid-ambush.',
      },
      {
        id: 'meta-item-fusion',
        title: 'Item Fusion',
        universe: 'Universal',
        tags: ['Meta Perk'],
        cpDelta: 0,
        rating: 'sfw',
        description:
          'When selecting any Objects of Power of the same type, the resulting fused OoP inherits the combined attributes, strengths, and abilities of its constituent OoPs.',
      },
      {
        id: 'meta-hybrid',
        title: 'Hybrid',
        universe: 'Universal',
        tags: ['Meta Perk'],
        cpDelta: -6,
        rating: 'sfw',
        grantsTags: ['Hybrid'],
        description:
          'You are now able to become a hybrid of two Races, taking on aspects of both in your appearance. This will emphasise both strengths and, if possible, mask or eliminate their weaknesses. You will be considered even more of an oddity with this.',
      },
      {
        id: 'meta-trybrid-wait-more',
        title: 'Trybrid Wait More',
        universe: 'Universal',
        tags: ['Meta Perk'],
        cpDelta: -6,
        rating: 'sfw',
        requires: ['Hybrid'],
        maxRank: 8,
        description:
          'Each time you take this, you can select one more Race.',
      },
    ],
  },
];

/* PERSISTED_EDITS_START -- Auto-written by the dev server when in-app edits change. Do not edit manually. */
export const PERSISTED_EDITS: PersistedEdits = {
  "entryOverrides": {},
  "customGroups": [],
  "customSectionEntries": []
};
/* PERSISTED_EDITS_END */
