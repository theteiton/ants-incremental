// The colony's own ground: the Doorstep, all of it, before anything further out.
//
// The army works outward (Teiton's rules, 24 and 25 December). The Hunt opens
// with combat, and the ground a metre each way round the nest comes first: with
// "push outward on its own" ticked the army sends a column at the weakest thing
// it can beat, then walks onto what is empty, until every region is held. Then
// the next scale opens (hunt.js groundWon, worldmap.js levelOpen) and the pushes
// go there (territory.js). Nothing appears on ground the colony holds. What
// walks in meets the guard chamber's soldiers, the Guards and workers posted
// there, half the rest of the army at home and every Patroller (raids.js), and
// the legion and the Patrollers take back ground that falls, on their own clock.
//
// Every number here is a first pick, not a settled one.

import { combatPower, defenceLegion, monsterPower, patrolLegion, regionDefence, resolveRaid } from "./raids.js";
import { boost } from "./boosts.js";
import { sentByHand } from "./challenges.js";
import { soldierCount, maxMarches } from "./ants.js";
import { entranceClosed } from "./dig.js";
import { colonySleeps, isWinter, winterFoeMult } from "./winter.js";
import { heightEdge } from "./terrain.js";
import { territory, setTerritoryAuto } from "./territory.js";
import { cellPower, guardOf, canOccupyCell, holdPressure, plainPower, marchesOut, marchReady,
  sendMarch, travelTime } from "./hunt.js";

export const PUSH_SECONDS = 60;        // how often the colony looks for its next column
export const PUSH_MARGIN = 1.25;       // it marches at a fight it wins with this to spare
export const PUSH_SHARE = 0.5;         // at least this much of the army goes to a fight
export const PUSH_MAX = 0.9;           // and never all of it
export const PUSH_HOME_BY = 10;        // back this long before the next raid, seconds
export const PATROL_SECONDS = 60;      // how often the legions go for lost ground

export function lostRegions(game) {
  const h = game.hunt;
  return h && h.cells ? h.cells.filter(c => c.lost && !c.held) : [];
}

// what attacking this region has to beat
function strengthAt(game, cell) {
  return cellPower(game, cell, monsterPower(game)) * heightEdge(cell, true);
}

// The same for a column that still has to walk there: what sleeps now may be
// awake when it arrives, if the winter ends on the way.
function strengthOnArrival(game, cell) {
  const thaws = isWinter(game) && game.winter.clock <= travelTime(cell, game) + 1;
  return strengthAt(game, cell) / (thaws ? winterFoeMult(game) : 1);
}

// Whether the colony could keep this region against a plain creature. It does
// not walk on its own onto ground it would only lose again, with its workers.
export function couldHold(game, cell) {
  return regionDefence(game, cell) >= plainPower(game, cell, monsterPower(game)) * holdPressure(game) * heightEdge(cell, false);
}

// Where the next column goes and how much of the army with it: empty ground
// first, because that costs nothing, the nearest before the furthest, then the
// weakest creature the army beats. Residents and bosses keep ground shut, so
// they are fought wherever they stand; anything else only on ground the colony
// could keep. Once all of it has been held, only what has fallen since. (A save whose Territory
// opened under an older rule keeps it, and still has this ground to take.)
export function nextRegion(game) {
  const h = game.hunt;
  const army = combatPower(game) * boost(game, "field");
  if (!h || !h.cells || !(army > 0)) return null;
  const taken = new Set(marchesOut(game).map(m => m.cell));
  let empty = null, fight = null;
  h.cells.forEach((cell, index) => {
    if (cell.held && !cell.monster || taken.has(index)) return;
    if (h.whole && !cell.lost) return;
    if (!cell.monster) {
      if (canOccupyCell(game, cell) && couldHold(game, cell) && (!empty || cell.ring < h.cells[empty.index].ring)) empty = { index, share: 0.05 };
      return;
    }
    if (!cell.base && !cell.boss && !couldHold(game, cell)) return;
    const need = strengthOnArrival(game, cell) * PUSH_MARGIN / army;
    if (need <= PUSH_MAX && (!fight || need < fight.need)) fight = { index, need, share: Math.max(PUSH_SHARE, need) };
  });
  return empty || fight;
}

