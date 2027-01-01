// The trials by ant, and the great one: what each is, in words and in data.
//
// A line has the nine core trials whoever it is. Next to them stands one trial
// for the way of life it has evolved into: a branch of the tree (tree.js). Each
// has a rule of play of its own, and every tier opens one more level of it. At
// the big tiers comes a great trial, and entering it sets the others back.
//
// The rules themselves are in challenges.js and the figures in trials.js, so this
// file is words and lists. Names come in two forms, as on the Matriline page.
import { trialWord, lessonWord } from "./words.js";

// `branches` are the ones it belongs to; `never` are ants of them whose own rule
// forbids it, and each of those has a trial that is hers alone.
const LIST = [
  { id: "k_lone", kind: "lone", branches: ["lone"],
    flavour: "Every one of them goes out alone. There is nobody to replace the one who does not come back.",
    debuff: "The nest holds only a handful of ants, and each of them fights like many. Columns go out only when you send them.",
    target: { kind: "hunted" },
    mastery: { type: "field", step: 1.15 },
    desc: "What the line learned hunting alone. Every level makes columns away from the nest fight harder, for good." },
  { id: "k_pack", kind: "pack", branches: ["pack"], never: ["eciton"],
    flavour: "For minutes there is nothing. Then all of them, one behind the other.",
    debuff: "Nothing comes for a long while, and then a whole pack at once, each stronger than the last.",
    target: { kind: "waves" },
    mastery: { type: "rally", step: 1.15 },
    desc: "What the line learned doing everything at once. Every level makes a rally bring more, for good." },
  { id: "k_trail", kind: "trail", branches: ["trail"], never: ["atta"],
    flavour: "One ant found it. Now everybody walks there, and nobody remembers another way.",
    debuff: "Food comes over one road and from nowhere else. The more foragers walk it, the more each of them brings. A lost attack wipes it out.",
    target: { kind: "runFood" },
    mastery: { type: "march", step: 1.2 },
    desc: "What the line learned on one road. Every level makes columns walk faster, for good." },
  { id: "k_herd", kind: "herd", branches: ["keeper"], never: ["polyergus"],
    flavour: "She has stopped looking for food. She owns it, and it has to be guarded.",
    debuff: "The colony lives on its aphids. Whatever else it gathers hardly counts, and a herd gives nothing unless a soldier watches it.",
    target: { kind: "runFood" },
    mastery: { type: "aphid", step: 1.2 },
    desc: "What the line learned from its herd. Every level brings more honeydew, for good." },
  { id: "k_skies", kind: "skies", branches: ["elem"],
    flavour: "Fire, then water, then wind, then stone. She does not fight any of them. She waits for hers.",
    debuff: "Four skies take turns, and each shuts one thing down: fire the way outside, water the mine, wind the brood, stone the queen.",
    target: { kind: "population" },
    mastery: { type: "mine", step: 1.15 },
    desc: "What the line learned under four skies. Every level brings more out of the mine, for good." },
  { id: "k_root", kind: "root", branches: ["rooted", "amber"],
    flavour: "There is no nest under the tree. There is only where the tree has reached.",
    debuff: "Nothing you build makes room. Only held regions do, and every one of them is taken by the army.",
    target: { kind: "regions" },
    mastery: { type: "gallery", step: 1.1 },
    desc: "What the line learned growing outwards. Every level lets the galleries hold more, for good." },
  { id: "k_chain", kind: "chain", branches: ["joined"],
    flavour: "One of each, holding on to the next. A chain with a gap is two heaps of ants.",
    debuff: "Ants count only as chains, and a chain is one ant of every kind it asks for. Each attempt asks for one kind more.",
    target: { kind: "chains" },
    mastery: { type: "build", step: 1.1 },
    desc: "What the line learned holding on. Every level makes buildings cheaper, for good." },
  { id: "k_watch", kind: "watch", branches: ["unburied"],
    flavour: "Every evening a few of them close the door from outside. They know what that means.",
    debuff: "Nobody inside fights at the door. Only the watch does: ants you send out, who never come back in and fade.",
    target: { kind: "held" },
    mastery: { type: "gate", step: 1.15 },
    desc: "What the line learned from the ones outside. Every level makes the nest stronger at its door, for good." }
];

export const ANT_TRIALS = LIST.map(t => Object.assign({}, t, {
  open: true, group: "ant", matriline: true, plan: "",
  mastery: Object.assign({ boost: true, desc: t.desc }, t.mastery)
}));
// names are read when they are shown, because the player can change them
for (const t of ANT_TRIALS) {
  Object.defineProperty(t, "name", { get: () => trialWord(t.id), enumerable: true });
  Object.defineProperty(t.mastery, "name", { get: () => lessonWord(t.id), enumerable: true });
}

// The great trial of tier 4: three core trials, one after the other, with one
// colony. Entering it sets back every other trial the line has cleared, and the
// food those levels gave; what they taught stays. It pays no number. Each level lets something through a reset that
// nothing else lets through (`gives`, read in game.js).
export const GREAT_TRIALS = [
  { id: "great4", kind: "great", group: "great", open: true, matriline: true, plan: "", top: 3, tier: 4,
    stages: ["drought", "siege", "repletes"],
    flavour: "Hunger, then war, then patience. The same colony, three times over.",
    debuff: "Three trials in a row with one colony, and no cleared level to help.",
    target: { kind: "population" },
    gives: ["Studies on the Plans tab stay when a new matriline begins",
      "The adaptations of the Matriline and its Haplotype stay when you cross the sea",
      "A line that begins again leaves one level of its strongest trait to every later line"] }
];
for (const t of GREAT_TRIALS) Object.defineProperty(t, "name", { get: () => trialWord(t.id), enumerable: true });
