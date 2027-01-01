// Mutants: rare ants born with a trait of their own.
//
// Any egg of a kind can hatch one. She is not counted with her kind and does not
// raise its egg price; she takes one place in the nest like any ant. What she is
// born with comes out of the trait pool, and only from the part of it the colony
// has unlocked. Her bonus rises with her level, and her level with experience:
// workers earn it by living and working, soldier heroes only in battle. At level
// ten she can be raised a rank, which starts the levels again on higher ground
// and teaches her one more trait.
//
// A leaf: it reads game state and changes game.mutants, and knows nothing of the
// page. The sums (mutantSum) are read by ants.js, dig.js, raids.js and hunt.js.

import { trait } from "./traits.js";
import { deepest, lifeDigs } from "./lives.js";
import { boost } from "./boosts.js";
import { dangerFoe } from "./danger.js";
import { barrenActive, sealedActive, callowActive, bestTrialLevel } from "./challenges.js";

export const RANKS = [
  { name: "Rare", hero: "Scrapper" },
  { name: "Unique", hero: "Captain" },
  { name: "Legendary", hero: "Champion" },
  { name: "Mythic", hero: "Warlord" }
];
export const TOP_LEVEL = 10;
export const HERO_RANK = 1;
// each level adds this much of what she was born with
export const LEVEL_GAIN = 0.25;
// what the first nuptial flight teaches the line about raising them
export const FLIGHT_MULT = 3;
// ...and by how much the body of a Big Forager grows then, on top of her trait.
// It carries a young colony and is nothing in a large one.
export const TUNE = { flightBody: 15 };
// how many foragers a Big Forager gathers like, before her levels
export const BIG_BODY = 5;
// how many soldiers a hero fights like, before her levels
export const HERO_BODY = 4;
export const WOUND_SECONDS = 300;

// Experience one level takes: `need` times the level, more at each rank.
// The first of a kind comes within `first` hatches and every one after it takes
// `step` times more, so a kind has a handful of them however large the nest.
export const KINDS = {
  forager: { name: "Forager", first: 3, step: 10, need: 60, harder: 4, works: "faster while the foragers are rallied" },
  nurse: { name: "Nurse", first: 6, step: 10, need: 60, harder: 4, works: "faster while every brood place is taken" },
  excavator: { name: "Excavator", first: 5, step: 10, need: 60, harder: 4, works: "and a good deal from every building raised" },
  digger: { name: "Digger", first: 6, step: 10, need: 60, harder: 4, works: "and a good deal from every 10 cm dug" },
  scout: { name: "Scout", first: 6, step: 10, need: 60, harder: 4, works: "faster while a column is out" },
  herder: { name: "Herder", first: 6, step: 10, need: 60, harder: 4, works: "faster while every place in the barn is worked" },
  gardener: { name: "Gardener", first: 6, step: 10, need: 60, harder: 4, works: "faster while every bed is tended" },
  soldier: { name: "Soldier", first: 30, step: 12, need: 40, harder: 3, hero: true, works: "only from battles, by her part in them" }
};
export const KIND_IDS = Object.keys(KINDS);

const pct = x => (Math.round(x * 1000) / 10) + "%";
const trial = (id, name) => ({ when: g => bestTrialLevel(g, id) > 0, how: "Clear the trial " + name + " once." });

