// The colony score: what a colony was, written out when its queens fly.
//
// Three results that pull apart, because one figure for everything has one best
// colony. Size is the ants. Strength is what the colony has beaten: every enemy
// counts with its strength, and an attack on the nest that was lost takes its
// strength off again. Stores is the food put by, in minutes of what the colony
// earns at its best, because an amount says nothing between a small colony and
// a large one. The sum is multiplied by the queens who fly and by the Danger
// the colony lived under, and the line is paid for it in Royal Jelly.
//
// sheet(game) is the one place all of it is worked out, so what the screen
// shows and what a flight pays cannot differ.
//
// The tally (game.tally, per nest) is what a colony has to remember for it:
//   beaten  strength of the enemies beaten, less that of the attacks lost
//   rate    the best steady food rate it has had, in food a second
//   aside   food in the store that does not count: got for protein, or carried
//           over from another colony or another line
//   spoils  food in the store that was taken from beaten enemies. They count as
//           Strength already, and one boss can be worth an hour of food. The
//           queens of the last brood may eat it
//   full    seconds the jars have stood full, in a colony that keeps its food in
//           its own bodies and could never hold a minute's worth
//   from    the colony's age when the count began: 0, or the matriline it stood
//           through (game.js doMatrilineReset)
//   best, bestAt, look  the most points for each hour of its life this colony has
//           stood for since it could fly, when that was, and when it was last looked at
//   old     it ran before there was a tally (oldTally)
//
// raids.js and territory.js write into it, so nothing here may be needed while
// the modules load.
import { achievementJellyBonus, foodCap, foodPerSecond, population } from "./ants.js";
import { queensReady } from "./alates.js";
import { dangerPay } from "./danger.js";
import { eventFoodMult } from "./events.js";
import { kinPay } from "./kin.js";
import { landSurfaceMult, steadyLand } from "./landing.js";
import { speciesFlightGate } from "./matriline.js";
import { PRESTIGE_UNLOCK } from "./prestige.js";
import { tableOpen } from "./royaltable.js";
import { lineAnts } from "./supercolony.js";
import { killMade } from "./ways.js";
import { isWinter } from "./winter.js";

// exported so the balance sims can try other values; every number is Claude's
export const SCORE = {
  size: 30, sizePower: 0.8,                            // of ants / 1,000
  strength: 12, foe: 10000, strengthPower: 0.42,       // of strength beaten / foe
  stores: 10, storesSize: 0.5, storesPower: 0.6,       // of ants / 1,000, and of minutes
  queen: 0.1,          // what every queen after the first adds
  points: 10,          // points for one Royal Jelly
  jarFull: 0.9,        // jars this full count as full
  jarMax: 1200,        // seconds of full jars that count
  look: 10             // seconds between two looks at the points an hour
};

const num = x => (Number.isFinite(x) && x > 0 ? x : 0);

// ------------------------------------------------------------- the tally

export function blankTally() {
  return { beaten: 0, rate: 0, aside: 0, spoils: 0, full: 0, from: 0, best: 0, bestAt: 0, look: 0 };
}

function tally(game) {
  return game.tally || (game.tally = blankTally());
}

export function cleanTally(data) {
  const out = blankTally();
  for (const key in out) out[key] = num(data && data[key]);
  if (data && data.old) out.old = true;
  return out;
}

// A colony that was running before there was a tally. Its flight used to pay 5%
// more for every raid won, so it is given the enemies that are worth exactly
// that beside its ants. It is paid in plain jelly as it was, and as the figure
// is made up it sets no record.
export function oldTally(game) {
  const won = Math.max(0, (game.raidsWon || 0) - ((game.since && game.since.won) || 0));
  // what was put by before scores were kept was never paid for, and is not now
  const aside = num(game.food) + num(game.plan && game.plan.saved) + num(game.dig && game.dig.put);
  if (!won) return Object.assign(blankTally(), { aside });
  const p = lineAnts(game, population(game)) / 1000;
  const points = SCORE.size * Math.pow(p, SCORE.sizePower) * won / 20;
  return Object.assign(blankTally(), { old: true, aside,
    beaten: SCORE.foe * Math.pow(points / SCORE.strength, 1 / SCORE.strengthPower) });
}

export function tallyWin(game, power, food) {
  const t = tally(game);
  t.beaten += num(power);
  t.spoils += num(food);
  killMade(game);
}

export function tallyLoss(game, power) {
  const t = tally(game);
  t.beaten = Math.max(0, t.beaten - num(power));
}

// food that came into the store and does not count
export function setAside(game, food) {
  tally(game).aside += num(food);
}

// What the colony earns on an ordinary day: `rate` is what it earns this second,
// and a rally, a wing, a flood, a rich bank, winter and what a visitor left
// running are taken out of it.
export function steadyRate(game, rate) {
  if (game.rallyTime > 0 || game.wingStrip > 0 || landSurfaceMult(game) !== 1 || isWinter(game)) {
    rate = foodPerSecond(Object.assign({}, steadyLand(game), { rallyTime: 0, wingStrip: 0 }));
  }
  return rate / Math.max(1, eventFoodMult(game));
}

