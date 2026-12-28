import type { CyoaGroup, PersistedEdits } from '../types/cyoa';
import { DRAWBACKS_META_GROUPS } from './chapters/drawbacksMeta';
import { FATE_AND_SYSTEMS_GROUPS } from './chapters/fateAndSystems';
import { FORM_AND_SPECIES_GROUPS } from './chapters/formAndSpecies';
import { MIND_AND_PSYCHE_GROUPS } from './chapters/mindAndPsyche';
import { WARDROBE_AND_RESTRAINT_GROUPS } from './chapters/wardrobeAndRestraint';

export {
  DRAWBACKS_META_GROUPS,
  FATE_AND_SYSTEMS_GROUPS,
  FORM_AND_SPECIES_GROUPS,
  MIND_AND_PSYCHE_GROUPS,
  WARDROBE_AND_RESTRAINT_GROUPS,
};

const GROUP_ORDER: readonly string[] = [
  "group-1",
  "group-2",
  "group-3",
  "group-4",
  "group-5",
  "group-6",
  "group-7",
  "group-8",
  "group-9",
  "group-10",
  "group-11",
  "group-12",
  "group-13",
  "group-14",
  "group-15",
  "group-16",
  "group-17",
  "group-18",
  "group-19",
  "group-20",
  "group-21",
  "group-22",
  "group-23",
  "group-24",
  "group-25",
  "group-26",
  "group-27",
  "group-28",
  "group-29",
  "group-30",
  "group-31"
];

const GROUPS_BY_ID = new Map<string, CyoaGroup>(
  [
    ...MIND_AND_PSYCHE_GROUPS,
    ...FORM_AND_SPECIES_GROUPS,
    ...WARDROBE_AND_RESTRAINT_GROUPS,
    ...FATE_AND_SYSTEMS_GROUPS,
    ...DRAWBACKS_META_GROUPS,
  ].map((group) => [group.id, group]),
);

/**
 * Barrel re-export preserving the canonical catalog order across chapter modules.
 * Hand-authored group data lives under src/data/chapters/.
 */
export const CYOA_GROUPS: CyoaGroup[] = GROUP_ORDER
  .map((id) => GROUPS_BY_ID.get(id))
  .filter((group): group is CyoaGroup => Boolean(group));

