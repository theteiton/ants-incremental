// The figures behind the trials, one table a trial. What a trial takes away and
// how it is paid back lives in challenges.js; the words on the cards in
// trialcards.js. This file imports nothing, so a trial can be retuned here
// without touching either.
//
// `goals` is what each of the five attempts asks of a line that has cleared
// nothing but the attempts before it. Where the rule itself gets harsher the ask
// stays about the same, and where a colony can still grow it rises.
// `power` is how fast the ask rises with what the line learned in OTHER trials
// (lineStrength in challenges.js), for the first attempt and the last, and
// `learns` names the masteries that help here. So a line that has cleared
// everything else still meets a trial and not a formality.
// `scale` is what is left of the thing the trial takes, attempt by attempt.
// Measured with the harness player: about 10 to 20 minutes for the first
// attempt and 25 to 45 for the last.
const GROWTH = ["food", "cap", "brood"];
export const TRIAL_FIGURES = {
  drought: { goals: [190, 245, 300, 460, 720], learns: GROWTH, power: [0.364, 0.361, 0.374, 0.379, 0.416] },
  blight: { goals: [500, 800, 1200, 1900, 2600], learns: GROWTH, power: [0.38, 0.371, 0.358, 0.345, 0.341] },
  dulosis: { goals: [320, 600, 850, 1700, 2800], learns: GROWTH, power: [0.294, 0.278, 0.282, 0.265, 0.255] },
  repletes: { goals: [3.5e5, 5e5, 1.1e6, 1.4e6, 1.8e6], learns: GROWTH, power: [0.59, 0.565, 0.52, 0.51, 0.5] },
  sealed: { goals: [1.1e6, 1.9e6, 2.7e6, 4e6, 4.1e6], learns: ["food", "cap", "nanitic"], power: [0.907, 0.896, 0.895, 0.89, 0.86] },
  barren: { goals: [600, 800, 900, 1000, 1050], learns: GROWTH, power: [0.378, 0.383, 0.397, 0.407, 0.424] },
  // attacks beaten back at the nest. Its foes learn as well, or a strong line would
  // sit it out: `foesBy` as in the trials by ant below
  siege: { goals: [8, 10, 12, 14, 16], foesLearn: ["soldier", "food", "brood", "cap"], foesBy: [0.19, 0.19, 0.185, 0.175, 0.165] },
  sterile: { goals: [500, 560, 590, 640, 720], learns: GROWTH, power: [0.272, 0.273, 0.274, 0.28, 0.298] },
  // the generation burns out sooner each time, so what it can gather shrinks.
  // Laying without a stop reaches 269K, 114K and 38K on attempts one, three and
  // five; stopping at the right crowd reaches two to three times that. From the
  // third attempt on the goal needs the stop, which is what the trial is about.
  callow: { goals: [4.9e5, 7e5, 1.25e6, 2.1e6, 3.2e6], learns: ["food", "nanitic"], power: [1.1, 1.095, 1.09, 1.08, 1.07] },
  sp_atta: { goals: [2400, 2900, 3800, 5500, 7700], learns: GROWTH, power: [0.313, 0.328, 0.334, 0.332, 0.325],
    scale: [0.5, 0.25, 0.117, 0.056, 0.027] },
  sp_solenopsis: { goals: [1.9e4, 2e4, 9e4, 1.7e5, 2.7e5], learns: GROWTH, power: [0.899, 1.007, 0.962, 0.967, 0.967],
    scale: [1, 0.85, 0.72, 0.6, 0.5] },
  sp_camponotus: { goals: [1500, 2200, 3100, 3800, 5300], learns: GROWTH, power: [0.336, 0.345, 0.338, 0.352, 0.353],
    scale: [0.4, 0.3, 0.22, 0.16, 0.12] },
  sp_eciton: { goals: [5, 7, 9, 11, 14],
    scale: [0.4, 0.24, 0.144, 0.086, 0.052], foes: [0.24, 0.24, 0.24, 0.24, 0.25],
    foesLearn: ["soldier", "food", "brood", "cap"], foesBy: [0.286, 0.27, 0.26, 0.24, 0.222] },
  sp_myrmecocystus: { goals: [5.5e6, 7.5e6, 2e7, 4.8e7, 1.1e8], learns: GROWTH, power: [0.293, 0.312, 0.266, 0.23, 0.195],
    scale: [0.25, 0.155, 0.096, 0.06, 0.037] },
  sp_polyergus: { goals: [1200, 2200, 3400, 5000, 6600], learns: GROWTH, power: [0.249, 0.238, 0.228, 0.229, 0.235],
    scale: [0.5, 0.42, 0.35, 0.3, 0.25] }
};

