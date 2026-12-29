// The dev log: what happened in the colony, tick by tick, for reading
// afterwards. Loaded only with ?dev=1 (ui.js imports it on demand), it reads
// the colony and never writes to it. Every entry is one plain object; the
// list is a bounded ring so a long x1000 run cannot fill the tab's memory.

import { jellyInHand } from "./royaltable.js";
import { CASTES, population, populationCap, foodPerSecond, isUnlocked,
  runPeakCount } from "./ants.js";
import { combatPower, monsterPower, proteinPerSecond, raidsUnlocked } from "./raids.js";
import { circlesTaken, huntUnlocked, heldCells, bossesLeft } from "./hunt.js";
import { LEVELS, levelOpen } from "./worldmap.js";
import { trophyCount } from "./trophies.js";
import { territory, heldCount } from "./territory.js";
import { challengesUnlocked } from "./challenges.js";
import { matrilineReady } from "./matriline.js";

const STORE_KEY = "ants_dev_log";
const STORE_LIMIT = 4e6;                  // characters kept across a reload

export const log = {
  entries: [],
  max: 50000,
  dropped: 0,
  snapEvery: 60,                          // game seconds between snapshots
  sinceSnap: 0,
  seq: 0
};
let prev = null;

const round = (v, d = 2) => Number.isFinite(v) ? Math.round(v * 10 ** d) / 10 ** d : v;
const num = v => Number.isFinite(v) ? (Math.abs(v) >= 1e6 ? Number(v.toPrecision(6)) : round(v)) : v;

function stamp(game) {
  return { seq: ++log.seq, wall: new Date().toISOString(),
    play: round(game.stats.playtime || 0, 1), run: round(game.runTime || 0, 1) };
}

export function record(game, ev, data) {
  const entry = Object.assign(stamp(game), { ev }, data || {});
  log.entries.push(entry);
  if (log.entries.length > log.max) {
    const over = log.entries.length - log.max;
    log.entries.splice(0, over);
    log.dropped += over;
  }
  return entry;
}

function gates(game) {
  const g = {};
  for (const id of Object.keys(CASTES)) if (CASTES[id].layable) g["caste:" + id] = isUnlocked(game, id);
  g.raids = raidsUnlocked(game);
  g.hunt = huntUnlocked(game);
  const reach = runPeakCount(game, "population");
  LEVELS.forEach((l, i) => { if (!l.closed) g["map:" + l.id] = levelOpen(game, i, reach); });
  g.trials = challengesUnlocked(game);
  g.matrilineReady = matrilineReady(game);
  return g;
}

function read(game) {
  const t = territory(game);
  return {
    raid: game.lastRaid,
    sortie: t ? t.last : null,
    chronicle: Array.isArray(game.chronicle) ? game.chronicle[0] : null,
    held: huntUnlocked(game) ? heldCells(game).length : 0,
    tier: circlesTaken(game),
    bosses: bossesLeft(game),
    trophies: trophyCount(game),
    sectors: t ? heldCount(game) : 0,
    flights: (game.prestige && game.prestige.flightsTaken) || 0,
    resets: (game.matriline && game.matriline.resets) || 0,
    challenge: game.challenge || null,
    level: game.achievementLevel || 0,
    hiding: !!game.hiding,
    run: game.runTime || 0,
    gates: gates(game)
  };
}

export function snapshot(game) {
  const ants = {};
  for (const id in game.ants) if (game.ants[id]) ants[id] = game.ants[id];
  const t = territory(game);
  return record(game, "snap", {
    food: num(game.food), foodPerSec: num(foodPerSecond(game)),
    protein: num(game.protein), proteinPerSec: num(proteinPerSecond(game)),
    pop: Math.round(population(game)), cap: Math.round(populationCap(game)),
    eggs: game.eggs.length, ants,
    army: num(combatPower(game)), attacker: num(monsterPower(game)),
    raidsWon: game.raidsWon || 0, raidsLost: game.raidsLost || 0,
    held: huntUnlocked(game) ? heldCells(game).length : 0,
    circle: circlesTaken(game), bosses: bossesLeft(game),
    sectors: t ? heldCount(game) : 0, trophies: trophyCount(game),
    jelly: num(jellyInHand(game)),
    achLevel: game.achievementLevel || 0, challenge: game.challenge || null
  });
}

function fight(game, r) {
  return {
    won: !!r.won, monster: r.monster, mod: r.mod, name: r.name || null, boss: !!r.boss,
    attacker: num(r.power), army: num(r.defence !== undefined ? r.defence : combatPower(game)),
    protein: num(r.protein), food: num(r.food), dead: r.dead || {},
    promoted: r.promoted || {}, captured: r.captured || 0,
    trophy: r.trophy ? { name: r.trophy.name, grade: r.trophy.to, first: !!r.trophy.first, kind: r.trophy.kind } : null
  };
}

