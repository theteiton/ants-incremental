// Winter on the surface.
//
// Once a colony has soldiers its year turns: a long mild season, an autumn and
// a winter. Winter is quiet. Nothing roams, nothing arrives, nothing attacks
// the nest, the ground it holds or the Territory, and little is gathered
// outside. What the quiet is good for is the player's choice:
//
//   entrance open     the creatures are asleep and fight at WINTER.asleep of
//                     their strength, and empty ground can be walked onto
//                     whoever still lives on the circle. Every region taken
//                     this way pays once at the thaw, more the further out it
//                     lies. Then spring wakes everything, and the colony walks
//                     home from what it could not hold, before that falls with
//                     the workers posted there. A Guard keeps any of it.
//   entrance closed   everyone is below and works in shifts, so the faces mine
//                     WINTER.mine times as much and the shaft goes WINTER.dig
//                     times as fast, and the store lasts twice as long.
//
// What a player prepares is the winter store. In autumn the ground is full of
// seeds: what comes in from outside is doubled, and the extra goes into the
// store by itself. The player can have half of all food put by as well. Through
// the winter the store is paid out as food, a full one at the rate the colony
// gathers on an ordinary day. While
// there is something in the store the colony is awake; when it runs out the
// colony sleeps until the thaw. A sleeping colony hatches nothing and sends
// nobody out, and it never loses an ant for it, so somebody who is away comes
// back to a colony that slept and not to a dead one. What is left at the thaw
// is food again.
//
// Each land the queen can pick (landing.js) has its own winter:
//   river     the river is frozen and does not rise; it rises soon after the
//             thaw, on the melt water
//   hills     the snow lies half as long again, and the frost splits the rock,
//             so digging is a quarter faster
//   farmland  no plough passes in winter, the stubble fills the store half as
//             fast again, and the colony stays on what it took: little lives on
//             a ploughed field to take it back
//
// None of it inside a trial, which is judged on its own rules. The state is
// game.winter, one for each nest. A leaf: it imports only landing.js. Every
// number is a first pick, not a settled one.

import { trait } from "./traits.js";
import { habitatOf } from "./landing.js";
import { DANGER, dangerRule } from "./danger.js";

// exported so the balance sims can try other values. Times are in seconds.
export const WINTER = {
  pop: 256,            // ants in this colony before its year starts to turn
  first: 900,          // from then to the first autumn
  mild: 1740,          // from one thaw to the next autumn
  autumn: 360,
  winter: 600,
  short: 300,          // the first winter this line ever sees, to learn it on
  outside: 1 / 3,      // of the food and prey from outside, while awake
  harvest: 1,          // what autumn adds to the food from outside, all of it stored
  store: 600,          // a full store, in seconds of what the colony gathers outside, and so
                       // the seconds it lasts (half of it for the first, short winter)
  put: 0.5,            // of all food, when the player has it put by
  shut: 0.5,           // how fast the store goes with the entrance closed
  asleep: 0.6,         // what a sleeping creature or neighbour fights with
  thaw: 5,             // what a region taken in winter pays, in seconds of food for each ring out
  dig: 3,              // digging, with the entrance closed
  mine: 2,             // and mining
  still: 0.5,          // mining and digging, while the colony sleeps
  hills: 1.5, frost: 1.25,     // length of the winter, and digging, in the hills
  stubble: 1.5,        // the autumn harvest on farmland
  melt: 120,           // from the thaw to the river's rise
  stir: 180            // and to the first step of whatever wakes
};

const PHASES = ["before", "mild", "autumn", "winter"];

export function blankWinter() {
  return { phase: "before", clock: 0, times: 0, store: 0, goal: 0, span: WINTER.store, saving: false, slept: 0, sleptAll: 0, from: null, last: null };
}

// what a save holds, made safe; a save from before winter has its year ahead
export function cleanWinter(data) {
  const out = blankWinter();
  if (!data || typeof data !== "object") return out;
  if (PHASES.indexOf(data.phase) >= 0) out.phase = data.phase;
  for (const key of ["clock", "times", "store", "goal", "slept", "sleptAll"]) {
    if (Number.isFinite(data[key]) && data[key] >= 0) out[key] = data[key];
  }
  if (data.span > 0 && Number.isFinite(data.span)) out.span = data.span;
  out.saving = !!data.saving;
  if (data.from && typeof data.from === "object") out.from = data.from;
  if (data.last && typeof data.last === "object") out.last = data.last;
  return out;
}

