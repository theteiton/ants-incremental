// The order the colony builds in when it builds by itself (Builders' Instinct).
//
// "need" is how it always worked and what a save has until the player picks: the
// building the colony is short of at once, the rest once they are cheap beside
// what it earns (game.js autoRooms). The other orders each name ONE next level
// out of everything that can be built, the unique buildings too, and put a share
// of all food by for it, so laying cannot eat what they are saving for. When
// nothing can be laid anyway the whole of the food goes there.
//
// What cannot be built just now is passed over, never waited for, so no order
// can stand still: a building not open yet, a storey with no space left in the
// rock, a part that is as high as its trial allows.
//
// The order is the line's (settings.buildOrder) and so outlives every reset; the
// store is the nest's (dig.put) and ends with it.

import { foodCap, foodPerSecond } from "./ants.js";
import { ROOMS, ROOM_KINDS, buildHall, buildRoom, byInstalments, digBarred, digState, hallPrice, roomCost, roomFits, roomOpen } from "./dig.js";
import { buildingName, needsSpace } from "./buildings.js";
import { HALLS, HALL_IDS, hallBuilt, hallOpen, partLevel, partTop } from "./halls.js";
import { HILLS_KEEP, onLand, outOfRock, spacesFree } from "./landing.js";

export const ORDERS = {
  need: { name: "What it is short of", text: "The building the colony is waiting for goes first. The others follow once they are cheap beside what it earns." },
  cheap: { name: "Cheapest first", text: "Always the next level that costs the least, whatever it is." },
  fresh: { name: "New buildings first", text: "Every building it can begin comes before any higher level. Then the cheapest level." }
};
export const ORDER_IDS = Object.keys(ORDERS);
// exported so the balance sims can try other values
// `wait`: a new building dearer than this many seconds of all food is no first
// step yet. A unique one costs what a grown colony earns, and a young nest that
// saved for it stood at 160 ants for half an hour.
export const BUILD = { share: 0.4, part: 0.25, wait: 60 };

export function buildOrder(game) {
  const id = game.settings && game.settings.buildOrder;
  return ORDERS[id] ? id : "need";
}

// In the hills every storey uses up rock. What starts one leaves the last spaces
// to the galleries, or the nest could never grow again.
export function leavesRock(game, kind) {
  return kind === "gallery" || !onLand(game, "hills") || outOfRock(game, kind) || !needsSpace((game.dig && game.dig[kind]) || 0) ||
    spacesFree(game) > HILLS_KEEP;
}

// everything whose next level could be built now, food aside
export function choices(game) {
  if (digBarred(game)) return [];
  const out = [];
  for (const kind of ROOM_KINDS) {
    if (!roomOpen(game, kind) || !roomFits(game, kind) || !leavesRock(game, kind)) continue;
    out.push({ kind, level: (game.dig && game.dig[kind]) || 0, cost: roomCost(game, kind) });
  }
  for (const id of HALL_IDS) {
    if (!hallOpen(game, id)) continue;
    if (!hallBuilt(game, id)) { out.push({ hall: id, level: 0, cost: hallPrice(game, id) }); continue; }
    for (const part in HALLS[id].parts) {
      const level = partLevel(game, id, part);
      // a part begins at level 0 in a building that stands, so it is no new building
      if (level < partTop(game, id)) out.push({ hall: id, part, level, stands: true, cost: hallPrice(game, id, part) });
    }
  }
  return out;
}

const cheaper = (a, b) => a.cost < b.cost;
const BEFORE = {
  cheap: cheaper,
  fresh: (a, b) => a.fresh !== b.fresh ? a.fresh : cheaper(a, b)
};

export function nextBuild(game) {
  const before = BEFORE[buildOrder(game)];
  if (!before) return null;
  let best = null;
  const reach = foodPerSecond(game) * BUILD.wait;
  for (const c of choices(game)) {
    c.fresh = c.level === 0 && !c.stands && c.cost <= reach;
    if (!best || before(c, best)) best = c;
  }
  return best;
}

export function choiceName(c) {
  if (!c) return "";
  if (c.hall) return HALLS[c.hall].name + (c.part ? ", " + HALLS[c.hall].parts[c.part].name.toLowerCase() + " level " + (c.level + 1) : "");
  return buildingName(ROOMS[c.kind], c.level + 1) + " level " + (c.level + 1);
}

// How full the store has to be: the whole price, or for a colony that lives from
// its jars and pays in parts, a share of what they hold.
export function buildGoal(game, c) {
  return c.kind && byInstalments(game, c.kind) ? Math.min(c.cost, foodCap(game) * BUILD.part) : c.cost;
}

// back to the food: the order was changed, or switched off
export function releaseBuildStore(game) {
  const d = game.dig;
  if (!d || !(d.put > 0)) return;
  game.food += d.put;
  d.put = 0;
}

// `earned` is what came in over this step, `idle` that nothing can be laid.
// Returns how many levels it raised.
export function buildTick(game, earned, idle) {
  const d = digState(game);
  let built = 0, share = Math.max(0, earned * BUILD.share);
  for (let guard = 0; guard < 40; guard++) {
    const c = nextBuild(game);
    if (!c) { releaseBuildStore(game); break; }
    const goal = buildGoal(game, c);
    const want = Math.max(0, goal - (d.put || 0));
    const part = Math.min(want, game.food, idle ? Infinity : share);
    if (part > 0) { game.food -= part; d.put = (d.put || 0) + part; share -= part; }
    if ((d.put || 0) < goal * (1 - 1e-9)) break;
    if (!pay(game, d, c, goal)) break;
    built++;
  }
  return built;
}

// Paid out of the store alone, so what the colony lives from stays where it is.
function pay(game, d, c, goal) {
  const aside = game.food;
  game.food = Math.max(d.put, goal);
  d.put = 0;
  const done = c.hall ? buildHall(game, c.hall, c.part) : buildRoom(game, c.kind);
  const left = Math.max(0, game.food);
  game.food = aside + left;
  return done;
}