// The pool. `pays` is the sum it adds to and `each` what a newborn gives.
export const TRAITS = {
  big: { kind: "forager", name: "Big Forager", pays: "food", each: 0.005,
    say: x => "all food +" + pct(x) + ", and gathers like several" },
  meat: { kind: "forager", name: "Meat Carrier", pays: "protein", each: 0.015, trickle: 0.0015,
    say: x => "protein +" + pct(x) + ", and carries a little home herself",
    when: g => stat(g, "proteinEarned") > 0, how: "Bring in the first protein." },
  trail: { kind: "forager", name: "Trail Layer", pays: "rally", each: 0.007,
    say: x => "rallied foragers bring " + pct(x) + " more",
    when: g => stat(g, "flightsEver") > 0, how: "Make a first nuptial flight." },
  warm: { kind: "nurse", name: "Warm Nurse", pays: "hatch", each: 0.012, say: x => "eggs develop " + pct(x) + " faster" },
  milk: { kind: "nurse", name: "Milk Nurse", pays: "larva", each: 0.03, say: x => "larvae eat " + pct(1 - 1 / (1 + x)) + " less protein",
    when: g => stat(g, "raidsWonTotal") > 0, how: "Win a first raid." },
  sorter: Object.assign({ kind: "nurse", name: "Egg Sorter", pays: "brood", each: 0.015, say: x => "brood places +" + pct(x) },
    trial("barren", "Barren Brood")),
  master: { kind: "excavator", name: "Master Excavator", pays: "build", each: 0.008, say: x => "buildings cost " + pct(1 - 1 / (1 + x)) + " less" },
  vault: { kind: "excavator", name: "Vault Excavator", pays: "gallery", each: 0.004, say: x => "galleries hold " + pct(x) + " more",
    when: g => (g.peakPopulation || 0) >= 300, how: "Grow the colony to 300 ants." },
  shaper: Object.assign({ kind: "excavator", name: "Room Shaper", pays: "shape", each: 0.03, say: x => "what buildings get from their ground +" + pct(x) },
    trial("sealed", "Sealed Nest")),
  iron: { kind: "digger", name: "Iron Jaw", pays: "mine", each: 0.012, say: x => "mining +" + pct(x) },
  deep: { kind: "digger", name: "Deep Digger", pays: "finds", each: 0.015, say: x => "finds in the shaft +" + pct(x),
    when: g => deepest(g) >= 100, how: "Dig 1 m down." },
  claw: { kind: "digger", name: "Quick Claw", pays: "dig", each: 0.015, say: x => "the shaft goes down " + pct(x) + " faster",
    when: g => deepest(g) >= 200, how: "Dig 2 m down." },
  honey: { kind: "herder", name: "Honey Thumb", pays: "aphid", each: 0.02, say: x => "honeydew +" + pct(x) },
  spores: { kind: "gardener", name: "Spore Keeper", pays: "tend", each: 0.03, say: x => "tended beds pay " + pct(x) + " more" },
  legs: { kind: "scout", name: "Long-legged Scout", pays: "march", each: 0.05, say: x => "columns march " + pct(x) + " faster" },
  path: { kind: "scout", name: "Pathfinder", pays: "field", each: 0.02, say: x => "columns away from the nest fight " + pct(x) + " harder",
    when: g => stat(g, "circlesEver") > 0, how: "Take a whole circle of the map." },
  banner: { kind: "soldier", name: "Banner Bearer", pays: "army", each: 0.008, say: x => "every fighter +" + pct(x) + " strength" },
  shield: { kind: "soldier", name: "Shield Bearer", pays: "shield", each: 0.05, say: x => "a won fight costs " + pct(1 - 1 / (1 + x)) + " fewer soldiers",
    when: g => stat(g, "raidsWonTotal") >= 10, how: "Win ten raids." },
  slayer: Object.assign({ kind: "soldier", name: "Slayer", pays: "spoils", each: 0.02, say: x => "spoils of battle +" + pct(x) },
    trial("siege", "Endless Siege"))
};
export const TRAIT_IDS = Object.keys(TRAITS);

function stat(game, key) { return (game.stats && game.stats[key]) || 0; }
function now(game) { return stat(game, "playtime"); }

export function traitOpen(game, id) {
  const t = TRAITS[id];
  return !!t && (!t.when || t.when(game));
}

export function poolFor(game, kind) {
  return TRAIT_IDS.filter(id => TRAITS[id].kind === kind && traitOpen(game, id) && (lifeDigs(game) || id !== "deep" && id !== "claw"));
}

export function mutantsOf(game) { return Array.isArray(game.mutants) ? game.mutants : (game.mutants = []); }
export function kindMutants(game, kind) { return mutantsOf(game).filter(m => m.k === kind); }
export function isHero(m) { return !!(KINDS[m.k] && KINDS[m.k].hero); }
export function wounded(game, m) { return (m.w || 0) > now(game); }

// ------------------------------------------------------------------ her worth

// as a multiple of a newborn Rare one
export function worthOf(m) {
  return 1 + LEVEL_GAIN * (m.r * TOP_LEVEL + m.l - 1);
}

export function flightMult(game) {
  return (game.prestige && game.prestige.flightsTaken || 0) > 0 ? FLIGHT_MULT : 1;
}

export function traitWorth(game, m, id) {
  return TRAITS[id].each * worthOf(m) * flightMult(game);
}

// What the running trial takes away is not given back by an ant.
function silenced(game, kind) {
  if (kind === "nurse") return barrenActive(game);
  if (kind === "excavator") return sealedActive(game);
  return false;
}

const kept = new WeakMap();
export function touchMutants(game) { if (Array.isArray(game.mutants)) kept.delete(game.mutants); }

