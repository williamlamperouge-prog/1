import type { CyoaGroup } from '../../types/cyoa';

/** Hand-authored groups for the "Fate & Systems" chapter. */
export const FATE_AND_SYSTEMS_GROUPS: CyoaGroup[] = [
  {
    "id": "group-4",
    "number": "04",
    "title": "Summoning",
    "subtitle": "Ritual interference, zealous cabals, and misdirected conjurations",
    "chapter": "Fate & Systems",
    "options": [
      {
        "id": "Summoning-1",
        "title": "Cultist Magnet",
        "universe": "Universal",
        "tags": [
          "Enemy"
        ],
        "cpDelta": 10,
        "description": "Zealots try to summon you; secretive orders treat your name or metaphysical signature as an irresistible beacon."
      },
      {
        "id": "Summoning-2",
        "title": "Wrong Number",
        "universe": "Universal",
        "tags": [
          "Movement"
        ],
        "cpDelta": 25,
        "description": "Every ritual within a kilometre has a one-in-ten chance of pulling you instead of the intended target, unequipped and unprepared."
      }
    ]
  },
  {
    "id": "group-5",
    "number": "05",
    "title": "Teleportation & Portal Mishaps",
    "subtitle": "Transit hazards between thresholds and dimensional gates",
    "chapter": "Fate & Systems",
    "options": [
      {
        "id": "Teleportation-Portal-1",
        "title": "Naked Arrival",
        "universe": "Universal",
        "tags": [
          "Movement"
        ],
        "cpDelta": 6,
        "description": "when you travel with Portals, teleports, and spatial jumps. You also arrive naked."
      },
      {
        "id": "Teleportation-Portal-2",
        "title": "Sticky Gel",
        "universe": "Universal",
        "tags": [
          "Movement"
        ],
        "cpDelta": 9,
        "description": "Spatial transit leaves you coated from head to toe in a thick, clinging translucent gel that heightens tactile sensitivity."
      }
    ]
  },
  {
    "id": "group-9",
    "number": "09",
    "title": "Romance",
    "subtitle": "Obsessive admirers and perilous romantic entanglements",
    "chapter": "Fate & Systems",
    "options": [
      {
        "id": "Romance-1",
        "title": "Yandere Magnet",
        "universe": "Universal",
        "tags": [
          "Enemy"
        ],
        "cpDelta": 7,
        "description": "Fixated, dangerously possessive admirers gravitate toward you and treat polite distance as a challenge."
      },
      {
        "id": "Romance-2",
        "title": "Bad-Boy/Girl Magnet",
        "universe": "Universal",
        "tags": [
          "Enemy"
        ],
        "cpDelta": 7,
        "description": "Reckless rogues, syndicate heirs, and trouble-prone antiheroes relentlessly pursue your attention."
      }
    ]
  },
  {
    "id": "group-18",
    "number": "18",
    "title": "Power",
    "subtitle": "Foundational supernatural gifts and arcane reserves",
    "chapter": "Fate & Systems",
    "options": [
      {
        "id": "Power-Systems-1",
        "title": "Aegis Ward",
        "universe": "Universal",
        "tags": [
          "Power"
        ],
        "cpDelta": -14,
        "description": "A reactive kinetic and metaphysical barrier absorbs sudden lethal blows and stabilizes harsh environmental hazards."
      },
      {
        "id": "Power-Systems-2",
        "title": "Arcane Conduit",
        "universe": "Universal",
        "tags": [
          "Power"
        ],
        "cpDelta": -16,
        "description": "Deep internal reserves allow you to learn, channel, and harmonize local magic systems without burning out."
      },
      {
        "id": "Power-Systems-3",
        "title": "Shadow Blink",
        "universe": "Universal",
        "tags": [
          "Power",
          "Movement"
        ],
        "cpDelta": -10,
        "description": "Short-range line-of-sight spatial slips let you bypass locked thresholds and evade encirclement."
      }
    ]
  },
  {
    "id": "group-21",
    "number": "21",
    "title": "Capture",
    "subtitle": "Subdermal beacons and inescapable bounty tracking",
    "chapter": "Fate & Systems",
    "options": [
      {
        "id": "Capture-1",
        "title": "Tracker Implant",
        "universe": "Universal",
        "tags": [
          "Device"
        ],
        "cpDelta": 6,
        "description": "A concealed telemetry transponder broadcasts your coordinates across local planetary networks."
      }
    ]
  },
  {
    "id": "group-25",
    "number": "25",
    "title": "Superhero",
    "subtitle": "Arch-nemesis magnetism and theatrical transformation sequences",
    "chapter": "Fate & Systems",
    "options": [
      {
        "id": "Superhero-1",
        "title": "Nemesis Beacon",
        "universe": "Universal",
        "tags": [
          "Enemy"
        ],
        "cpDelta": 10,
        "description": "Every city you settle in rapidly breeds a theatrical supervillain personally obsessed with ruining your schedule."
      },
      {
        "id": "Superhero-2",
        "title": "Magical Girl Transformation Sequence",
        "universe": "Universal",
        "tags": [
          "Wardrobe",
          "Social"
        ],
        "cpDelta": 4,
        "description": "Activating combat gear triggers a 12-second ribbon-and-spotlight transformation sequence visible to everyone nearby."
      }
    ]
  },
  {
    "id": "group-30",
    "number": "30",
    "title": "System Interfaces",
    "subtitle": "Game-like systems",
    "chapter": "Fate & Systems",
    "options": [
      {
        "id": "System-Interfaces-1",
        "title": "Status Window",
        "universe": "Universal",
        "tags": [
          "System"
        ],
        "cpDelta": -30,
        "description": "You gain access to a game-like system to manage your power(s). By default, you have access to a basic system that includes attributes and the ability to grow by gaining experience. You gain experience by completing quests or defeating enemies (does not need to involve killing them) and can increase your attributes by training. This power will interface with other abilities you choose. As you use them, they will grow in strength and will unlock new aspects. While your growth is not limited, the stronger an ability is the harder it will be to improve it."
      }
    ]
  }
];
