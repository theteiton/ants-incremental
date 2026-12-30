// Danger: how hard this colony has it. One whole number for its whole life,
// picked at the landing, from 0 up to the highest level the line has opened.
//
// Every level makes every enemy DANGER.foe times as strong, wherever it is: at
// the nest, on the map, in the Territory, in the shaft. What they leave behind is
// counted as if they were not (raids.js hardness), so a harder colony never grows
// for free. At some levels a rule changes as well, and that stays for every level
// above (DANGER_RULES).
//
// A flight is paid DANGER.pay more for each level, a third of it for each attack
// on the nest won in a row, up to three. So nobody is paid for a level they only
// sat through: behind a closed entrance, in hiding, or flying before anything had
// come. Three in a row also clear the level, and the flight then opens the next,
// or several if the closest of the three was won by far.
//
// The level can be stepped down while the colony lives and never up, so what it
// stands at is always the lowest it had. Level 0 is the ordinary game. Trials, the
// first colony of a matriline and the first over the sea are founded without a
// landing of their own choice, so they stand at 0.
//
// game.danger, per nest:
//   level   what it stands at
//   row     by how much the attacks of the running row were won, the last three
//   best    the longest row so far, 3 at most: what is paid, and never lost again
//   opens   the highest level its flight will open
// stats.dangerTop is the highest level opened. No reset takes it.
//
// A leaf: everything that fights asks here.
import { tableOpen } from "./royaltable.js";

// exported so the balance sims can try other values; every number is Claude's
export const DANGER = {
  foe: 1.4,       // each level: every enemy times this
  pay: 0.1,       // each level: this much more score
  row: 3,         // attacks on the nest won in a row that clear a level
  opens: 5,       // the most levels one flight can open
  most: 99,
  toll: 6,        // "toll": what a won fight costs in soldiers, times
  often: 2 / 3,   // "first": of the usual wait between attacks on the nest
  frost: 360      // "frost": seconds of the first mild season (winter.js)
};

// The rules that change, each from its level up. Every one asks for another
// plan: grow on what the colony gathers itself, send more than a fight needs,
// leave the ground alone, keep the army home, be ready before the frost. What did
// nothing in the simulations is not here (enemies that grow without an end, two at
// once, more taken by a lost attack, no small attackers, a longer winter).
export const DANGER_RULES = [
  { id: "first", level: 1, name: "No easy start",
    text: () => "the first three attackers come at full strength, not at a quarter, a half and three quarters of it, and the wait between two attacks on the nest is a third shorter: 4 minutes instead of 6 for most ants. Each leaves a third less, so an hour of them brings the same." },
  { id: "bare", level: 3, name: "Nothing to eat on them",
    text: () => "beaten enemies leave protein and no food." },
  { id: "toll", level: 5, name: "Hard fights",
    text: () => "a won fight costs " + DANGER.toll + " times as many soldiers, at the nest and on the map. An army far stronger than the enemy still loses next to none." },
  { id: "poor", level: 8, name: "Barren ground",
    text: () => "the regions held around the nest give no bonus. What is beaten there still counts for Strength." },
  { id: "frost", level: 12, name: "Early frost",
    text: () => "the first autumn comes " + DANGER.frost / 60 + " minutes after the nest has 256 ants instead of 15, and winter comes after it." }
];
export function ruleText(rule) { return rule.text(); }
export function rulesAt(level) { return DANGER_RULES.filter(r => r.level <= level); }
const RULE = {};
for (const r of DANGER_RULES) RULE[r.id] = r;

export function blankDanger() {
  return { level: 0, row: [], best: 0, opens: 0 };
}

const whole = x => (Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);

export function cleanDanger(data) {
  const out = blankDanger();
  if (!data || typeof data !== "object") return out;
  out.level = Math.min(DANGER.most, whole(data.level));
  if (Array.isArray(data.row)) out.row = data.row.filter(x => Number.isFinite(x) && x >= 1).slice(-DANGER.row);
  out.best = Math.min(DANGER.row, Math.max(whole(data.best), out.row.length));
  out.opens = Math.min(DANGER.most, whole(data.opens));
  return out;
}