function sums(game) {
  const list = mutantsOf(game);
  const key = list.length + "|" + flightMult(game) + "|" + (game.challenge || "");
  const had = kept.get(list);
  if (had && had.key === key) return had.out;
  const out = { bodies: 0, mouths: 0, trickle: 0, heroes: 0 };
  for (const m of list) {
    if (wounded(game, m) || silenced(game, m.k)) continue;
    for (const id of m.t) {
      const t = TRAITS[id];
      if (!t) continue;
      const x = traitWorth(game, m, id);
      out[t.pays] = (out[t.pays] || 0) + x;
      if (id === "big") out.mouths += BIG_BODY;
      if (id === "big") out.bodies += BIG_BODY * worthOf(m) * (flightMult(game) > 1 ? TUNE.flightBody : 1);
      if (t.trickle) out.trickle += t.trickle * worthOf(m) * flightMult(game);
    }
    if (isHero(m)) out.heroes += HERO_BODY * worthOf(m);
  }
  kept.set(list, { key, out });
  return out;
}

// what every living mutant with this kind of trait adds, together
export function mutantSum(game, pays) { return sums(game)[pays] || 0; }
export function mutantMult(game, pays) { return 1 + mutantSum(game, pays); }
// the foragers the big ones gather like, and the soldiers the heroes fight like
export function bigBodies(game) { return sums(game).bodies; }
// what they carry into a leafcutter's garden: a big ant is five of them there,
// however well she works
export function bigMouths(game) { return sums(game).mouths; }
export function heroBodies(game) { return sums(game).heroes; }

const learning = game => boost(game, "learn") * (1 + trait(game, "oldhands"));

// ---------------------------------------------------------------------- birth

export function threshold(game, kind) {
  const k = KINDS[kind];
  let n = 0;
  for (const m of mutantsOf(game)) if (m.k === kind) n++;
  return Math.max(1, Math.round(k.first * Math.pow(k.step, n) / boost(game, "birth") / (1 + trait(game, "oddeggs"))));
}

function waits(game) {
  return game.mutantWait && typeof game.mutantWait === "object" ? game.mutantWait : (game.mutantWait = {});
}
export function waited(game, kind) { return waits(game)[kind] || 0; }

// Called for every hatch of a kind. Each one without a mutant raises the chance
// until it is certain. Gives back the newborn, or null for an ordinary ant.
export function hatchMutant(game, kind) {
  if (!KINDS[kind] || callowActive(game)) return null;
  const w = waits(game);
  const n = (w[kind] || 0) + 1;
  const all = threshold(game, kind);
  if (n < all && Math.random() >= n / all) { w[kind] = n; return null; }
  w[kind] = 0;
  return addMutant(game, kind);
}

export function addMutant(game, kind, bornAt) {
  const list = mutantsOf(game);
  let b = bornAt === undefined ? now(game) : bornAt;
  // her name comes from her birth, so no two are born at the same instant
  while (list.some(m => m.b === b)) b += 1e-3;
  const m = { k: kind, b, l: 1, x: 0, r: KINDS[kind].hero ? HERO_RANK : 0, t: [] };
  const id = drawTrait(game, m);
  if (id) m.t.push(id);
  if (KINDS[kind].hero) m.won = 0;
  list.push(m);
  if (game.ants) game.ants.mutant = list.length;
  touchMutants(game);
  return m;
}

// One trait she has not got, from the unlocked pool of her kind. The one fewest
// of her sisters carry is the likeliest, so a run of bad luck evens out.
export function drawTrait(game, m) {
  const pool = poolFor(game, m.k).filter(id => m.t.indexOf(id) < 0);
  if (!pool.length) return null;
  const weights = pool.map(id => 1 / (1 + mutantsOf(game).filter(o => o !== m && o.t.indexOf(id) >= 0).length));
  let roll = Math.random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) if ((roll -= weights[i]) <= 0) return pool[i];
  return pool[pool.length - 1];
}

// ---------------------------------------------------------- levels and ranks

export function expNeed(m) {
  const k = KINDS[m.k];
  return k.need * m.l * Math.pow(k.harder, k.hero ? m.r - HERO_RANK : m.r);
}

// gives experience and takes the levels it is worth; true when one was gained
export function gainExp(game, m, x) {
  if (!(x > 0)) return false;
  m.x += x;
  let up = false;
  while (m.l < TOP_LEVEL && m.x >= expNeed(m)) {
    m.x -= expNeed(m);
    m.l++;
    up = true;
  }
  if (m.l >= TOP_LEVEL) m.x = Math.min(m.x, expNeed(m));
  if (up) touchMutants(game);
  return up;
}