// Once a tick, when everything in it is paid. `rate` is the steady food rate it
// began with.
export function tallyTick(game, dt, rate) {
  const t = tally(game);
  if (rate > t.rate) t.rate = rate;
  t.aside = Math.min(t.aside, Math.max(0, game.food));
  t.spoils = Math.min(t.spoils, Math.max(0, game.food - t.aside));
  const holds = foodCap(game);
  if (holds > 0) t.full = game.food >= holds * SCORE.jarFull ? Math.min(SCORE.jarMax, t.full + dt) : 0;
  const now = game.runTime || 0;
  if (now - t.look < SCORE.look) return;
  t.look = now;
  // before it can fly there is nothing to wait with
  if (lineAnts(game, population(game)) < speciesFlightGate(game, PRESTIGE_UNLOCK)) return;
  const hourly = scorePerHour(game, sheet(game));
  if (hourly >= t.best) { t.best = hourly; t.bestAt = now; }
}

// how long this colony has worked for its score, in minutes
export function colonyMinutes(game) {
  return Math.max(0, (game.runTime || 0) - ((game.tally && game.tally.from) || 0)) / 60;
}

// Points for each hour of the colony's life, the figure that says whether waiting
// still pays. Nothing in its first minute, which divides by next to nothing.
export function scorePerHour(game, s) {
  const minutes = colonyMinutes(game);
  return minutes > 1 ? s.score * 60 / minutes : 0;
}

// ------------------------------------------------------------- the sheet

// Minutes of food in the store. A colony with a limit to its store is measured
// by how long its jars have stood full: what they turn away it would have put by.
export function storeMinutes(game) {
  const t = game.tally || blankTally();
  if (foodCap(game) > 0) return t.full / 60;
  const rate = t.rate || foodPerSecond(game);
  return rate > 0 ? Math.max(0, game.food + ((game.plan && game.plan.saved) || 0) + ((game.dig && game.dig.put) || 0) - t.aside - t.spoils) / rate / 60 : 0;
}

export function queenPay(n) {
  return 1 + SCORE.queen * Math.max(0, n - 1);
}

const tenth = x => Math.round(x * 10) / 10;

export function sheet(game) {
  const t = game.tally || blankTally();
  const ants = lineAnts(game, population(game));
  const p = ants / 1000;
  const minutes = storeMinutes(game);
  const queens = queensReady(game);
  const out = {
    ants, beaten: t.beaten, minutes, queens, old: !!t.old,
    size: SCORE.size * Math.pow(p, SCORE.sizePower),
    strength: SCORE.strength * Math.pow(t.beaten / SCORE.foe, SCORE.strengthPower),
    stores: SCORE.stores * Math.pow(p, SCORE.storesSize) * Math.pow(minutes, SCORE.storesPower),
    queenMult: queenPay(queens),
    danger: dangerPay(game),
    line: achievementJellyBonus(game) * kinPay(game),
    kinds: null
  };
  const times = out.queenMult * out.danger;
  out.score = (out.size + out.strength + out.stores) * times;
  const pays = times * out.line / SCORE.points;
  if (tableOpen(game) && !t.old) {
    // before that everything is plain Royal Jelly, and a colony from before the
    // tally is paid as it was
    out.kinds = { brood: tenth(out.size * pays), battle: tenth(out.strength * pays), store: tenth(out.stores * pays) };
    out.jelly = tenth(out.kinds.brood + out.kinds.battle + out.kinds.store);
  } else {
    out.jelly = ants > 0 ? Math.max(1, tenth(out.score * out.line / SCORE.points)) : 0;
  }
  return out;
}

// ------------------------------------------------------------- the record

export const FLIGHTS_KEPT = 10;

// Written as she flies. The list is the line's and no reset takes it.
export function recordFlight(game, s, extra) {
  const entry = Object.assign({ size: tenth(s.size), strength: tenth(s.strength), stores: tenth(s.stores),
    queens: s.queens, danger: 0, way: null, land: null, score: tenth(s.score), jelly: s.jelly,
    minutes: tenth(colonyMinutes(game)), auto: false }, extra);
  game.flights = [entry].concat(Array.isArray(game.flights) ? game.flights : []).slice(0, FLIGHTS_KEPT);
  if (!s.old) game.best.score = Math.max(game.best.score || 0, entry.score);
  return entry;
}

const word = x => (typeof x === "string" ? x : null);

export function cleanFlights(data) {
  if (!Array.isArray(data)) return [];
  return data.filter(f => f && typeof f === "object").slice(0, FLIGHTS_KEPT).map(f => ({
    size: num(f.size), strength: num(f.strength), stores: num(f.stores), queens: Math.floor(num(f.queens)),
    danger: Math.floor(num(f.danger)), way: word(f.way), land: word(f.land), score: num(f.score),
    jelly: num(f.jelly), minutes: num(f.minutes), auto: !!f.auto }));
}
