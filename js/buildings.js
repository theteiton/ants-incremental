// The rule every building follows.
//
// The nest has ONE of each building, and it is raised in levels. Every level
// costs twice the last one (the first galleries a little less, GALLERY below). A building that gives places (ants, eggs, laying,
// mining, guards) holds a quarter more with each level, so three levels, one
// storey, double it. A building that gives a percentage adds the same amount
// each level: a percentage that doubled would run away.
//
// Three levels to a doubling and not one, because food grows faster than the
// nest does: with places doubling at twice the price a gallery cost a second of
// income from 300 ants on. Excavators make every level cheaper (dig.js).
//
// A leaf: names and arithmetic only. game.dig[kind] is the level.
//
// Who works in a building lives there too: HOUSES is how many ants each level of
// it has room for, by how large a thing it is. The gallery is room and nothing
// else, and the guard chamber has its posts (dig.js). Every figure of room that
// a building gives is in this file.

export const STOREY = 3;
export const PRICE_STEP = 2;

export const HOUSES = { gallery: 0, brood: 4, royal: 4, workings: 3, garden: 5, guard: 0, scent: 3, aphids: 5, larder: 4, granary: 5,
  midden: 3, yard: 5, masons: 4 };

// ants who live in a building of this kind at this level
export const houses = (kind, level) => (HOUSES[kind] || 0) * Math.max(0, level || 0);

// ...and in all of them together
export function housedInRooms(game) {
  const d = game.dig || {};
  let n = 0;
  for (const kind in HOUSES) if (d[kind] > 0) n += HOUSES[kind] * d[kind];
  return n;
}

// how many different buildings stand
export const standing = game => Object.keys(HOUSES).filter(kind => game.dig && game.dig[kind] > 0).length;

// The first galleries climb by less than the doubling and the next ones by more,
// until at level 13 the price is the plain one again. The first hour needs the
// room, and a large nest pays what it always paid.
export const GALLERY = { easy: 6, less: 0.9, more: 1.1 };
export function galleryEase(level) {
  return Math.min(1, Math.pow(GALLERY.less, Math.min(level, GALLERY.easy)) * Math.pow(GALLERY.more, Math.max(0, level - GALLERY.easy)));
}

export function grown(base, level) {
  return base * Math.pow(2, level / STOREY);
}

export function storeyOf(level) {
  return level > 0 ? Math.floor((level - 1) / STOREY) : 0;
}

// what a building of this level is called: a new name with each storey
export function buildingName(def, level) {
  const names = def.names || [def.name];
  return names[Math.min(names.length - 1, storeyOf(level))];
}

// How many spaces in the rock the levels take up in the hills (landing.js):
// one for each storey begun.
export function spacesTaken(level) {
  return Math.ceil(Math.max(0, level) / STOREY);
}

export function needsSpace(level) {
  return level % STOREY === 0;
}

// Saves from before levels counted rooms, and a room doubled what it gave: a
// gallery 300, a brood room 12, a queen's chamber half an egg, a face 10. The
// level that holds at least as much; none for a nest that had built none.
const OLD_BASE = { gallery: 300, brood: 12 };
const NEW_BASE = { gallery: 30, brood: 3 };
export function levelFromCount(kind, count) {
  if (!(count > 0)) return 0;
  if (kind === "garden" || kind === "guard") return count * 2;
  const more = OLD_BASE[kind] ? Math.log2(OLD_BASE[kind] / NEW_BASE[kind]) * STOREY : 0;
  return Math.ceil(count * STOREY + more - 1e-9);
}