const RANK_PROTEIN = [500, 20000, 800000];
const HERO_WINS = [0, 25, 100];
export function rankCost(m) { return m.r < RANKS.length - 1 ? RANK_PROTEIN[m.r] : Infinity; }
export function rankWins(m) { return isHero(m) ? HERO_WINS[m.r] || 0 : 0; }

// what still stands between her and the next rank, or "" when nothing but food
export function rankWaits(m) {
  if (m.r >= RANKS.length - 1) return "top";
  if (m.l < TOP_LEVEL) return "level";
  if (isHero(m) && (m.won || 0) < rankWins(m)) return "wins";
  return "";
}

export function rankUp(game, m) {
  if (rankWaits(m) || !(game.protein >= rankCost(m))) return null;
  game.protein -= rankCost(m);
  m.r++;
  m.l = 1;
  m.x = 0;
  const id = drawTrait(game, m);
  if (id) m.t.push(id);
  touchMutants(game);
  return { trait: id };
}

// Everyone ready, cheapest first. `keep` protein stays in the store.
export function rankUpAll(game, keep) {
  let n = 0;
  for (const m of mutantsOf(game).filter(m => !rankWaits(m)).sort((a, b) => rankCost(a) - rankCost(b))) {
    if (game.protein - rankCost(m) < (keep || 0)) break;
    if (rankUp(game, m)) n++;
  }
  return n;
}

// ------------------------------------------------------- living and working

export const BUILD_EXP = 60;
export const LAYER_EXP = 60;

// A second of life is a point of experience, doubled while her kind is at it.
// `busy` names the kinds that are.
export function mutantTick(game, dt, busy) {
  const list = mutantsOf(game);
  if (!list.length) return;
  const at = now(game);
  const quick = learning(game);
  for (const m of list) {
    if (m.w && m.w <= at) { m.w = 0; touchMutants(game); }
    if (isHero(m) || m.l >= TOP_LEVEL && m.x >= expNeed(m)) continue;
    gainExp(game, m, dt * quick * (busy && busy[m.k] ? 2 : 1));
  }
  const trickle = sums(game).trickle;
  if (trickle > 0) {
    game.protein += trickle * dt;
    game.stats.proteinEarned = stat(game, "proteinEarned") + trickle * dt;
  }
  if (game.settings && game.settings.autoRank) rankUpAll(game, game.protein / 2);
}

// work done at a stroke: a building raised, a layer dug
export function teach(game, kind, x) {
  for (const m of mutantsOf(game)) if (m.k === kind) gainExp(game, m, x * learning(game));
}

// ------------------------------------------------------------------ the heroes

const BATTLE_EXP = 80;

// Every hero who can stand was in this fight. What she learns goes by how hard
// it was and by her own part in it: her arm, and what her banner lent the rest.
// A lost fight teaches half as much and leaves her wounded, never dead.
export function heroesFought(game, fight) {
  const there = mutantsOf(game).filter(m => isHero(m) && !wounded(game, m));
  if (!there.length) return [];
  const { won, power, defence, boss, soldier, army } = fight;
  const hard = Math.max(0.15, Math.min(1.5, defence > 0 ? power / dangerFoe(game) / defence : 1.5));
  const out = [];
  for (const m of there) {
    const arm = HERO_BODY * worthOf(m) * soldier;
    const lent = m.t.indexOf("banner") >= 0 ? traitWorth(game, m, "banner") / mutantMult(game, "army") : 0;
    const part = Math.min(1, (army > 0 ? arm / army : 1) + lent);
    const exp = BATTLE_EXP * hard * (1 + 4 * part) * (boss ? 3 : 1) * (won ? 1 : 0.5) * learning(game);
    m.part = Math.round(1000 * part) / 1000;
    if (won) m.won = (m.won || 0) + 1;
    const up = gainExp(game, m, exp);
    if (!won) { m.w = now(game) + WOUND_SECONDS / boost(game, "heal"); }
    out.push({ name: mutantName(game, m), part, exp, level: up ? m.l : 0 });
  }
  if (!won) touchMutants(game);
  return out;
}

// ----------------------------------------------------------------------- death

// how many can fall: a hero is carried home instead
export function mortalMutants(game) { return mutantsOf(game).filter(m => !isHero(m)).length; }

