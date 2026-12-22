import type { CyoaGroup } from '../../types/cyoa';

/** Hand-authored groups for the "Drawbacks Meta" chapter. */
export const DRAWBACKS_META_GROUPS: CyoaGroup[] = [
  {
    "id": "group-31",
    "number": "31",
    "title": "Drawbacks Meta",
    "subtitle": "High-order meta rules governing drawback duration, victory waivers, and acclimation",
    "chapter": "Drawbacks Meta",
    "polarity": "perk",
    "options": [
      {
        "id": "meta-countdown",
        "title": "Countdown",
        "universe": "Universal",
        "tags": [
          "Meta Perk"
        ],
        "cpDelta": -40,
        "description": "Once you have defeated Zion or any equivalent enemy in threat (not necessarily power) to whatever universe you’re in, any self-targeted drawbacks you have chosen will be removed. (Examples: Monologue, Trouble Magnet, etc.) This specifically targets the side effects, limitations, and other adverse consequences associated with the selected drawbacks. Certain drawbacks may require the achievement of specific goals for complete removal and will persist until accomplished (Examples: CUI Summer Camp, Endbringer Target, etc.). This perk will also activate after 25 years even if you don’t defeat Zion or an equivalent enemy. (Does not apply to drawbacks involving environmental changes or the acclimation drawback)."
      },
      {
        "id": "Drawbacks-Meta-2",
        "title": "Soft Acclimation Buffer",
        "universe": "Universal",
        "tags": [
          "Meta Perk"
        ],
        "cpDelta": -10,
        "description": "Grants a 30-day transition buffer upon arrival where sudden physiological or behavioral drawbacks ease in gradually instead of striking mid-ambush."
      },
      {
        "id": "meta-item-fusion",
        "title": "Item Fusion",
        "universe": "Universal",
        "tags": [
          "Meta Perk"
        ],
        "cpDelta": 0,
        "description": "When selecting any Objects of Power of the same type, the resulting fused OoP inherits the combined attributes, strengths, and abilities of its constituent OoPs."
      },
      {
        "id": "meta-hybrid",
        "title": "Hybrid",
        "universe": "Universal",
        "tags": [
          "Meta Perk"
        ],
        "cpDelta": -6,
        "grantsTags": [
          "Hybrid"
        ],
        "description": "You are now able to become a hybrid of two Races, taking on aspects of both in your appearance. This will emphasise both strengths and, if possible, mask or eliminate their weaknesses. You will be considered even more of an oddity with this."
      },
      {
        "id": "meta-trybrid-wait-more",
        "title": "Trybrid Wait More",
        "universe": "Universal",
        "tags": [
          "Meta Perk"
        ],
        "cpDelta": -6,
        "requires": [
          "Hybrid"
        ],
        "maxRank": 8,
        "description": "Each time you take this, you can select one more Race."
      },
      {
        "id": "meta-multiversal-roots",
        "title": "Multiple Origins",
        "universe": "Universal",
        "tags": [
          "Meta Perk"
        ],
        "cpDelta": -8,
        "maxRank": 8,
        "grantsTags": [
          "Multiple Origins"
        ],
        "description": "Allows you to select additional Franchise Origins beyond your primary origin. Each rank grants +1 additional Origin slot, combining their world archetypes and prerequisite tags."
      }
    ]
  }
];
