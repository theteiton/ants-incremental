// The figures behind the trials, one table a trial. What a trial takes away and
// how it is paid back lives in challenges.js; the words on the cards in
// trialcards.js. This file imports nothing, so a trial can be retuned here
// without touching either.
//
// `goals` is what each of the five attempts asks of a line that has cleared
// nothing but the attempts before it. `power` is how fast the ask rises with
// what the line has learned from the other trials (lineStrength in
// challenges.js), so a mastered line meets a trial and not a formality.
// Both are measured with the harness player: 10 to 15 minutes for the first
// attempt, 35 to 50 for the last.
export const TRIAL_FIGURES = {
  drought: { goals: [600, 1000, 1665, 2774, 4622], power: 0.2 },
  blight: { goals: [500, 833, 1388, 2312, 3852], power: 0.2 },
  dulosis: { goals: [300, 500, 833, 1387, 2311], power: 0.2 },
  repletes: { goals: [4e5, 6.66e5, 1.11e6, 1.85e6, 3.08e6], power: 0.2 },
  sealed: { goals: [400, 666, 1110, 1850, 3081], power: 0.2 },
  barren: { goals: [600, 1000, 1665, 2774, 4622], power: 0.2 },
  siege: { goals: [15, 15, 15, 15, 15], power: 0 },
  sterile: { goals: [600, 600, 600, 600, 600], power: 0.2 },
  callow: { goals: [28000, 28000, 28000, 28000, 28000], power: 0.2 },
  // `scale` is what is left of the thing the trial takes, attempt by attempt
  sp_atta: { goals: [500, 833, 1388, 2312, 3852], power: 0.2, scale: [0.3, 0.15, 0.075, 0.037, 0.018] },
  sp_solenopsis: { goals: [500, 833, 1388, 2312, 3852], power: 0.2, scale: [1, 0.85, 0.72, 0.6, 0.5] },
  sp_camponotus: { goals: [500, 833, 1388, 2312, 3852], power: 0.2, scale: [0.4, 0.3, 0.22, 0.16, 0.12] },
  sp_eciton: { goals: [6, 7, 8, 9, 10], power: 0, scale: [0.4, 0.24, 0.144, 0.086, 0.052] },
  sp_myrmecocystus: { goals: [2e5, 3.3e5, 5.5e5, 9.2e5, 1.54e6], power: 0.2, scale: [0.25, 0.155, 0.096, 0.06, 0.037] },
  sp_polyergus: { goals: [300, 500, 833, 1387, 2311], power: 0.2, scale: [0.5, 0.42, 0.35, 0.3, 0.25] }
};

export function trialFigures(id) {
  return TRIAL_FIGURES[id] || { goals: [600], power: 0 };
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