// the least grown fall first
export function loseMutants(game, n) {
  if (!(n > 0)) return 0;
  const gone = new Set(mutantsOf(game).filter(m => !isHero(m)).sort((a, b) => worthOf(a) - worthOf(b) || b.b - a.b).slice(0, n));
  game.mutants = game.mutants.filter(m => !gone.has(m));
  game.ants.mutant = game.mutants.length;
  return gone.size;
}

// those who walk out with a daughter: the youngest, and never a hero
export function takeMutants(game, n) {
  const go = mutantsOf(game).filter(m => !isHero(m)).sort((a, b) => b.b - a.b).slice(0, Math.max(0, n));
  game.mutants = game.mutants.filter(m => go.indexOf(m) < 0);
  game.ants.mutant = game.mutants.length;
  return go;
}

// ----------------------------------------------------------------------- names
//
// Derived from her birth and never stored. Real ants have no names, so these are
// a keeper's epithets: what you would call her to tell her apart.
const NAMES_A = ["Broad", "Long", "Grey", "Pale", "Dark", "Split", "Bent",
  "Bright", "Old", "Iron", "Copper", "Ash", "Amber", "Scarred", "Quick", "Heavy",
  "Red", "Blunt", "Keen", "Rough", "Still", "Deep", "Gilt", "Crook"];
const NAMES_B = ["Jaw", "Shanks", "Mandible", "Antenna", "Carapace", "Femur",
  "Claw", "Back", "Gaster", "Palp", "Tarsus", "Crest", "Shoulder", "Thorax",
  "Scape", "Spur"];

function epithet(bornAt) {
  let h = Math.floor((bornAt || 0) * 1000) >>> 0;
  h = (h ^ 61) ^ (h >>> 16);
  h = (h + (h << 3)) >>> 0;
  h = (h ^ (h >>> 4)) >>> 0;
  h = Math.imul(h, 0x27d4eb2d) >>> 0;
  h = (h ^ (h >>> 15)) >>> 0;
  return NAMES_A[h % NAMES_A.length] + "-" + NAMES_B[(h >>> 8) % NAMES_B.length];
}

// a few hundred names for some dozens of ants: a repeat is numbered by age
export function mutantName(game, m) {
  const base = epithet(m.b);
  let n = 0;
  for (const o of mutantsOf(game)) if (o !== m && o.b < m.b && epithet(o.b) === base) n++;
  return (isHero(m) ? RANKS[m.r].hero + " " : "") + base + (n ? " " + ("II III IV V VI VII VIII IX X".split(" ")[n - 1] || n + 1) : "");
}

export function ageOf(game, m) { return Math.max(0, now(game) - m.b); }

// ----------------------------------------------------------------- older saves

// A nest from before the pool kept its Big Foragers as a list of birth times.
// They keep their names, and their years become levels.
export function settleMutants(game, nest) {
  const n = nest || game;
  if (!n.ants) return;
  if (!Array.isArray(n.mutants)) n.mutants = [];
  n.mutants = n.mutants.filter(m => m && KINDS[m.k] && isFinite(m.b)).map(m => ({
    k: m.k, b: +m.b, l: Math.max(1, Math.min(TOP_LEVEL, Math.floor(m.l) || 1)), x: Math.max(0, +m.x || 0),
    r: Math.max(0, Math.min(RANKS.length - 1, Math.floor(m.r) || 0)),
    t: (Array.isArray(m.t) ? m.t : []).filter(id => TRAITS[id] && TRAITS[id].kind === m.k),
    ...(KINDS[m.k].hero ? { won: Math.max(0, Math.floor(m.won) || 0), w: +m.w || 0, part: +m.part || 0 } : {})
  }));
  if (!n.mutantWait || typeof n.mutantWait !== "object" || Array.isArray(n.mutantWait)) n.mutantWait = {};
  if (Array.isArray(n.bigForagers)) {
    for (const b of n.bigForagers) {
      if (!isFinite(b)) continue;
      const m = { k: "forager", b, l: 1, x: 0, r: 0, t: ["big"] };
      n.mutants.push(m);
      gainExp(n, m, Math.max(0, stat(game, "playtime") - b));
    }
    n.mutantWait.forager = n.foragersSinceBig || 0;
  }
  delete n.bigForagers;
  delete n.foragersSinceBig;
  delete n.ants.bigforager;
  n.ants.mutant = n.mutants.length;
  for (const peaks of [n.peakCastes, n.run && n.run.peakCastes]) {
    if (peaks && peaks.bigforager !== undefined) {
      peaks.mutant = Math.max(peaks.mutant || 0, peaks.bigforager);
      delete peaks.bigforager;
    }
  }
}
