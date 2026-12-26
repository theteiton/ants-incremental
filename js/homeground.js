// The colony's own ground: the Doorstep, conquered before anything further out.
//
// The army works outward (Teiton's rules, 24 December). The map opens with
// combat, and the colony's own regions come first: with "push outward on its
// own" ticked it sends a column at the weakest thing it can beat, then walks
// onto what is empty, and only when its own ground is won (hunt.js groundWon)
// does it push into the Territory (territory.js). Nothing appears on ground the
// colony holds. What walks in from outside meets the Guards posted there, the
// workers, half the army at home and every Patroller (raids.js), and the same
// two legions take back ground that falls, on their own clock.
//
// Every number here is a first pick, not a settled one.

import { combatPower, defenceLegion, monsterPower, patrolLegion, regionDefence, resolveRaid } from "./raids.js";
import { population, maxMarches } from "./ants.js";
import { heightEdge } from "./terrain.js";
import { cellPower, guardOf, canOccupyCell, groundWon, holdPressure, homeRegion, plainPower, marchesOut, marchReady,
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

// Whether the colony could keep this region against a plain creature. It does
// not walk on its own onto ground it would only lose again, with its workers.
export function couldHold(game, cell) {
  return regionDefence(game, cell) >= plainPower(game, cell, monsterPower(game)) * holdPressure(game) * heightEdge(cell, false);
}

// Where the next column goes and how much of the army with it: empty ground of
// its own first, because that costs nothing, then the weakest creature the army
// beats. Residents keep the ground shut wherever they stand, so while any live
// the whole circle counts; after that only the colony's own regions do, and
// once those are won only the ones that have fallen since.
export function nextRegion(game) {
  const h = game.hunt;
  const army = combatPower(game);
  if (!h || !h.cells || !(army > 0)) return null;
  const won = groundWon(game);
  const taken = new Set(marchesOut(game).map(m => m.cell));
  let empty = null, fight = null;
  h.cells.forEach((cell, index) => {
    if (cell.held && !cell.monster || taken.has(index)) return;
    if (won && !cell.lost) return;
    const home = homeRegion(cell);
    if (!cell.monster) {
      if (home && canOccupyCell(game, cell) && couldHold(game, cell) && (!empty || cell.ring < h.cells[empty.index].ring)) empty = { index, share: 0.05 };
      return;
    }
    // a boss is in the way only where it guards ground the colony wants
    const wanted = home || cell.base || (cell.boss && h.cells.some(c => homeRegion(c) && guardOf(game, c) === cell));
    if (!wanted || !couldHold(game, home ? cell : h.cells[0])) return;
    const need = strengthAt(game, cell) * PUSH_MARGIN / army;
    if (need <= PUSH_MAX && (!fight || need < fight.need)) fight = { index, need, share: Math.max(PUSH_SHARE, need) };
  });
  return empty || fight;
}

function push(game) {
  // a colony gone to ground sends nobody out on its own
  if (game.hiding || marchesOut(game).length || !marchReady(game, maxMarches(game)) || !(population(game) > 0)) return null;
  const next = nextRegion(game);
  if (!next) return null;
  // home again before the next raid reaches the gate
  const away = 2 * travelTime(game.hunt.cells[next.index], game) + PUSH_HOME_BY;
  if (next.share > 0.05 && game.raidTimer < away) return null;
  const march = sendMarch(game, next.index, next.share, maxMarches(game));
  if (march) march.auto = true;
  return march;
}

// A column the colony sent by itself has won. What it could not keep it leaves
// empty, rather than post workers there to die; a player's column always stays.
export function settleColumn(game, cell, march, fight) {
  if (fight && fight.won && march && march.auto && !couldHold(game, cell)) cell.held = false;
  return fight;
}

// What goes for lost ground: the defence legion and the Patrollers together.
export function retakeForce(game) {
  return defenceLegion(game) + patrolLegion(game);
}

// They go for one lost region at a time, the weakest first, and only at a fight
// they win and ground they could keep. Ground nothing stands on is simply walked back onto.
export function retake(game) {
  const strength = retakeForce(game);
  if (!(strength > 0)) return null;
  let best = null;
  for (const cell of lostRegions(game)) {
    if (guardOf(game, cell) && !cell.monster) continue;      // a boss still shuts it
    if (!couldHold(game, cell)) continue;
    const power = cell.monster ? strengthAt(game, cell) : 0;
    if (power < strength && (!best || power < best.power)) best = { cell, power };
  }
  if (!best) return null;
  if (best.cell.monster) return resolveRaid(game, best.cell, "retake");
  best.cell.held = true;
  best.cell.lost = false;
  return null;
}

// Called once a tick by game.js. `auto` is the player's one switch for pushing
// on its own, on both maps. Returns the fights, for the chronicle.
export function homeGroundTick(game, dt, auto) {
  const h = game.hunt;
  const fights = [];
  if (!Number.isFinite(h.patrolTimer)) h.patrolTimer = PATROL_SECONDS;
  h.patrolTimer -= dt;
  if (h.patrolTimer <= 0) {
    h.patrolTimer = PATROL_SECONDS;
    const fight = retake(game);
    if (fight) fights.push(fight);
  }
  if (!Number.isFinite(h.pushTimer)) h.pushTimer = PUSH_SECONDS;
  h.pushTimer -= dt;
  if (h.pushTimer <= 0) {
    h.pushTimer = PUSH_SECONDS;
    if (auto) push(game);
  }
  return fights;
}