// The trials by ant (anttrials.js). `goals` and `power` as above. `foes` is how
// much stronger what attacks is, attempt by attempt, and `foesBy` how fast that
// rises with what the line learned (`foesLearn`). The rest is each one's rule.
const FIGHT = ["soldier", "food", "brood", "cap"];
Object.assign(TRIAL_FIGURES, {
  // ants the nest holds, and how many times harder each fights
  k_lone: { goals: [800, 1200, 1500, 2000, 3000], room: [60, 54, 48, 42, 36], fight: 8, from: 4 },
  // attackers to a pack, seconds of quiet, and how much stronger each is than the one before it
  k_pack: { goals: [4, 5, 6, 7, 8], pack: [5, 6, 6, 7, 8], quiet: 150, step: 1.12, from: 64,
    foes: [4, 4.2, 4.4, 4.2, 3.9], foesLearn: FIGHT, foesBy: [0.38, 0.385, 0.394, 0.4, 0.409] },
  // seconds until a road is at its best, foragers for it to carry a full load, and the most it can
  k_trail: { goals: [1e10, 3.5e10, 1.3e11, 6e11, 2.5e12], learns: GROWTH, power: [1.139, 1.125, 1.114, 1.09, 1.065],
    warm: [180, 240, 300, 360, 420], crowd: 150, most: 4, foes: [3, 4.2, 4.2, 6, 8], foesLearn: FIGHT, foesBy: [0.39, 0.395, 0.405, 0.4, 0.39] },
  // what is left of everything that is not honeydew
  k_herd: { goals: [1.8e9, 1.5e10, 1.3e11, 8e11, 5e12], learns: GROWTH, power: [1.18, 1.17, 1.155, 1.11, 1.066],
    other: [0.2, 0.15, 0.1, 0.07, 0.04] },
  // seconds a sky lasts, and what is left of what it shuts down
  k_skies: { goals: [1300, 1700, 2200, 3000, 4000], learns: GROWTH, power: [0.32, 0.33, 0.337, 0.328, 0.32],
    lasts: 90, calm: 180, left: [0.3, 0.2, 0.1, 0.05, 0] },
  // ants the bare nest holds, and how many more with every held region
  k_root: { goals: [5, 7, 9, 13, 17], base: 60, each: [30, 28, 26, 24, 22], from: 4,
    foes: [0.43, 0.5, 0.6, 0.7, 0.75], foesLearn: ["soldier", "food"], foesBy: 0.385 },
  // kinds of ant in a chain
  k_chain: { goals: [150, 210, 270, 300, 325], learns: GROWTH, power: [0.2, 0.29, 0.31, 0.33, 0.36], kinds: [3, 4, 5, 6, 7], from: 16 },
  // what one ant outside is worth in soldiers, and how long until half of that is gone
  k_watch: { goals: [8, 10, 12, 14, 16], every: 90, worth: 4, half: 240, from: 64, foes: [65, 80, 100, 120, 160], foesLearn: FIGHT, foesBy: 0.36 },
  // the attempt of its three core trials it begins with, counted from 0
  // what of their goals it asks, and for how many times the food its ants could
  // hold when the last test began
  // (a pack comes out of the siege with two to three times the ants of anybody else)
  great4: { goals: [0], from: 2, asks: [0.75, 1, 1], hold: 5, holdBy: { pack: 3 } }
});
export const CHAIN = ["forager", "digger", "excavator", "nurse", "soldier", "scout", "herder", "gardener"];

const LAST = 4;

export function trialFigures(id) {
  return TRIAL_FIGURES[id] || { goals: [600] };
}

export const at = (list, level) => list[Math.max(0, Math.min(list.length - 1, level))];

// one figure an attempt, or the first and the last of five with the rest between
export function trialPowerAt(id, level) {
  const p = trialFigures(id).power;
  return !p ? 0 : p.length > 2 ? at(p, level) : p[0] + (p[1] - p[0]) * Math.min(1, level / LAST);
}

export function trialGoalAt(id, level) {
  return at(trialFigures(id).goals, level);
}

export function trialScaleAt(id, level) {
  const scale = trialFigures(id).scale;
  return scale ? at(scale, level) : 1;
}

// a goal the player can read: three figures, never a stray digit
export function tidyGoal(n) {
  if (!(n >= 100)) return Math.round(n);
  const unit = Math.pow(10, Math.floor(Math.log10(n)) - 1) / 2;
  return Math.round(n / unit) * unit;
}

// How often something finds a colony that lives by raiding. Six minutes of
// waiting between two jumps was most of these two trials.
export const RAIDER_INTERVAL = 0.6;

// what comes for a column that has stopped walking, attempt by attempt
const HALTED_THREAT = [1.5, 2.2, 3.2, 4.6, 6.5];
export function haltedThreatAt(level) {
  return at(HALTED_THREAT, level);
}

// What a line that raids for its workers is asked in the colony trials: a share
// of the Slave-Maker's headcount, and of what a sealed nest full of foragers
// would gather.
export const RAIDER_ASK = { ants: 0.5 };
// The old ants whose own rule makes a core trial far easier or far harder than it
// is for everybody else: what of its goal they are asked, and how strong its
// attackers are for them. Measured one by one (TRIALS.md).
export const LINE_ASK = {
  sealed: { polyergus: 0.07, atta: 0.15 },
  callow: { polyergus: 0.6 }
};
// The same for a colony that lives in a way of its own (lives.js): in rock that cannot
// be dug a pack has no cache to carry from, a herd no barn, and the dead nothing to dig.
export const LIFE_ASK = {
  sealed: { pack: 0.4, unburied: 0.5, keeper: 0.6, amber: 0.85 }
};
export const LINE_FOES = { siege: { eciton: 0.6, myrmecocystus: 0.3 } };
