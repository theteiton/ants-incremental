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
  drought: { goals: [170, 190, 210, 220, 240], learns: GROWTH, power: [0.27, 0.18] },
  blight: { goals: [350, 650, 1100, 1350, 1400], learns: GROWTH, power: [0.09, 0.13] },
  dulosis: { goals: [170, 240, 400, 650, 1000], learns: GROWTH, power: [0.4, 0.41] },
  repletes: { goals: [150000, 250000, 600000, 1200000, 2500000], learns: GROWTH, power: [0.25, 0.43] },
  sealed: { goals: [700000, 1300000, 2000000, 3000000, 3000000], learns: ["food", "cap", "nanitic"], power: [0.92, 0.8] },
  barren: { goals: [400, 650, 650, 700, 700], learns: GROWTH, power: [0.14, 0.34] },
  siege: { goals: [15, 15, 15, 15, 15] },
  sterile: { goals: [450, 480, 480, 480, 500], learns: GROWTH, power: [0, 0.12] },
  // the generation burns out sooner each time, so what it can gather shrinks.
  // Laying without a stop reaches 269K, 114K and 38K on attempts one, three and
  // five; stopping at the right crowd reaches two to three times that. From the
  // third attempt on the goal needs the stop, which is what the trial is about.
  callow: { goals: [300000, 250000, 170000, 100000, 60000], learns: ["food", "nanitic"], power: [1, 1] },
  sp_atta: { goals: [150, 300, 480, 600, 620], learns: GROWTH, power: [0.3, 0.3],
    scale: [0.5, 0.25, 0.117, 0.056, 0.027] },
  sp_solenopsis: { goals: [80000, 450000, 850000, 1000000, 1500000], learns: GROWTH, power: [0.5, 0.47],
    scale: [1, 0.85, 0.72, 0.6, 0.5] },
  sp_camponotus: { goals: [450, 1000, 2000, 2800, 4000], learns: GROWTH, power: [0.18, 0.25],
    scale: [0.4, 0.3, 0.22, 0.16, 0.12] },
  sp_eciton: { goals: [6, 7, 8, 9, 10], scale: [0.4, 0.24, 0.144, 0.086, 0.052] },
  sp_myrmecocystus: { goals: [80000, 160000, 800000, 2000000, 4000000], learns: GROWTH, power: [0.47, 0.47],
    scale: [0.25, 0.155, 0.096, 0.06, 0.037] },
  sp_polyergus: { goals: [160, 220, 300, 400, 500], learns: GROWTH, power: [0.35, 0.4],
    scale: [0.5, 0.42, 0.35, 0.3, 0.25] }
};

const LAST = 4;

export function trialFigures(id) {
  return TRIAL_FIGURES[id] || { goals: [600] };
}

export function trialPowerAt(id, level) {
  const p = trialFigures(id).power;
  return p ? p[0] + (p[1] - p[0]) * Math.min(1, level / LAST) : 0;
}

const at = (list, level) => list[Math.max(0, Math.min(list.length - 1, level))];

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
export const RAIDER_ASK = { ants: 0.5, sealed: 0.07 };