// What the army would do by itself if it looked now, or why it stays: the push
// below goes by it and the Combat tab says it (combatui.js).
//   off, closed, asleep, hiding, unarmed, out     it cannot, or is told not to
//   whole, none (weakest, army)          nothing to take, or nothing it beats
//   raid (next)                          it would not be home before the next attack
//   ready (next)
export function pushState(game) {
  const h = game.hunt;
  if (!pushAuto(game) || sentByHand(game)) return { id: "off" };
  if (entranceClosed(game)) return { id: "closed" };
  if (colonySleeps(game)) return { id: "asleep" };
  // a colony gone to ground sends nobody out on its own
  if (game.hiding) return { id: "hiding" };
  if (!(soldierCount(game) > 0)) return { id: "unarmed" };
  if (marchesOut(game).length || !marchReady(game, maxMarches(game))) return { id: "out" };
  const next = nextRegion(game);
  if (!next) {
    let weakest = null;
    h.cells.forEach((cell, index) => {
      if (!cell.monster || h.whole && !cell.lost) return;
      const power = strengthAt(game, cell);
      if (!weakest || power < weakest.power) weakest = { index, power };
    });
    return weakest ? { id: "none", weakest, army: combatPower(game) * boost(game, "field") } : { id: "whole" };
  }
  // home again before the next raid reaches the gate
  const away = 2 * travelTime(h.cells[next.index], game) + PUSH_HOME_BY;
  if (next.share > 0.05 && game.raidTimer < away) return { id: "raid", next };
  return { id: "ready", next };
}

function push(game) {
  const state = pushState(game);
  if (state.id !== "ready") return null;
  const next = state.next;
  const march = sendMarch(game, next.index, next.share, maxMarches(game));
  if (march) march.auto = true;
  return march;
}

// A column the colony sent by itself has won. What it could not keep it leaves
// empty, rather than post workers there to die; a player's column always stays.
// Judged with the column home again: it is still standing on the ground now.
export function settleColumn(game, cell, march, fight) {
  if (fight && fight.won && march && march.auto) {
    const out = game.hunt.marches;
    game.hunt.marches = [];
    if (!couldHold(game, cell)) cell.held = false;
    game.hunt.marches = out;
  }
  return fight;
}

// What goes for lost ground: the defence legion and the Patrollers together.
export function retakeForce(game) {
  return defenceLegion(game) + patrolLegion(game);
}

// the lost region they would go for, or null: nothing fell, or it is all too strong
export function nextRetake(game, strength) {
  let best = null;
  for (const cell of lostRegions(game)) {
    if (guardOf(game, cell) && !cell.monster) continue;      // a boss still shuts it
    if (!couldHold(game, cell)) continue;
    const power = cell.monster ? strengthAt(game, cell) : 0;
    if (power < strength && (!best || power < best.power)) best = { cell, power };
  }
  return best;
}

// They go for one lost region at a time, the weakest first, and only at a fight
// they win and ground they could keep. Ground nothing stands on is simply walked back onto.
export function retake(game) {
  const strength = retakeForce(game);
  if (!(strength > 0)) return null;
  const best = nextRetake(game, strength);
  if (!best) return null;
  if (best.cell.monster) return resolveRaid(game, best.cell, "retake");
  best.cell.held = true;
  best.cell.lost = false;
  return null;
}

// The player's one switch for pushing on its own, on both maps. The Territory
// keeps it once it is open, as it always has.
export function pushAuto(game) {
  const t = territory(game);
  return t ? t.auto !== false : game.hunt.auto !== false;
}

export function setPushAuto(game, on) {
  game.hunt.auto = !!on;
  setTerritoryAuto(game, on);
}

// Called once a tick by game.js. Returns the fights, for the chronicle.
export function homeGroundTick(game, dt) {
  const h = game.hunt;
  const auto = pushAuto(game);
  const fights = [];
  if (!Number.isFinite(h.patrolTimer)) h.patrolTimer = PATROL_SECONDS;
  h.patrolTimer -= dt;
  if (h.patrolTimer <= 0) {
    h.patrolTimer = Math.max(1, h.patrolTimer + PATROL_SECONDS);
    const fight = retake(game);
    if (fight) fights.push(fight);
  }
  if (!Number.isFinite(h.pushTimer)) h.pushTimer = PUSH_SECONDS;
  h.pushTimer -= dt;
  if (h.pushTimer <= 0) {
    h.pushTimer = Math.max(1, h.pushTimer + PUSH_SECONDS);
    if (auto) push(game);
  }
  return fights;
}
