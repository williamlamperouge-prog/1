import type { CyoaGroup, PersistedEdits } from '../types/cyoa';

export const CYOA_GROUPS: CyoaGroup[] = [
  {
    id: 'group-1',
    number: '01',
    title: 'Psychic',
    subtitle: 'Mental fortresses, cognitive discipline, and involuntary telepathic leaks',
    chapter: 'Mind & Psyche',
    options: [
      {
        id: 'mind-palace',
        title: 'Mind-Palace',
        universe: 'Universal',
        tags: ['Mental'],
        cpDelta: -15,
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
        description:
          'You absorb the negative emotions of everyone within a 50-meter radius, forcing your mental palace to constantly process ambient distress.',
      },
      {
        id: 'bene-gesserit',
        title: 'Bene Gesserit',
        universe: 'Dune',
        tags: ['Mental'],
        cpDelta: -12,
        grantsTags: ['Bene Gesserit'],
        description:
          'TBD',
      },
    ],
  },
  {
    id: 'group-2',
    number: '02',
    title: 'Monster Appearance',
    subtitle: 'Anatomical anomalies, extra sensory organs, and shifting visages',
    chapter: 'Form & Species',
    polarity: 'drawback',
    options: [
      {
        id: 'case-53-visage',
        title: 'Case 53 Visage',
        universe: 'Parahumans',
        tags: ['Physical'],
        cpDelta: 10,
        description:
          'Your physiology bears unmistakable inhuman alterations—asymmetrical plating, unusual coloration, or a stark anomalous mark impossible to conceal easily.',
      },
      {
        id: 'Monster-Appearance-2',
        title: 'Extra Eyes',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        description:
          'Additional functional eyes open across your brow or temples.',
      },
      {
        id: 'Monster-Appearance-3',
        title: 'Compound Eyes',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 5,
        description:
          'TBD',
      },
      {
        id: 'Monster-Appearance-4',
        title: 'Cyclops Eye',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 6,
        description:
          'TBD',
      },
      {
        id: 'Monster-Appearance-5',
        title: 'Tendril Hair',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 5,
        description:
          'Your hair shifts into prehensile, mildly responsive tendrils that coil independently when you are startled or distracted.',
      },
      {
        id: 'Monster-Appearance-6',
        title: 'Detachable Limbs',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 6,
        description:
          'Your joints separate cleanly without bleeding and reattach on contact, though stray limbs have a habit of being misplaced or borrowed.',
      },
      {
        id: 'Monster-Appearance-7',
        title: 'Sensitive Ears',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        description:
          'Now your ears are a sensitive erogenous zone. You can even get a mild climax just by fiddling with your ears.',
      },
      {
        id: 'Monster-Appearance-8',
        title: 'Borrowed Face',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 7,
        description:
          'Your features shift toward whoever last touched you, Until another contact overwrites them.',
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
        id: 'Wardrobe-Malfunction-1',
        title: 'Chafing Fit',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 4,
        description:
          'Every garment you wear fits slightly off-cut at seams and collars, nagging your posture and demanding constant adjustment.',
      },
      {
        id: 'Wardrobe-Malfunction-2',
        title: 'One Colour Law',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 3,
        description:
          'All clothing, accessories, and gear you equip must adhere to a single uniform colour palette or refuse to stay fastened.',
      },
      {
        id: 'Wardrobe-Malfunction-3',
        title: 'Snug Fit',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 3,
        description:
          'No matter what you wear, any clothing will now become tightly fitted to your body.',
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
        id: 'Summoning-1',
        title: 'Cultist Magnet',
        universe: 'Universal',
        tags: ['Enemy'],
        cpDelta: 10,
        description:
          'Zealots try to summon you; secretive orders treat your name or metaphysical signature as an irresistible beacon.',
      },
      {
        id: 'Summoning-2',
        title: 'Wrong Number',
        universe: 'Universal',
        tags: ['Movement'],
        cpDelta: 25,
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
        id: 'Teleportation-Portal-1',
        title: 'Naked Arrival',
        universe: 'Universal',
        tags: ['Movement'],
        cpDelta: 6,
        description:
          'when you travel with Portals, teleports, and spatial jumps. You also arrive naked.',
      },
      {
        id: 'Teleportation-Portal-2',
        title: 'Sticky Gel',
        universe: 'Universal',
        tags: ['Movement'],
        cpDelta: 9,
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
        id: 'Humiliation-1',
        title: 'Womb Tattoo',
        universe: 'Universal',
        tags: ['Social'],
        cpDelta: 7,
        description:
          'Ornate arcane script along your collarbones and wrists openly displays your current station, allegiance, and active vows.',
      },
      {
        id: 'Humiliation-2',
        title: 'Blush of Shame',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        description:
          'Your entire face, chest, and ears turn bright crimson at the slightest teasing or praise, betraying every flicker of flustered emotion.',
      },
      {
        id: 'Humiliation-3',
        title: 'Character Sheet',
        universe: 'Universal',
        tags: ['Social'],
        cpDelta: 1,
        requires: ['Womb Tattoo'],
        description:
          'You can read the mark see generic information about the gene subject like how old or strong they are, what their skill set might be, even moral leanings',
      },
      {
        id: 'Humiliation-4',
        title: 'Stats',
        universe: 'Universal',
        tags: ['Social'],
        cpDelta: 2,
        requires: ['Womb Tattoo'],
        description:
          'The mark will keep track of a statistic you decide upon when activated. For example, it could tell you how many hours it has been since they last had sex, a running total of orgasms',
      },
      {
        id: 'Humiliation-5',
        title: 'Fetish Sign',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 2,
        requires: ['Womb Tattoo'],
        description:
          'A mark that shows every kink you’re into. It displays a collection of distinct symbols—each representing a different fetish—whose meanings are instantly understood by anyone who sees them.',
      },
      {
        id: 'Humiliation-6',
        title: 'Glowing',
        universe: 'Universal',
        tags: ['Social'],
        cpDelta: 1,
        requires: ['Womb Tattoo'],
        description:
          'The mark glows noticeably, enough to make it obviously unnatural tural and visible through at least thin clothing.',
      },
      {
        id: 'Humiliation-7',
        title: 'Holo Mark',
        universe: 'Universal',
        tags: ['Social'],
        cpDelta: 7,
        requires: ['Womb Tattoo'],
        description:
          'Instead of a typical tattoo, the mark manifests as a projection a few inches away from the skin where it would be. This means that it can be seen "through" almost any clothing.',
      },
      {
        id: 'Humiliation-8',
        title: 'Mood',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'It’s like a mood ring, except it actually works',
      },
      {
        id: 'Humiliation-9',
        title: 'Orgasm Meter',
        universe: 'Universal',
        tags: ['Social'],
        cpDelta: 1,
        requires: ['Womb Tattoo'],
        description:
          'Real simple: the mark either fills up or glows brighter the closer to the big o you gets Turn it on to help get her off.',
      },
      {
        id: 'Humiliation-10',
        title: 'Arousal',
        universe: 'Universal',
        tags: ['Social'],
        cpDelta: 7,
        requires: ['Womb Tattoo'],
        description:
          'When you get turned on, so does the mark. It either glows or fills out or somehow shows up on the mark itself.',
      },
      {
        id: 'Humiliation-11',
        title: 'Moist',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'You are always wet and ready to go with this enchantment. Does not actually affect your arousal, though, which can lead to some unpleasantness.',
      },
      {
        id: 'Humiliation-12',
        title: 'Edging',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'You’re completely incapable of orgasm. You can get close, but nothing will ever bring you over the edge. This one can be particularly cruel. Some people would probably seek revenge. Counts as a Mind Control enchantment.',
      },
      {
        id: 'Humiliation-13',
        title: 'Unhidable Mark',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'Attempting to hide or conceal the mark will cause an increasing and irresistible desire to reveal it.',
      },
      {
        id: 'Humiliation-14',
        title: 'Femininity',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'The base purchase makes the bearer of the mark almost androgynous and cute, regardless of what they were to begin with. Enhanced makes them unmistakably feminine and gorgeous, especially the face.',
      },
      {
        id: 'Humiliation-15',
        title: 'Stretchy',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'Allows your orifices to magically stretch to take almost any size without any loss of sensation or tightness for smaller sizes. That includes those that aren’t usually penetrable.',
      },
      {
        id: 'Humiliation-16',
        title: 'TBD',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          '.',
      },
      {
        id: 'Humiliation-17',
        title: 'TBD',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          '',
      },
      {
        id: 'Humiliation-18',
        title: 'TBD',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          '',
      },
      {
        id: 'Humiliation-19',
        title: 'TBD',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          '',
      },
      {
        id: 'Humiliation-20',
        title: 'TBD',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          '',
      },
      {
        id: 'Humiliation-21',
        title: 'TBD',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'TBD',
      },
      {
        id: 'Humiliation-22',
        title: 'TBD',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'TBD',
      },
      {
        id: 'Humiliation-23',
        title: 'TBD',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'TBD',
      },
      {
        id: 'Humiliation-24',
        title: 'TBD',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'TBD',
      },
      {
        id: 'Humiliation-25',
        title: 'TBD',
        universe: 'Universal',
        tags: ['Social'],
        cpDelta: 1,
        requires: ['Womb Tattoo'],
        description:
          'TBD',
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
        id: 'Feminisation-1',
        title: 'Sissy Protocol',
        universe: 'Universal',
        tags: ['Behaviour'],
        cpDelta: 10,
        description:
          'A foundational conditioning suite rewriting habits, self-presentation, and deference cues toward delicate, theatrical femininity.',
      },
      {
        id: 'Feminisation-2',
        title: 'Princess Training',
        universe: 'Universal',
        tags: ['Behaviour'],
        cpDelta: 3,
        requires: ['Sissy Protocol'],
        description:
          'Instinctive familiarity with formal tea service, high-society deference, and ornamental poise under scrutiny.',
      },
      {
        id: 'Feminisation-3',
        title: "Maiden's Voice",
        universe: 'Universal',
        tags: ['Behaviour'],
        cpDelta: 3,
        requires: ['Sissy Protocol'],
        description:
          'Your vocal pitch and cadence settle permanently into a light, melodious register that rises slightly when flustered.',
      },
      {
        id: 'Feminisation-4',
        title: 'Etiquette Rewrite',
        universe: 'Universal',
        tags: ['Behaviour'],
        cpDelta: 3,
        requires: ['Sissy Protocol'],
        description:
          'Blunt phrasing is filtered into polite deferential speech; interruptions and coarse slang become physically awkward to utter.',
      },
      {
        id: 'Feminisation-5',
        title: 'Courtly Posture',
        universe: 'Universal',
        tags: ['Behaviour'],
        cpDelta: 3,
        requires: ['Sissy Protocol'],
        description:
          'Spine aligned, shoulders drawn neatly back, knees together when seated—your muscle memory enforces salon posture.',
      },
      {
        id: 'Feminisation-6',
        title: 'Graceful Gait',
        universe: 'Universal',
        tags: ['Behaviour'],
        cpDelta: 3,
        requires: ['Sissy Protocol'],
        description:
          'Your stride shortens into measured, swaying steps suited for heeled footwear and narrow hems.',
      },
      {
        id: 'Feminisation-7',
        title: 'Compliment Magnet',
        universe: 'Universal',
        tags: ['Enemy'],
        cpDelta: 3,
        description:
          'Rivals and strangers alike feel compelled to deliver pointed, patronizing praise about your appearance at inopportune moments.',
      },
      {
        id: 'Feminisation-8',
        title: 'Princess Aura',
        universe: 'Universal',
        tags: ['Social'],
        cpDelta: 5,
        description:
          'People instinctively treat you as high-maintenance royalty in need of chaperoning, pampering, or protective escort.',
      },
      {
        id: 'Feminisation-9',
        title: 'Curtsy Reflex',
        universe: 'Universal',
        tags: ['Behaviour'],
        cpDelta: 7,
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
        id: 'Transformation-1',
        title: 'Gender Flux',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 11,
        description:
          'Your biological sex shifts reliably between male and female once every week, regardless of current wardrobe or circumstances.',
      },
      {
        id: 'Transformation-2',
        title: 'Demi-Human',
        universe: 'Universal',
        tags: ['Species'],
        cpDelta: 1,
        description:
          'Animal ears, tail, or subtle bestial markers mark you as part of a demi-human caste across most worlds.',
      },
      {
        id: 'Transformation-3',
        title: 'Pokegirl',
        universe: 'Pokegirls',
        tags: ['Species'],
        cpDelta: 29,
        requires: ['Demi-Human'],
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
        id: 'Romance-1',
        title: 'Yandere Magnet',
        universe: 'Universal',
        tags: ['Enemy'],
        cpDelta: 7,
        description:
          'Fixated, dangerously possessive admirers gravitate toward you and treat polite distance as a challenge.',
      },
      {
        id: 'Romance-2',
        title: 'Bad-Boy/Girl Magnet',
        universe: 'Universal',
        tags: ['Enemy'],
        cpDelta: 7,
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
        id: 'Pet-Play-1',
        title: 'Ear Headband',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 3,
        description:
          'A velvet or lacquered ear headband snaps onto your brow and refuses removal in social spaces.',
      },
      {
        id: 'Pet-Play-2',
        title: 'Kibble Craving',
        universe: 'Universal',
        tags: ['Behaviour'],
        cpDelta: 5,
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
        id: 'Mind-Control-1',
        title: 'Personality Overlay',
        universe: 'Universal',
        tags: ['Mental'],
        cpDelta: 8,
        description:
          'A secondary persona template rests atop your baseline temperament, softening defiance and foregrounding compliance.',
      },
      {
        id: 'Mind-Control-2',
        title: 'Trigger Word',
        universe: 'Universal',
        tags: ['Mental'],
        cpDelta: 7,
        customInputLabel: 'Chosen Trigger Word',
        customInputPlaceholder: 'e.g., Please, Velvet, Good, Listen',
        description:
          'A common everyday word drops you immediately into a quiet, suggestible trance for several minutes. Choose it carefully.',
      },
      {
        id: 'Mind-Control-3',
        title: 'Name Drift',
        universe: 'Universal',
        tags: ['Mental'],
        cpDelta: 4,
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
        id: 'Objectification-1',
        title: 'Dronification',
        universe: 'Universal',
        tags: ['Mental', 'Wardrobe'],
        cpDelta: 10,
        description:
          'Visor-assisted conditioning reduces emotional noise into crisp numbered directives and obedient protocol states.',
      },
      {
        id: 'Objectification-2',
        title: 'Host Classification',
        universe: 'Westworld',
        tags: ['System', 'Mental'],
        cpDelta: 12,
        description:
          'Diagnostic loops, narrative script hooks, and voice-command freeze privileges treat you as a park Host.',
      },
      {
        id: 'Objectification-3',
        title: 'Doll Joints',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 6,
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
        id: 'Encasement-1',
        title: 'Latex Magnet',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 6,
        description:
          'Any protective suit, liner, or rainwear you acquire morphs into high-gloss, form-fitting synthetic latex.',
      },
      {
        id: 'Encasement-2',
        title: 'Resin Nap',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 8,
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
        id: 'Exhibitionism-1',
        title: 'Spotlight Curse',
        universe: 'Universal',
        tags: ['Social'],
        cpDelta: 6,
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
    options: [
      {
        id: 'Light-Bondage-1',
        title: 'Hobble Skirt',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 4,
        description:
          'All lower garments taper sharply below the knee, restricting your pace to short, measured steps.',
      },
      {
        id: 'Light-Bondage-2',
        title: 'Ankle Shackle',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 5,
        description:
          'Linked silvered cuffs circle your ankles with a short chain that chimes lightly whenever you run or jump.',
      },
      {
        id: 'Light-Bondage-3',
        title: 'Leather Mitts',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 5,
        description:
          'Laced fingerless-free leather mitts enclose your hands, forcing reliance on allies for locks, knots, and fine tools.',
      },
      {
        id: 'Light-Bondage-4',
        title: 'Wrist Cuffs',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 4,
        description:
          'Matched padded cuffs with small D-rings remain clasped to your wrists as permanent wardrobe hardware.',
      },
      {
        id: 'Light-Bondage-5',
        title: 'Thigh Straps',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 3,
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
        id: 'OS-1',
        title: 'Owner Radar',
        universe: 'Universal',
        tags: ['Mental'],
        cpDelta: 4,
        description:
          'You always know the exact direction and distance to your nearest designated owner or contract holder.',
      },
      {
        id: 'OS-2',
        title: "Slaver's Favourite",
        universe: 'Universal',
        tags: ['Enemy', 'Social'],
        cpDelta: 9,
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
        id: 'Power-Systems-1',
        title: 'Aegis Ward',
        universe: 'Universal',
        tags: ['Power'],
        cpDelta: -14,
        description:
          'A reactive kinetic and metaphysical barrier absorbs sudden lethal blows and stabilizes harsh environmental hazards.',
      },
      {
        id: 'Power-Systems-2',
        title: 'Arcane Conduit',
        universe: 'Universal',
        tags: ['Power'],
        cpDelta: -16,
        description:
          'Deep internal reserves allow you to learn, channel, and harmonize local magic systems without burning out.',
      },
      {
        id: 'Power-Systems-3',
        title: 'Shadow Blink',
        universe: 'Universal',
        tags: ['Power', 'Movement'],
        cpDelta: -10,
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
    options: [
      {
        id: 'species-1',
        title: 'Angel',
        universe: 'Universal',
        tags: ['Species'],
        cpDelta: -12,
        description:
          'You become an Angel. Luminous wings, resonant voice, and incorruptible radiance reshape your silhouette around your baseline physique.',
      },
      {
        id: 'species-2',
        title: 'Demon',
        universe: 'Universal',
        tags: ['Species'],
        cpDelta: -10,
        description:
          'You become a Demon. Horns, tail, or ember-marked eyes shift unpredictably while preserving your preferred body type as their base.',
      },
      {
        id: 'species-3',
        title: 'Quarian',
        universe: 'Mass Effect',
        tags: ['Species'],
        cpDelta: -4,
        grantsTags: ['Quarian'],
        description:
          'So you’re a Quarian. I’m sorry this happened to you. It’s a shame to be one of the individuals who lost their home to their own mismanagement of their AI and have since spent your days living on cobbled-together ships with species naturally weak immune system meaning you all need to wear pressurized suits to survive. If people know how human you looked under the mask, you might not be called suit-rat so much. Be careful with eating human food; similar to a Turian, you’re a dextro-protein race.',
      },
      {
        id: 'species-4',
        title: 'Mamono',
        universe: 'Monster Girl Encyclopedia',
        tags: ['Species'],
        cpDelta: -6,
        grantsTags: ['Mamono'],
        description:
          'Mana-infused monster-lineage anatomy carrying enchanting presence and supernatural resilience.',
      },
      {
        id: 'species-5',
        title: 'Drow',
        universe: 'Dungeons & Dragons',
        tags: ['Species'],
        cpDelta: -8,
        grantsTags: ['Drow'],
        description:
          'Underdark elven heritage granting obsidian skin, silver hair, darkvision, and innate faerie-fire sorcery.',
      },
      {
        id: 'species-6',
        title: 'Program',
        universe: 'Tron',
        tags: ['Species'],
        cpDelta: -8,
        description:
          'Digital circuitry lines trace across your skin, paired with an identity disc capable of storing memories and subroutines.',
      },
      {
        id: 'species-7',
        title: 'Vulcan',
        universe: 'Star Trek',
        tags: ['Species'],
        cpDelta: -10,
        grantsTags: ['Vulcan'],
        description:
          'Pointed ears, copper-based blood, superior strength, and touch-telepathic discipline rooted in Surakian logic.',
      },
      {
        id: 'species-8',
        title: 'Krogan',
        universe: 'Mass Effect',
        tags: ['Species'],
        cpDelta: -14,
        description:
          'Your race is idiots. Growing up on a harsh world granting your kind exponential reproductive on top of rapid healing, lifespan potentially exceeding an Asari, great strength, the ability to survive with barely any little water and multiple redundant organs... and they screwed it all up. Intentionally breeding rapidly, demanding more worlds after helping with the Rachni, then starting a war against all of the other races, it was bound for them to drop the Genophage on your kind. Though god was it overtop to set it in a way that makes your kind birth thousands of stillborn instead of just reducing fertility. If you happen to be a biotic, you will likely be a monster most cannot stop once you’ve become a fully trained Battlemaster. You can actually eat any kind of food because of your redundant biology, including drinking alcohol that would be radioactive to others.',
      },
      {
        id: 'species-9',
        title: 'Asari',
        universe: 'Mass Effect',
        tags: ['Species'],
        cpDelta: -12,
        grantsTags: ['Asari'],
        description:
          'You’re an Asari? Assuming female unless you’ve done something very interesting and turned yourself into the first-ever male Asari. Your kind mates by melding your minds together, right and pulling the best genetic traits from your partner to make more Asari. Must be nice knowing you’re automatically a biotic, though an amp can still help. With proper training of your abilities and spending a few centuries growing your power, you might become one of the more biotically powerful individuals in the galaxy.',
      },
      {
        id: 'species-10',
        title: 'Turian',
        universe: 'Mass Effect',
        tags: ['Species'],
        cpDelta: -8,
        description:
          'Ah, yes, a Turian. One of the avian like aliens from the world of Palaven, heard your kind were uplifted by the Salarians to deal with the Krogans and became the military arm of the Citadel. Be careful with human food, as your dextro-protein race makes it poisonous to you.',
      },
      {
        id: 'species-11',
        title: 'Salarian',
        universe: 'Mass Effect',
        tags: ['Species'],
        cpDelta: -8,
        description:
          'Hello, little froggy, what are you doing here? Hopefully you know wasting your valuable 40 years of life here is not optimal, right? As a Salarian you hail from the planet Sur’Kesh and are the second species to find and join the Citadel after the Asari. Your kind are noted for extremely fast metabolisms, which grant you increased speed in talking, speaking, and somewhat movement. This runs counter to the fact that it also means you only live 40 years and are notably frailer than other species. There are not a lot of females in your species, because your society decided to make it so only 10% of eggs laid by a female can be fertilized by a male. This does somewhat stop the same situation the Krogans caused by overpopulating.',
      },
      {
        id: 'species-12',
        title: 'Saiyan',
        universe: 'Dragon Ball',
        tags: ['Species'],
        cpDelta: -18,
        grantsTags: ['Saiyan'],
        description:
          'Warrior primate biology with ki mastery, adaptive combat growth, and a prehensile brown tail.',
      },
      {
        id: 'species-13',
        title: 'Namekian',
        universe: 'Dragon Ball',
        tags: ['Species'],
        cpDelta: -14,
        description:
          'Water-sustained physiology with limb regeneration, acute hearing, and mystical Dragon Clan potential.',
      },
      {
        id: 'species-14',
        title: 'Hollow',
        universe: 'Bleach',
        tags: ['Species'],
        cpDelta: -10,
        description:
          'Spectral mask, chest hollow-hole, and raw spiritual pressure shaped by lingering hunger.',
      },
      {
        id: 'species-15',
        title: 'Arrancar',
        universe: 'Bleach',
        tags: ['Species'],
        cpDelta: -16,
        description:
          'Shattered-mask form uniting humanoid agility with a sealed Zanpakuto release state.',
      },
      {
        id: 'species-16',
        title: 'Titan',
        universe: 'Attack on Titan',
        tags: ['Species'],
        cpDelta: -15,
        description:
          'Steam-venting regenerative shifter lineage able to manifest a towering colossal chassis.',
      },
      {
        id: 'species-17',
        title: 'Betazoid',
        universe: 'Star Trek',
        tags: ['Species'],
        cpDelta: -9,
        grantsTags: ['Betazoid'],
        description:
          'Pitch-black irises and innate telepathic/empathic perception of sentient minds around you.',
      },
      {
        id: 'species-18',
        title: "Twi'lek",
        universe: 'Star Wars',
        tags: ['Species'],
        cpDelta: -4,
        description:
          'Expressive twin lekku head-tails and striking Ryloth coloration adapted for hot or arid worlds.',
      },
      {
        id: 'species-19',
        title: "Na'vi",
        universe: 'Avatar',
        tags: ['Species'],
        cpDelta: -9,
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
        id: 'Devices-1',
        title: 'Dimeritium Collar & Shackle',
        universe: 'The Witcher',
        tags: ['Device', 'Wardrobe'],
        cpDelta: 10,
        description:
          'Heavy dimeritium bands lock around your neck and wrists, dampening all supernatural channeling while leaving skin cold to the touch.',
      },
      {
        id: 'Devices-2',
        title: 'Leashed Damane',
        universe: 'Wheel of Time',
        tags: ['Device', 'Wardrobe'],
        cpDelta: 14,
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
        id: 'Capture-1',
        title: 'Tracker Implant',
        universe: 'Universal',
        tags: ['Device'],
        cpDelta: 6,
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
        id: 'Clothing-Constraints-1',
        title: 'Silk Only',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 4,
        description:
          'Rough wool, denim, or Kevlar triggers fierce irritation; only fine silk may touch your skin.',
      },
      {
        id: 'Clothing-Constraints-2',
        title: 'No Pants Mandate',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 5,
        description:
          'Trousers and leggings refuse to stay fastened; you are restricted to skirts, tunics, robes, or dresses.',
      },
      {
        id: 'Clothing-Constraints-3',
        title: 'Colour of the Day',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 3,
        description:
          'Each dawn assigns an arbitrary colour mandate; wearing any other shade turns garments stiff and uncomfortable.',
      },
      {
        id: 'Clothing-Constraints-4',
        title: 'Pure White Attire',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 3,
        description:
          'All outfits bleach to stark ceremonial white, showing every drop of dust, rain, or ink.',
      },
      {
        id: 'Clothing-Constraints-5',
        title: 'Gloves Always',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 2,
        description:
          'Removing your gloves in public feels deeply improper and leaves your fingers trembling.',
      },
      {
        id: 'Clothing-Constraints-6',
        title: 'Long Sleeves Mandate',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 2,
        description:
          'Your forearms must remain covered at all times regardless of summer heat or physical labor.',
      },
      {
        id: 'Clothing-Constraints-7',
        title: 'No Pockets',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 3,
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
        id: 'Cages-Crates-1',
        title: 'Gilded Birdcage',
        universe: 'Universal',
        tags: ['Social', 'Device'],
        cpDelta: 6,
        description:
          'High-ranking patrons prefer housing you in ornate locked parlors or suspended conservatory cages rather than open quarters.',
      },
      {
        id: 'Cages-Crates-2',
        title: 'Transit Crate Protocol',
        universe: 'Universal',
        tags: ['Movement', 'Device'],
        cpDelta: 5,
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
        id: 'A-P-1',
        title: 'Demigod Scent',
        universe: 'Riordanverse',
        tags: ['Enemy'],
        cpDelta: 8,
        requires: ['Demigod'],
        description:
          'Your divine lineage emits an unmistakable aura that draws mythological monsters from miles around whenever you use technology or power.',
      },
      {
        id: 'A-P-2',
        title: 'Gland Flood',
        universe: 'Culture',
        tags: ['Physical'],
        cpDelta: 8,
        description:
          'Culture drug glands secrete an intoxicating aphrodisiac cocktail under acute stress, and the voluntary cutoff switch is stuck open.',
      },
      {
        id: 'A-P-3',
        title: 'Ambient Arousal Field',
        universe: 'Universal',
        tags: ['Enemy', 'Social'],
        cpDelta: 7,
        description:
          'An involuntary pheromone haze radiates outward in closed rooms, lowering inhibitions and sparking chaotic distractions.',
      },
      {
        id: 'A-P-4',
        title: 'Taste Trap',
        universe: 'Universal',
        tags: ['Social'],
        cpDelta: 6,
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
        id: 'Superhero-1',
        title: 'Nemesis Beacon',
        universe: 'Universal',
        tags: ['Enemy'],
        cpDelta: 10,
        description:
          'Every city you settle in rapidly breeds a theatrical supervillain personally obsessed with ruining your schedule.',
      },
      {
        id: 'Superhero-2',
        title: 'Magical Girl Transformation Sequence',
        universe: 'Universal',
        tags: ['Wardrobe', 'Social'],
        cpDelta: 4,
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
        id: 'Body-Modification-1',
        title: 'Cyborg',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: -10,
        grantsTags: ['Cyborg'],
        description:
          'Portions of your body become precision-engineered mechanical assemblies with upgradeable ports—your heart stays human while your nervous system gains machine speed.',
      },
      {
        id: 'Body-Modification-2',
        title: 'DLO (Detachable Modular Limbs)',
        universe: 'Universal',
        tags: ['Physical', 'Device'],
        cpDelta: 8,
        requires: ['Cyborg'],
        description:
          'Your limbs become robotic quick-release attachments operated by switch or vocal command; detached sockets end in sturdy suspension hooks for harmless restraint and easy reattachment.',
      },
      {
        id: 'Body-Modification-3',
        title: 'Joytoy Overhaul',
        universe: 'Cyberpunk 2077',
        tags: ['Physical', 'Social'],
        cpDelta: 10,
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
        id: 'Species-Quirks-1',
        title: 'Quarian Immune Compromise',
        universe: 'Mass Effect',
        tags: ['Physical'],
        cpDelta: 8,
        requires: ['Quarian'],
        description:
          'Your immune system reacts severely to foreign allergens and bacteria, requiring a sealed enviro-suit outside sterile habitats.',
      },
      {
        id: 'Species-Quirks-2',
        title: 'Sunlight Sensitivity',
        universe: 'Dungeons & Dragons',
        tags: ['Physical'],
        cpDelta: 6,
        requires: ['Drow'],
        description:
          'Direct daylight dazzles your eyes and drains precision until twilight or subterranean shadow returns.',
      },
      {
        id: 'Species-Quirks-3',
        title: 'Tail Weakness',
        universe: 'Dragon Ball',
        tags: ['Physical'],
        cpDelta: 5,
        requires: ['Saiyan'],
        description:
          'Grasping or squeezing your unconditioned tail instantaneously saps your strength and balance.',
      },
      {
        id: 'Species-Quirks-4',
        title: 'Unfiltered Empathy',
        universe: 'Star Trek',
        tags: ['Mental'],
        cpDelta: 7,
        requires: ['Betazoid'],
        description:
          'You cannot shut out intense emotional storms in crowded arenas or starships, risking sensory overload.',
      },
      {
        id: 'Species-Quirks-5',
        title: 'Pon Farr',
        universe: 'Star Trek',
        tags: ['Physical', 'Mental'],
        cpDelta: 6,
        requires: ['Vulcan'],
        description:
          'Periodic biochemical fever erodes Vulcan emotional control, demanding ritual resolution or isolation.',
      },
      {
        id: 'Species-Quirks-6',
        title: 'Ardat-Yakshi',
        universe: 'Mass Effect',
        tags: ['Mental', 'Physical'],
        cpDelta: 10,
        requires: ['Asari'],
        description:
          'You are not a typical Asari, but one of the Demons of the Night Winds who was born with a genetic condition in your nervous system.This causes you to kill anyone who you meld with as your own nervous system overwhelms theirs and causes hemorrhaging in their brain. But in exchange, each time you do it, you become smarter, stronger, and more powerful.This condition furthermore makes you sterile and is manifested through Asari having children with other Asari.',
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
        id: 'Costume-Transformation-1',
        title: 'Maid',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 4,
        description:
          'A crisp starched apron, ribboned headpiece, and tailored service uniform replace casual outfits whenever indoors.',
      },
      {
        id: 'Costume-Transformation-2',
        title: 'Bunny-Suit',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 5,
        description:
          'Satin strapless corset, starched cuffs, bow collar, and rabbit ears manifest as your default evening wear.',
      },
      {
        id: 'Costume-Transformation-3',
        title: 'Symbiote Suit',
        universe: 'Universal',
        tags: ['Wardrobe', 'Physical'],
        cpDelta: -8,
        grantsTags: ['Symbiote Suit'],
        description:
          'A living, shifting suit adapts to any environment and mends minor tears.',
      },
      {
        id: 'Costume-Transformation-4',
        title: 'Symbiotes: Klyntar',
        universe: 'Marvel',
        tags: ['Power'],
        cpDelta: -20,
        requires: ['Symbiote Suit'],
        description:
          'The Symbiotes, or Klyntars, are an inorganic, amorphous, and symbiotic species created from the Living Abyss at the dawn of the universe by the elder god of darkness, Knull. An incident that destabilized the symbiote hive-mind led to the Klyntars rebelling against their creator, ultimately imprisoning him within an artificial planet. They named both the planet and themselves "Klyntar," meaning "cage" in their language. Symbiotes are genderless beings that reproduce asexually, and while they lack individual names without a host, they differentiate themselves through unique emotional patterns. They feed on their host’s adrenaline and have a craving for phenethylamine, a chemical found in brains, which has led some symbiotes to consume the brains of other creatures. Fortunately, phenethylamine is also found in chocolate. When bonded with a host, Klyntars enhance their partner’s physical abilities and powers. They boost strength, durability, stamina, speed, agility, and can even provide a healing factor. For example, a normal human bonded with a symbiote could match or even surpass Spider-Man in strength. They also possess a range of other abilities, including ageless immortality, shapeshifting, mental communication with their host, reading the host’s memories, and controlling the host’s actions to some degree (although strong-willed hosts can resist and even reverse this control). Klyntars can provide survival in extreme environments like space or underwater and possess a danger sense. Their latent psychic abilities make them resistant to telepaths as well.You can choose which symbiote to bond with, whether it’s an established one like Venom or Sleeper, or even create your own. Rest assured, your symbiote will never betray you.',
      },
      {
        id: 'Costume-Transformation-5',
        title: 'Hungry Symbiote',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 7,
        requires: ['Symbiote Suit'],
        description:
          'Your living suit caloric intake is increased three fold.',
      },
      {
        id: 'Costume-Transformation-6',
        title: 'Symbiote Choke',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 5,
        requires: ['Symbiote Suit'],
        description:
          'Whenever the suit is Hungry, it’s tight around your neck.',
      },
      {
        id: 'Costume-Transformation-7',
        title: 'Battle Bikini',
        universe: 'Universal',
        tags: ['Wardrobe'],
        cpDelta: 6,
        description:
          'Any armor or you equip trims itself down to minimal while preserving full deflection.',
      },
    ],
  },
  {
    id: 'group-29',
    number: '29',
    title: 'Memory',
    subtitle: 'Reincarnated and ancestral Memories',
    chapter: 'Mind & Psyche',
    options: [
      {
        id: 'Memory-1',
        title: 'Past Life',
        universe: 'Universal',
        tags: ['Mental'],
        cpDelta: -8,
        description:
          'Your livd Past Life. You shall have all their memories and skills, you’ll be able to act just like they did.',
      },
    ],
  },
  {
    id: 'group-30',
    number: '30',
    title: 'System Interfaces',
    subtitle: 'Game-like systems',
    chapter: 'Fate & Systems',
    options: [
      {
        id: 'System-Interfaces-1',
        title: 'Status Window',
        universe: 'Universal',
        tags: ['System'],
        cpDelta: -30,
        description:
          'You gain access to a game-like system to manage your power(s). By default, you have access to a basic system that includes attributes and the ability to grow by gaining experience. You gain experience by completing quests or defeating enemies (does not need to involve killing them) and can increase your attributes by training. This power will interface with other abilities you choose. As you use them, they will grow in strength and will unlock new aspects. While your growth is not limited, the stronger an ability is the harder it will be to improve it.',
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
        description:
          'Once you have defeated Zion or any equivalent enemy in threat (not necessarily power) to whatever universe you’re in, any self-targeted drawbacks you have chosen will be removed. (Examples: Monologue, Trouble Magnet, etc.) This specifically targets the side effects, limitations, and other adverse consequences associated with the selected drawbacks. Certain drawbacks may require the achievement of specific goals for complete removal and will persist until accomplished (Examples: CUI Summer Camp, Endbringer Target, etc.). This perk will also activate after 25 years even if you don’t defeat Zion or an equivalent enemy. (Does not apply to drawbacks involving environmental changes or the acclimation drawback).',
      },
      {
        id: 'Drawbacks-Meta-2',
        title: 'Soft Acclimation Buffer',
        universe: 'Universal',
        tags: ['Meta Perk'],
        cpDelta: -10,
        description:
          'Grants a 30-day transition buffer upon arrival where sudden physiological or behavioral drawbacks ease in gradually instead of striking mid-ambush.',
      },
      {
        id: 'meta-item-fusion',
        title: 'Item Fusion',
        universe: 'Universal',
        tags: ['Meta Perk'],
        cpDelta: 0,
        description:
          'When selecting any Objects of Power of the same type, the resulting fused OoP inherits the combined attributes, strengths, and abilities of its constituent OoPs.',
      },
      {
        id: 'meta-hybrid',
        title: 'Hybrid',
        universe: 'Universal',
        tags: ['Meta Perk'],
        cpDelta: -6,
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
        requires: ['Hybrid'],
        maxRank: 8,
        description:
          'Each time you take this, you can select one more Race.',
      },
      {
        id: 'meta-multiversal-roots',
        title: 'Multiple Origins',
        universe: 'Universal',
        tags: ['Meta Perk'],
        cpDelta: -8,
        maxRank: 8,
        grantsTags: ['Multiple Origins'],
        description:
          'Allows you to select additional Franchise Origins beyond your primary origin. Each rank grants +1 additional Origin slot, combining their world archetypes and prerequisite tags.',
      },
    ],
  },
];

/* PERSISTED_EDITS_START -- Auto-written by the dev server when in-app edits change. Do not edit manually. */
export const PERSISTED_EDITS: PersistedEdits = {
  "entryOverrides": {
    "bene-gesserit": {
      "description": "TBD mmYYnn bjvghcxsxdfcgvtfcuvyigbubctrdbxdcfvbfc vb tyghnv"
    },
    "custom-opt-mxr6wm82-5pv5b": {
      "description": "etgb"
    },
    "custom-opt-mxr6munv-3y317": {
      "description": "zndg"
    },
    "custom-opt-mxr7kp7v-uk2lr": {
      "title": "Bene Gesserit 2",
      "universe": "Dune",
      "description": "v sslace",
      "createdAt": "2026-12-17T23:15:07.672Z",
      "updatedAt": "2026-12-17T23:15:07.672Z"
    },
    "custom-opt-mxr15ll7-cdg96": {
      "title": "Synth-Sleeve (Eclipse Phase)",
      "universe": "Eclipse Phase",
      "requires": [
        "Dollificed"
      ],
      "createdAt": "2026-12-17T23:27:43.236Z",
      "updatedAt": "2026-12-17T23:28:36.682Z"
    },
    "Objectification-3": {
      "requires": [
        "Dollificed"
      ],
      "createdAt": "2026-12-17T23:28:39.856Z",
      "updatedAt": "2026-12-17T23:28:39.856Z"
    },
    "custom-opt-mxs6yr32-rsc5t": {
      "universe": "Detroit: Become Human",
      "createdAt": "2026-12-17T23:29:53.240Z",
      "updatedAt": "2026-12-17T23:29:53.240Z"
    },
    "Objectification-2": {
      "title": "Host (Westworld)",
      "createdAt": "2026-12-17T23:32:29.444Z",
      "updatedAt": "2026-12-17T23:32:29.444Z"
    }
  },
  "customGroups": [
    {
      "id": "group-12-custom",
      "number": "12",
      "title": "Objectification",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Wardrobe & Restraint",
      "options": [
        {
          "id": "custom-opt-mxr15ll7-cdg96",
          "title": "jn nj vfdbbbs",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxs6vai0-5f97x",
          "title": "Android",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxs6vl54-av14f",
          "title": "Dollificed",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxs6x7ul-dhw9i",
          "title": "Porcelain Skin",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxs6xv98-res4q",
          "title": "Barcode (Neck Stamp)",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxs6y0un-ink1s",
          "title": "Doll's Smile",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxs6yefz-25qg4",
          "title": "Android Model (NieR: Automata)",
          "universe": "NieR: Automata",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "requires": [
            "Android"
          ],
          "isCustom": true
        },
        {
          "id": "custom-opt-mxs6yr32-rsc5t",
          "title": "Android (Detroit: Become Human)",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "requires": [
            "Detroit: Become Human"
          ],
          "isCustom": true
        },
        {
          "id": "custom-opt-mxs6zir2-y5nks",
          "title": "Self-Repair Cycle",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "You slowly repair minor damage while resting.",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-1-custom",
      "number": "01",
      "title": "Psychic",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Mind & Psyche",
      "options": [
        {
          "id": "custom-opt-mxr3epck-wlpbw",
          "title": "gwsvxf",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "bd",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxr6gfic-ozayz",
          "title": "bsrhned",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "bm djkewmn sbs",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxr6munv-3y317",
          "title": "hrsbh",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "ehhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxr6n3f3-0rs98",
          "title": "bsbs",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "bbbbbbbbbbbbbbe4444444444444444444444qqqqqqqqqqqqqq",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxr6wm82-5pv5b",
          "title": "hhhhh000000000000000000",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "0000000000000",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxr7kp7v-uk2lr",
          "title": "vvvvv",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "v",
          "isCustom": true
        }
      ],
      "isCustom": true
    }
  ],
  "customSectionEntries": [
    {
      "id": "custom-sec-mxsuy7yk-6dkb8",
      "section": "items",
      "title": "Apparel",
      "categoryLabel": "Wardrobe",
      "cpDelta": -10,
      "description": "n",
      "universe": "Universal",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxt8jqsg-9hx1x",
      "section": "powers",
      "title": "Unfindable by Others",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Dimension and Territory Powers",
      "requires": [
        "Create Your Own Demiplane"
      ],
      "isCustom": true
    },
    {
      "id": "custom-sec-mxth8b4o-a36h3",
      "section": "powers",
      "title": "Atomic Scanner",
      "categoryLabel": "Custom",
      "cpDelta": -15,
      "description": "The scanner allows you to create an accurate model of any object, down to the last atom, enabling you to study any discovered technology or artifacts.",
      "universe": "Universal",
      "category": "Objects of Power",
      "isCustom": true
    }
  ],
  "deletedIds": []
};
/* PERSISTED_EDITS_END */
