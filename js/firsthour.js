// What opens when in the very first colony of a save.
//
// Seven things used to open together at 16 ants and seven more at 256, with little
// in between. In her first nest they come one at a time: this table is the whole
// order, in ants the colony has to have had. From the first flight on the numbers
// where the things themselves are written hold (ants.js, dig.js, raids.js, plans.js),
// as they do in every trial and for every way of living.
//
// `run.first` is set by a new save alone (game.js blankGame). A colony that began
// before this file has no mark and goes on as it began: nothing it had closes.

import { runPeakCount } from "./ants.js";
import { standing } from "./buildings.js";

export const FIRST = {
  "tab.achievements": 10,
  "ant.digger": 16,
  // the first two are deeds, and the number is the latest: see below
  "tab.dig": 24, "room.gallery": 24,
  "ant.excavator": 100,
  "room.workings": 32,
  "room.scent": 45,
  "ant.nurse": 64,
  "room.brood": 80,
  "room.royal": 110,
  instincts: 130,
  "room.aphids": 150,
  "ant.soldier": 225,
  "room.guard": 285,
  "ant.scout": 330,
  "room.larder": 400,
  "room.granary": 620
};
export const FIRST_HATCHED = 4;    // the Upgrades tab, with the founders
export const FIRST_BUILDINGS = 3;  // the Excavators
export const FIRST_PLANS = 12;     // layers down for the Plans tab, which shared the door's ten

const hadDigger = game => runPeakCount(game, "digger") > 0;
const DEEDS = {
  "tab.dig": hadDigger, "room.gallery": hadDigger,
  "ant.excavator": game => standing(game) >= FIRST_BUILDINGS
};

export function first(game) {
  return !!(game.run && game.run.first) && !game.challenge && !game.life && !game.way &&
    !((game.stats && game.stats.flightsEver) > 0) && !((game.prestige && game.prestige.flightsTaken) > 0) &&
    !(game.matriline && (game.matriline.resets > 0 || game.matriline.species));
}

// The first attack on her nest has come: what she says before it is said (game.js).
export function metFirst(game) { if (game.run && game.run.first) game.run.first = 2; }
export const waitsFirst = game => first(game) && game.run.first !== 2;

// Is it open? undefined where this order says nothing and the usual gate holds.
export function opensFirst(game, id) {
  if (FIRST[id] === undefined || !first(game)) return undefined;
  return runPeakCount(game, "population") >= FIRST[id] || !!DEEDS[id] && DEEDS[id](game);
}

export const instinctsOpen = game => opensFirst(game, "instincts") !== false;

// the size it opens at, or `usual`
export const sizeFirst = (game, id, usual) => FIRST[id] !== undefined && first(game) ? FIRST[id] : usual;