/* PERSISTED_EDITS_START -- Auto-written by the MultiverseCodex exe when in-app edits change. Do not edit manually. */
export const PERSISTED_EDITS: PersistedEdits = {
  "entryOverrides": {
    "bene-gesserit": {
      "title": "Vault",
      "requires": [
        "mind-palace"
      ],
      "description": "Your memory functions as an immutable index. You can seal selected memories inside mental vaults, making them completely undetectable, and arrange for each vault to open when a preset trigger occurs.",
      "cpDelta": -2,
      "createdAt": "2026-12-22T04:48:34.538Z",
      "updatedAt": "2026-12-23T01:14:27.343Z"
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
      "updatedAt": "2026-12-23T01:16:09.931Z"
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
      "title": "Weakened Immune System",
      "description": "As a Quarian,⁣ your immune system is incredibly fragile.‌ You must remain inside your environmental suit at all times,‪ and any breach in the seal could result in a fatal allergic reaction.​",
      "createdAt": "2026-12-20T03:47:20.611Z",
      "updatedAt": "2026-12-26T06:43:00.498Z"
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
      "description": "You are physically unable to meet the gaze of someone you consider a superior. Instead, you must look at their chest or keep your eyes lowered to the floor.",
      "createdAt": "2026-12-21T10:20:46.788Z",
      "updatedAt": "2026-12-23T01:29:02.899Z"
    },
    "Power-Systems-1": {
      "title": "Beautification",
      "description": "You are not only attuned to nature but you are\ncapable of idly and passively beautifying it. You can, with an act of focus, direct the nature of\nthis beautification, choosing whether to keep it wholesome or make it curiously lewd (as well as\npleasant and safe to fuck). Beyond that you can focus on what you want to beautify and\ndramatically speed up the process as well as make it cleaner and safer, even when you are\nbeautifying things that are not natural.",
      "createdAt": "2026-12-21T10:21:02.406Z",
      "updatedAt": "2026-12-24T03:35:13.661Z"
    },
    "Power-Systems-2": {
      "title": "Responsibility & Power",
      "description": "Now when you are given responsibilities you find your skills rising to match them, giving you a permanent and thematic boost to your powers when you are given new responsibilities by those above you. This means that every promotion and job offer gives you a buff of some sort! Greater promotions and job offers hit harder here, but even a pay raise can give you a nice buff.",
      "createdAt": "2026-12-21T10:21:10.123Z",
      "updatedAt": "2026-12-24T03:44:58.183Z"
    },
    "Power-Systems-3": {
      "title": "Beauty Protects",
      "description": "The more beautiful you are the harder it is to hurt you. Your beauty even acts as a bit of a shield against supernatural effects, though it’s less effective against this kind of thing than it is against raw material harm. This beauty-based protection also has a curious effect in that the more you adventure and the more battles you get it the stronger it becomes and the more beautiful you become.",
      "createdAt": "2026-12-21T10:21:11.965Z",
      "updatedAt": "2026-12-24T03:46:15.789Z"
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
      "title": "Mamono (Monster Girl Encyclopedia)",
      "description": "You become a Mamono: a being infused with demonic energy, also known as Mamono mana. Your lineage determines your form, which may be based on an archetype such as a succubus, arachne, slime, or harpy. Like succubi, all Mamono can absorb essence through their bodies and convert it into Mamono mana. Essence is abundant in human bodily fluids, particularly semen. A Mamono's mouth, vagina, and uterus possess sensory functions that allow them to taste and absorb essence during sex.",
      "createdAt": "2026-12-21T10:21:33.065Z",
      "updatedAt": "2026-12-23T20:27:01.057Z"
    },
    "species-5": {
      "title": "Drow (Dungeons & Dragons)",
      "description": "You become a Drow, a people native to the Underdark. Your eyes lack pupils and are usually solid white or red; your skin ranges from coal-black to dusky purple, and your hair is typically white or silver, though other colours occur. Direct sunlight painfully dazzles your eyes, and many surface-dwelling factions regard you with deep suspicion or outright hostility.",
      "createdAt": "2026-12-21T10:21:35.495Z",
      "updatedAt": "2026-12-23T01:18:54.635Z"
    },
    "species-6": {
      "title": "Program (Tron)",
      "description": "You exist as an engineered digital intelligence manifested on the Grid, framed in sleek illuminated circuitry aligned with your functional sector. Mounted to your back rests your Identity Disc, recording your complete memory.",
      "createdAt": "2026-12-21T10:21:37.901Z",
      "updatedAt": "2026-12-22T16:17:40.705Z"
    },
    "species-7": {
      "title": "Vulcan (Star Trek)",
      "description": "You inherit high-density, copper-based green blood, an inner protective eyelid against desert glare, sharp hearing and smell, and roughly triple baseline human physical strength and stamina suited to Vulcan’s gravity and heat. Your mind carries natural telepathic potential—unlocking techniques like the mind meld and the Vulcan nerve pinch through disciplined study. Every seven years your biology demands careful preparation against the biochemical fever of pon farr.",
      "createdAt": "2026-12-21T10:21:45.078Z",
      "updatedAt": "2026-12-22T16:18:37.887Z"
    },
    "species-12": {
      "title": "Saiyan (Dragon Ball)",
      "description": "TBD",
      "createdAt": "2026-12-21T10:21:50.736Z",
      "updatedAt": "2026-12-23T20:26:20.131Z"
    },
    "species-13": {
      "title": "Namekian (Dragon Ball)",
      "description": "TBD",
      "createdAt": "2026-12-21T10:21:55.203Z",
      "updatedAt": "2026-12-23T20:26:14.791Z"
    },
    "species-14": {
      "title": "Hollow (Bleach)",
      "description": "TBD",
      "createdAt": "2026-12-21T10:21:56.371Z",
      "updatedAt": "2026-12-23T20:26:10.275Z"
    },
    "species-15": {
      "title": "Arrancar (Bleach)",
      "description": "TBD",
      "createdAt": "2026-12-21T10:21:59.005Z",
      "updatedAt": "2026-12-23T20:26:06.549Z"
    },
    "species-16": {
      "title": "Titan (Attack on Titan)",
      "description": "TBD",
      "createdAt": "2026-12-21T10:22:04.460Z",
      "updatedAt": "2026-12-23T20:25:50.542Z"
    },
    "species-18": {
      "title": "Twi'lek (Star Wars)",
      "description": "TBD",
      "createdAt": "2026-12-21T10:22:09.424Z",
      "updatedAt": "2026-12-23T20:25:06.443Z"
    },
    "species-17": {
      "title": "Betazoid (Star Trek)",
      "description": "TBD",
      "createdAt": "2026-12-21T10:22:11.431Z",
      "updatedAt": "2026-12-23T20:25:57.216Z"
    },
    "species-19": {
      "title": "Na'vi (Avatar)",
      "description": "TBD",
      "createdAt": "2026-12-21T10:22:13.875Z",
      "updatedAt": "2026-12-23T20:25:39.550Z"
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
      "title": "No Pockets, No Gear",
      "description": "Because your outfit leaves virtually nothing to the imagination, you have nowhere to conceal weapons, tools, or gadgets, and enemies can tell at a glance that you are unarmed.",
      "createdAt": "2026-12-21T10:23:23.280Z",
      "updatedAt": "2026-12-26T07:38:28.216Z"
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
      "description": "Any skirt, robe, or tunic you wear gradually shortens, its hemline rising by one inch every hour.",
      "cpDelta": 3,
      "createdAt": "2026-12-22T01:54:02.854Z",
      "updatedAt": "2026-12-23T01:24:13.577Z"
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
      "description": "You perceive your surroundings through a 360-degree sphere of psychic awareness. This sense detects living nervous systems, structural stress points, and concealed objects through solid walls at distances of up to fifty yards.",
      "cpDelta": -14,
      "createdAt": "2026-12-22T04:45:16.021Z",
      "updatedAt": "2026-12-23T01:14:49.797Z"
    },
    "mind-palace": {
      "description": "Your mind is a palace over which you have complete control. You are immune to all mental abilities, can consciously regulate your own thoughts, and benefit from greatly accelerated thought and perfect memory. You also learn far faster than an average person and can freely reshape your mental landscape.",
      "createdAt": "2026-12-22T04:48:19.859Z",
      "updatedAt": "2026-12-23T01:13:51.350Z"
    },
    "custom-opt-mxy20jah-gfj6l": {
      "description": "Wearing any type of underwear will be impossible for you, so you'll have to live without it.",
      "createdAt": "2026-12-22T04:58:07.890Z",
      "updatedAt": "2026-12-22T04:58:07.890Z"
    },
    "custom-opt-mxyqqkkx-yzabo": {
      "description": "Your physical endurance is effectively limitless. Lactic-acid buildup, cardiovascular strain, and prolonged exertion no longer impair you. You can sprint, fight, work, or engage in intimate activity for days without physical deterioration.",
      "cpDelta": -10,
      "createdAt": "2026-12-22T13:29:52.903Z",
      "updatedAt": "2026-12-23T01:17:24.618Z"
    },
    "custom-opt-mxyre9o2-8y158": {
      "requires": [
        "Unusual Diet"
      ],
      "createdAt": "2026-12-22T13:48:21.782Z",
      "updatedAt": "2026-12-22T13:48:21.782Z"
    },
    "custom-opt-mxxxqt9z-hxw6h": {
      "description": "You physically cannot speak a single intentional lie, forge weapons for war, or use magic offensively except in defense of your life or an ally's life.",
      "createdAt": "2026-12-23T00:41:33.417Z",
      "updatedAt": "2026-12-23T00:41:33.417Z"
    },
    "custom-opt-mxyqlvqq-izhjo": {
      "description": "You remain clean, pleasantly scented, and impeccably groomed without effort. Bodily fluids, dirt, sweat, and grime slide off or dissolve, while your teeth and breath stay fresh regardless of your diet or environment.",
      "createdAt": "2026-12-23T01:16:55.614Z",
      "updatedAt": "2026-12-23T01:16:55.614Z"
    },
    "custom-opt-mxx931t0-khtce": {
      "description": "Your body is built for sex and does not become sore, tired, thirsty, or hungry from prolonged activity. You retain the pleasurable sensations without suffering those forms of physical exhaustion.",
      "createdAt": "2026-12-23T01:19:49.967Z",
      "updatedAt": "2026-12-23T01:19:49.967Z"
    },
    "Costume-Transformation-3": {
      "description": "A living, shifting suit bonds to your body, adapts to different environments, and repairs minor tears on its own.",
      "createdAt": "2026-12-23T01:20:17.431Z",
      "updatedAt": "2026-12-23T01:20:17.431Z"
    },
    "Memory-1": {
      "description": "You have lived a previous life. You gain that life’s memories and skills, and can draw on them to act as the person you once were.",
      "createdAt": "2026-12-23T01:20:51.005Z",
      "updatedAt": "2026-12-23T01:20:51.005Z"
    },
    "meta-trybrid-wait-more": {
      "description": "Each time you take this perk, you may select one additional race for your hybrid combination.",
      "createdAt": "2026-12-23T01:21:41.022Z",
      "updatedAt": "2026-12-23T01:21:41.022Z"
    },
    "meta-multiversal-roots": {
      "description": "You may select additional franchise origins beyond your primary origin. Each rank grants one additional Origin slot, allowing you to combine the world archetypes and prerequisite tags associated with those origins.",
      "createdAt": "2026-12-23T01:22:00.485Z",
      "updatedAt": "2026-12-23T01:22:00.485Z"
    },
    "Monster-Appearance-2": {
      "description": "You grow additional functional eyes across your brow, temples, or another part of your head.",
      "createdAt": "2026-12-23T01:22:25.557Z",
      "updatedAt": "2026-12-23T01:22:25.557Z"
    },
    "Monster-Appearance-5": {
      "description": "Your hair becomes a mass of mildly responsive, prehensile tendrils. They can move independently and may coil or twitch when you are startled or distracted.",
      "createdAt": "2026-12-23T01:22:48.607Z",
      "updatedAt": "2026-12-23T01:22:48.607Z"
    },
    "Monster-Appearance-6": {
      "description": "Your limbs can separate cleanly at the joints without bleeding and reattach on contact. Detached limbs are easy to misplace—and have a habit of being borrowed by others.",
      "createdAt": "2026-12-23T01:23:04.994Z",
      "updatedAt": "2026-12-23T01:23:04.994Z"
    },
    "custom-opt-mxxxulfx-7erg2": {
      "description": "You can see the names and remaining lifespans of other people.",
      "createdAt": "2026-12-23T01:23:28.697Z",
      "updatedAt": "2026-12-23T01:23:28.697Z"
    },
    "Wardrobe-Malfunction-3": {
      "description": "Every item of clothing you wear becomes tightly fitted to your body, regardless of its original cut or size.",
      "createdAt": "2026-12-23T01:24:03.746Z",
      "updatedAt": "2026-12-23T01:24:03.746Z"
    },
    "Summoning-2": {
      "description": "Every ritual performed within one kilometre has a one-in-ten chance of summoning you instead of its intended target. You likely arrive unequipped and unprepared.",
      "createdAt": "2026-12-23T01:24:58.201Z",
      "updatedAt": "2026-12-23T01:25:48.561Z"
    },
    "Teleportation-Portal-1": {
      "description": "Whenever you travel by portal, teleportation, or another spatial jump, you arrive completely naked.",
      "createdAt": "2026-12-23T01:26:04.886Z",
      "updatedAt": "2026-12-23T01:26:04.886Z"
    },
    "custom-opt-mxx99h7c-96kz0": {
      "description": "You always wear a choker, regardless of what outfit you put on or how you try to remove it.",
      "createdAt": "2026-12-23T01:29:57.917Z",
      "updatedAt": "2026-12-23T01:29:57.917Z"
    },
    "species-9": {
      "title": "Asari {Mass Effect}",
      "description": "You’re an Asari? Assuming female unless you’ve done something very interesting and turned yourself into the first-ever male Asari. Your kind mates by melding your minds together, right and pulling the best genetic traits from your partner to make more Asari. \nMust be nice knowing you’re automatically a biotic, though an amp can still help. With proper training of your abilities and spending a few centuries growing your power, you might become one of the more biotically powerful individuals in the galaxy.",
      "createdAt": "2026-12-23T18:03:37.736Z",
      "updatedAt": "2026-12-23T20:26:49.068Z"
    },
    "species-11": {
      "title": "Salarian (Mass Effect)",
      "createdAt": "2026-12-23T20:26:26.160Z",
      "updatedAt": "2026-12-23T20:26:35.011Z"
    },
    "species-10": {
      "title": "Turian (Mass Effect)",
      "createdAt": "2026-12-23T20:26:31.118Z",
      "updatedAt": "2026-12-23T20:26:37.146Z"
    },
    "species-8": {
      "title": "Krogan (Mass Effect)",
      "createdAt": "2026-12-23T20:26:43.528Z",
      "updatedAt": "2026-12-23T20:26:43.528Z"
    },
    "species-3": {
      "title": "Quarian (Mass Effect)",
      "createdAt": "2026-12-23T20:27:06.393Z",
      "updatedAt": "2026-12-23T20:27:06.393Z"
    },
    "Species-Quirks-5": {
      "description": "You suffer from the Vulcan mating cycle, appearing every seven years. During this period, you’ll need ample relief, or you’ll go mad. At least the schedule is consistent.",
      "createdAt": "2026-12-24T07:59:01.935Z",
      "updatedAt": "2026-12-24T07:59:23.115Z"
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
        },
        {
          "id": "custom-opt-mxzjxo89-njc1x",
          "title": "Return to Box",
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
        },
        {
          "id": "custom-opt-my415jzc-uitph",
          "title": "Pod-Sealed Arrival",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "You wake already locked inside a storage bunk or vacuum bed.",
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
        },
        {
          "id": "custom-opt-my443pmj-a55vv",
          "title": "Rubber Fever",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "You suffer from an obsessive compulsion to touch, polish, and admire shiny surfaces, easily getting distracted in the middle of important tasks.",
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
        },
        {
          "id": "custom-opt-mxyqlvqq-izhjo",
          "title": "Pristine Hygiene",
          "universe": "Universal",
          "tags": [],
          "cpDelta": -3,
          "description": "You are perpetually clean, sweet-smelling, and immaculately groomed without effort. Bodily fluids, dirt, sweat, and grime simply slide away or dissolve, and your teeth and breath remain perpetually fresh regardless of diet or environment.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxyqp9ox-gmep4",
          "title": "Adaptive Immunity",
          "universe": "Universal",
          "tags": [],
          "cpDelta": -12,
          "description": "Your immune system is hyper-reactive and perfectly versatile. After surviving or encountering any poison, venom, biological contagion, or bio-synthetic parasite, your biology rapidly produces immunity within minutes.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxyqqkkx-yzabo",
          "title": "Endless Stamina",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "Your physical endurance is bottomless. Lactic acid build-up, cardiovascular strain, and prolonged exertion cease to affect you. You can sprint, fight, labor, or engage in intimate activities for days on end without suffering physical degradation.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxyre9o2-8y158",
          "title": "Lust Nourishment",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "Absorbs ambient sexual energy and pleasure from lovers, satisfying daily hunger and thirst requirements through intimacy.",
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
          "id": "custom-opt-mxy22d9m-djj8o",
          "title": "Eldar / Aeldari (Warhammer 40K)",
          "universe": "Warhammer 40K",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxvgimtx-j0sdq",
          "title": "Viltrumite Hybrid (Invincible)",
          "universe": "Invincible",
          "tags": [],
          "cpDelta": -25,
          "description": "Your DNA is infused with Viltrumite DNA, granting you a physiology composed of Smart Atoms, which infuses you with super strength, super speed, super durability, flight, and hyper-evolved bodily processes such that you can hold your breath for extended periods of time. You are immune to all diseases short of something made specifically to affect a Viltrumite, have regeneration capable of healing pretty much anything as long as no more than a third of your brain or heart is destroyed, become stronger by pushing your limits, and have sufficient longevity to live for thousands of years. Your genetics become extremely dominant, capable of mixing with almost any species and creating a viable hybrid. Unfortunately, this comes with a weakness to certain sonic frequencies.",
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
        },
        {
          "id": "custom-opt-my5t46p0-xmyin",
          "title": "Submissive Artistry",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "Years of slave training have taught you the art of graceful submission. You know how to move, kneel, and present your body to please your master, how to anticipate his wishes before he voices them, and how to endure bondage with dignity. This poised obedience makes you not just a slave, but an elegant reflection of your owner’s discipline and taste.",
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
        },
        {
          "id": "custom-opt-my10kftx-u7m41",
          "title": "First Picks",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "You have a curious skill at being picked first when being picked would benefit you. This is especially powerful when it comes to romantic and sexual things, and guarantees that your first impressions are as good as they possibly can be, which can be incredibly handy for if you want to join a harem or something to that effect.",
          "isCustom": true
        },
        {
          "id": "custom-opt-my10m4um-lf1lx",
          "title": "Troyversian Logic",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "Are you a protagonist? This is a weirdly protagonist-like skill to have in a setting like this. The more attractive you are the better you are at other things. You can focus this boost in a number of directions, such as fusing your attractiveness and your strength, or meshing your sexiness with your brain. You can reorient this once per week, making your beauty a rather flexible tool in your arsenal.",
          "isCustom": true
        },
        {
          "id": "custom-opt-my5t6ncl-ldd4s",
          "title": "Frequently Mistaken for a Slave",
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
        },
        {
          "id": "custom-opt-mxzaw7w5-5biya",
          "title": "Second Set of Arms",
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
        },
        {
          "id": "custom-opt-mxyrbziv-u63ep",
          "title": "Gamer's Mind",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxyrc1kw-g3q0m",
          "title": "Gamer's Body",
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
        },
        {
          "id": "custom-opt-mxyqvy7p-hrrzr",
          "title": "Exposed Curves",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "Any outfit you put on naturally adjusts itself to be significantly more revealing—cleavages plunge lower, hems shorten, and fabric clings to your contours with zero regard for modesty.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxzax3m8-je5nx",
          "title": "Veil Rule",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxzkxzj5-8q3ds",
          "title": "No Quiet Fabrics",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "Leather creaks, latex squeaks, hardware jingles, heels announce each step two rooms ahead. Stealth isn't difficult, it's off the menu.",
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
        },
        {
          "id": "custom-opt-mxzgv6kj-gf7c6",
          "title": "The Three Laws {I, Robot}",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "You literally cannot hurt a human being, or through inaction allow one to come to harm. If a hostile shoots at you with a gun, you can disarm them, but if they fall off a ledge while doing so, your body will instinctively dive to catch them even if it costs you your life.",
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
        },
        {
          "id": "custom-opt-my43zkoa-0dst9",
          "title": "The Auction Block",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "Once a year, bad luck ensures you end up kidnapped and paraded before eccentric buyers, forcing you to orchestrate an escape or wait for a rescue before the bidding ends.",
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
        },
        {
          "id": "custom-opt-my42myib-8rmxg",
          "title": "Minimum Lust",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "Your arousal never drops below a distracting simmer, even immediately after release.",
          "isCustom": true
        }
      ],
      "isCustom": true
    },
    {
      "id": "group-6-custom",
      "number": "06",
      "title": "Humiliation",
      "subtitle": "User-authored additions to this chapter",
      "chapter": "Wardrobe & Restraint",
      "options": [
        {
          "id": "custom-opt-mxzhxo2p-7m7p7",
          "title": "Fade to Anecdote",
          "universe": "Universal",
          "tags": [],
          "cpDelta": -7,
          "description": "Yes, it happened. No, nobody can retell it properly. Within the hour, witnesses' memories soften into a vague, fond little story with the specifics filed off — names, faces, the part you'd die over. Recordings develop corrupt files. Sketches smudge. The legend survives; the evidence doesn't, and blackmailers get very confused holding an empty folder.",
          "isCustom": true
        },
        {
          "id": "custom-opt-mxzhyid3-xzcbo",
          "title": "Running Commentary",
          "universe": "Universal",
          "tags": [],
          "cpDelta": 0,
          "description": "Cheerful narrator. Audible to everyone within thirty feet. It describes what you're doing, what's happening to you, and how much you're enjoying it, in the tone of a nature documentary about a very silly animal. Muffle it and it gets louder. It has opinions. It is never on your side.",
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
      "universe": "Universal",
      "categoryLabel": "Wardrobe",
      "cpDelta": -10,
      "description": "n",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxt8jqsg-9hx1x",
      "section": "powers",
      "title": "Unfindable by Others",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Dimension and Territory Powers",
      "cpDelta": 0,
      "description": "Your demiplane can not be foned by scrying, astral tracing, teleport beacons, and No divination, can locate it.",
      "requires": [
        "Create Your Own Demiplane"
      ],
      "isCustom": true
    },
    {
      "id": "custom-sec-mxth8b4o-a36h3",
      "section": "powers",
      "title": "Atomic Scanner",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": -15,
      "description": "The scanner allows you to create an accurate model of any object, down to the last atom, enabling you to study any discovered technology or artifacts.",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu36tbl-us5ii",
      "section": "powers",
      "title": "The Prime Radiant (Foundation)",
      "originalTitle": "The Prime Radiant",
      "universe": "Foundation",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu38d0n-i8m04",
      "section": "powers",
      "title": "Encyclopedia Galactica (Complete) (Foundation)",
      "universe": "Foundation",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu4mt1r-fenon",
      "section": "powers",
      "title": "Dragon Egg (A Song of Ice and Fire)",
      "universe": "A Song of Ice and Fire",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 7,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu4t39j-m70vt",
      "section": "powers",
      "title": "Jump Ship (Foundation)",
      "universe": "Foundation",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu53nj8-p1vr8",
      "section": "powers",
      "title": "Dungeon Core Entity",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu55fx7-rubpl",
      "section": "powers",
      "title": "Dungeon Core (Blue Core: by InadvisablyCompelled)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "requires": [
        "Dungeon Core Entity"
      ],
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu5e35i-0c2ws",
      "section": "powers",
      "title": "Chakram of Light (Xena: Warrior Princess)",
      "universe": "Xena: Warrior Princess",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu5p5xx-mp8dg",
      "section": "powers",
      "title": "Horn of Valere (The Wheel of Time)",
      "universe": "The Wheel of Time",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu5rch4-b5tr9",
      "section": "powers",
      "title": "Daylight Ring (The Vampire Diaries)",
      "universe": "The Vampire Diaries",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu5swg1-9gbt1",
      "section": "powers",
      "title": "Book of the Beast (Chilling Adventures of Sabrina)",
      "universe": "Chilling Adventures of Sabrina",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu5uugh-iancv",
      "section": "powers",
      "title": "The Book of Fae (Lost Girl)",
      "universe": "Lost Girl",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu5vn7n-ce0rl",
      "section": "powers",
      "title": "Pandora's Box (Chilling Adventures of Sabrina)",
      "universe": "Chilling Adventures of Sabrina",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu670w7-gv41e",
      "section": "powers",
      "title": "Book of Shadows (Charmed)",
      "universe": "Charmed",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu67ob3-zit9w",
      "section": "powers",
      "title": "Book of the Dead (The Mummy)",
      "universe": "The Mummy",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu684if-oi5a8",
      "section": "powers",
      "title": "Neuralyzer (Men in Black)",
      "universe": "Men in Black",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu6ad10-qsyrr",
      "section": "powers",
      "title": "Witchblade Gauntlet (Witchblade)",
      "universe": "Witchblade",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu6fatl-qd6jx",
      "section": "powers",
      "title": "Ring Station (The Expanse)",
      "universe": "The Expanse",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu6fsrl-9rkck",
      "section": "powers",
      "title": "Ambrosia (Xena: Warrior Princess)",
      "universe": "Xena: Warrior Princess",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu6lf7q-peuua",
      "section": "powers",
      "title": "Hōgyoku (Bleach)",
      "universe": "Bleach",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu6war5-nt6gq",
      "section": "powers",
      "title": "Identity Disc (Tron)",
      "universe": "Tron",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu6z7sj-3ko77",
      "section": "powers",
      "title": "Portal Gun (Rick and Morty)",
      "universe": "Rick and Morty",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu6zkir-krfap",
      "section": "powers",
      "title": "Meeseeks Box (Rick and Morty)",
      "universe": "Rick and Morty",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu81sbv-1pd5g",
      "section": "powers",
      "title": "Book of the Vishanti (Marvel Comics)",
      "universe": "Marvel Comics",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu82a23-nylkj",
      "section": "powers",
      "title": "Casket of Ancient Winters (Marvel Comics)",
      "originalTitle": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu82jb5-wqnq3",
      "section": "powers",
      "title": "Cosmic Cube (Marvel Comics)",
      "originalTitle": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu82nz3-jehpc",
      "section": "powers",
      "title": "Crimson Gem of Cyttorak (Marvel Comics)",
      "originalTitle": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu82t1r-gg5mc",
      "section": "powers",
      "title": "Darkhold (Marvel Comics)",
      "originalTitle": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu82xcg-2yl8y",
      "section": "powers",
      "title": "Eye of Agamotto (Marvel Comics)",
      "originalTitle": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu831tj-hzoij",
      "section": "powers",
      "title": "M'Kraan Crystal (Marvel Comics)",
      "originalTitle": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu857l1-o4jx6",
      "section": "powers",
      "title": "Mandarin's Rings (Marvel Comics)",
      "originalTitle": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu859jl-5wjwj",
      "section": "powers",
      "title": "Nega-Bands (Marvel Comics)",
      "originalTitle": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu85b89-giwu6",
      "section": "powers",
      "title": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu85d3m-syrhm",
      "section": "powers",
      "title": "(Marvel Comics)",
      "universe": "Marvel Comics",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu8aqvs-9uwb6",
      "section": "powers",
      "title": "A’dam and Bracelet Set  (The Wheel of Time)",
      "originalTitle": "A'dam (The Wheel of Time)",
      "universe": "The Wheel of Time",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu8at2d-gpv9m",
      "section": "powers",
      "title": "Domination Band (The Wheel of Time)",
      "originalTitle": "(The Wheel of Time)",
      "universe": "The Wheel of Time",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu8auvx-0zjf0",
      "section": "powers",
      "title": "Crystal Throne (The Wheel of Time)",
      "originalTitle": "(The Wheel of Time)",
      "universe": "The Wheel of Time",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu8awsn-b4rpe",
      "section": "powers",
      "title": "The Oath Rod (The Wheel of Time)",
      "originalTitle": "(The Wheel of Time)",
      "universe": "The Wheel of Time",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu8ayoh-hn9h3",
      "section": "powers",
      "title": "Chair of Remorse (The Wheel of Time)",
      "originalTitle": "(The Wheel of Time)",
      "universe": "The Wheel of Time",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu8dih1-a381s",
      "section": "powers",
      "title": "Tri Arches (The Wheel of Time)",
      "originalTitle": "(The Wheel of Time)",
      "universe": "The Wheel of Time",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxu8dki6-dwxr5",
      "section": "powers",
      "title": "Callandor, the Sword That Is Not a Sword (The Wheel of Time)",
      "originalTitle": "(The Wheel of Time)",
      "universe": "The Wheel of Time",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuco6zx-svplw",
      "section": "setting",
      "title": "Stellaris",
      "universe": "Sci-Fi",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuconw0-pjto0",
      "section": "setting",
      "title": "Renegade Immortal",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucosyx-q9ych",
      "section": "setting",
      "title": "Blue Core",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucoy6y-kiken",
      "section": "setting",
      "title": "Tree of Aeons",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucp2x2-1r2pg",
      "section": "setting",
      "title": "Reverend Insanity",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucp7o6-asny5",
      "section": "setting",
      "title": "Gate: Thus the JSDF Fought There!",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucqgyo-hbf74",
      "section": "setting",
      "title": "Dark Matter (2015 TV series)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucqn9g-0a8iw",
      "section": "setting",
      "title": "Andromeda",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucqs04-9s91a",
      "section": "setting",
      "title": "Babylon 5",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucqyag-w6crf",
      "section": "setting",
      "title": "Xeelee Sequence",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucrq1n-j7jif",
      "section": "setting",
      "title": "The Testament of Sister New Devil / Shinmai Maou no Testament",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucs36z-tu3kf",
      "section": "setting",
      "title": "High School DxD",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucs7qd-8n3n8",
      "section": "setting",
      "title": "Dyson Sphere Program",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucsbwp-fw0us",
      "section": "setting",
      "title": "Factorio",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucsh21-sy9q2",
      "section": "setting",
      "title": "Subnautica",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucslwc-1yd2e",
      "section": "setting",
      "title": "EVE Online",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucsqlu-mb0oq",
      "section": "setting",
      "title": "Homeworld",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucswvt-ugr2y",
      "section": "setting",
      "title": "Supreme Commander",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuct26l-752qh",
      "section": "setting",
      "title": "Command & Conquer",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuct7b5-c0i8s",
      "section": "setting",
      "title": "How to Train Your Dragon",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuctc94-mtoaf",
      "section": "setting",
      "title": "Trollhunters / Tales of Arcadia",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucth5p-b184n",
      "section": "setting",
      "title": "Sailor Moon",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuctlwy-j7tjk",
      "section": "setting",
      "title": "Magical Girl Lyrical Nanoha",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuctqyn-9vlmr",
      "section": "setting",
      "title": "Symphogear",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuctvet-tq81i",
      "section": "setting",
      "title": "Lord of the Mysteries",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucu0ga-r9q0e",
      "section": "setting",
      "title": "Azarinth Healer",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucu53i-7zj1j",
      "section": "setting",
      "title": "Defiance of the Fall",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucujhi-4sus5",
      "section": "setting",
      "title": "Death March to the Parallel World Rhapsody",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucuqb2-7hco9",
      "section": "setting",
      "title": "In Another World with My Smartphone",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucuv4e-iuxf4",
      "section": "setting",
      "title": "Log Horizon",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucuzzd-n0iri",
      "section": "setting",
      "title": "No Game No Life",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucv4qc-bfd2u",
      "section": "setting",
      "title": "Saga of Tanya the Evil",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucv987-2ceb1",
      "section": "setting",
      "title": "That Time I Got Reincarnated as a Slime",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucve5c-09hw8",
      "section": "setting",
      "title": "Overlord",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucvjmk-ix68d",
      "section": "setting",
      "title": "American Horror Stories",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucvonh-loqup",
      "section": "setting",
      "title": "Xena: Warrior Princess",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucvvgd-fyk0l",
      "section": "setting",
      "title": "Terminator",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucw02e-jx2to",
      "section": "setting",
      "title": "The Walking Dead",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucw5wx-5y74b",
      "section": "setting",
      "title": "For All Mankind",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucwabp-p8rch",
      "section": "setting",
      "title": "Killjoys",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucwfbn-xupfx",
      "section": "setting",
      "title": "Wool / Silo",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucwjwf-fq7v3",
      "section": "setting",
      "title": "The War of the Worlds",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucwvta-zbqpw",
      "section": "setting",
      "title": "Discovery of Witches",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucx2o3-fc9tr",
      "section": "setting",
      "title": "Starship Troopers",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucx7jy-9wtkb",
      "section": "setting",
      "title": "The Expanse",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucxccj-dufxo",
      "section": "setting",
      "title": "Project Hail Mary",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucxj5x-po1ey",
      "section": "setting",
      "title": "Independence Day",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucxp6s-gsp3s",
      "section": "setting",
      "title": "Planet of the Apes",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxucxvjq-c32kb",
      "section": "setting",
      "title": "The Dresden Files",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuettch-u2rqe",
      "section": "setting",
      "title": "Futanaries",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Biology & Species Modifiers",
      "cpDelta": -1,
      "description": "Introduces natural futanaries and their sub-variants as a third gender. They make up about 10% of the world population, with the split being 10/50/40 for futanaries/females/males.",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuew45e-9znm8",
      "section": "setting",
      "title": "Kaiju Attacks",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Event & History Modifiers",
      "cpDelta": 8,
      "description": "Across the globe, giant monsters will attack people and cities. These monsters can range in size from as large as a bus, to as large as a 40 story building (though the larger they are, the less often they appear. A godzilla level kaiju only happens once every 3 years while the smallest kaijus will appear at least once a week).",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxug29oe-j3je0",
      "section": "setting",
      "title": "Monsters Unleashed",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Event & History Modifiers",
      "cpDelta": 20,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxug2ezj-mu7ip",
      "section": "setting",
      "title": "Monstergirls Unleashed",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Event & History Modifiers",
      "cpDelta": 15,
      "description": "",
      "requires": [
        "Monsters Unleashed"
      ],
      "isCustom": true
    },
    {
      "id": "custom-sec-mxugac2v-ahex8",
      "section": "setting",
      "title": "Dungeons",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Event & History Modifiers",
      "cpDelta": 5,
      "description": "A hundred dungeon cores have manifested in the world, each seeking their master. Once a master is found, the core merges with them and burrows deep underground, beginning the construction of a dungeon. The power of these cores varies, influenced by the master's talents and vision. Once the dungeon is complete, its doors open to the denizens of the world. Each filled with monsters, puzzles, and loot.",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuhysuo-ax2c6",
      "section": "powers",
      "title": "Taimanin Suit (Taimanin)",
      "universe": "Taimanin",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": -5,
      "description": "An advanced high-tech suit utilized by Taimanin fueled by technology and ancient Taimanin arts. They are deceptively resilient to damage from ballistic and energy weapons, and are ideal for remaining silent during a mission. However they become quite fragile while the users are out of Taima Particles. Be warry of counterfit models that have... side effects...",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuq4yxu-3wxe1",
      "section": "setting",
      "title": "Lewd Dungeons",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Event & History Modifiers",
      "cpDelta": 6,
      "description": "Exploring dungeons can be dangerous in new ways thanks to this, instead of being impaled on a spike trap now a dildo might rise from the floor and impale your ass, poison gas might be replaced with aphrodisiac and acid traps will just dissolve clothes.",
      "requires": [
        "Dungeons"
      ],
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuq5wcz-sqw42",
      "section": "setting",
      "title": "Lewd Animals",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Biology & Species Modifiers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuq5z65-w3jb3",
      "section": "setting",
      "title": "Lewd Plants",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Biology & Species Modifiers",
      "cpDelta": 3,
      "description": "Plants aren't inferior to monsters in any way - some of them grow special tentacle vines or emit arousing pollen, so they often fill girls with their sticky seed too! There is still a difference though - they are more of an ambush and cannot stalk their prey.",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxuq67hw-ubu1y",
      "section": "setting",
      "title": "Lewd Monsters",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Biology & Species Modifiers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv4z637-ky83v",
      "section": "setting",
      "title": "Continuum (TV series)",
      "universe": "Continuum",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv50giv-x3vld",
      "section": "powers",
      "title": "CPS Suit (Continuum)",
      "universe": "Continuum",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "CPS Suithave multiple advanced technological features including:\nAdvanced computer processing capabilities with built-in viewscreens\nBulletproof armor\nColor changing camouflage\nDisplays of images, letters, numbers, and numerals\nDossiers of personnel information on targets\nElectric charge generator that functions as a taser system\nElectric shock generator\nElectromagnetic generator\nElectromagnetic offensive and defensive systems\nElectromagnetic pulse that interferes with electrical devices\nEnergy shield\nEnhanced speed\nEnhanced strength\nFingerprint sensor\nFireproof armor\nForce field generator\nForensic data processing and computing\nHighly repulsive gauss field that can deflect bullets\nInvisibility\nLinked to the Cellular Memory Review\nMagnetic field generator\nSadTech mark 4 polymeric nano-composite body armor\nSelf-repair mechanism\nTouchscreen smart phone\nVideo display for screen displays, typing, and wireless transmissions\nWireless frequency generator that manipulates electronic devices such as ATMs, automobiles, and security cameras",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv55198-duxnp",
      "section": "powers",
      "title": "Thaumonomicon (Minecraft: Thaumcraft)",
      "universe": "Minecraft",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv55w0m-cckcq",
      "section": "powers",
      "title": "Transmutation Tablet (Minecraft: ProjectE)",
      "originalTitle": "Transmutation Tablet",
      "universe": "Minecraft",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "ProjectE",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv58oyp-9eyci",
      "section": "powers",
      "title": "Angel Ring (Minecraft: Extra Utilities 2)",
      "originalTitle": "Angel Ring (Extra Utilities 2)",
      "universe": "Minecraft",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv58ux6-uocqo",
      "section": "powers",
      "title": "Deep Dark Portal (Minecraft: Extra Utilities 2)",
      "originalTitle": "Deep Dark Portal (Extra Utilities 2)",
      "universe": "Minecraft",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5b09r-xhfdv",
      "section": "powers",
      "title": "Agiel (The Sword of Truth)",
      "universe": "The Sword of Truth",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5c7ig-1yt1s",
      "section": "powers",
      "title": "Intelligent Device (Magical Girl Lyrical Nanoha)",
      "universe": "Magical Girl Lyrical Nanoha",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5e9ei-r5fw6",
      "section": "powers",
      "title": "TARDIS (Doctor Who)",
      "universe": "Doctor Who",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": -40,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5ejyv-7o2ze",
      "section": "powers",
      "title": "Sonic Screwdriver (Doctor Who)",
      "universe": "Doctor Who",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5eqjx-er0uy",
      "section": "powers",
      "title": "Psychic Paper (Doctor Who)",
      "universe": "Doctor Who",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5esbt-xrgvv",
      "section": "powers",
      "title": "Pandorica (Doctor Who)",
      "universe": "Doctor Who",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5f6is-qr3ss",
      "section": "powers",
      "title": "Leviathan Bioship (Farscape)",
      "universe": "Farscape",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5fegb-wcz59",
      "section": "powers",
      "title": "Capital Ship (EVE Online)",
      "universe": "EVE Online",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": -18,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5g3vp-5hsmz",
      "section": "powers",
      "title": "Apocalypse-Class Titan (EVE Online)",
      "universe": "EVE Online",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": -25,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxv5hfzq-k1udc",
      "section": "powers",
      "title": "The Lexx (Lexx)",
      "universe": "Lexx",
      "categoryLabel": "Custom",
      "category": "Objects of Power",
      "cpDelta": 3,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8nbv3-sn8j1",
      "section": "powers",
      "title": "Perpetual (Warhammer: 40k)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": -15,
      "description": "You are a Perpetual, a form of mutant possessing immortality hypothesized to be the next evolution of humanity.\n\nYour body is ageless and utterly immortal, able to recover from any injury given enough time. Lop off one of your limbs and it'd simply sprout anew. Dissolve you in acid, and you'd spring out from the steaming froth in moments. Not even complete atomization would put an end to you, as your atoms would simply put themselves back together again.\n\nHowever, while your body may be immortal, your soul is not. Its annihilation would spell doom for you just as it would for any other person.",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8o7hk-da9jo",
      "section": "powers",
      "title": "Navigator (Warhammer: 40k)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": -20,
      "description": "You are now a psyker, and not just any psyker, but a Navigator. No one knows when or how your kind came to be, but the mutations that define you have made Navigators one of the most dangerous and invaluable tools of the Imperium.\n\nAside from the superficial changes to your physique, like sharp claws, teeth, and pale color of your skin, you've also grown a third eye on your forehead, known as the Warp Eye. This eye makes you resistant to the Warp's harrowing side effects, ensuring the stability of your mind and soul, and enables you to pierce the veil between the Materium and the Immaterium, between reality and the nightmarish realms beyond.\n\nThrough this eye, your psychic powers differ from others, as they are the result of your innate connection to the Warp and the legacy of your genes. You would see the Warp like none can see it, and be able to guide yourself and others through this dimension with such accuracy that it's like you're treading the back of your hand.\n\nYou will inherently know all the techniques cultivated by the Navis Nobilite over thousands of years, even before the empire had a name. From reading the threads of souls as if you were reading an open book, to unraveling those threads and destroying the soul completely; to exposing your eye to a mortal mind and bleeding them into the Warp, sapping their sanity; to making their skin boil and combusting them from the inside with a single gaze. You can pull entire starships into the Warp, dooming them to an eternity of hell, and bend Warp time with real time, essentially granting you minute precognition and localized time control, among many other abilities. You may not be able to psychically lift mountains, but you can easily topple titans by crushing them from the inside out.\n\nYour life expectancy exceeds 600 years, and the older you become, the more potent and devastating your powers grow. The durability of your Warp Eye increases as well, until it crystallizes into a dark orb so resilient that it can withstand even atomization without a scratch. As long as your third eye remains intact, your body can fully reform and regenerate from it.",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8om44-r78rz",
      "section": "powers",
      "title": "Aeldari (Warhammer: 40k)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": -15,
      "description": "You gain the physiology of an Eldar, better known as the Aeldari. With a lifespan of a few thousand years, untouched by illness, imperfection of old age, or disease. Although they may superficially resemble humans—primarily differing in their unusually sharp ears and generally taller stature—the comparison is limited to outward appearance. Beyond that, their biology, mentality, and even their very souls are entirely alien.\n\nYour body moves with supernatural grace and speed, appearing as a blur to those who cannot keep up. Your mind operates at a pace that far surpasses that of most human geniuses, rendering them seemingly uneducated by comparison. Additionally, your strength exceeds that of the average human; it would take an augmented human to match your level of power. You could effortlessly push your hand through a human's chest to crush their heart.\n\nAll Aeldari are psykers to some degree, being stronger than a human of the same psyker type. Even an untrained Aeldari could read the thoughts of a living being from a glance, while those with a modicum of training or experience could manipulate or crush the minds or weapons of foes with a simple glance. While you do not possess training, you do know how to go about making wraithbone.\n\nAeldari experience everything to a greater degree than humans; this can lead to them floating to the extremes of life. Do try not to birth a Chaos God in your new realm.",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8ps5f-h2tma",
      "section": "powers",
      "title": "Oni (Re:Zero)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": -10,
      "description": "You are an Oni. Outwardly, you look no different, but you can enter your Oni form, manifesting a pair of horns. In this state, your physical capabilities greatly surpass humans, capable of killing monsters with your bare fist. You also passively absorb ambient Mana, boosting both your physique and magic. Do be careful, as there is a chance of your going berserk.",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8r0kr-p6d0r",
      "section": "powers",
      "title": "Queen of Blades (StarCraft)",
      "universe": "StarCraft",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": -15,
      "description": "You are now the equal of the Queen of Blades herself, Sarah Kerrigan. You are durable enough to endure tank shells and barely flinch, strong enough to fling those same tanks around like toys, and fast enough to dodge being shot at by those tanks in the first place, and cross a battlefield in seconds. Additionally, you have a fantastic regeneration ability, being able to heal in seconds from almost anything, though this can be overwhelmed if enough damage is taken in a short amount of time. Finally, you also possess a pair of organic blades that are sharp enough to cut through almost anything.\n\nBut it's not just your body that has been enhanced. You are now a psychic of incredible power. You can make yourself invisible, have telepathy so powerful it takes effort to not read someone's surface thoughts, telekinesis strong enough to lift tanks and crumple them easily, and at the upper level, create city sized psionic storms that rip apart anything within them at the molecular level.\n\nFinally, you have the most important ability the Zerg possess. Your body is in a constant state of evolution, always making small adjustments to make itself stronger and more efficient, making you more resistant to things that harm you, and occasional mutations to give you new and useful abilities. This is a relatively slow process but you can massively improve your ability to evolve by consuming the biological essence of others. By doing this, you can not only evolve faster, but can also incorporate useful traits your prey possesses.\n\nYou can choose whether you have the biological armor or still appear human, a form that's between the two, or simply shapeshift it on and off at will.",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8s6a6-94w7d",
      "section": "powers",
      "title": "Vampire (Tensura)",
      "universe": "That Time I Got Reincarnated as a Slime",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": -20,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8smbd-29jn1",
      "section": "powers",
      "title": "Slime (Tensura)",
      "universe": "That Time I Got Reincarnated as a Slime",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": -10,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8t0qx-p1e7h",
      "section": "powers",
      "title": "Enlightened (Tensura)",
      "universe": "That Time I Got Reincarnated as a Slime",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": -15,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8tgr9-z22l8",
      "section": "powers",
      "title": "Greater Daemon (Tensura)",
      "universe": "That Time I Got Reincarnated as a Slime",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": -20,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8tpll-q9jsf",
      "section": "powers",
      "title": "Dragonoid (Tensura)",
      "universe": "That Time I Got Reincarnated as a Slime",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": -30,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8xe2i-niq05",
      "section": "powers",
      "title": "Demon (Sousou no Frieren)",
      "universe": "Sousou no Frieren",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": -10,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxw8xygf-ge85s",
      "section": "powers",
      "title": "Amazon (DC Comics)",
      "universe": "DC Comics",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": -15,
      "description": "You’ve been blessed by the Olympian Gods, being reborn as an Amazon. This bestows you with several abilities, starting with superhuman strength, durability, speed, agility, stamina, and reflexes.\n\nYou can fly, along with your senses and healing factor also being enhanced. This allows you to recover from mild to moderate injuries within seconds, as well as achieve self sustenance and immortality.\n\nUnlike other Amazons, you have full access to these powers even when outside of Themyscira.\n\nYou have the potential to match or even surpass the physical and fighting prowess of Princess Diana, as well as the combat knowledge from all styles of Amazon martial arts, all forms of weaponry on Themyscira, and proficiency in horseback riding.\n\nFinally, you have an increased affinity for learning and wielding magic.",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwounq0-8qve2",
      "section": "setting",
      "title": "Against the Gods",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 20,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwowmbd-kksj4",
      "section": "setting",
      "title": "Aliens vs Predator",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 10,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwoxbs5-ebyfu",
      "section": "setting",
      "title": "Assassin’s Creed",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 12,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwoy4zl-3wfpw",
      "section": "setting",
      "title": "Battletech",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 13,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwoyhlh-yjok8",
      "section": "setting",
      "title": "Ben 10",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 30,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwozmp2-oax20",
      "section": "setting",
      "title": "Bioshock",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 15,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwozs9l-qy47l",
      "section": "setting",
      "title": "Bleach",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 40,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwozwgl-jce0n",
      "section": "setting",
      "title": "Bloodborne",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 20,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp17gc-lexm0",
      "section": "setting",
      "title": "Bofuri",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp1qm6-mtord",
      "section": "setting",
      "title": "Buffy The Vampire Slayer",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp1xq9-m1rgc",
      "section": "setting",
      "title": "Chainsaw Man",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp2y41-hrlnh",
      "section": "setting",
      "title": "Code Geass",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp397a-j5mb9",
      "section": "setting",
      "title": "Command and Conquer",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp3b0g-62aiq",
      "section": "setting",
      "title": "Cthulhu Mythos",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp6na7-r7i89",
      "section": "setting",
      "title": "Danny Phantom",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp709j-vqv5w",
      "section": "setting",
      "title": "Dead Space",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp7iuy-omcgu",
      "section": "setting",
      "title": "Demon Slayer",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp7oks-5hfmf",
      "section": "setting",
      "title": "Destiny",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp990b-6lrut",
      "section": "setting",
      "title": "Evangelion",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp9fek-g8suv",
      "section": "setting",
      "title": "Fairy Tail",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwp9qkb-0rib0",
      "section": "setting",
      "title": "Fallout",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpa10p-4xv3s",
      "section": "setting",
      "title": "Familiar of Zero",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpalnl-3xpvs",
      "section": "setting",
      "title": "Frieren: Beyond Journey's End",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpbw1v-wrdg8",
      "section": "setting",
      "title": "Fullmetal Alchemist: Brotherhood",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpc7jq-deby2",
      "section": "setting",
      "title": "Gate: Thus the JSDF Fought There",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpcx3z-m378f",
      "section": "setting",
      "title": "Gundam",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpetft-jf4wf",
      "section": "setting",
      "title": "Highschool DxD",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpfnao-gw162",
      "section": "setting",
      "title": "Hyperdimension Neptunia",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwph35z-n0mil",
      "section": "setting",
      "title": "Infinite Dendrogram",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwphfsj-o4pzz",
      "section": "setting",
      "title": "Inheritance Cycle",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpig7r-uaiis",
      "section": "setting",
      "title": "KonoSuba",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpkxfn-ic51j",
      "section": "setting",
      "title": "Minecraft",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwplkcq-viuxx",
      "section": "setting",
      "title": "Mob Psycho 100",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpm232-c4lvr",
      "section": "setting",
      "title": "Muv Luv",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpm70v-uvnml",
      "section": "setting",
      "title": "Murder Drones",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpnwvo-61ppn",
      "section": "setting",
      "title": "Nier Automata",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwppdzo-jtudk",
      "section": "setting",
      "title": "One-Punch Man",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpqc6z-d4b95",
      "section": "setting",
      "title": "Pacific Rim",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpqugq-7otaf",
      "section": "setting",
      "title": "Percy Jackson and the Olympians",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwprgkd-ljf2u",
      "section": "setting",
      "title": "Problem Children Are Coming From Another World",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwps0tb-23bf3",
      "section": "setting",
      "title": "Raildex",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpsurv-f4va6",
      "section": "setting",
      "title": "Ranma 1/2",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwptf3b-jsmfm",
      "section": "setting",
      "title": "Re:Zero",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwptwhu-gecn6",
      "section": "setting",
      "title": "Resident Evil",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpu12m-occfb",
      "section": "setting",
      "title": "Revelation Space",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpub1t-ejk89",
      "section": "setting",
      "title": "Rick and Morty",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwputfv-dz43p",
      "section": "setting",
      "title": "Rimworld",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpv6nc-rb3ka",
      "section": "setting",
      "title": "Robocop",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpvaxt-21v3h",
      "section": "setting",
      "title": "RWBY",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpw05w-0162y",
      "section": "setting",
      "title": "Sailor Moon",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpw9y1-ctyvl",
      "section": "setting",
      "title": "Saint Seiya",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpxn03-4p2nw",
      "section": "setting",
      "title": "Shadowrun",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwpyndr-bjx70",
      "section": "setting",
      "title": "Starcraft",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwq0nq8-hr3c8",
      "section": "setting",
      "title": "Terraria",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwq1cqt-y9rnb",
      "section": "setting",
      "title": "The Chronicles of Narnia",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwq4p1e-qf8pn",
      "section": "setting",
      "title": "Warframe",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwq5tot-954ig",
      "section": "setting",
      "title": "XCOM",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxwq6wj6-l6w62",
      "section": "setting",
      "title": "Youjo Senki",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxcel7d-9oyuq",
      "section": "powers",
      "title": "Spartan-II Augmentation",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Physical Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxdv3mr-nmi6c",
      "section": "powers",
      "title": "Supersuit (Empowered)",
      "universe": "Empowered",
      "categoryLabel": "Custom",
      "category": "Wearable Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyfmns-i6lj1",
      "section": "powers",
      "title": "Gantz Suit (Gantz)",
      "universe": "Gantz",
      "categoryLabel": "Custom",
      "category": "Wearable Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxygkmv-npj1h",
      "section": "powers",
      "title": "Bible Black Grimoire (Bible Black)",
      "universe": "Bible Black",
      "categoryLabel": "Custom",
      "category": "Book Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyhg0j-2q3n7",
      "section": "powers",
      "title": "Nanosuit (Crysis)",
      "universe": "Crysis",
      "categoryLabel": "Custom",
      "category": "Wearable Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxymr6s-awbor",
      "section": "powers",
      "title": "Pactio (Negima!)",
      "originalTitle": "Pactio (Negimam)",
      "universe": "Negima!",
      "categoryLabel": "Custom",
      "category": "Magic and Mystic Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyvghh-8pgyr",
      "section": "setting",
      "title": "Paranormal Happenings",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "World & Reality Modifiers",
      "cpDelta": 10,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyvw7b-iuyyy",
      "section": "setting",
      "title": "Paranormal Perverts",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "World & Reality Modifiers",
      "cpDelta": 5,
      "description": "",
      "requires": [
        "Paranormal Happenings"
      ],
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxywbaf-hov8p",
      "section": "setting",
      "title": "Ghosts Everywhere",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "World & Reality Modifiers",
      "cpDelta": 8,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxywjlt-ll8gh",
      "section": "setting",
      "title": "Demons On Earth",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "World & Reality Modifiers",
      "cpDelta": 16,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxywshw-155pr",
      "section": "setting",
      "title": "Gods Walk the Earth",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "World & Reality Modifiers",
      "cpDelta": 20,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyx4qp-jpcru",
      "section": "setting",
      "title": "Pantheon Wars",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "World & Reality Modifiers",
      "cpDelta": 20,
      "description": "",
      "requires": [
        "Gods Walk the Earth"
      ],
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyxp7g-huiak",
      "section": "setting",
      "title": "Fae Courts Active",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "World & Reality Modifiers",
      "cpDelta": 12,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyyh8i-3d0bm",
      "section": "setting",
      "title": "Goblin Hordes Everywhere",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Character & Organization",
      "cpDelta": 15,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyymjq-m4j0t",
      "section": "setting",
      "title": "Dark Elf Underdark",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Character & Organization",
      "cpDelta": 12,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxxyyr92-qrnp3",
      "section": "setting",
      "title": "Beastman Tribes",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Character & Organization",
      "cpDelta": 8,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy0atmp-jqqih",
      "section": "setting",
      "title": "Ero Witch Cult",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Character & Organization",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy0iuux-6s9rd",
      "section": "powers",
      "title": "Portal Fleshlight",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Magical Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy16jwg-s496d",
      "section": "powers",
      "title": "Pseudo-Servant",
      "universe": "Fate",
      "categoryLabel": "Custom",
      "category": "Spiritual and Divine Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy16qcq-9rjhe",
      "section": "powers",
      "title": "Demi-Servant",
      "universe": "Fate",
      "categoryLabel": "Custom",
      "category": "Spiritual and Divine Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1effr-wa6w7",
      "section": "powers",
      "title": "Bridle",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxy1dzho-w9ls",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1eldw-c1261",
      "section": "powers",
      "title": "Blinders",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxy1dzho-w9ls",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1enqx-fcs75",
      "section": "powers",
      "title": "Plume",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxy1dzho-w9ls",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1exz5-8o7h9",
      "section": "powers",
      "title": "Pony Mask",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxy1dzho-w9ls",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1fzmq-3xvkx",
      "section": "powers",
      "title": "Ball Gag",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxy1fqhy-nzv7",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1g4bg-mnd5c",
      "section": "powers",
      "title": "Bit Gag",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxy1fqhy-nzv7",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1g6hn-i825u",
      "section": "powers",
      "title": "Dildo Gag",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxy1fqhy-nzv7",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1gf2b-dpp6s",
      "section": "powers",
      "title": "Ring Gag",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxy1fqhy-nzv7",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1gjuz-iq0l5",
      "section": "powers",
      "title": "Inflatable Gag",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxy1fqhy-nzv7",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1gm6c-rfz9d",
      "section": "powers",
      "title": "Spider Gag",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxy1fqhy-nzv7",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1h4lp-jma4u",
      "section": "powers",
      "title": "Panel Gag",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxy1fqhy-nzv7",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1i6lg-rejpw",
      "section": "powers",
      "title": "Wanton Whip",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Weapon Objects of Power",
      "cpDelta": 0,
      "description": "An ethereal whip that can only be seen by spiritually-sensitive creatures. If the whip strikes a person, it conjures one magical garment and forcibly equips it to the target's body. These garments are primarily bondage gear and fetishwear, and taking repeated hits from the whip will quickly result in being restrained and exposed in a humiliating costume. Any obstructing clothing disappears when an item is summoned. \nThe summoned equipment includes, but is not limited to, gags, shackles, fetters, arm/leg binders, spreader bars, corsets, piercings, blindfolds, anal/vaginal plugs, harnesses, collars, and leashes. The clothing summoned by this spell cannot be removed by mundane means and must be magically dispelled or destroyed. When an item is removed, any clothing that disappeared during its summoning will reappear.",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1nql2-jm4li",
      "section": "powers",
      "title": "Rein Attachments",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxy1dzho-w9ls",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxy1nz2n-ea1ck",
      "section": "powers",
      "title": "Carts & Carriages",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxy1dzho-w9ls",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxyixqnu-etgmr",
      "section": "powers",
      "title": "Asgardian (Marvel Comics)",
      "originalTitle": "Asgardian (Marvel)",
      "universe": "Marvel Comics",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxyripyk-jpm5s",
      "section": "powers",
      "title": "Wrist Cuffs",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxyricbb-4euw",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxyrisxk-bojnl",
      "section": "powers",
      "title": "Ankle Cuffs",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxyricbb-4euw",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxyrj6ck-8oe4y",
      "section": "powers",
      "title": "Interlocking Cuffs",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxyricbb-4euw",
      "cpDelta": 0,
      "description": "cuffs linked by a short six-inch chain.",
      "requires": [
        "Light-Bondage-4 AND Ankle Cuffs"
      ],
      "isCustom": true
    },
    {
      "id": "custom-sec-mxytqx4b-9wdq8",
      "section": "powers",
      "title": "Blanks (Warhammer 40k)",
      "universe": "Warhammer 40k",
      "categoryLabel": "Custom",
      "category": "Mental and Psychic Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxytr7n5-j1no7",
      "section": "powers",
      "title": "Pariah  (Warhammer 40k)",
      "universe": "Warhammer 40k",
      "categoryLabel": "Custom",
      "category": "Mental and Psychic Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxytthew-t0spq",
      "section": "setting",
      "title": "Underdark (Dungeons & Dragons)",
      "universe": "Dungeons & Dragons",
      "categoryLabel": "Custom",
      "category": "World & Reality Modifiers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxyuqf35-12437",
      "section": "powers",
      "title": "Telepath (Babylon 5)",
      "universe": "Babylon 5",
      "categoryLabel": "Custom",
      "category": "Mental and Psychic Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-opt-mxvgimtx-j0sdq",
      "section": "powers",
      "title": "Viltrumite Hybrid (Invincible)",
      "universe": "Invincible",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": -25,
      "description": "Your DNA is infused with Viltrumite DNA, granting you a physiology composed of Smart Atoms, which infuses you with super strength, super speed, super durability, flight, and hyper-evolved bodily processes such that you can hold your breath for extended periods of time. You are immune to all diseases short of something made specifically to affect a Viltrumite, have regeneration capable of healing pretty much anything as long as no more than a third of your brain or heart is destroyed, become stronger by pushing your limits, and have sufficient longevity to live for thousands of years. Your genetics become extremely dominant, capable of mixing with almost any species and creating a viable hybrid. Unfortunately, this comes with a weakness to certain sonic frequencies.",
      "isCustom": true
    },
    {
      "id": "custom-opt-mxy1xgv2-fwj8g",
      "section": "powers",
      "title": "Kitsune",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "You gain the physiology of a cunning fox spirit, granting sharp night vision, heightened hearing and scent, agile reflexes, and a natural knack for deceptive glamour and kitsunebi (phantom foxfire). Your aura carries an otherworldly allure that aids persuasion and misdirection, though startlement, flowing water, or polished mirrors can briefly betray your heritage.",
      "isCustom": true
    },
    {
      "id": "custom-opt-mxy1xrdv-0byob",
      "section": "powers",
      "title": "Kitsune Tails",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Fusions & Upgrades",
      "cpDelta": 0,
      "description": "You manifest an additional spectral or physical tail. Each new tail substantially expands your powers and longevity.",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxz95f9z-puno6",
      "section": "powers",
      "title": "Haemonculus Fleshcraft (Warhammer 40,000)",
      "universe": "Warhammer 40,000",
      "categoryLabel": "Custom",
      "category": "Technology and Artifice Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxzcc0r0-12z3u",
      "section": "setting",
      "title": "Nether Portal Inversion (Minecraft)",
      "universe": "Minecraft",
      "categoryLabel": "Custom",
      "category": "Event & History Modifiers",
      "cpDelta": 0,
      "description": "aa",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxzkkcd3-7rp6f",
      "section": "powers",
      "title": "Copy bondage",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Lesser Powers",
      "cpDelta": -4,
      "description": "You can copy any bondage/sex toys that you are currently wearing onto another person.",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxzls11z-4c6bk",
      "section": "powers",
      "title": "Spreader Bar",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxyricbb-4euw",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxzlt0pf-geeqa",
      "section": "powers",
      "title": "Chastity Bra",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxyricbb-4euw",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxzlt5ns-qtaq5",
      "section": "powers",
      "title": "Chastity Belt",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxyricbb-4euw",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxzo1tlu-vqvjv",
      "section": "powers",
      "title": "Gift of Tongues",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Lesser Powers",
      "cpDelta": -2,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxzo3jpr-l8mg1",
      "section": "powers",
      "title": "Sleepless",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Lesser Powers",
      "cpDelta": -3,
      "description": "You do not need to sleep at all. You can still choose to at will but you will never truly need it. It is still recommended to sleep sometimes to let your body heal.",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxzydnwp-om6f1",
      "section": "setting",
      "title": "Sabiroid (Space Engineers)",
      "universe": "Space Engineers",
      "categoryLabel": "Custom",
      "category": "World & Reality Modifiers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxzyehjw-nq7jw",
      "section": "setting",
      "title": "Biter (Factorio)",
      "universe": "Factorio",
      "categoryLabel": "Custom",
      "category": "World & Reality Modifiers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxzzref2-fwnxy",
      "section": "powers",
      "title": "Perfect Collar",
      "originalTitle": "Collar",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxyricbb-4euw",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-mxzzrubn-i27mr",
      "section": "powers",
      "title": "111111",
      "originalTitle": "Collar: Keyholder Clause",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxyricbb-4euw",
      "cpDelta": 0,
      "description": "Collar: Keyholder Clause\nCollar: Speak When Spoken To\nCollar: Step Bell: A little brass bell, and it rings on every footfall. Stuff it with cloth, it rings anyway. Wrap it in a pillow, the pillow rings.\nCollar: Tag Plate \nCollar: Recall",
      "requires": [
        "Perfect Collar"
      ],
      "isCustom": true
    },
    {
      "id": "custom-sec-my002vew-peeoy",
      "section": "powers",
      "title": "Trill (Star Trek)",
      "universe": "Star Trek",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "So you want a symbiotic slug living in your torso. Cool. Cool cool cool. Your skin develops a row of dark spots running from your temples down your neck, across your shoulders, and along your sides—like someone freckled you with a very specific stencil. You're otherwise humanoid, slightly more delicate in build, with a longer-than-average lifespan.\nUnjoined, you're just a slightly prettier, longer-lived humanoid with spots.",
      "isCustom": true
    },
    {
      "id": "custom-sec-my00ap7f-ux9c2",
      "section": "powers",
      "title": "Orion (Star Trek)",
      "universe": "Star Trek",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "Green skin. Let's just get that out of the way. Your entire body goes a rich, luminous emerald, and you will spend the first three days checking if it washes off. It doesn't. Your build shifts slightly—leaner, more angular, with a natural grace in your movement that reads as predatory. Your eyes go darker, sharper. And if you're female, you're going to discover the pheromone situation very quickly.\n\nOrion women emit a biochemical scent that acts as a low-grade compulsive suggestibility field on most humanoid males. Men in your vicinity become... pliable. Distracted. Eager to please.",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0g7dxr-fqktd",
      "section": "powers",
      "title": "Elf (Middle-earth)",
      "universe": "Middle-earth",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "Look at you, all luminous and ageless, stepping through forests like you grew out of the soil. And you did, kind of. Your sight pulls every colour into sharper focus, every whispered wind becomes language. You can walk through snow barefoot and feel nothing but the joy of it.",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0gb7ip-lhua5",
      "section": "powers",
      "title": "Dwarf (Middle-earth)",
      "universe": "Middle-earth",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "I hope you like tunnels. You're short, dense as iron ore, and your legs could kick through a granite slab without bruising. Dark halls feel like home—no claustrophobia, just the deep hum of the mountain settling around you.",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0gbie7-4zazg",
      "section": "powers",
      "title": "Hobbit (Middle-earth)",
      "universe": "Middle-earth",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "So you want to be the little one at the table. Fine. You're barely four feet, your feet are leathery and prehensile, and your appetite could bankrupt a dwarven warband. You slip through crowds unnoticed, your senses tuned to soil, growing things, and whether the kettle's boiling. Fear hits you, sure, but it slides off quick—you recover from horror that would break a Man. The real trade? Everything is big. Furniture, horses, door handles. You'll spend your life climbing just to sit at the same table.",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0h20lg-htxgn",
      "section": "powers",
      "title": "CPU (Hyperdimension Neptunia)",
      "universe": "Hyperdimension Neptunia",
      "categoryLabel": "Custom",
      "category": "Spiritual and Divine Powers",
      "cpDelta": 0,
      "description": "So you’re a Console Patron Unit now, a living goddess born straight out of gamer hype. Pretty sweet deal, honestly, until you remember you actually have to do paperwork unless you ditch it on your Oracle. When your people love you, the Shares roll in. Transform into HDD mode shrugging off hits that would flatten a normal mortal. Just don't let your popularity tank, or you'll lose fast.",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0h7ne8-kj9w4",
      "section": "powers",
      "title": "Lilim (Monster Girl Encyclopedia)",
      "universe": "Monster Girl Encyclopedia",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "You're A daughter of the Demon Lord",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0h9evl-s3sak",
      "section": "powers",
      "title": "Life Fiber Hybrid (Kill la Kill)",
      "universe": "Kill la Kill",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "So you're part clothes now. Life fibers thread your body, so wounds close while people watch and a fall that should end you leaves you annoyed. Your uniform is alive, drinks your blood to wake up, and talks — expect commentary mid-fight.",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0hh4v6-nay85",
      "section": "powers",
      "title": "Flügel (No Game No Life)",
      "universe": "No Game No Life",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "You are a Flügel, one of the winged creations of the Old Deus Artosh. Flight is effortless, your senses extend across vast distances, and your body is tough enough to survive atmospheric re-entry. The true edge lies in the vast magical reserves and the ability to reshape matter and energy through pure will when the situation demands it. Arrogance is almost a racial trait; most Flügel view lesser races as pieces on a board rather than equals.",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0hl91a-u1aow",
      "section": "powers",
      "title": "Succubus (Monster Girl Encyclopedia)",
      "universe": "Monster Girl Encyclopedia",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "So you're a Monster Girl Encyclopedia succubus? Charm is practically your calling card, but don't mistake that for a harmless party trick. Your magic is rich, seductive, and tuned to drawing human essence from willing or unwilling targets; that essence keeps your mana reserves thriving. Your appearance and temperament can vary wildly, but the common thread is an appetite for pleasure and connection. People may underestimate you right up until your spellwork takes hold.",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0hobl5-dihmw",
      "section": "powers",
      "title": "Siphoner Witch (The Vampire Diaries)",
      "universe": "The Vampire Diaries",
      "categoryLabel": "Custom",
      "category": "Magic and Mystic Powers",
      "cpDelta": 0,
      "description": "So you're a siphoner witch? Your coven probably made childhood awkward. Unlike other witches, you don't generate magic of your own; you draw it from enchanted objects, spells, and supernatural beings, then channel what you've taken into witchcraft. A cursed trinket is a battery, a spell is a meal, and a magical barrier is a resource waiting to be tapped. The hard part is finding enough power when the room is magically empty.",
      "requires": [
        "Witch {TVD}"
      ],
      "isCustom": true
    },
    {
      "id": "custom-sec-my0i2o9o-haria",
      "section": "setting",
      "title": "Raised by Wolves",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Franchise Universe",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0i7fz4-j6ota",
      "section": "powers",
      "title": "Dragon King (Exalted)",
      "universe": "Exalted",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "So you are one of Creation's original rulers? Humans arrived late to this world, and your saurian people remember the age before them. Your clade shapes your body: an Anklok is a walking wall of armour and spikes, while a Raptok is built for speed and predatory movement. Essence runs through you, helping you recover from wounds and shrug off disease. Your soul also carries echoes of earlier lives, though those memories may take time to surface.",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0ksypw-54gxi",
      "section": "powers",
      "title": "Vampire (Underworld)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0kt1ha-d6nn1",
      "section": "powers",
      "title": "Pantherian (How NOT to Summon a Demon Lord)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0kt65o-n39lz",
      "section": "powers",
      "title": "Lycan (Underworld)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0ktid8-gsqho",
      "section": "powers",
      "title": "Werebeast (No Game No Life)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0kto8x-clk8k",
      "section": "powers",
      "title": "Dhampir (No Game No Life)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0kts3k-qfyp7",
      "section": "powers",
      "title": "Corvinus Strain (Underworld)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0ku00t-h2dze",
      "section": "powers",
      "title": "Aasimar (Dungeons & Dragons)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0kugzp-8w0av",
      "section": "powers",
      "title": "Heretic God (Campione!)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Spiritual and Divine Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0kuirl-jsaob",
      "section": "powers",
      "title": "Campione (Campione!)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Spiritual and Divine Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0kv418-to47s",
      "section": "powers",
      "title": "Werewolf (The Vampire Diaries)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0kvc6o-xlsof",
      "section": "powers",
      "title": "Witch {TVD}",
      "originalTitle": "Witch (The Vampire Diaries)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Magic and Mystic Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0kyhoe-ij2ya",
      "section": "powers",
      "title": "Raksha / Fair Folk (Exalted)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0kyjbl-p90jc",
      "section": "powers",
      "title": "Mountain Folk / Jadeborn (Exalted)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0kyoda-66eu6",
      "section": "powers",
      "title": "Dragonborn (Dungeons & Dragons)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0kz0cy-1xas5",
      "section": "powers",
      "title": "Hullen (Killjoys)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Physical Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0kz89t-gvdjb",
      "section": "powers",
      "title": "Blackblood (The Outpost)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0kzos5-3pdr1",
      "section": "powers",
      "title": "Necromancer Android (Raised by Wolves)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Technology and Artifice Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0l0zl8-7e30x",
      "section": "powers",
      "title": "Wraith (Stargate)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0l42eq-zl2wf",
      "section": "powers",
      "title": "Face Dancer (Dune)",
      "universe": "Dune",
      "categoryLabel": "Custom",
      "category": "Physical Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0l4ej4-qkche",
      "section": "powers",
      "title": "Eternal / Homo Immortalis (Marvel Comics)",
      "universe": "Marvel Comics",
      "categoryLabel": "Custom",
      "category": "Physical Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0l4tj1-zqgt6",
      "section": "powers",
      "title": "Sontaran (Doctor Who)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0l4v4x-oege4",
      "section": "powers",
      "title": "Weeping Angel (Doctor Who)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0l5brw-f4wyf",
      "section": "powers",
      "title": "Coral Entity (Armored Core)",
      "universe": "Armored Core",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0l6gca-743n7",
      "section": "powers",
      "title": "Oni (Re:Zero - Starting Life in Another World)",
      "universe": "Re:Zero",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0l6l3x-eci5r",
      "section": "powers",
      "title": "Half-Elf (Re:Zero - Starting Life in Another World)",
      "universe": "Re:Zero",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0l7etq-j2lea",
      "section": "powers",
      "title": "Elf (Sousou no Frieren)",
      "originalTitle": "Elf (Frieren: Beyond Journey's End)",
      "universe": "Sousou no Frieren",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0l8jyv-9ycnv",
      "section": "powers",
      "title": "Goblin (Goblin Slayer)",
      "universe": "Goblin Slayer",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0l8wkl-1wgtv",
      "section": "powers",
      "title": "Demon Clan (The Seven Deadly Sins)",
      "universe": "The Seven Deadly Sins",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0l95ic-i52qi",
      "section": "powers",
      "title": "Goddess Clan (The Seven Deadly Sins)",
      "universe": "The Seven Deadly Sins",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0l9ghq-fydsg",
      "section": "powers",
      "title": "Children of the Forest (A Song of Ice and Fire)",
      "universe": "A Song of Ice and Fire",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0l9q9h-gky6h",
      "section": "powers",
      "title": "White Walker / The Others (A Song of Ice and Fire)",
      "universe": "A Song of Ice and Fire",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0la1ac-ly2dq",
      "section": "powers",
      "title": "Dryad (The Witcher)",
      "universe": "The Witcher",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0la53t-b6q9o",
      "section": "powers",
      "title": "Higher Vampire (The Witcher)",
      "universe": "The Witcher",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0la70u-95wdc",
      "section": "powers",
      "title": "Godling (The Witcher)",
      "universe": "The Witcher",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lahh7-yqfwn",
      "section": "powers",
      "title": "Exter (Valkyrie Drive)",
      "universe": "Valkyrie Drive",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lajob-4u920",
      "section": "powers",
      "title": "Liberator (Valkyrie Drive)",
      "universe": "Valkyrie Drive",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lapee-drx9n",
      "section": "powers",
      "title": "DearS (DearS)",
      "universe": "DearS",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0latuy-pru3a",
      "section": "powers",
      "title": "Vampire (Rosario + Vampire)",
      "universe": "Rosario + Vampire",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lazmc-zooub",
      "section": "powers",
      "title": "Succubus (Rosario + Vampire)",
      "universe": "Rosario + Vampire",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lb5n1-z6j0l",
      "section": "powers",
      "title": "Sekirei (Sekirei)",
      "universe": "Sekirei",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lbaod-qv48e",
      "section": "powers",
      "title": "Ashikabi (Sekirei)",
      "universe": "Sekirei",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lbg9a-xulwi",
      "section": "powers",
      "title": "Angeloid (Heaven's Lost Property)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lbl1m-dj54a",
      "section": "powers",
      "title": "Synapsian (Heaven's Lost Property)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0ldjej-7d2lp",
      "section": "powers",
      "title": "Angel (High School DxD)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0ldlhl-qrtlh",
      "section": "powers",
      "title": "Pureblood Devil (High School DxD)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0len2b-s74ee",
      "section": "powers",
      "title": "D'Angeline (Kushiel's Legacy)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Physical Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lexw8-9qnfz",
      "section": "powers",
      "title": "Xeelee (The Xeelee Sequence)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lf2nz-amfs3",
      "section": "powers",
      "title": "Photino Bird (The Xeelee Sequence)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lf73l-emtvz",
      "section": "powers",
      "title": "Qax (The Xeelee Sequence)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lf8ih-muozz",
      "section": "powers",
      "title": "Silver Ghost (The Xeelee Sequence)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lfn5w-qin4a",
      "section": "powers",
      "title": "Troll (Tales of Arcadia)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lfoqm-e43yo",
      "section": "powers",
      "title": "Akiridion (Tales of Arcadia)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lfu9v-kho0d",
      "section": "powers",
      "title": "Changeling (Tales of Arcadia)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lg90q-9q4w0",
      "section": "powers",
      "title": "Witch of the Church of Night (Chilling Adventures of Sabrina)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Magic and Mystic Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lgcar-4om1f",
      "section": "powers",
      "title": "Ex-machina (No Game No Life)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lgosy-ze0dp",
      "section": "powers",
      "title": "Malivore Golem (Legacies)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Physical Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lgx61-4a2n1",
      "section": "powers",
      "title": "Tribrid (Legacies)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Physical Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my0lgzj8-w1qmr",
      "section": "powers",
      "title": "True Dragon (Primal Hunter)",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Species and Genetics Powers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my19mqa5-ibne8",
      "section": "setting",
      "title": "Federation Core World (Star Trek)",
      "universe": "Star Trek",
      "categoryLabel": "Custom",
      "category": "Location",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my19mx0k-iks85",
      "section": "setting",
      "title": "Frontier Colony (Star Trek)",
      "originalTitle": "Frontier Colony",
      "universe": "Star Trek",
      "categoryLabel": "Custom",
      "category": "Location",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my19myx4-022kt",
      "section": "setting",
      "title": "Deep Space 9 (Star Trek)",
      "originalTitle": "Deep Space 9",
      "universe": "Star Trek",
      "categoryLabel": "Custom",
      "category": "Location",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my1ox2fr-j7u3p",
      "section": "powers",
      "title": "Forniphilic gag",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxy1fqhy-nzv7",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my1vh7gz-y9mdk",
      "section": "powers",
      "title": "Obedience Collar Mk-II",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxyricbb-4euw",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my1zkn0a-7lpcx",
      "section": "setting",
      "title": "Legalized Free Use",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Event & History Modifiers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my1zkp1l-fbx5w",
      "section": "setting",
      "title": "Carnal Utopias",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Event & History Modifiers",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my3sppso-343oi",
      "section": "powers",
      "title": "Extremis Virus",
      "originalTitle": "Extremis Virus Golden Sentry Serum ,  ,",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Consumable Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my3spsg4-lgpl5",
      "section": "powers",
      "title": "Terrigen Mists",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Consumable Objects of Power",
      "cpDelta": 0,
      "description": "",
      "isCustom": true
    },
    {
      "id": "custom-sec-my422i8a-m6za4",
      "section": "setting",
      "title": "First Contact Gone Wrong",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "Event & History Modifiers",
      "cpDelta": 0,
      "description": "The unknown species already regards the galaxy as hostile. Misunderstandings become atrocities, peaceful signals are ignored, and ending the conflict will require extraordinary proof that someone among their enemies deserves to be heard.",
      "isCustom": true
    },
    {
      "id": "custom-sec-my5t1vxx-z3hji",
      "section": "powers",
      "title": "Skysteel Slave Collar",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxyricbb-4euw",
      "cpDelta": 0,
      "description": "A permanently welded collar forged from skysteel and platinum, magic-resistant and unbreakable by mundane means. It marks you as property and cannot be removed without your master’s explicit release. The collar houses runes that suppress your magic and connect to your other restraints, ensuring that your neck, voice, and obedience are forever under your master’s absolute control.",
      "isCustom": true
    },
    {
      "id": "custom-sec-my5t2u2j-sfb98",
      "section": "powers",
      "title": "Dual-Plug Chastity Belt",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxyricbb-4euw",
      "cpDelta": 0,
      "description": "A silver-blue chastity belt locked around your pelvis, complete with a thick vaginal dildo and an anal plug molded after your master’s cock. The belt is welded shut and enchanted to vibrate, writhe, and stimulate you at random intervals. It keeps you perpetually aroused and filled, preventing any relief unless your master chooses to unlock it and take you himself.",
      "isCustom": true
    },
    {
      "id": "custom-sec-my5t3bt5-0cf31",
      "section": "powers",
      "title": "Nipple and Clit Ring Set:",
      "universe": "Universal",
      "categoryLabel": "Custom",
      "category": "custom-oop-sec-mxyricbb-4euw",
      "cpDelta": 0,
      "description": "Enchanted silver-blue rings pierced through your nipples and clitoris, each fitted with vibrating barbells and decorative chains. These piercings are locked in place with fire runes, making them permanent fixtures of your body. They tug with every breath, tease you endlessly, and serve as intimate jewelry that marks your most sensitive flesh as belonging solely to your master.",
      "isCustom": true
    }
  ],
  "deletedIds": [
    "custom-sec-mxu5eu9t-tyy6t",
    "custom-sec-mxu8dmc4-ce2hh",
    "custom-sec-mxy1h2tu-d08ux"
  ]
};
/* PERSISTED_EDITS_END */
