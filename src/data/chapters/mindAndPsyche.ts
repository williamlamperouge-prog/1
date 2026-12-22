import type { CyoaGroup } from '../../types/cyoa';

/** Hand-authored groups for the "Mind & Psyche" chapter. */
export const MIND_AND_PSYCHE_GROUPS: CyoaGroup[] = [
  {
    "id": "group-1",
    "number": "01",
    "title": "Psychic",
    "subtitle": "Mental fortresses, cognitive discipline, and involuntary telepathic leaks",
    "chapter": "Mind & Psyche",
    "options": [
      {
        "id": "mind-palace",
        "title": "Mind-Palace",
        "universe": "Universal",
        "tags": [
          "Mental"
        ],
        "cpDelta": -15,
        "description": "Your mind is a palace you have absolute control over; you are immune to all Mental abilities below Mythical level, and you can freely control your own mind, possess enhanced thought speed and perfect memory. In addition, you learn things much faster than the average person and can freely change your own mental scape."
      },
      {
        "id": "open-book",
        "title": "Open Book (Surface Thoughts Only)",
        "universe": "Universal",
        "tags": [
          "Mental"
        ],
        "cpDelta": 5,
        "requires": [
          "Mind-Palace"
        ],
        "description": "Despite your inner sanctum, your outermost cognitive courtyard broadcasts unguarded surface impressions to nearby telepaths and perceptive observers."
      },
      {
        "id": "empathic-sponge",
        "title": "Empathic Sponge",
        "universe": "Universal",
        "tags": [
          "Mental"
        ],
        "cpDelta": 6,
        "requires": [
          "Mind-Palace"
        ],
        "description": "You absorb the negative emotions of everyone within a 50-meter radius, forcing your mental palace to constantly process ambient distress."
      },
      {
        "id": "bene-gesserit",
        "title": "Bene Gesserit",
        "universe": "Dune",
        "tags": [
          "Mental"
        ],
        "cpDelta": -12,
        "grantsTags": [
          "Bene Gesserit"
        ],
        "description": "You receive the full conditioning of the Bene Gesserit sisterhood: prana-bindu muscle and nerve control, hyper-acute observation, truthsense, metabolic regulation, and mastery of the Voice. This training opens advanced Dune bloodline and intrigue options."
      }
    ]
  },
  {
    "id": "group-7",
    "number": "07",
    "title": "Feminisation",
    "subtitle": "Etiquette conditioning, courtly bearing, and automatic social reflexes",
    "chapter": "Mind & Psyche",
    "options": [
      {
        "id": "Feminisation-1",
        "title": "Sissy Protocol",
        "universe": "Universal",
        "tags": [
          "Behaviour"
        ],
        "cpDelta": 10,
        "description": "A foundational conditioning suite rewriting habits, self-presentation, and deference cues toward delicate, theatrical femininity."
      },
      {
        "id": "Feminisation-2",
        "title": "Princess Training",
        "universe": "Universal",
        "tags": [
          "Behaviour"
        ],
        "cpDelta": 3,
        "requires": [
          "Sissy Protocol"
        ],
        "description": "Instinctive familiarity with formal tea service, high-society deference, and ornamental poise under scrutiny."
      },
      {
        "id": "Feminisation-3",
        "title": "Maiden's Voice",
        "universe": "Universal",
        "tags": [
          "Behaviour"
        ],
        "cpDelta": 3,
        "requires": [
          "Sissy Protocol"
        ],
        "description": "Your vocal pitch and cadence settle permanently into a light, melodious register that rises slightly when flustered."
      },
      {
        "id": "Feminisation-4",
        "title": "Etiquette Rewrite",
        "universe": "Universal",
        "tags": [
          "Behaviour"
        ],
        "cpDelta": 3,
        "requires": [
          "Sissy Protocol"
        ],
        "description": "Blunt phrasing is filtered into polite deferential speech; interruptions and coarse slang become physically awkward to utter."
      },
      {
        "id": "Feminisation-5",
        "title": "Courtly Posture",
        "universe": "Universal",
        "tags": [
          "Behaviour"
        ],
        "cpDelta": 3,
        "requires": [
          "Sissy Protocol"
        ],
        "description": "Spine aligned, shoulders drawn neatly back, knees together when seated—your muscle memory enforces salon posture."
      },
      {
        "id": "Feminisation-6",
        "title": "Graceful Gait",
        "universe": "Universal",
        "tags": [
          "Behaviour"
        ],
        "cpDelta": 3,
        "requires": [
          "Sissy Protocol"
        ],
        "description": "Your stride shortens into measured, swaying steps suited for heeled footwear and narrow hems."
      },
      {
        "id": "Feminisation-7",
        "title": "Compliment Magnet",
        "universe": "Universal",
        "tags": [
          "Enemy"
        ],
        "cpDelta": 3,
        "description": "Rivals and strangers alike feel compelled to deliver pointed, patronizing praise about your appearance at inopportune moments."
      },
      {
        "id": "Feminisation-8",
        "title": "Princess Aura",
        "universe": "Universal",
        "tags": [
          "Social"
        ],
        "cpDelta": 5,
        "description": "People instinctively treat you as high-maintenance royalty in need of chaperoning, pampering, or protective escort."
      },
      {
        "id": "Feminisation-9",
        "title": "Curtsy Reflex",
        "universe": "Universal",
        "tags": [
          "Behaviour"
        ],
        "cpDelta": 7,
        "description": "You automatically curtsy when greeted by anyone you find attractive, regardless of setting, armor, or tactical urgency."
      }
    ]
  },
  {
    "id": "group-11",
    "number": "11",
    "title": "Mind Control",
    "subtitle": "Cognitive overlays, trigger phrases, and shifting self-appellation",
    "chapter": "Mind & Psyche",
    "options": [
      {
        "id": "Mind-Control-1",
        "title": "Personality Overlay",
        "universe": "Universal",
        "tags": [
          "Mental"
        ],
        "cpDelta": 8,
        "description": "A secondary persona template rests atop your baseline temperament, softening defiance and foregrounding compliance."
      },
      {
        "id": "Mind-Control-2",
        "title": "Trigger Word",
        "universe": "Universal",
        "tags": [
          "Mental"
        ],
        "cpDelta": 7,
        "customInputLabel": "Chosen Trigger Word",
        "customInputPlaceholder": "e.g., Please, Velvet, Good, Listen",
        "description": "A common everyday word drops you immediately into a quiet, suggestible trance for several minutes. Choose it carefully."
      },
      {
        "id": "Mind-Control-3",
        "title": "Name Drift",
        "universe": "Universal",
        "tags": [
          "Mental"
        ],
        "cpDelta": 4,
        "description": "Your true name and legal documents gradually rewrite themselves to match whatever pet name or title a partner calls you."
      }
    ]
  },
  {
    "id": "group-29",
    "number": "29",
    "title": "Memory",
    "subtitle": "Reincarnated and ancestral Memories",
    "chapter": "Mind & Psyche",
    "options": [
      {
        "id": "Memory-1",
        "title": "Past Life",
        "universe": "Universal",
        "tags": [
          "Mental"
        ],
        "cpDelta": -8,
        "description": "Your livd Past Life. You shall have all their memories and skills, you’ll be able to act just like they did."
      }
    ]
  }
];
