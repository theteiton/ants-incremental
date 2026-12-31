// The Territory: the first level of the world map that can be fought over.
//
// Thirty sectors around the Doorstep, kept in the save by worldmap.js. Fights
// here are never played out: the colony pushes into one sector at a time on its
// own clock, wins if it is strong enough and does not march at all if it is
// not (auto-resolve), and the neighbours push back against whatever it holds,
// met by the Patrollers (auto-defence). The player chooses where to push next,
// or leaves the colony to pick the easiest ground.
//
// What it pays is protein, not food: the food curve is already bounded by the
// Hunt (see CLAUDE.md), and every scale beyond the Doorstep is kept off it.
// Each sector held makes hunting richer, a rival nest taken makes it richer
// still, and Raiders carry that nest's brood home as new workers.
//
// The map opens with combat, but the colony takes its own regions round the
// nest before it pushes out here (hunt.js groundWon, homeground.js).
//
// The strength of a sector follows the nest's own attacker (monsterPower), so
// the Territory stays a fight as the colony grows, as the raids do.

import { noteFight } from "./fights.js";
import { boost } from "./boosts.js";
import { combatPerSoldier, combatMultiplier, homeDefence, monsterPower, patrolLegion } from "./raids.js";
import { groundWon } from "./hunt.js";
import { SOLDIER_RANKS, SPECIALISTS, population, populationCap } from "./ants.js";
import { WORLD_SECTORS, WORLD_RINGS } from "./worldmap.js";
import { heroesFought } from "./mutants.js";
import { tallyWin } from "./score.js";
import { colonySleeps, isWinter, winterFoeMult } from "./winter.js";
import { pushWait } from "./ways.js";
import { foeHold, foeLostGround, stance, foe, foeSpeciesName } from "./rival.js";

export const SORTIE_SECONDS = 150;       // how often the colony pushes outward, at first
// Each sector held adds this to the wait before the next push: a wider
// frontier takes longer to supply, which is what keeps a colony with every
// lineage bonus from sweeping the map in an hour.
export const SORTIE_PER_HELD = 12;
export const RIVAL_RAID_SECONDS = 300;   // how often a neighbour pushes back
// The line soldiers that go with a push. The specialists built for it all go;
// a quarter of everyone else follows, and the rest stays at the gate.
export const SORTIE_SHARE = 0.25;
export const TERRITORY_BASE = 0.5;       // open ground at ring 1, as a share of a raid
export const TERRITORY_RING = 1.4;       // each ring out is this much harder
export const RIVAL_MULT = 2;             // a sector with a rival nest in it
export const RIVAL_RAID_SHARE = 0.5;     // a neighbour attacks with half its nest
// Sprayers soften the target before the fight: up to SPRAY_CUT off its
// strength, reached when they are SPRAY_FULL of the bodies in the push.
export const SPRAY_CUT = 0.4;
export const SPRAY_FULL = 0.2;
export const PATROL_HOME_SHARE = 0.1;    // what the nest itself adds to defence
export const SECTOR_HUNT = 0.04;         // hunting, per sector held
export const NEST_HUNT = 0.1;            // and per rival nest taken, on top
export const SORTIE_LOSS = 0.1;          // a push that only just wins loses this share
export const PATROL_LOSS = 0.05;         // a defence that only just holds
export const PATROL_BREAK_LOSS = 0.2;    // a defence that breaks, at full shortfall
export const LOG_LENGTH = 6;

export function territory(game) {
  const h = game.hunt;
  return (h && h.world && h.world.territory) || null;
}

export function territoryOpen(game) {
  const t = territory(game);
  return !!(t && Array.isArray(t.cells));
}

function cellIndex(ring, sector) {
  const s = ((sector % WORLD_SECTORS) + WORLD_SECTORS) % WORLD_SECTORS;
  return (ring - 1) * WORLD_SECTORS + s;
}

// The sectors next to one. Sectors cut along the land carry their own list,
// read off the map the player sees; a bare ring-and-sector cell (a level
// built before that) has the sectors either side and in and out.
export function neighbours(cell) {
  if (Array.isArray(cell.adj)) return cell.adj;
  const out = [cellIndex(cell.ring, cell.sector - 1), cellIndex(cell.ring, cell.sector + 1)];
  if (cell.ring > 1) out.push(cellIndex(cell.ring - 1, cell.sector));
  if (cell.ring < WORLD_RINGS) out.push(cellIndex(cell.ring + 1, cell.sector));
  return out;
}

// Ground touching the Doorstep can always be reached; beyond it, a sector is
// reached across ground the colony already holds.
export function touchesHome(cell) {
  return typeof cell.home === "boolean" ? cell.home : cell.ring === 1;
}

export function reachable(game, index) {
  const t = territory(game);
  const cell = t && t.cells[index];
  if (!cell || cell.held) return false;
  if (touchesHome(cell)) return true;
  return neighbours(cell).some(i => t.cells[i] && t.cells[i].held);
}

// seconds between pushes, longer the more the colony already holds
export function sortieWait(game) {
  return (SORTIE_SECONDS + SORTIE_PER_HELD * heldCount(game)) * pushWait(game);
}