export function dangerLevel(game) {
  return (game.danger && game.danger.level) || 0;
}

export function dangerRule(game, id) {
  const level = dangerLevel(game);
  return level > 0 && level >= RULE[id].level;
}

// what every enemy is multiplied by
export function foeAt(level) {
  return Math.pow(DANGER.foe, level);
}
export function dangerFoe(game) {
  return foeAt(dangerLevel(game));
}

// what the score is multiplied by: a level in full, and what this colony has of it
export function payAt(level) {
  return 1 + DANGER.pay * level;
}
export function dangerPay(game) {
  const d = game.danger;
  return d ? 1 + (payAt(d.level) - 1) * Math.min(1, d.best / DANGER.row) : 1;
}

// ------------------------------------------------------------- opening levels

export function dangerOpen(game) {
  return !!(game.stats && game.stats.dangerOpen) || tableOpen(game);
}

export function dangerTop(game) {
  return dangerOpen(game) ? Math.min(DANGER.most, whole(game.stats.dangerTop)) : 0;
}

export function clampDanger(game, level) {
  return Math.min(dangerTop(game), whole(level));
}

// The highest level the next colony can be given: what is open, and what the
// flight of this one opens on the way.
export function dangerReach(game) {
  return Math.max(dangerTop(game), dangerOpen(game) ? (game.danger && game.danger.opens) || 0 : 0);
}

// An attack on the nest is over. `margin` is how many times its strength the nest
// had, the easy first attackers counted at their full strength.
export function noteAttack(game, won, margin) {
  if (game.challenge) return;
  const d = game.danger || (game.danger = blankDanger());
  if (!won) { d.row = []; return; }
  d.row = d.row.concat([Math.max(1, margin)]).slice(-DANGER.row);
  d.best = Math.max(d.best, d.row.length);
  if (d.row.length >= DANGER.row) d.opens = Math.max(d.opens, Math.min(DANGER.most, d.level + opensBy(Math.min(...d.row))));
}

// how many levels three attacks won by at least this much open
export function opensBy(margin) {
  return Math.max(1, Math.min(DANGER.opens, Math.floor(Math.log(margin) / Math.log(DANGER.foe) + 1e-9)));
}

// The queens fly. Returns the highest level open now if that is new, else 0.
export function openByFlight(game) {
  const opens = (game.danger && game.danger.opens) || 0, had = game.stats.dangerTop || 0;
  if (!(opens > had)) return 0;
  game.stats.dangerTop = opens;
  return opens;
}

// A save from before Danger. Whoever had cleared the Endless Siege could ask for
// stronger raids, and starts with the levels that come nearest to what they had set.
const OLD_SETTINGS = { sheltered: 1, unchecked: 2, hunted: 4, relentless: 6 };
export function dangerForSave(game, siege) {
  const m = game.matriline || {};
  game.stats.dangerTop = siege ? OLD_SETTINGS[game.settings.raidDifficulty] || OLD_SETTINGS.sheltered : 0;
  if (siege || m.resets > 0 || (m.finished || []).length || (game.kin && game.kin.crossings > 0)) game.stats.dangerOpen = true;
}

// What stays open through a new matriline and the crossing, which clear the royal table.
export function keepDangerOpen(game) {
  if (dangerOpen(game)) game.stats.dangerOpen = true;
}

// a queen has landed: `level` is what was picked for her colony
export function beginDanger(game, level) {
  game.danger = blankDanger();
  game.danger.level = clampDanger(game, level);
}

// a daughter walks out into the same country as her mother
export function daughterDanger(game) {
  return Object.assign(blankDanger(), { level: dangerLevel(game) });
}

// one level easier, for good. The row it was winning was won at the harder level,
// so what it had counts, and the next row starts afresh.
export function stepDown(game) {
  const d = game.danger;
  if (!d || !(d.level > 0)) return false;
  d.level--;
  d.row = [];
  return true;
}