// A daughter walks out into the season her mother is in, with an empty store,
// so she goes to sleep at once if that season is winter.
export function daughterWinter(game) {
  const w = cleanWinter(game.winter);
  return Object.assign(blankWinter(), { phase: w.phase, clock: w.clock, span: w.span });
}

// ------------------------------------------------------------- reading it

const phaseOf = game => (game && game.winter && game.winter.phase) || "before";

export function isWinter(game) { return phaseOf(game) === "winter"; }
export function isAutumn(game) { return phaseOf(game) === "autumn"; }

// the store ran out before the thaw
export function colonySleeps(game) {
  return isWinter(game) && !(game.winter.store > 0);
}

const seenWinter = game => !!(game.stats && game.stats.winters > 0);

export function winterLength(game) {
  return (seenWinter(game) ? WINTER.winter : WINTER.short) * (habitatOf(game) === "hills" ? WINTER.hills : 1);
}

// food and prey from outside
export function winterSurfaceMult(game) {
  return !isWinter(game) ? 1 : colonySleeps(game) ? 0 : WINTER.outside + (1 - WINTER.outside) * trait(game, "sidedoor");
}

export function winterHatchMult(game) { return colonySleeps(game) ? 0 : 1; }

const shutIn = game => !!(game.dig && game.dig.closed && game.dig.research);

export function winterMineMult(game) {
  return !isWinter(game) ? 1 : colonySleeps(game) ? WINTER.still : shutIn(game) ? WINTER.mine : 1;
}

export function winterDigSpeed(game) {
  if (!isWinter(game)) return 1;
  return (colonySleeps(game) ? WINTER.still : shutIn(game) ? WINTER.dig : 1) *
    (habitatOf(game) === "hills" ? WINTER.frost : 1);
}

// what the store pays out a second (winterTick pays it, so tick() leaves it out)
export function storeRate(game) {
  if (!isWinter(game) || colonySleeps(game)) return 0;
  return game.winter.goal / game.winter.span * (shutIn(game) ? WINTER.shut : 1);
}

// what lives outside fights half asleep
export function winterFoeMult(game) { return isWinter(game) ? WINTER.asleep : 1; }

export function harvestMult(game) {
  return WINTER.harvest * (habitatOf(game) === "farmland" ? WINTER.stubble : 1);
}

// how long the store keeps the colony awake, with the entrance as given
export function awakeSeconds(game, closed) {
  const w = game.winter;
  if (!w || !(w.goal > 0)) return 0;
  return w.store / w.goal * w.span / (closed ? WINTER.shut : 1);
}

export function setSaving(game, on) {
  if (!game.winter) game.winter = blankWinter();
  game.winter.saving = !!on;
  return game.winter.saving;
}

// ------------------------------------------------------------- the clock
//
// `env`: turns (this colony's year has started to turn, and it is in no trial),
// closed, rate (all food a second), and steady(), what is gathered in a second
// on an ordinary day with the entrance open: `out` outside and `all` in all.
// outside() is what is gathered outside now, and keeps(cell) whether the colony
// could hold that region in spring. Returns what happened, oldest first.
export function winterTick(game, dt, env) {
  const w = game.winter || (game.winter = blankWinter());
  const events = [];
  if (!env.turns || !(dt > 0)) return events;
  if (w.phase === "before") {
    w.phase = "mild";
    w.clock = dangerRule(game, "frost") ? DANGER.frost : WINTER.first;
  }
  let left = dt;
  let guard = 0;
  while (left > 0 && guard++ < 64) {
    const span = Math.min(left, Math.max(0, w.clock));
    if (w.phase === "autumn") gather(game, w, span, env);
    else if (w.phase === "winter") live(game, w, span, env);
    w.clock -= span;
    left -= span;
    if (w.clock <= 0) events.push(turn(game, w, env));
  }
  return events;
}

function gather(game, w, span, env) {
  const extra = Math.min(w.goal - w.store, env.outside() * harvestMult(game) * span);
  if (extra > 0) {
    w.store += extra;
    game.stats.foodEarned += extra;
    if (game.run) game.run.foodEarned = (game.run.foodEarned || 0) + extra;
  }
  if (!w.saving) return;
  const put = Math.min(w.goal - w.store, env.rate * WINTER.put * span, game.food);
  if (put > 0) {
    w.store += put;
    game.food -= put;
  }
}

