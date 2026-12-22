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

/* PERSISTED_EDITS_START -- Auto-written by the dev server when in-app edits change. Do not edit manually. */
export const PERSISTED_EDITS: PersistedEdits = {
  "entryOverrides": {
    "bene-gesserit": {
      "title": "Vault",
      "requires": [
        "mind-palace"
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