export function heldCount(game) {
  const t = territory(game);
  return t ? t.cells.filter(c => c.held).length : 0;
}

export function nestsTaken(game) {
  const t = territory(game);
  return t ? t.cells.filter(c => c.held && c.taken).length : 0;
}

export function sectorPower(game, cell) {
  // ground the named neighbour holds is as strong as she is (rival.js)
  if (cell.foe) return foeHold(game, cell);
  return monsterPower(game) * TERRITORY_BASE * Math.pow(TERRITORY_RING, cell.ring - 1) *
    (cell.rival ? RIVAL_MULT : 1);
}

function lineSoldiers(game) {
  let n = 0, power = 0;
  for (const rank of SOLDIER_RANKS) {
    const held = game.ants[rank.id] || 0;
    n += held;
    power += held * rank.power;
  }
  return { n, power };
}

// Who goes on a push, in bodies, and what they are worth in plain soldiers.
export function sortieForce(game) {
  const line = lineSoldiers(game);
  const force = { line: line.n * SORTIE_SHARE, units: line.power * SORTIE_SHARE, sprayers: 0, raiders: 0 };
  for (const job of SPECIALISTS) {
    if (!(job.march > 0)) continue;
    const held = game.ants[job.id] || 0;
    force.units += held * job.march;
    if (job.id === "sprayer") force.sprayers = held;
    if (job.id === "raider") force.raiders = held;
  }
  force.bodies = force.line + force.sprayers + force.raiders;
  return force;
}

export function offence(game) {
  return sortieForce(game).units * combatPerSoldier(game) * combatMultiplier(game) * boost(game, "field");
}

export function sprayCut(game) {
  const f = sortieForce(game);
  if (!(f.bodies > 0) || !(f.sprayers > 0)) return 0;
  return SPRAY_CUT * Math.min(1, f.sprayers / (f.bodies * SPRAY_FULL));
}

// what a push into this sector has to beat, after the Sprayers have been at it
export function targetPower(game, cell) {
  return sectorPower(game, cell) * (1 - sprayCut(game)) * winterFoeMult(game);
}

export function patrolDefence(game) {
  return patrolLegion(game) + homeDefence(game) * PATROL_HOME_SHARE;
}

export function territoryHuntMult(game) {
  if (!territoryOpen(game)) return 1;
  return 1 + heldCount(game) * SECTOR_HUNT + nestsTaken(game) * NEST_HUNT;
}

export function setTerritoryPick(game, index) {
  const t = territory(game);
  if (!t) return null;
  t.pick = Number.isInteger(index) && index >= 0 && index < t.cells.length ? index : null;
  return t.pick;
}

export function setTerritoryAuto(game, on) {
  const t = territory(game);
  if (!t) return false;
  t.auto = !!on;
  return t.auto;
}

// Where the next push goes: the player's pick if it can be reached, otherwise
// the easiest ground that can. The named neighbour's ground is left alone
// unless the player has said to press her (rival.js) or she took it from them.
export function nextTarget(game) {
  const t = territory(game);
  if (!t) return -1;
  if (Number.isInteger(t.pick) && reachable(game, t.pick)) return t.pick;
  let best = -1, bestPower = Infinity;
  const press = stance(game) === "press";
  for (let i = 0; i < t.cells.length; i++) {
    if (!reachable(game, i) || (t.cells[i].foe && !press && !t.cells[i].lost)) continue;
    const p = targetPower(game, t.cells[i]);
    if (p < bestPower) { best = i; bestPower = p; }
  }
  return best;
}

// what the map marks as a recent fight, in seconds of the Territory's clock
export const BATTLE_SHOWN = 90;

export function remember(t, event) {
  event.at = Number.isFinite(t.clock) ? t.clock : 0;
  if (!Array.isArray(t.log)) t.log = [];
  t.log.unshift(event);
  if (t.log.length > LOG_LENGTH) t.log.length = LOG_LENGTH;
  t.last = event;
}

// Takes `toll` bodies from the push, in proportion to who went.
function bleedSortie(game, force, toll) {
  const dead = {};
  if (!(toll > 0) || !(force.bodies > 0)) return dead;
  const take = (id, share) => {
    const n = Math.min(game.ants[id] || 0, Math.floor(toll * share));
    if (n > 0) { game.ants[id] -= n; dead[id] = n; }
  };
  take("raider", force.raiders / force.bodies);
  take("sprayer", force.sprayers / force.bodies);
  // the line soldiers who went fall cheapest first
  let rest = Math.floor(toll * force.line / force.bodies);
  for (const rank of SOLDIER_RANKS) {
    if (rest <= 0) break;
    const n = Math.min(game.ants[rank.id] || 0, rest);
    if (n > 0) { game.ants[rank.id] -= n; dead[rank.id] = (dead[rank.id] || 0) + n; rest -= n; }
  }
  return dead;
}

