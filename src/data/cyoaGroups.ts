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
          'You receive the full conditioning of the Bene Gesserit sisterhood: prana-bindu muscle and nerve control, hyper-acute observation, truthsense, metabolic regulation, and mastery of the Voice. This training opens advanced Dune bloodline and intrigue options.',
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
          'Your eyes shift into large, faceted compound lenses granting nearly panoramic motion detection at the cost of softer distant focus and an unmistakably inhuman silhouette impossible to pass off with ordinary sunglasses.',
      },
      {
        id: 'Monster-Appearance-4',
        title: 'Cyclops Eye',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 6,
        description:
          'Your binocular eyes merge into a single prominent eye centered above the bridge of your nose. It sees sharply straight ahead, but narrows your depth perception and draws instant stares in any crowd.',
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
        title: 'Luminous Sigil',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'Whenever your pulse spikes from nerves, excitement, or embarrassment, your sigil casts a soft amber glow that shines faintly through thin fabrics and ruins attempts at staying unnoticed in dim rooms.',
      },
      {
        id: 'Humiliation-17',
        title: 'Resonant Pulse',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'Nearby magical wards, sensing charms, and enchanted trinkets gently vibrate whenever you walk past, drawing puzzled glances from mages and security checkpoints alike.',
      },
      {
        id: 'Humiliation-18',
        title: 'Chime Echo',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'Whenever someone successfully flatters you or catches you in a fib, your mark emits a faint crystalline chime audible to everyone within arm’s reach.',
      },
      {
        id: 'Humiliation-19',
        title: 'Blush Flare',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'Your enchantment exaggerates every spark of embarrassment, flushing your cheeks and ears bright crimson for a full minute and making poker faces nearly impossible.',
      },
      {
        id: 'Humiliation-20',
        title: 'Arcane Ink Drift',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'Fine swirling flourishes briefly creep out from beneath your collar or wrists whenever you cast magic, exert heavy effort, or break composure.',
      },
      {
        id: 'Humiliation-21',
        title: 'Mirror Reveal',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'Illusions and mundane disguises wobble around your mark when viewed in polished glass, silver mirrors, or clear still water.',
      },
      {
        id: 'Humiliation-22',
        title: 'Restless Posture',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'The sigil subtly nudges your stance into overly dramatic, theatric poses during formal introductions, stripping away your gravitas at the worst possible moments.',
      },
      {
        id: 'Humiliation-23',
        title: 'Warmth Tell',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'Your skin radiates unmistakable gentle heat whenever someone confronts you with an awkward secret, alerting perceptive rivals and thermal sensors alike.',
      },
      {
        id: 'Humiliation-24',
        title: 'Gilded Trace',
        universe: 'Universal',
        tags: ['Physical'],
        cpDelta: 4,
        requires: ['Womb Tattoo'],
        description:
          'You leave faint, harmless flecks of shimmering rune-dust on chairs, cushions, and doorways you linger near, making it trivially easy for trackers to confirm you were there.',
      },
      {
        id: 'Humiliation-25',
        title: 'Whispered Rumor',
        universe: 'Universal',
        tags: ['Social'],
        cpDelta: 1,
        requires: ['Womb Tattoo'],
        description:
          'Idle gossip about your glowing arcane mark spreads slightly faster than usual in taverns, courts, and social feeds, earning curious looks before you even introduce yourself.',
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
      "title": "Vault",
      "requires": [
        "Mind-Palace"
      ],
      "description": "Your memory acts as an immutable index. You can selectively seal specific memories behind vaults to render them completely undetectable, unlocking them at a preset trigger.",
      "cpDelta": -2,
      "createdAt": "2026-12-22T04:48:34.538Z",
      "updatedAt": "2026-12-22T04:50:25.456Z"
    },
    "custom-opt-mxr6wm82-5pv5b": {
      "description": "etgb"
    },
    "custom-opt-mxr6munv-3y317": {
      "description": "zndg"
    },
    "custom-opt-mxr7kp7v-uk2lr": {
      "title": "Psionic Firewall",
      "universe": "Dune",
      "primaryTag": "Mental",
      "description": "A conscious psionic security barrier wraps around your ego. Any attempt to read, alter, or influence your thoughts rebounds against an agonizing, blinding feedback shock that disorients the attacker.",
      "createdAt": "2026-12-17T23:15:07.672Z",
      "updatedAt": "2026-12-22T04:46:14.320Z"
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
      "description": "TBD",
      "createdAt": "2026-12-17T23:32:29.444Z",
      "updatedAt": "2026-12-21T10:18:58.091Z"
    },
    "custom-opt-mxu35jlf-d7b4z": {
      "description": "d",
      "createdAt": "2026-12-19T07:24:37.116Z",
      "updatedAt": "2026-12-19T07:28:34.694Z"
    },
    "custom-opt-mxu34lbh-hdg8o": {
      "description": "You are a positronic robot! To be perfectly precise, an humaniform robot.\nLike a Terminator, your mechanical internals are hidden by layers of biological material that give you the appearance of a human being, a disguise that has served other humaniforms well in their twenty thousand year campaign to guide the development of humanity. Of course, you are supposed to uphold the masquerade, but this shouldn't be difficulttoo hard with centuries worth of memories to guide you.",
      "createdAt": "2026-12-19T07:24:45.202Z",
      "updatedAt": "2026-12-19T07:24:45.202Z"
    },
    "Humiliation-16": {
      "title": "Unorthodox Orgasms",
      "requires": [],
      "description": "It is now possible for you to orgasm through unorthodox means, which in this case, manifests as the ability to instantly achieve orgasm by having your hair pulled or ass spanked (you choose which). You may take this twice to apply both.",
      "cpDelta": 3,
      "maxRank": 2,
      "rankLabels": [],
      "createdAt": "2026-12-19T13:46:09.681Z",
      "updatedAt": "2026-12-19T13:46:39.182Z"
    },
    "Humiliation-17": {
      "title": "Hidden Cameras",
      "requires": [],
      "description": "Whenever you have a lewd encounter, in many cases it will be photographed or recorded and leaked onto the internet. This won't happen all the time, but it will occur with disturbing frequency and often where it wouldn't make sense for a camera to have been present.\nThese recordings will often make their way into the hands of people who would use it against you, whether as blackmail, bad publicity, or simply posting it to the net for all to enjoy.",
      "cpDelta": 8,
      "createdAt": "2026-12-19T13:53:46.053Z",
      "updatedAt": "2026-12-19T13:54:24.545Z"
    },
    "Humiliation-18": {
      "title": "Hentai Physics",
      "requires": [],
      "description": "Your breasts wiggle, jiggle, and defy gravity. Have fun with it!~",
      "createdAt": "2026-12-20T02:08:19.493Z",
      "updatedAt": "2026-12-20T02:08:32.769Z"
    },
    "Humiliation-19": {
      "title": "Claimed",
      "description": "Sealed by your own lust, your eternal shame is marked on your breedable womb, displaying your allegiance to any who fuck you.",
      "createdAt": "2026-12-20T03:13:12.975Z",
      "updatedAt": "2026-12-20T03:13:20.654Z"
    },
    "Species-Quirks-1": {
      "description": "Your immune system is severely compromised by generations spent in sterile environments aboard the Migrant Fleet. Exposure to unfamiliar pathogens becomes extremely dangerous. Your environmental suit must remain properly maintained and sealed.",
      "createdAt": "2026-12-20T03:47:20.611Z",
      "updatedAt": "2026-12-20T03:47:20.611Z"
    },
    "custom-opt-mxx336hr-m5seo": {
      "maxRank": 5,
      "rankLabels": [],
      "createdAt": "2026-12-21T09:40:11.407Z",
      "updatedAt": "2026-12-21T09:40:11.407Z"
    },
    "custom-opt-mxx34u88-pyv0y": {
      "maxRank": 5,
      "rankLabels": [],
      "createdAt": "2026-12-21T09:41:24.007Z",
      "updatedAt": "2026-12-21T09:41:24.007Z"
    },
    "Humiliation-20": {
      "title": "Pupil",
      "description": "The bearer is able to see peoples' sensitivity, erogenous zones, and arousal like a sexual map of their body when they look at them. This can be toggled on and off.",
      "cpDelta": 1,
      "createdAt": "2026-12-21T09:49:36.883Z",
      "updatedAt": "2026-12-21T09:49:49.820Z"
    },
    "Humiliation-21": {
      "title": "Sensitive Hair",
      "description": "The bearer becomes able to feel positive and pleasurable sensations from their hair, while painful ones are muted (cutting does not hurt, etc). Their hair will also grow a foot per month.",
      "createdAt": "2026-12-21T09:50:13.315Z",
      "updatedAt": "2026-12-21T10:07:46.664Z"
    },
    "Humiliation-22": {
      "title": "Naughty Ledger",
      "description": "Every rule you break is logged in a glowing tattoo on your inner thigh. The more entries, the more authority figures feel compelled to \"correct\" you. You cannot hide the list.",
      "createdAt": "2026-12-21T10:15:35.775Z",
      "updatedAt": "2026-12-21T13:01:43.423Z"
    },
    "Humiliation-23": {
      "title": "Counting Womb Rune",
      "description": "TBD",
      "createdAt": "2026-12-21T10:15:49.168Z",
      "updatedAt": "2026-12-22T01:11:32.107Z"
    },
    "Humiliation-24": {
      "title": "Counting Womb Rune",
      "description": "TBD",
      "createdAt": "2026-12-21T10:15:58.379Z",
      "updatedAt": "2026-12-22T01:17:44.772Z"
    },
    "Humiliation-25": {
      "title": "TBD",
      "description": "TBD",
      "createdAt": "2026-12-21T10:16:08.150Z",
      "updatedAt": "2026-12-21T10:16:12.174Z"
    },
    "Feminisation-1": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:16:27.736Z",
      "updatedAt": "2026-12-21T10:16:27.736Z"
    },
    "Feminisation-2": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:16:31.059Z",
      "updatedAt": "2026-12-21T10:16:31.059Z"
    },
    "Feminisation-3": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:16:34.006Z",
      "updatedAt": "2026-12-21T10:16:34.006Z"
    },
    "Feminisation-6": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:16:44.901Z",
      "updatedAt": "2026-12-21T10:16:44.901Z"
    },
    "Feminisation-5": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:16:53.995Z",
      "updatedAt": "2026-12-21T10:16:53.995Z"
    },
    "Feminisation-4": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:16:55.584Z",
      "updatedAt": "2026-12-21T10:16:55.584Z"
    },
    "Feminisation-7": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:17:11.660Z",
      "updatedAt": "2026-12-21T10:17:11.660Z"
    },
    "Feminisation-8": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:17:13.856Z",
      "updatedAt": "2026-12-21T10:17:13.856Z"
    },
    "Feminisation-9": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:17:17.574Z",
      "updatedAt": "2026-12-21T10:17:17.574Z"
    },
    "Transformation-3": {
      "title": "Threshold Event: Pokegirl",
      "description": "TBD",
      "createdAt": "2026-12-21T10:17:37.168Z",
      "updatedAt": "2026-12-22T01:54:57.589Z"
    },
    "Transformation-2": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:17:42.047Z",
      "updatedAt": "2026-12-21T10:17:42.047Z"
    },
    "Romance-1": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:17:49.619Z",
      "updatedAt": "2026-12-21T10:17:49.619Z"
    },
    "Romance-2": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:17:51.014Z",
      "updatedAt": "2026-12-21T10:17:51.014Z"
    },
    "Pet-Play-1": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:18:06.057Z",
      "updatedAt": "2026-12-21T10:18:06.057Z"
    },
    "Mind-Control-3": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:18:26.056Z",
      "updatedAt": "2026-12-21T10:18:26.056Z"
    },
    "Mind-Control-2": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:18:33.170Z",
      "updatedAt": "2026-12-21T10:18:33.170Z"
    },
    "Mind-Control-1": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:18:40.562Z",
      "updatedAt": "2026-12-21T10:18:40.562Z"
    },
    "Objectification-1": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:18:50.307Z",
      "updatedAt": "2026-12-21T10:18:50.307Z"
    },
    "Light-Bondage-1": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:19:51.196Z",
      "updatedAt": "2026-12-21T10:19:51.196Z"
    },
    "Light-Bondage-2": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:20:07.996Z",
      "updatedAt": "2026-12-21T10:20:07.996Z"
    },
    "Light-Bondage-3": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:20:13.517Z",
      "updatedAt": "2026-12-21T10:20:13.517Z"
    },
    "Light-Bondage-4": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:20:21.254Z",
      "updatedAt": "2026-12-21T10:20:21.254Z"
    },
    "Light-Bondage-5": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:20:24.463Z",
      "updatedAt": "2026-12-21T10:20:24.463Z"
    },
    "downcast-eyes": {
      "description": "You physically cannot meet the eyes of a superior, looking only at their chest or the floor.",
      "createdAt": "2026-12-21T10:20:46.788Z",
      "updatedAt": "2026-12-21T13:17:29.350Z"
    },
    "Power-Systems-1": {
      "title": "TBD",
      "description": "TBD",
      "createdAt": "2026-12-21T10:21:02.406Z",
      "updatedAt": "2026-12-21T10:21:04.486Z"
    },
    "Power-Systems-2": {
      "title": "TBD",
      "description": "TBD",
      "createdAt": "2026-12-21T10:21:10.123Z",
      "updatedAt": "2026-12-21T10:21:15.689Z"
    },
    "Power-Systems-3": {
      "title": "TBD",
      "createdAt": "2026-12-21T10:21:11.965Z",
      "updatedAt": "2026-12-21T10:21:11.965Z"
    },
    "species-1": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:21:24.442Z",
      "updatedAt": "2026-12-21T10:21:24.442Z"
    },
    "species-2": {
      "description": "You become a Demon. Your appearance changes in some way (Demons are very varied so the change is unpredictable, though it will always use your current body type and preferences as its base).",
      "createdAt": "2026-12-21T10:21:27.445Z",
      "updatedAt": "2026-12-21T12:28:54.679Z"
    },
    "species-4": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:21:33.065Z",
      "updatedAt": "2026-12-21T10:21:33.065Z"
    },
    "species-5": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:21:35.495Z",
      "updatedAt": "2026-12-21T10:21:35.495Z"
    },
    "species-6": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:21:37.901Z",
      "updatedAt": "2026-12-21T10:21:37.901Z"
    },
    "species-7": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:21:45.078Z",
      "updatedAt": "2026-12-21T10:21:45.078Z"
    },
    "species-12": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:21:50.736Z",
      "updatedAt": "2026-12-21T10:21:50.736Z"
    },
    "species-13": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:21:55.203Z",
      "updatedAt": "2026-12-21T10:21:55.203Z"
    },
    "species-14": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:21:56.371Z",
      "updatedAt": "2026-12-21T10:21:56.371Z"
    },
    "species-15": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:21:59.005Z",
      "updatedAt": "2026-12-21T10:21:59.005Z"
    },
    "species-16": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:22:04.460Z",
      "updatedAt": "2026-12-21T10:22:04.460Z"
    },
    "species-18": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:22:09.424Z",
      "updatedAt": "2026-12-21T10:22:09.424Z"
    },
    "species-17": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:22:11.431Z",
      "updatedAt": "2026-12-21T10:22:11.431Z"
    },
    "species-19": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:22:13.875Z",
      "updatedAt": "2026-12-21T10:22:13.875Z"
    },
    "Devices-1": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:22:23.446Z",
      "updatedAt": "2026-12-21T10:22:23.446Z"
    },
    "Devices-2": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:22:25.203Z",
      "updatedAt": "2026-12-21T10:22:25.203Z"
    },
    "Capture-1": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:22:34.669Z",
      "updatedAt": "2026-12-21T10:22:34.669Z"
    },
    "Clothing-Constraints-1": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:22:43.190Z",
      "updatedAt": "2026-12-21T10:22:43.190Z"
    },
    "Clothing-Constraints-2": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:22:45.724Z",
      "updatedAt": "2026-12-21T10:22:45.724Z"
    },
    "Clothing-Constraints-3": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:22:51.219Z",
      "updatedAt": "2026-12-21T10:22:51.219Z"
    },
    "Clothing-Constraints-7": {
      "description": "Every garment you put on has its pockets vanishes outright.",
      "createdAt": "2026-12-21T10:23:23.280Z",
      "updatedAt": "2026-12-21T10:23:23.280Z"
    },
    "Clothing-Constraints-4": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:23:29.996Z",
      "updatedAt": "2026-12-21T10:23:29.996Z"
    },
    "Clothing-Constraints-5": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:23:33.075Z",
      "updatedAt": "2026-12-21T10:23:33.075Z"
    },
    "Clothing-Constraints-6": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:23:34.392Z",
      "updatedAt": "2026-12-21T10:23:34.392Z"
    },
    "Cages-Crates-1": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:23:41.140Z",
      "updatedAt": "2026-12-21T10:23:41.140Z"
    },
    "Cages-Crates-2": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:23:42.541Z",
      "updatedAt": "2026-12-21T10:23:42.541Z"
    },
    "A-P-2": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:23:57.966Z",
      "updatedAt": "2026-12-21T10:23:57.966Z"
    },
    "A-P-3": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:24:02.369Z",
      "updatedAt": "2026-12-21T10:24:02.369Z"
    },
    "Superhero-2": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:24:24.496Z",
      "updatedAt": "2026-12-21T10:24:24.496Z"
    },
    "Body-Modification-3": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:24:36.114Z",
      "updatedAt": "2026-12-21T10:24:36.114Z"
    },
    "Costume-Transformation-1": {
      "description": "TBD",
      "createdAt": "2026-12-21T10:25:14.673Z",
      "updatedAt": "2026-12-21T10:25:14.673Z"
    },
    "custom-opt-mxy0fbzf-73som": {
      "requires": [
        "Memory-1"
      ],
      "createdAt": "2026-12-22T01:13:20.335Z",
      "updatedAt": "2026-12-22T01:13:20.335Z"
    },
    "custom-opt-mxy0qr0e-9jtfj": {
      "description": "It is VERY sensitive. Not just sexually as it being squeezed sends waves of pain and pleasure through the body making it so they cannot fight back. If cut off it will grow back in a week, and cutting off is VERY painful",
      "createdAt": "2026-12-22T01:23:06.047Z",
      "updatedAt": "2026-12-22T01:23:06.047Z"
    },
    "custom-opt-mxy1vl21-7f5v2": {
      "description": "Any skirt, robe, or tunic you wear shortens upward by an inch each hour.",
      "cpDelta": 3,
      "createdAt": "2026-12-22T01:54:02.854Z",
      "updatedAt": "2026-12-22T01:54:06.098Z"
    },
    "custom-opt-mxy1xrdv-0byob": {
      "requires": [
        "Kitsune"
      ],
      "cpDelta": -1,
      "maxRank": 8,
      "rankLabels": [],
      "createdAt": "2026-12-22T01:55:37.970Z",
      "updatedAt": "2026-12-22T01:56:40.623Z"
    },
    "custom-opt-mxy1xgv2-fwj8g": {
      "cpDelta": -7,
      "createdAt": "2026-12-22T01:56:27.978Z",
      "updatedAt": "2026-12-22T01:56:32.949Z"
    },
    "custom-opt-mxy242zw-vp4t5": {
      "cpDelta": 5,
      "createdAt": "2026-12-22T02:00:39.826Z",
      "updatedAt": "2026-12-22T02:00:39.826Z"
    },
    "custom-opt-mxr3epck-wlpbw": {
      "title": "Telemetry Senses",
      "primaryTag": "Mental",
      "description": "You perceive your surroundings through a 360-degree sphere of psychic awareness. You can sense living nervous systems, structural stress points, and concealed objects through solid walls up to fifty yards away.",
      "cpDelta": -14,
      "createdAt": "2026-12-22T04:45:16.021Z",
      "updatedAt": "2026-12-22T04:46:40.528Z"
    },
    "mind-palace": {
      "description": "Your mind is a palace you have absolute control over; you are immune to all Mental abilities, and you can freely control your own mind, possess enhanced thought speed and perfect memory. In addition, you learn things much faster than the average person and can freely change your own mental scape.",
      "createdAt": "2026-12-22T04:48:19.859Z",
      "updatedAt": "2026-12-22T04:48:19.859Z"
    },
    "custom-opt-mxy20jah-gfj6l": {
      "description": "Wearing any type of underwear will be impossible for you, so you'll have to live without it.",
      "createdAt": "2026-12-22T04:58:07.890Z",
      "updatedAt": "2026-12-22T04:58:07.890Z"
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
        },
        {
          "id": "custom-opt-mxu34lbh-hdg8o",
          "title": "Humaniform Robot",
          "universe": "Foundation",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxu35jlf-d7b4z",
          "title": "Spacer (Foundation)",
          "universe": "Foundation",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxu3j5ne-74dsh",
          "title": "Protomolecule Hybrid (The Expanse)",
          "universe": "The Expanse",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxuh5zjm-2wa9b",
          "title": "Quick Hacked: Orgasm Lock",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 8,
          "description": "You start out hacked! Until you hunt down and kill the hacker responsible, you will not be able to orgasm, ejaculate, cream, and so on. You can still get aroused and feel sexual pleasure, but you'll always end up frustrated.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxv0ok20-zu2ti",
          "title": "Built-In Vibrators",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 5,
          "description": "No, the buzzing isn't my phone...",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxxb1drc-q3vm4",
          "title": "Firewall",
          "universe": "Universal",
          "tags": [],
          "cpDelta": -8,
          "description": "Your mind is protected from unauthorized mental intrusions, hacking, or unauthorized command overrides.",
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
    },
    {
      "id": "group-15-custom",
      "number": "15",
      "title": "Light Bondage",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Wardrobe & Restraint",
      "options": [
        {
          "id": "custom-opt-mxugv9e5-plgtw",
          "title": "Rope Bunny",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 15,
          "description": "Ropes. Wires. Strings. Cables. It doesn't matter what it is, if it's vaguely rope like, you are a magnet for it. You'll find yourself tied or tangled up much more often, often at the mercy of nearby people. If someone brings out a rope, you are pretty much guaranteed to find yourself bound within minutes.",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "custom-group-mxuiki3t-c7gfu",
      "number": "32",
      "title": "Starting Condition",
      "subtitle": "User-authored compendium chapter",
      "chapter": "Fate & Systems",
      "options": [
        {
          "id": "custom-opt-mxuirgjx-v4zqv",
          "title": "Basement",
          "universe": "Universal",
          "tags": [
            "Enemy"
          ],
          "cpDelta": 7,
          "description": "You awoke absolutely naked and covered in some kind of goop in a basement of unknown building, there is up to 5 people with you in the same condition.",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-11-custom",
      "number": "11",
      "title": "Mind Control",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Mind & Psyche",
      "options": [
        {
          "id": "custom-opt-mxv0cfm2-20a1l",
          "title": "Deviant Dreams",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 6,
          "description": "Your dreams provide no shelter from corruption, and are filled with hyper-realistic sexual fantasies.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy0ugk2-rh0u5",
          "title": "EVE Chip (Taimanin)",
          "universe": "Taimanin",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy1l4ec-paw4g",
          "title": "Wandering Hands",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "You begin idly pleasuring yourself when unoccupied, as your hands can't seem to stay away from your sensitive areas.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy1mdqp-dl38y",
          "title": "The Brat Urge",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-16-custom",
      "number": "16",
      "title": "Body Horror & Quirks",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Form & Species",
      "options": [
        {
          "id": "custom-opt-mxv0fo13-ncqrf",
          "title": "Suck Slut",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 4,
          "description": "Your mouth becomes an erogenous zone, allowing you to cum from sucking cocks.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxv0nx27-49lzr",
          "title": "Liquid Lust",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "Your saliva and sexual fluids carry a powerful aphrodisiac. You are not immune to its effects.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy124dq-7htl6",
          "title": "Unusual Diet",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-7-custom",
      "number": "07",
      "title": "Feminisation",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Mind & Psyche",
      "options": [
        {
          "id": "custom-opt-mxv14ywk-smilf",
          "title": "Hourglass",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "Your breasts, butt, and hips enlarge in proportion to one another, dramatically sexualizing your body. This can result in unrealistically large breasts.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxv162gy-w3aht",
          "title": "Beauty",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "Your lips become plumper and softer, and subtle changes to your eyes and nose give you a more outwardly feminine appearance.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxv16bg9-ofiae",
          "title": "Hair",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "Your hair grows longer, taking on a lustrous sheen and a soft, silky texture.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxv17eod-aapwt",
          "title": "Hair",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "Each day At whim, the color and style of your hair may also change, becoming curly, straight, wavy, or fringed.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxx9bjsk-q48qf",
          "title": "Nails Are Art",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 3,
          "description": "Your nails are always perfectly done, ranging from cute to elegant depending on your personality",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-5-custom",
      "number": "05",
      "title": "Teleportation & Portal Mishaps",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Fate & Systems",
      "options": [
        {
          "id": "custom-opt-mxv7rqgu-56n9l",
          "title": "Tentacle Lure",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 8,
          "description": "Wherever you go they will find you. Are you in the forest, watch out for vines. Are you in the ocean? It'll come from the water. Are you in the sky with nothing around you? A wormhole will open up and it will come out of there. You're not safe no matter where you go.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy1uzxa-fpaz2",
          "title": "Arrival Announcement",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-19-custom",
      "number": "19",
      "title": "Species Transformation",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Form & Species",
      "options": [
        {
          "id": "custom-opt-mxvgimtx-j0sdq",
          "title": "Viltrumite Hybrid (Invincible)",
          "universe": "Invincible",
          "tags": [],
          "cpDelta": -25,
          "description": "Your DNA is infused with Viltrumite DNA, granting you a physiology composed of Smart Atoms, which infuses you with super strength, super speed, super durability, flight, and hyper-evolved bodily processes such that you can hold your breath for extended periods of time. You are immune to all diseases short of something made specifically to affect a Viltrumite, have regeneration capable of healing pretty much anything as long as no more than a third of your brain or heart is destroyed, become stronger by pushing your limits, and have sufficient longevity to live for thousands of years. Your genetics become extremely dominant, capable of mixing with almost any species and creating a viable hybrid. Unfortunately, this comes with a weakness to certain sonic frequencies.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy22d9m-djj8o",
          "title": "Eldar / Aeldari (Warhammer 40K)",
          "universe": "Warhammer 40K",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-20-custom",
      "number": "20",
      "title": "Devices",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Wardrobe & Restraint",
      "options": [
        {
          "id": "custom-opt-mxvgjo5v-78b2w",
          "title": "Rada'Han Collar (Sword of Truth)",
          "universe": "Sword of Truth",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxx99h7c-96kz0",
          "title": "Choker",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 2,
          "description": "You always wear a choker, no matter what.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxxxqt9z-hxw6h",
          "title": "Boned By The Oath Rod (The Wheel of Time)",
          "universe": "The Wheel of Time",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-17-custom",
      "number": "17",
      "title": "Ownership & Servitude",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Wardrobe & Restraint",
      "options": [
        {
          "id": "custom-opt-mxx0vmiz-apa3i",
          "title": "Perfect Slave",
          "universe": "Universal",
          "tags": [],
          "cpDelta": -3,
          "description": "Willingness is great, but another key to being the perfect slave is ability. While you may not start off with any knowledge or skills, you find that you are able to learn things related to serving your master about ten times faster than normal.\nWhether getting accustomed to your master’s quirks or picking up the skills, you also find that you have zero problems remembering or keeping track of all of it.\nThis is further aided by a precognitive intuition of your master’s wants and needs that allows you to at least get a headstart on fulfilling them where you can’t have them ready and waiting in time.",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-26-custom",
      "number": "26",
      "title": "Body Modification",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Form & Species",
      "options": [
        {
          "id": "custom-opt-mxx2sz36-27ga8",
          "title": "Everlasting",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 5,
          "description": "Your orgasms will now continue for as long as your partner keeps stimulating you. This applies to any form of sex with a partner, in or out of a hole.\n\nThe intensity of your orgasm will rise and fall along with the strength of their stimulation.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxx3266l-4z14q",
          "title": "Top Loal",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 3,
          "description": "Your cum is enhanced, making it stay  hot for hours and fresh indefinitely, including its fertility. It will also fully dissipate after 24 hours unless on or in a body, leaving no stain or residue.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxx336hr-m5seo",
          "title": "Tenfold",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 4,
          "description": "The stimulation your erogenous zones receive is doubled. Can be taken up to five times, each doubling the amount of stimulation (2x, 4x, 8x, 16x, 32x). At its maximum, the slightest touch will be a wave of pleasure and sex will be mind melting without a counter-balance.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxx34u88-pyv0y",
          "title": "Vast Depths",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 3,
          "description": "Your threshold for reaching orgasm is doubled, making it take more stimulation to cum. Can be taken up to five times, each doubling the amount of stimulation needed (2x, 4x, 8x, 16x, 32x).",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxx931t0-khtce",
          "title": "No Breaks Needed",
          "universe": "Universal",
          "tags": [],
          "cpDelta": -1,
          "description": "Your body is built for sex: no matter how much you fuck, you will never feel sore, tired, thirsty or hungry. Only the good feelings remain",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "custom-group-mxx4vqyc-j4bd",
      "number": "33",
      "title": "Social",
      "subtitle": "Custom chapter section.",
      "chapter": "Fate & Systems",
      "options": [
        {
          "id": "custom-opt-mxx4we7q-gsc2j",
          "title": "Secret Keeper",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "The noble families are no strangers to keeping secrets, Some very dire. Whether by practice, passed down knowledge or luck; Your secrets tend to remain secret unless you choose to reveal them. One determined enough and with enough effort may be able to uncover your secrets but it will be much harder than it would otherwise.",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-3-custom",
      "number": "03",
      "title": "Wardrobe Malfunction",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Wardrobe & Restraint",
      "options": [
        {
          "id": "custom-opt-mxx9a59a-15dgj",
          "title": "Mask On",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "You always wear a face mask covering your mouth and nose",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxx9an93-ocvqa",
          "title": "Masked and Plugged",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "If you put on a mask, a dildo materializes in your mouth, of the perfect length and girth to fill your mouth and throat without choking you, while hiding perfectly under the mask.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy1vl21-7f5v2",
          "title": "Creeping Hemline",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-2-custom",
      "number": "02",
      "title": "Monster Appearance",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Form & Species",
      "options": [
        {
          "id": "custom-opt-mxxxulfx-7erg2",
          "title": "Shinigami Eye Deal (Death Note)",
          "universe": "Death Note",
          "tags": [],
          "cpDelta": 2,
          "description": "You can see anyone's name and lifespan",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy242zw-vp4t5",
          "title": "Hooves",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy24aet-vloc6",
          "title": "Antennae",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 3,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy24j7h-6k75n",
          "title": "Heart Pupils",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-29-custom",
      "number": "29",
      "title": "Memory",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Mind & Psyche",
      "options": [
        {
          "id": "custom-opt-mxy0fbzf-73som",
          "title": "Trained Prostitute",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-30-custom",
      "number": "30",
      "title": "System Interfaces",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Fate & Systems",
      "options": [
        {
          "id": "custom-opt-mxy0msx2-bppii",
          "title": "Class Change: Lewd",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "custom-group-mxy0pb8j-l74h",
      "number": "34",
      "title": "Weakness Based",
      "subtitle": "Custom chapter section.",
      "chapter": "Fate & Systems",
      "options": [
        {
          "id": "custom-opt-mxy0pnr4-kq0ql",
          "title": "Racial Weakness",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy0q4e8-g1bfc",
          "title": "Tentacle Target",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy0q6oq-74deo",
          "title": "Bondage Weakness",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy0qotc-wlj5b",
          "title": "Slime Weakness",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy0qr0e-9jtfj",
          "title": "Tail Weakness",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-22-custom",
      "number": "22",
      "title": "Clothing Constraints",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Wardrobe & Restraint",
      "options": [
        {
          "id": "custom-opt-mxy1jqf0-jiz0a",
          "title": "Succubus Tailoring",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "Any clothing you wear is transformed, becoming incredibly lewd and revealing. These often leave your breasts, pussy, or both exposed. The hornier you are when you get dressed, the kinkier your outfit will become; more extreme costumes may include nipple or genital piercings or even objects inserted into your orifices that you cannot remove on your own.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy20jah-gfj6l",
          "title": "Commando",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "custom-group-mxy1ppaq-dkwe",
      "number": "35",
      "title": "The Rules",
      "subtitle": "Custom chapter section.",
      "chapter": "Fate & Systems",
      "options": [
        {
          "id": "custom-opt-mxy1pwpc-r856r",
          "title": "Sir/Ma'am",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy1zuor-40x1n",
          "title": "Permission to Cum",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-8-custom",
      "number": "08",
      "title": "Transformation",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Form & Species",
      "options": [
        {
          "id": "custom-opt-mxy1xa51-efzgh",
          "title": "Gargoyle",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy1xgv2-fwj8g",
          "title": "Kitsune",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxy1xrdv-0byob",
          "title": "Kitsune Tails",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-9-custom",
      "number": "09",
      "title": "Romance",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Fate & Systems",
      "options": [
        {
          "id": "custom-opt-mxy1zk1n-pjlye",
          "title": "Romantic Appeal",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-13-custom",
      "number": "13",
      "title": "Encasement",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Wardrobe & Restraint",
      "options": [
        {
          "id": "custom-opt-mxy21gz1-hhm67",
          "title": "Phylactery",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "You are bound to a certain physical object, place, or person. This can be in the form of a haunting, making a lair, or else wise. In return this physical thing becomes your Soul Jar, you cannot die until this place is destroyed, although you are allowed to travel indefinitely beyond its boundaries as long as you return at least once a year.",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-21-custom",
      "number": "21",
      "title": "Capture",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Fate & Systems",
      "options": [
        {
          "id": "custom-opt-mxy22s6v-sjdua",
          "title": "Pokeball (Pokegirl World Project)",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-24-custom",
      "number": "24",
      "title": "Aphrodisiacs & Pheromones",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Form & Species",
      "options": [
        {
          "id": "custom-opt-mxy2344v-aeg8w",
          "title": "Aphrodite's Lipstick",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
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
    },
    {
      "id": "custom-sec-mxu36tbl-us5ii",
      "section": "powers",
      "title": "The Prime Radiant (Foundation)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "originalTitle": "The Prime Radiant",
      "universe": "Foundation",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu38d0n-i8m04",
      "section": "powers",
      "title": "Encyclopedia Galactica (Complete) (Foundation)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Foundation",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu4mt1r-fenon",
      "section": "powers",
      "title": "Dragon Egg (A Song of Ice and Fire)",
      "categoryLabel": "Custom",
      "cpDelta": 7,
      "description": "",
      "universe": "A Song of Ice and Fire",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu4t39j-m70vt",
      "section": "powers",
      "title": "Jump Ship (Foundation)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Foundation",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu53nj8-p1vr8",
      "section": "powers",
      "title": "Dungeon Core Entity",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Species and Genetics Powers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu55fx7-rubpl",
      "section": "powers",
      "title": "Dungeon Core (Blue Core: by InadvisablyCompelled)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Species and Genetics Powers",
      "requires": [
        "Dungeon Core Entity"
      ],
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu5e35i-0c2ws",
      "section": "powers",
      "title": "Chakram of Light (Xena: Warrior Princess)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Xena: Warrior Princess",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu5eu9t-tyy6t",
      "section": "powers",
      "title": "Chakram of Light (Xena: Warrior Princess)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu5p5xx-mp8dg",
      "section": "powers",
      "title": "Horn of Valere (The Wheel of Time)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "The Wheel of Time",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu5rch4-b5tr9",
      "section": "powers",
      "title": "Daylight Ring (The Vampire Diaries)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "The Vampire Diaries",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu5swg1-9gbt1",
      "section": "powers",
      "title": "Book of the Beast (Chilling Adventures of Sabrina)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Chilling Adventures of Sabrina",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu5uugh-iancv",
      "section": "powers",
      "title": "The Book of Fae (Lost Girl)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Lost Girl",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu5vn7n-ce0rl",
      "section": "powers",
      "title": "Pandora's Box (Chilling Adventures of Sabrina)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Chilling Adventures of Sabrina",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu670w7-gv41e",
      "section": "powers",
      "title": "Book of Shadows (Charmed)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Charmed",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu67ob3-zit9w",
      "section": "powers",
      "title": "Book of the Dead (The Mummy)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "The Mummy",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu684if-oi5a8",
      "section": "powers",
      "title": "Neuralyzer (Men in Black)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Men in Black",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu6ad10-qsyrr",
      "section": "powers",
      "title": "Witchblade Gauntlet (Witchblade)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Witchblade",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu6fatl-qd6jx",
      "section": "powers",
      "title": "Ring Station (The Expanse)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "The Expanse",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu6fsrl-9rkck",
      "section": "powers",
      "title": "Ambrosia (Xena: Warrior Princess)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Xena: Warrior Princess",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu6lf7q-peuua",
      "section": "powers",
      "title": "Hōgyoku (Bleach)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Bleach",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu6war5-nt6gq",
      "section": "powers",
      "title": "Identity Disc (Tron)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Tron",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu6z7sj-3ko77",
      "section": "powers",
      "title": "Portal Gun (Rick and Morty)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Rick and Morty",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu6zkir-krfap",
      "section": "powers",
      "title": "Meeseeks Box (Rick and Morty)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Rick and Morty",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu81sbv-1pd5g",
      "section": "powers",
      "title": "Book of the Vishanti (Marvel Comics)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Marvel Comics",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu82a23-nylkj",
      "section": "powers",
      "title": "Casket of Ancient Winters (Marvel Comics)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "originalTitle": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu82jb5-wqnq3",
      "section": "powers",
      "title": "Cosmic Cube (Marvel Comics)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "originalTitle": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu82nz3-jehpc",
      "section": "powers",
      "title": "Crimson Gem of Cyttorak (Marvel Comics)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "originalTitle": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu82t1r-gg5mc",
      "section": "powers",
      "title": "Darkhold (Marvel Comics)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "originalTitle": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu82xcg-2yl8y",
      "section": "powers",
      "title": "Eye of Agamotto (Marvel Comics)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "originalTitle": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu831tj-hzoij",
      "section": "powers",
      "title": "M'Kraan Crystal (Marvel Comics)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "originalTitle": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu857l1-o4jx6",
      "section": "powers",
      "title": "Mandarin's Rings (Marvel Comics)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "originalTitle": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu859jl-5wjwj",
      "section": "powers",
      "title": "Nega-Bands (Marvel Comics)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "originalTitle": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu85b89-giwu6",
      "section": "powers",
      "title": "(Marvel Comics)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Marvel Comics",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu85d3m-syrhm",
      "section": "powers",
      "title": "(Marvel Comics)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Marvel Comics",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu8aqvs-9uwb6",
      "section": "powers",
      "title": "A'dam (The Wheel of Time)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "The Wheel of Time",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu8at2d-gpv9m",
      "section": "powers",
      "title": "Domination Band (The Wheel of Time)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "originalTitle": "(The Wheel of Time)",
      "universe": "The Wheel of Time",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu8auvx-0zjf0",
      "section": "powers",
      "title": "Crystal Throne (The Wheel of Time)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "originalTitle": "(The Wheel of Time)",
      "universe": "The Wheel of Time",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu8awsn-b4rpe",
      "section": "powers",
      "title": "The Oath Rod (The Wheel of Time)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "originalTitle": "(The Wheel of Time)",
      "universe": "Universal",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu8ayoh-hn9h3",
      "section": "powers",
      "title": "Chair of Remorse (The Wheel of Time)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "originalTitle": "(The Wheel of Time)",
      "universe": "Universal",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu8dih1-a381s",
      "section": "powers",
      "title": "Tri Arches (The Wheel of Time)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "originalTitle": "(The Wheel of Time)",
      "universe": "Universal",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu8dki6-dwxr5",
      "section": "powers",
      "title": "Callandor (The Wheel of Time)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "originalTitle": "(The Wheel of Time)",
      "universe": "Universal",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu8dmc4-ce2hh",
      "section": "powers",
      "title": "(The Wheel of Time)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuco6zx-svplw",
      "section": "setting",
      "title": "Stellaris",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Sci-Fi",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuconw0-pjto0",
      "section": "setting",
      "title": "Renegade Immortal",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucosyx-q9ych",
      "section": "setting",
      "title": "Blue Core",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucoy6y-kiken",
      "section": "setting",
      "title": "Tree of Aeons",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucp2x2-1r2pg",
      "section": "setting",
      "title": "Reverend Insanity",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucp7o6-asny5",
      "section": "setting",
      "title": "Gate: Thus the JSDF Fought There!",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucqgyo-hbf74",
      "section": "setting",
      "title": "Dark Matter (2015 TV series)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucqn9g-0a8iw",
      "section": "setting",
      "title": "Andromeda",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucqs04-9s91a",
      "section": "setting",
      "title": "Babylon 5",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucqyag-w6crf",
      "section": "setting",
      "title": "Xeelee Sequence",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucrq1n-j7jif",
      "section": "setting",
      "title": "The Testament of Sister New Devil / Shinmai Maou no Testament",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucs36z-tu3kf",
      "section": "setting",
      "title": "High School DxD",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucs7qd-8n3n8",
      "section": "setting",
      "title": "Dyson Sphere Program",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucsbwp-fw0us",
      "section": "setting",
      "title": "Factorio",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucsh21-sy9q2",
      "section": "setting",
      "title": "Subnautica",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucslwc-1yd2e",
      "section": "setting",
      "title": "EVE Online",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucsqlu-mb0oq",
      "section": "setting",
      "title": "Homeworld",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucswvt-ugr2y",
      "section": "setting",
      "title": "Supreme Commander",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuct26l-752qh",
      "section": "setting",
      "title": "Command & Conquer",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuct7b5-c0i8s",
      "section": "setting",
      "title": "How to Train Your Dragon",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuctc94-mtoaf",
      "section": "setting",
      "title": "Trollhunters / Tales of Arcadia",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucth5p-b184n",
      "section": "setting",
      "title": "Sailor Moon",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuctlwy-j7tjk",
      "section": "setting",
      "title": "Magical Girl Lyrical Nanoha",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuctqyn-9vlmr",
      "section": "setting",
      "title": "Symphogear",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuctvet-tq81i",
      "section": "setting",
      "title": "Lord of the Mysteries",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucu0ga-r9q0e",
      "section": "setting",
      "title": "Azarinth Healer",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucu53i-7zj1j",
      "section": "setting",
      "title": "Defiance of the Fall",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucujhi-4sus5",
      "section": "setting",
      "title": "Death March to the Parallel World Rhapsody",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucuqb2-7hco9",
      "section": "setting",
      "title": "In Another World with My Smartphone",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucuv4e-iuxf4",
      "section": "setting",
      "title": "Log Horizon",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucuzzd-n0iri",
      "section": "setting",
      "title": "No Game No Life",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucv4qc-bfd2u",
      "section": "setting",
      "title": "Saga of Tanya the Evil",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucv987-2ceb1",
      "section": "setting",
      "title": "That Time I Got Reincarnated as a Slime",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucve5c-09hw8",
      "section": "setting",
      "title": "Overlord",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucvjmk-ix68d",
      "section": "setting",
      "title": "American Horror Stories",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucvonh-loqup",
      "section": "setting",
      "title": "Xena: Warrior Princess",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucvvgd-fyk0l",
      "section": "setting",
      "title": "Terminator",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucw02e-jx2to",
      "section": "setting",
      "title": "The Walking Dead",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucw5wx-5y74b",
      "section": "setting",
      "title": "For All Mankind",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucwabp-p8rch",
      "section": "setting",
      "title": "Killjoys",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucwfbn-xupfx",
      "section": "setting",
      "title": "Wool / Silo",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucwjwf-fq7v3",
      "section": "setting",
      "title": "The War of the Worlds",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucwvta-zbqpw",
      "section": "setting",
      "title": "Discovery of Witches",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucx2o3-fc9tr",
      "section": "setting",
      "title": "Starship Troopers",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucx7jy-9wtkb",
      "section": "setting",
      "title": "The Expanse",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucxccj-dufxo",
      "section": "setting",
      "title": "Project Hail Mary",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucxj5x-po1ey",
      "section": "setting",
      "title": "Independence Day",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucxp6s-gsp3s",
      "section": "setting",
      "title": "Planet of the Apes",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucxvjq-c32kb",
      "section": "setting",
      "title": "The Dresden Files",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuettch-u2rqe",
      "section": "setting",
      "title": "Futanaries",
      "categoryLabel": "Custom",
      "cpDelta": -1,
      "description": "Introduces natural futanaries and their sub-variants as a third gender. They make up about 10% of the world population, with the split being 10/50/40 for futanaries/females/males.",
      "universe": "Universal",
      "category": "Biology & Species Modifiers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuew45e-9znm8",
      "section": "setting",
      "title": "Kaiju Attacks",
      "categoryLabel": "Custom",
      "cpDelta": 8,
      "description": "Across the globe, giant monsters will attack people and cities. These monsters can range in size from as large as a bus, to as large as a 40 story building (though the larger they are, the less often they appear. A godzilla level kaiju only happens once every 3 years while the smallest kaijus will appear at least once a week).",
      "universe": "Universal",
      "category": "Event & History Modifiers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxug29oe-j3je0",
      "section": "setting",
      "title": "Monsters Unleashed",
      "categoryLabel": "Custom",
      "cpDelta": 20,
      "description": "",
      "universe": "Universal",
      "category": "Event & History Modifiers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxug2ezj-mu7ip",
      "section": "setting",
      "title": "Monstergirls Unleashed",
      "categoryLabel": "Custom",
      "cpDelta": 15,
      "description": "",
      "universe": "Universal",
      "category": "Event & History Modifiers",
      "requires": [
        "Monsters Unleashed"
      ],
      "isCustom": true
    },
    {
      "id": "custom-sec-mxugac2v-ahex8",
      "section": "setting",
      "title": "Dungeons",
      "categoryLabel": "Custom",
      "cpDelta": 5,
      "description": "A hundred dungeon cores have manifested in the world, each seeking their master. Once a master is found, the core merges with them and burrows deep underground, beginning the construction of a dungeon. The power of these cores varies, influenced by the master's talents and vision. Once the dungeon is complete, its doors open to the denizens of the world. Each filled with monsters, puzzles, and loot.",
      "universe": "Universal",
      "category": "Event & History Modifiers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuhysuo-ax2c6",
      "section": "powers",
      "title": "Taimanin Suit (Taimanin)",
      "categoryLabel": "Custom",
      "cpDelta": -5,
      "description": "An advanced high-tech suit utilized by Taimanin fueled by technology and ancient Taimanin arts. They are deceptively resilient to damage from ballistic and energy weapons, and are ideal for remaining silent during a mission. However they become quite fragile while the users are out of Taima Particles. Be warry of counterfit models that have... side effects...",
      "universe": "Taimanin",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuq4yxu-3wxe1",
      "section": "setting",
      "title": "Lewd Dungeons",
      "categoryLabel": "Custom",
      "cpDelta": 6,
      "description": "Exploring dungeons can be dangerous in new ways thanks to this, instead of being impaled on a spike trap now a dildo might rise from the floor and impale your ass, poison gas might be replaced with aphrodisiac and acid traps will just dissolve clothes.",
      "universe": "Universal",
      "category": "Event & History Modifiers",
      "requires": [
        "Dungeons"
      ],
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuq5wcz-sqw42",
      "section": "setting",
      "title": "Lewd Animals",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Biology & Species Modifiers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuq5z65-w3jb3",
      "section": "setting",
      "title": "Lewd Plants",
      "categoryLabel": "Custom",
      "cpDelta": 3,
      "description": "Plants aren't inferior to monsters in any way - some of them grow special tentacle vines or emit arousing pollen, so they often fill girls with their sticky seed too! There is still a difference though - they are more of an ambush and cannot stalk their prey.",
      "universe": "Universal",
      "category": "Biology & Species Modifiers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuq67hw-ubu1y",
      "section": "setting",
      "title": "Lewd Monsters",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Biology & Species Modifiers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv4z637-ky83v",
      "section": "setting",
      "title": "Continuum (TV series)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv50giv-x3vld",
      "section": "powers",
      "title": "CPS Suit (Continuum)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "CPS Suithave multiple advanced technological features including:\nAdvanced computer processing capabilities with built-in viewscreens\nBulletproof armor\nColor changing camouflage\nDisplays of images, letters, numbers, and numerals\nDossiers of personnel information on targets\nElectric charge generator that functions as a taser system\nElectric shock generator\nElectromagnetic generator\nElectromagnetic offensive and defensive systems\nElectromagnetic pulse that interferes with electrical devices\nEnergy shield\nEnhanced speed\nEnhanced strength\nFingerprint sensor\nFireproof armor\nForce field generator\nForensic data processing and computing\nHighly repulsive gauss field that can deflect bullets\nInvisibility\nLinked to the Cellular Memory Review\nMagnetic field generator\nSadTech mark 4 polymeric nano-composite body armor\nSelf-repair mechanism\nTouchscreen smart phone\nVideo display for screen displays, typing, and wireless transmissions\nWireless frequency generator that manipulates electronic devices such as ATMs, automobiles, and security cameras",
      "universe": "Continuum",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv55198-duxnp",
      "section": "powers",
      "title": "Thaumonomicon (Minecraft: Thaumcraft)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Minecraft",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv55w0m-cckcq",
      "section": "powers",
      "title": "Transmutation Tablet (Minecraft: ProjectE)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "ProjectE",
      "originalTitle": "Transmutation Tablet",
      "universe": "Minecraft",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv58oyp-9eyci",
      "section": "powers",
      "title": "Angel Ring (Minecraft: Extra Utilities 2)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "originalTitle": "Angel Ring (Extra Utilities 2)",
      "universe": "Minecraft",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv58ux6-uocqo",
      "section": "powers",
      "title": "Deep Dark Portal (Minecraft: Extra Utilities 2)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "originalTitle": "Deep Dark Portal (Extra Utilities 2)",
      "universe": "Minecraft",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5b09r-xhfdv",
      "section": "powers",
      "title": "Agiel (The Sword of Truth)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "The Sword of Truth",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5c7ig-1yt1s",
      "section": "powers",
      "title": "Intelligent Device (Magical Girl Lyrical Nanoha)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Magical Girl Lyrical Nanoha",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5e9ei-r5fw6",
      "section": "powers",
      "title": "TARDIS (Doctor Who)",
      "categoryLabel": "Custom",
      "cpDelta": -40,
      "description": "",
      "universe": "Doctor Who",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5ejyv-7o2ze",
      "section": "powers",
      "title": "Sonic Screwdriver (Doctor Who)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Doctor Who",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5eqjx-er0uy",
      "section": "powers",
      "title": "Psychic Paper (Doctor Who)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Doctor Who",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5esbt-xrgvv",
      "section": "powers",
      "title": "Pandorica (Doctor Who)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Doctor Who",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5f6is-qr3ss",
      "section": "powers",
      "title": "Leviathan Bioship (Farscape)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Farscape",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5fegb-wcz59",
      "section": "powers",
      "title": "Capital Ship (EVE Online)",
      "categoryLabel": "Custom",
      "cpDelta": -18,
      "description": "",
      "universe": "EVE Online",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5g3vp-5hsmz",
      "section": "powers",
      "title": "Apocalypse-Class Titan (EVE Online)",
      "categoryLabel": "Custom",
      "cpDelta": -25,
      "description": "",
      "universe": "EVE Online",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5hfzq-k1udc",
      "section": "powers",
      "title": "The Lexx (Lexx)",
      "categoryLabel": "Custom",
      "cpDelta": 3,
      "description": "",
      "universe": "Lexx",
      "category": "Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8nbv3-sn8j1",
      "section": "powers",
      "title": "Perpetual (Warhammer: 40k)",
      "categoryLabel": "Custom",
      "cpDelta": -15,
      "description": "You are a Perpetual, a form of mutant possessing immortality hypothesized to be the next evolution of humanity.\n\nYour body is ageless and utterly immortal, able to recover from any injury given enough time. Lop off one of your limbs and it'd simply sprout anew. Dissolve you in acid, and you'd spring out from the steaming froth in moments. Not even complete atomization would put an end to you, as your atoms would simply put themselves back together again.\n\nHowever, while your body may be immortal, your soul is not. Its annihilation would spell doom for you just as it would for any other person.",
      "universe": "Universal",
      "category": "Species and Genetics Powers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8o7hk-da9jo",
      "section": "powers",
      "title": "Navigator (Warhammer: 40k)",
      "categoryLabel": "Custom",
      "cpDelta": -20,
      "description": "You are now a psyker, and not just any psyker, but a Navigator. No one knows when or how your kind came to be, but the mutations that define you have made Navigators one of the most dangerous and invaluable tools of the Imperium.\n\nAside from the superficial changes to your physique, like sharp claws, teeth, and pale color of your skin, you've also grown a third eye on your forehead, known as the Warp Eye. This eye makes you resistant to the Warp's harrowing side effects, ensuring the stability of your mind and soul, and enables you to pierce the veil between the Materium and the Immaterium, between reality and the nightmarish realms beyond.\n\nThrough this eye, your psychic powers differ from others, as they are the result of your innate connection to the Warp and the legacy of your genes. You would see the Warp like none can see it, and be able to guide yourself and others through this dimension with such accuracy that it's like you're treading the back of your hand.\n\nYou will inherently know all the techniques cultivated by the Navis Nobilite over thousands of years, even before the empire had a name. From reading the threads of souls as if you were reading an open book, to unraveling those threads and destroying the soul completely; to exposing your eye to a mortal mind and bleeding them into the Warp, sapping their sanity; to making their skin boil and combusting them from the inside with a single gaze. You can pull entire starships into the Warp, dooming them to an eternity of hell, and bend Warp time with real time, essentially granting you minute precognition and localized time control, among many other abilities. You may not be able to psychically lift mountains, but you can easily topple titans by crushing them from the inside out.\n\nYour life expectancy exceeds 600 years, and the older you become, the more potent and devastating your powers grow. The durability of your Warp Eye increases as well, until it crystallizes into a dark orb so resilient that it can withstand even atomization without a scratch. As long as your third eye remains intact, your body can fully reform and regenerate from it.",
      "universe": "Universal",
      "category": "Species and Genetics Powers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8om44-r78rz",
      "section": "powers",
      "title": "Aeldari (Warhammer: 40k)",
      "categoryLabel": "Custom",
      "cpDelta": -15,
      "description": "You gain the physiology of an Eldar, better known as the Aeldari. With a lifespan of a few thousand years, untouched by illness, imperfection of old age, or disease. Although they may superficially resemble humans—primarily differing in their unusually sharp ears and generally taller stature—the comparison is limited to outward appearance. Beyond that, their biology, mentality, and even their very souls are entirely alien.\n\nYour body moves with supernatural grace and speed, appearing as a blur to those who cannot keep up. Your mind operates at a pace that far surpasses that of most human geniuses, rendering them seemingly uneducated by comparison. Additionally, your strength exceeds that of the average human; it would take an augmented human to match your level of power. You could effortlessly push your hand through a human's chest to crush their heart.\n\nAll Aeldari are psykers to some degree, being stronger than a human of the same psyker type. Even an untrained Aeldari could read the thoughts of a living being from a glance, while those with a modicum of training or experience could manipulate or crush the minds or weapons of foes with a simple glance. While you do not possess training, you do know how to go about making wraithbone.\n\nAeldari experience everything to a greater degree than humans; this can lead to them floating to the extremes of life. Do try not to birth a Chaos God in your new realm.",
      "universe": "Universal",
      "category": "Species and Genetics Powers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8ps5f-h2tma",
      "section": "powers",
      "title": "Oni (Re:Zero)",
      "categoryLabel": "Custom",
      "cpDelta": -10,
      "description": "You are an Oni. Outwardly, you look no different, but you can enter your Oni form, manifesting a pair of horns. In this state, your physical capabilities greatly surpass humans, capable of killing monsters with your bare fist. You also passively absorb ambient Mana, boosting both your physique and magic. Do be careful, as there is a chance of your going berserk.",
      "universe": "Universal",
      "category": "Species and Genetics Powers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8r0kr-p6d0r",
      "section": "powers",
      "title": "Queen of Blades (StarCraft)",
      "categoryLabel": "Custom",
      "cpDelta": -15,
      "description": "You are now the equal of the Queen of Blades herself, Sarah Kerrigan. You are durable enough to endure tank shells and barely flinch, strong enough to fling those same tanks around like toys, and fast enough to dodge being shot at by those tanks in the first place, and cross a battlefield in seconds. Additionally, you have a fantastic regeneration ability, being able to heal in seconds from almost anything, though this can be overwhelmed if enough damage is taken in a short amount of time. Finally, you also possess a pair of organic blades that are sharp enough to cut through almost anything.\n\nBut it's not just your body that has been enhanced. You are now a psychic of incredible power. You can make yourself invisible, have telepathy so powerful it takes effort to not read someone's surface thoughts, telekinesis strong enough to lift tanks and crumple them easily, and at the upper level, create city sized psionic storms that rip apart anything within them at the molecular level.\n\nFinally, you have the most important ability the Zerg possess. Your body is in a constant state of evolution, always making small adjustments to make itself stronger and more efficient, making you more resistant to things that harm you, and occasional mutations to give you new and useful abilities. This is a relatively slow process but you can massively improve your ability to evolve by consuming the biological essence of others. By doing this, you can not only evolve faster, but can also incorporate useful traits your prey possesses.\n\nYou can choose whether you have the biological armor or still appear human, a form that's between the two, or simply shapeshift it on and off at will.",
      "universe": "StarCraft",
      "category": "Species and Genetics Powers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8s6a6-94w7d",
      "section": "powers",
      "title": "Vampire (Tensura)",
      "categoryLabel": "Custom",
      "cpDelta": -20,
      "description": "",
      "universe": "That Time I Got Reincarnated as a Slime",
      "category": "Species and Genetics Powers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8smbd-29jn1",
      "section": "powers",
      "title": "Slime (Tensura)",
      "categoryLabel": "Custom",
      "cpDelta": -10,
      "description": "",
      "universe": "Universal",
      "category": "Species and Genetics Powers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8t0qx-p1e7h",
      "section": "powers",
      "title": "Enlightened (Tensura)",
      "categoryLabel": "Custom",
      "cpDelta": -15,
      "description": "",
      "universe": "Universal",
      "category": "Species and Genetics Powers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8tgr9-z22l8",
      "section": "powers",
      "title": "Greater Daemon (Tensura)",
      "categoryLabel": "Custom",
      "cpDelta": -20,
      "description": "",
      "universe": "Universal",
      "category": "Species and Genetics Powers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8tpll-q9jsf",
      "section": "powers",
      "title": "Dragonoid (Tensura)",
      "categoryLabel": "Custom",
      "cpDelta": -30,
      "description": "",
      "universe": "Universal",
      "category": "Species and Genetics Powers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8xe2i-niq05",
      "section": "powers",
      "title": "Demon (Sousou no Frieren)",
      "categoryLabel": "Custom",
      "cpDelta": -10,
      "description": "",
      "universe": "Universal",
      "category": "Species and Genetics Powers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8xygf-ge85s",
      "section": "powers",
      "title": "Amazon (DC Comics)",
      "categoryLabel": "Custom",
      "cpDelta": -15,
      "description": "You’ve been blessed by the Olympian Gods, being reborn as an Amazon. This bestows you with several abilities, starting with superhuman strength, durability, speed, agility, stamina, and reflexes.\n\nYou can fly, along with your senses and healing factor also being enhanced. This allows you to recover from mild to moderate injuries within seconds, as well as achieve self sustenance and immortality.\n\nUnlike other Amazons, you have full access to these powers even when outside of Themyscira.\n\nYou have the potential to match or even surpass the physical and fighting prowess of Princess Diana, as well as the combat knowledge from all styles of Amazon martial arts, all forms of weaponry on Themyscira, and proficiency in horseback riding.\n\nFinally, you have an increased affinity for learning and wielding magic.",
      "universe": "DC Comics",
      "category": "Species and Genetics Powers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwounq0-8qve2",
      "section": "setting",
      "title": "Against the Gods",
      "categoryLabel": "Custom",
      "cpDelta": 20,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwowmbd-kksj4",
      "section": "setting",
      "title": "Aliens vs Predator",
      "categoryLabel": "Custom",
      "cpDelta": 10,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwoxbs5-ebyfu",
      "section": "setting",
      "title": "Assassin’s Creed",
      "categoryLabel": "Custom",
      "cpDelta": 12,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwoy4zl-3wfpw",
      "section": "setting",
      "title": "Battletech",
      "categoryLabel": "Custom",
      "cpDelta": 13,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwoyhlh-yjok8",
      "section": "setting",
      "title": "Ben 10",
      "categoryLabel": "Custom",
      "cpDelta": 30,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwozmp2-oax20",
      "section": "setting",
      "title": "Bioshock",
      "categoryLabel": "Custom",
      "cpDelta": 15,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwozs9l-qy47l",
      "section": "setting",
      "title": "Bleach",
      "categoryLabel": "Custom",
      "cpDelta": 40,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwozwgl-jce0n",
      "section": "setting",
      "title": "Bloodborne",
      "categoryLabel": "Custom",
      "cpDelta": 20,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp17gc-lexm0",
      "section": "setting",
      "title": "Bofuri",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp1qm6-mtord",
      "section": "setting",
      "title": "Buffy The Vampire Slayer",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp1xq9-m1rgc",
      "section": "setting",
      "title": "Chainsaw Man",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp2y41-hrlnh",
      "section": "setting",
      "title": "Code Geass",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp397a-j5mb9",
      "section": "setting",
      "title": "Command and Conquer",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp3b0g-62aiq",
      "section": "setting",
      "title": "Cthulhu Mythos",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp6na7-r7i89",
      "section": "setting",
      "title": "Danny Phantom",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp709j-vqv5w",
      "section": "setting",
      "title": "Dead Space",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp7iuy-omcgu",
      "section": "setting",
      "title": "Demon Slayer",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp7oks-5hfmf",
      "section": "setting",
      "title": "Destiny",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp990b-6lrut",
      "section": "setting",
      "title": "Evangelion",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp9fek-g8suv",
      "section": "setting",
      "title": "Fairy Tail",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp9qkb-0rib0",
      "section": "setting",
      "title": "Fallout",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpa10p-4xv3s",
      "section": "setting",
      "title": "Familiar of Zero",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpalnl-3xpvs",
      "section": "setting",
      "title": "Frieren: Beyond Journey's End",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpbw1v-wrdg8",
      "section": "setting",
      "title": "Fullmetal Alchemist: Brotherhood",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpc7jq-deby2",
      "section": "setting",
      "title": "Gate: Thus the JSDF Fought There",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpcx3z-m378f",
      "section": "setting",
      "title": "Gundam",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpetft-jf4wf",
      "section": "setting",
      "title": "Highschool DxD",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpfnao-gw162",
      "section": "setting",
      "title": "Hyperdimension Neptunia",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwph35z-n0mil",
      "section": "setting",
      "title": "Infinite Dendrogram",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwphfsj-o4pzz",
      "section": "setting",
      "title": "Inheritance Cycle",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpig7r-uaiis",
      "section": "setting",
      "title": "KonoSuba",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpkxfn-ic51j",
      "section": "setting",
      "title": "Minecraft",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwplkcq-viuxx",
      "section": "setting",
      "title": "Mob Psycho 100",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpm232-c4lvr",
      "section": "setting",
      "title": "Muv Luv",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpm70v-uvnml",
      "section": "setting",
      "title": "Murder Drones",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpnwvo-61ppn",
      "section": "setting",
      "title": "Nier Automata",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwppdzo-jtudk",
      "section": "setting",
      "title": "One-Punch Man",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpqc6z-d4b95",
      "section": "setting",
      "title": "Pacific Rim",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpqugq-7otaf",
      "section": "setting",
      "title": "Percy Jackson and the Olympians",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwprgkd-ljf2u",
      "section": "setting",
      "title": "Problem Children Are Coming From Another World",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwps0tb-23bf3",
      "section": "setting",
      "title": "Raildex",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpsurv-f4va6",
      "section": "setting",
      "title": "Ranma 1/2",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwptf3b-jsmfm",
      "section": "setting",
      "title": "Re:Zero",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwptwhu-gecn6",
      "section": "setting",
      "title": "Resident Evil",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpu12m-occfb",
      "section": "setting",
      "title": "Revelation Space",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpub1t-ejk89",
      "section": "setting",
      "title": "Rick and Morty",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwputfv-dz43p",
      "section": "setting",
      "title": "Rimworld",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpv6nc-rb3ka",
      "section": "setting",
      "title": "Robocop",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpvaxt-21v3h",
      "section": "setting",
      "title": "RWBY",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpw05w-0162y",
      "section": "setting",
      "title": "Sailor Moon",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpw9y1-ctyvl",
      "section": "setting",
      "title": "Saint Seiya",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpxn03-4p2nw",
      "section": "setting",
      "title": "Shadowrun",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpyndr-bjx70",
      "section": "setting",
      "title": "Starcraft",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwq0nq8-hr3c8",
      "section": "setting",
      "title": "Terraria",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwq1cqt-y9rnb",
      "section": "setting",
      "title": "The Chronicles of Narnia",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwq4p1e-qf8pn",
      "section": "setting",
      "title": "Warframe",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwq5tot-954ig",
      "section": "setting",
      "title": "XCOM",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwq6wj6-l6w62",
      "section": "setting",
      "title": "Youjo Senki",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Franchise Universe",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxcel7d-9oyuq",
      "section": "powers",
      "title": "Spartan-II Augmentation",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Physical Powers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxdv3mr-nmi6c",
      "section": "powers",
      "title": "Supersuit (Empowered)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Empowered",
      "category": "Wearable Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyfmns-i6lj1",
      "section": "powers",
      "title": "Gantz Suit (Gantz)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Gantz",
      "category": "Wearable Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxygkmv-npj1h",
      "section": "powers",
      "title": "Bible Black Grimoire (Bible Black)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Bible Black",
      "category": "Book Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyhg0j-2q3n7",
      "section": "powers",
      "title": "Nanosuit (Crysis)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Crysis",
      "category": "Wearable Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxymr6s-awbor",
      "section": "powers",
      "title": "Pactio (Negimam)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Negimam",
      "category": "Magic and Mystic Powers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyvghh-8pgyr",
      "section": "setting",
      "title": "Paranormal Happenings",
      "categoryLabel": "Custom",
      "cpDelta": 10,
      "description": "",
      "universe": "Universal",
      "category": "World & Reality Modifiers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyvw7b-iuyyy",
      "section": "setting",
      "title": "Paranormal Perverts",
      "categoryLabel": "Custom",
      "cpDelta": 5,
      "description": "",
      "universe": "Universal",
      "category": "World & Reality Modifiers",
      "requires": [
        "Paranormal Happenings"
      ],
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxywbaf-hov8p",
      "section": "setting",
      "title": "Ghosts Everywhere",
      "categoryLabel": "Custom",
      "cpDelta": 8,
      "description": "",
      "universe": "Universal",
      "category": "World & Reality Modifiers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxywjlt-ll8gh",
      "section": "setting",
      "title": "Demons On Earth",
      "categoryLabel": "Custom",
      "cpDelta": 16,
      "description": "",
      "universe": "Universal",
      "category": "World & Reality Modifiers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxywshw-155pr",
      "section": "setting",
      "title": "Gods Walk the Earth",
      "categoryLabel": "Custom",
      "cpDelta": 20,
      "description": "",
      "universe": "Universal",
      "category": "World & Reality Modifiers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyx4qp-jpcru",
      "section": "setting",
      "title": "Pantheon Wars",
      "categoryLabel": "Custom",
      "cpDelta": 20,
      "description": "",
      "universe": "Universal",
      "category": "World & Reality Modifiers",
      "requires": [
        "Gods Walk the Earth"
      ],
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyxp7g-huiak",
      "section": "setting",
      "title": "Fae Courts Active",
      "categoryLabel": "Custom",
      "cpDelta": 12,
      "description": "",
      "universe": "Universal",
      "category": "World & Reality Modifiers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyyh8i-3d0bm",
      "section": "setting",
      "title": "Goblin Hordes Everywhere",
      "categoryLabel": "Custom",
      "cpDelta": 15,
      "description": "",
      "universe": "Universal",
      "category": "Character & Organization",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyymjq-m4j0t",
      "section": "setting",
      "title": "Dark Elf Underdark",
      "categoryLabel": "Custom",
      "cpDelta": 12,
      "description": "",
      "universe": "Universal",
      "category": "Character & Organization",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyyr92-qrnp3",
      "section": "setting",
      "title": "Beastman Tribes",
      "categoryLabel": "Custom",
      "cpDelta": 8,
      "description": "",
      "universe": "Universal",
      "category": "Character & Organization",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy0atmp-jqqih",
      "section": "setting",
      "title": "Ero Witch Cult",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Character & Organization",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy0iuux-6s9rd",
      "section": "powers",
      "title": "Portal Fleshlight",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Magical Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy16jwg-s496d",
      "section": "powers",
      "title": "Pseudo-Servant",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Spiritual and Divine Powers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy16qcq-9rjhe",
      "section": "powers",
      "title": "Demi-Servant",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "Spiritual and Divine Powers",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1effr-wa6w7",
      "section": "powers",
      "title": "Bridle",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "custom-oop-sec-mxy1dzho-w9ls",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1eldw-c1261",
      "section": "powers",
      "title": "Blinders",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "custom-oop-sec-mxy1dzho-w9ls",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1enqx-fcs75",
      "section": "powers",
      "title": "Plume",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "custom-oop-sec-mxy1dzho-w9ls",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1exz5-8o7h9",
      "section": "powers",
      "title": "Pony Mask",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "custom-oop-sec-mxy1dzho-w9ls",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1fzmq-3xvkx",
      "section": "powers",
      "title": "Ball Gag",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "custom-oop-sec-mxy1fqhy-nzv7",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1g4bg-mnd5c",
      "section": "powers",
      "title": "Bit Gag",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "custom-oop-sec-mxy1fqhy-nzv7",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1g6hn-i825u",
      "section": "powers",
      "title": "Dildo Gag",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "custom-oop-sec-mxy1fqhy-nzv7",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1gf2b-dpp6s",
      "section": "powers",
      "title": "Ring Gag",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "custom-oop-sec-mxy1fqhy-nzv7",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1gjuz-iq0l5",
      "section": "powers",
      "title": "Inflatable Gag",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "custom-oop-sec-mxy1fqhy-nzv7",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1gm6c-rfz9d",
      "section": "powers",
      "title": "Spider Gag",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "custom-oop-sec-mxy1fqhy-nzv7",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1h2tu-d08ux",
      "section": "powers",
      "title": "Spider Gag",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "custom-oop-sec-mxy1fqhy-nzv7",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1h4lp-jma4u",
      "section": "powers",
      "title": "Panel Gag",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "custom-oop-sec-mxy1fqhy-nzv7",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1i6lg-rejpw",
      "section": "powers",
      "title": "Wanton Whip",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "An ethereal whip that can only be seen by spiritually-sensitive creatures. If the whip strikes a person, it conjures one magical garment and forcibly equips it to the target's body. These garments are primarily bondage gear and fetishwear, and taking repeated hits from the whip will quickly result in being restrained and exposed in a humiliating costume. Any obstructing clothing disappears when an item is summoned. \nThe summoned equipment includes, but is not limited to, gags, shackles, fetters, arm/leg binders, spreader bars, corsets, piercings, blindfolds, anal/vaginal plugs, harnesses, collars, and leashes. The clothing summoned by this spell cannot be removed by mundane means and must be magically dispelled or destroyed. When an item is removed, any clothing that disappeared during its summoning will reappear.",
      "universe": "Universal",
      "category": "Weapon Objects of Power",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1nql2-jm4li",
      "section": "powers",
      "title": "Rein Attachments",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "custom-oop-sec-mxy1dzho-w9ls",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1nz2n-ea1ck",
      "section": "powers",
      "title": "Carts & Carriages",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Universal",
      "category": "custom-oop-sec-mxy1dzho-w9ls",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxyixqnu-etgmr",
      "section": "powers",
      "title": "Asgardian (Marvel)",
      "categoryLabel": "Custom",
      "cpDelta": 0,
      "description": "",
      "universe": "Marvel",
      "category": "Species and Genetics Powers",
      "isCustom": true
    }
  ],
  "deletedIds": []
};
/* PERSISTED_EDITS_END */