// Called after every tick that dev mode drives. Each check is a compare of a
// figure the colony already keeps, so the cost is a few reads per tick.
export function observe(game, dt) {
  const now = read(game);
  if (!prev) { prev = now; snapshot(game); return; }
  if (now.run + 1e-6 < prev.run) record(game, "refound", { from: round(prev.run, 1) });
  if (now.raid && now.raid !== prev.raid) record(game, "fight", fight(game, now.raid));
  if (now.sortie && now.sortie !== prev.sortie) {
    const s = now.sortie;
    record(game, "territory", { kind: s.kind, won: !!s.won, sector: s.cell,
      foe: num(s.power), force: num(s.strength !== undefined ? s.strength : s.defence),
      rival: s.rival || null, dead: s.dead || {}, captured: s.captured || 0 });
  }
  if (now.chronicle && now.chronicle !== prev.chronicle) {
    const c = now.chronicle;
    record(game, "chronicle", { k: c.k, a: c.a, b: c.b });
  }
  if (now.held !== prev.held) record(game, now.held > prev.held ? "ground-taken" : "ground-lost",
    { from: prev.held, to: now.held });
  if (now.tier !== prev.tier) record(game, "circle", { from: prev.tier, to: now.tier });
  else if (now.bosses < prev.bosses) record(game, "boss-killed", { left: now.bosses });
  if (now.trophies !== prev.trophies) record(game, "trophies", { from: prev.trophies, to: now.trophies });
  if (now.sectors !== prev.sectors) record(game, now.sectors > prev.sectors ? "sector-taken" : "sector-lost",
    { from: prev.sectors, to: now.sectors });
  if (now.flights > prev.flights) record(game, "flight", { flights: now.flights, score: num(((game.flights || [])[0] || {}).score || 0),
    jelly: num(jellyInHand(game)) });
  if (now.resets > prev.resets) record(game, "matriline", { resets: now.resets,
    species: (game.matriline && game.matriline.species) || null });
  if (now.challenge !== prev.challenge) record(game, now.challenge ? "trial-entered" : "trial-left",
    { trial: now.challenge || prev.challenge });
  if (now.level > prev.level) record(game, "achievement-level", { from: prev.level, to: now.level });
  if (now.hiding !== prev.hiding) record(game, now.hiding ? "hiding" : "out-of-hiding");
  for (const key in now.gates) {
    if (now.gates[key] !== prev.gates[key]) {
      record(game, now.gates[key] ? "gate-open" : "gate-closed",
        { gate: key, pop: Math.round(population(game)) });
    }
  }
  prev = now;
  log.sinceSnap += dt;
  if (log.sinceSnap >= log.snapEvery) { log.sinceSnap = 0; snapshot(game); }
}

// The figures the game itself keeps about a return, so a skip through the away
// path lands in the log with the same numbers the report shows.
export function noteAway(game, away) {
  if (!away) return;
  record(game, "away", { seconds: round(away.seconds, 1), asked: round(away.requested, 1),
    capped: !!away.capped, food: num(away.food), protein: num(away.protein),
    hatched: away.hatched, won: away.won, lost: away.lost,
    popBefore: Math.round(away.popBefore), popAfter: Math.round(away.popAfter),
    heldBefore: away.heldBefore, heldAfter: away.heldAfter, circles: away.tiers,
    trophies: away.trophies });
}

export function clearLog() {
  log.entries = [];
  log.dropped = 0;
  prev = null;
}

export function toNDJSON() {
  return log.entries.map(e => JSON.stringify(e)).join("\n") + "\n";
}

const SNAP_COLUMNS = ["seq", "wall", "play", "run", "food", "foodPerSec", "protein", "proteinPerSec",
  "pop", "cap", "eggs", "army", "attacker", "raidsWon", "raidsLost", "held", "circle", "bosses",
  "sectors", "trophies", "jelly", "achLevel", "challenge"];

export function toCSV() {
  const snaps = log.entries.filter(e => e.ev === "snap");
  const castes = [...new Set(snaps.flatMap(s => Object.keys(s.ants || {})))].sort();
  const head = SNAP_COLUMNS.concat(castes.map(c => "ants." + c));
  const cell = v => v === null || v === undefined ? "" : /[",\n]/.test(String(v)) ?
    '"' + String(v).replace(/"/g, '""') + '"' : String(v);
  const rows = snaps.map(s => SNAP_COLUMNS.map(k => cell(s[k]))
    .concat(castes.map(c => cell((s.ants || {})[c] || 0))).join(","));
  return head.join(",") + "\n" + rows.join("\n") + "\n";
}

// Kept across a reload (a skip through the away path, a test save) as long
// as it fits; past that only the newest part is kept and the cut is logged.
export function storeLog() {
  try {
    let list = log.entries;
    let text = JSON.stringify({ dropped: log.dropped, seq: log.seq, snapEvery: log.snapEvery, max: log.max, list });
    while (text.length > STORE_LIMIT && list.length > 1) {
      list = list.slice(Math.floor(list.length / 2));
      text = JSON.stringify({ dropped: log.dropped + log.entries.length - list.length,
        seq: log.seq, snapEvery: log.snapEvery, max: log.max, list });
    }
    localStorage.setItem(STORE_KEY, text);
  } catch (err) { /* too big for storage: the export is the way out */ }
}

export function restoreLog() {
  try {
    const kept = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (!kept || !Array.isArray(kept.list)) return;
    log.entries = kept.list;
    log.dropped = kept.dropped || 0;
    log.seq = kept.seq || kept.list.length;
    if (kept.snapEvery > 0) log.snapEvery = kept.snapEvery;
    if (kept.max > 0) log.max = kept.max;
  } catch (err) { /* start clean */ }
}

export function describe(e) {
  const t = "[" + (e.run !== undefined ? Math.round(e.run) + "s" : "") + "] ";
  switch (e.ev) {
    case "snap": return t + "snap pop " + e.pop + "/" + e.cap + ", food/s " + e.foodPerSec +
      ", army " + e.army + " vs " + e.attacker;
    case "fight": return t + (e.won ? "won" : "lost") + " vs " + (e.name || e.monster) +
      (e.boss ? " (boss)" : "") + ", " + e.army + " vs " + e.attacker;
    case "territory": return t + e.kind + " " + (e.won ? "won" : "lost") + " sector " + e.sector;
    case "gate-open": return t + "gate open: " + e.gate + " at " + e.pop + " ants";
    default: {
      const rest = Object.assign({}, e);
      for (const k of ["seq", "wall", "play", "run", "ev"]) delete rest[k];
      return t + e.ev + " " + JSON.stringify(rest);
    }
  }
}