function live(game, w, span, env) {
  const need = w.goal / w.span * (env.closed ? WINTER.shut : 1);
  const awake = need > 0 ? Math.min(span, w.store / need) : 0;
  game.food += need * awake;
  w.store = awake < span ? 0 : Math.max(0, w.store - need * awake);
  w.slept += span - awake;
  w.sleptAll += span - awake;
}

const depthOf = game => (game.dig && game.dig.depth) || 0;
const circlesOf = game => game.hunt ? (game.hunt.tier || 0) + (game.hunt.whole ? 1 : 0) : 0;
const cellsOf = game => (game.hunt && Array.isArray(game.hunt.cells) && game.hunt.cells) || [];
const heldNow = game => cellsOf(game).map((c, i) => c.held && !c.monster ? i : -1).filter(i => i >= 0);

// the regions taken since the frost, by where they lie on the board
export function winterGround(game) {
  const from = game.winter && game.winter.from;
  if (!isWinter(game) || !from) return [];
  return takenSince(game, from);
}

// what that ground pays at the thaw, in seconds of an ordinary day's food
export function thawSeconds(game, taken) {
  return WINTER.thaw * taken.reduce((n, i) => n + (cellsOf(game)[i].ring || 1), 0);
}

function takenSince(game, from) {
  const before = Array.isArray(from.held) ? from.held : [];
  return heldNow(game).filter(i => before.indexOf(i) < 0);
}

// The snow goes, what lay under it is carried home, and so are the workers from
// any winter ground the colony could not keep against what wakes there.
function leaveGround(game, from, env) {
  const taken = takenSince(game, from);
  const out = { took: taken.length, paid: 0 };
  if (!taken.length) return out;
  const cells = cellsOf(game);
  out.paid = env.steady().all * thawSeconds(game, taken);
  game.food += out.paid;
  game.stats.foodEarned += out.paid;
  if (game.run) game.run.foodEarned = (game.run.foodEarned || 0) + out.paid;
  if (habitatOf(game) !== "farmland") {
    for (const i of taken) {
      if (cells[i].guard > 0 || env.keeps(cells[i])) continue;
      cells[i].held = false;
      // a circle once whole is only ever taken back (homeground.js)
      if (game.hunt.whole) cells[i].lost = true;
    }
  }
  return out;
}

function turn(game, w, env) {
  if (w.phase === "mild") {
    w.phase = "autumn";
    w.clock = WINTER.autumn;
    w.span = WINTER.store * (seenWinter(game) ? 1 : WINTER.short / WINTER.winter);
    w.goal = Math.max(1, env.steady().out * w.span);
    w.store = 0;
    return { k: "autumn" };
  }
  if (w.phase === "autumn") {
    w.phase = "winter";
    w.clock = winterLength(game);
    w.slept = 0;
    w.from = { depth: depthOf(game), held: heldNow(game), circles: circlesOf(game) };
    return { k: "winter" };
  }
  const from = w.from || { depth: depthOf(game), held: heldNow(game), circles: circlesOf(game) };
  const ground = leaveGround(game, from, env);
  w.last = { took: ground.took, paid: ground.paid, circles: Math.max(0, circlesOf(game) - (from.circles || 0)),
    depth: Math.max(0, depthOf(game) - from.depth), slept: Math.round(w.slept) };
  game.food += w.store;
  w.store = 0;
  w.goal = 0;
  w.from = null;
  w.times++;
  game.stats.winters = (game.stats.winters || 0) + 1;
  w.phase = "mild";
  w.clock = WINTER.mild;
  return { k: "thaw", first: w.times === 1 };
}

// ------------------------------------------------------------------ its words

const plural = (n, word) => n + " " + word + (n === 1 ? "" : "s");

// what the winter came to, said after the thaw
export function winterSum(last) {
  if (!last) return "";
  const did = [];
  if (last.circles > 0) did.push("held the whole circle");
  if (last.took > 0) did.push("took " + plural(last.took, "region"));
  if (last.depth > 0) did.push("dug " + last.depth * 10 + " cm");
  const slept = Math.round((last.slept || 0) / 60);
  if (slept > 0) did.push("slept for " + plural(slept, "minute"));
  if (!did.length) return "The colony waited it out.";
  return "The colony " + (did.length > 1 ? did.slice(0, -1).join(", ") + " and " + did[did.length - 1] : did[0]) + ".";
}

export function winterStory(last) {
  return "The first winter is over. " + winterSum(last);
}