// One push, resolved at once. The colony only marches at a fight it wins, so
// what it costs is how close the fight was.
export function sortie(game, index) {
  const t = territory(game);
  const cell = t && t.cells[index];
  if (!cell || !reachable(game, index)) return null;
  const power = targetPower(game, cell);
  const strength = offence(game);
  if (!(strength >= power) || !(strength > 0)) return null;
  const force = sortieForce(game);
  const closeness = Math.min(1, power / strength);
  const dead = bleedSortie(game, force, force.bodies * SORTIE_LOSS * Math.pow(closeness, 3));
  let captured = 0;
  // her nest falls like any other rival nest; her other sectors are only ground
  const from = cell.foe ? foe(game) : null;
  const rival = cell.seat && from ? foeSpeciesName(from) : cell.rival;
  if (rival) {
    // the nest's brood comes home with the Raiders and grows into workers, as
    // far as the nest has room for them
    const carry = SPECIALISTS.find(j => j.id === "raider").carry;
    const room = Math.max(0, Math.floor(populationCap(game) - population(game)));
    captured = Math.min(room, Math.floor((game.ants.raider || 0) * carry));
    if (captured > 0) game.ants.forager += captured;
    cell.taken = rival;
    cell.rival = null;
  }
  cell.held = true;
  cell.lost = false;
  tallyWin(game, power);
  heroesFought(game, { won: true, power, defence: strength, army: strength, soldier: combatPerSoldier(game) * combatMultiplier(game) });
  if (t.pick === index) t.pick = null;
  const event = { kind: "sortie", won: true, cell: index, power, strength, dead, captured, rival };
  if (from) Object.assign(event, { foe: from.name }, foeLostGround(game, index));
  noteFight(game, { k: "push", won: true, p: power, d: strength, name: rival || event.foe, dead });
  remember(t, event);
  return event;
}

// A neighbour pushes back at the held sector nearest its nest.
export function rivalRaid(game, roll) {
  const t = territory(game);
  if (!t) return null;
  const rivals = t.cells.filter(c => c.rival);
  const held = t.cells.map((c, i) => i).filter(i => t.cells[i].held);
  if (!rivals.length || !held.length) return null;
  const from = rivals[Math.floor((roll === undefined ? Math.random() : roll) * rivals.length) % rivals.length];
  let target = held[0], best = Infinity;
  for (const i of held) {
    const c = t.cells[i];
    let d;
    if (Number.isFinite(c.x) && Number.isFinite(from.x)) {
      d = Math.hypot(c.x - from.x, c.y - from.y);
    } else {
      const around = Math.min(Math.abs(c.sector - from.sector), WORLD_SECTORS - Math.abs(c.sector - from.sector));
      d = Math.abs(c.ring - from.ring) + around;
    }
    if (d < best) { best = d; target = i; }
  }
  const power = sectorPower(game, from) * RIVAL_RAID_SHARE;
  const defence = patrolDefence(game);
  const patrollers = game.ants.patroller || 0;
  let lost = 0;
  const won = defence >= power && defence > 0;
  if (won) {
    tallyWin(game, power);
    lost = Math.floor(patrollers * PATROL_LOSS * Math.pow(Math.min(1, power / defence), 3));
  } else {
    const shortfall = power > 0 ? Math.min(1, (power - defence) / power) : 1;
    lost = Math.floor(patrollers * PATROL_BREAK_LOSS * shortfall);
    t.cells[target].held = false;
  }
  if (lost > 0) game.ants.patroller = Math.max(0, patrollers - lost);
  const event = { kind: "rival", won, cell: target, rival: from.rival, power, defence, dead: lost ? { patroller: lost } : {} };
  noteFight(game, { k: "rival", won, p: power, d: defence, name: from.rival, dead: event.dead });
  remember(t, event);
  return event;
}

// The clocks. Each fires at most once per call, so a long offline step cannot
// run a campaign the player never saw; the offline loop already steps in chunks.
// In winter no neighbour pushes back, and a colony asleep pushes nowhere.
export function territoryTick(game, dt) {
  const t = territory(game);
  if (!t || colonySleeps(game)) return [];
  const events = [];
  t.clock = (Number.isFinite(t.clock) ? t.clock : 0) + dt;
  if (!Number.isFinite(t.sortieTimer)) t.sortieTimer = sortieWait(game);
  if (!Number.isFinite(t.rivalTimer)) t.rivalTimer = RIVAL_RAID_SECONDS;
  // its own ground first: nothing pushes out here until the Doorstep regions
  // round the nest have been won (homeground.js)
  if (groundWon(game)) t.sortieTimer -= dt;
  if (t.sortieTimer <= 0) {
    t.sortieTimer = Math.max(1, t.sortieTimer + sortieWait(game));
    if (t.auto !== false) {
      const target = nextTarget(game);
      const done = target >= 0 ? sortie(game, target) : null;
      if (done) events.push(done);
    }
  }
  if (!isWinter(game)) t.rivalTimer -= dt;
  if (t.rivalTimer <= 0) {
    t.rivalTimer = Math.max(1, t.rivalTimer + RIVAL_RAID_SECONDS);
    const raid = rivalRaid(game);
    if (raid) events.push(raid);
  }
  return events;
}
