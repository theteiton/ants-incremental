// How a colony lives, by the ant who founded it: what she eats, whether she digs,
// which workers she raises and which buildings she puts up.
//
//   game.life = { g: "pack", e: "", x: 0.4, o: 0, n: 12 }
//
// `g` is the group, `e` the element of an Elemental, `x` the one figure her rule
// keeps (skill, trail, herd), `o` the order the player gave, `n` a count the rule
// needs from one tick to the next. Per nest, set when a colony is founded
// (game.js refoundColony) and kept while it stands. null is the life every colony
// had before: Common ants, the six ants with a rule of their own (species.js), and
// any nest in a save from before this file, until its next landing.
//
// What a life changes is asked for here and used in one place each: castes and
// their prices in ants.js, the shaft and the rooms in dig.js, pay in ants.js and
// dig.js, strength in raids.js, shares in ways.js.
//
// A leaf but for the tree and species.js, which import nothing. Every figure is a first pick by Claude.

import { antById } from "./tree.js";
import { nestAnt } from "./species.js";

// exported so the balance sims can try other values
export const LIFE = {
  // everybody hunts and fights: a worker's strength, what one is worth outside by
  // the fights won lately, and until anything attacks at all
  root: { strong: 8, rest: 0.75, kill: 0.08, most: 6, calm: 1.05, grow: 0.089 },
  // a new hunter and an old one, and seconds until most of it is learned
  lone: { young: 0.8, old: 1.7, learn: 600, grow: 0.089 },
  // the army is the workforce: strength of one of them, prey, and what a carrier gets
  // out of the cache; what each of her orders makes of the hunt and of a fight
  pack: { strong: 0.16, rest: 0.95, kill: 0.1, most: 6, calm: 1.7, cache: 1.05, hunt: [1.15, 1, 0.45], guard: [0.6, 1, 3], toll: 0.35, veterans: 0.15, protein: 0.16, columns: 1, push: 0.5, out: 0.8, grow: 0.105 },
  // a cold trail and a warm one, seconds to lay it, seconds until it is half gone
  trail: { cold: 0.8, warm: 1.35, lay: 600, fade: 120, rally: 2.5, lost: 0.5 },
  // the herd under each order
  keeper: { most: 1.8, least: 0.3, breed: 900, rest: 1800, cull: 480, milk: [0.55, 0.9, 0.4], meat: 8 },
  // seconds from one of her hours to the next, and how far it swings
  elem: { turn: 480, swing: 0.5, source: 0.4, own: 1.5, food: 0.25, brood: 0.3, jaws: 0.4, pay: 0.95, well: 0.95, grow: 0.057 },
  // tender-seconds for the first level of the nest and how much dearer each is;
  // what a held region adds
  // `gives`: what each of her orders is worth (GROWS); `wide`: for how many times her
  // ants the nest makes room under each, and then it rests
  rooted: { work: 45, step: 1.3, from: 3, region: 0.06, pay: 0.9, sap: 1.04, grow: 0.089, gives: [0.15, 0.5, 1], wide: [1.5, 4, 1.5] },
  amber: { work: 45, step: 1.3, from: 3, region: 0.06, pay: 0.66, sap: 1.32, grow: 0.065, gives: [0.15, 0.5, 1], wide: [1.5, 4, 1.5] },
  // ants one link holds, how that falls with their number, and what part of a link a
  // founder is
  joined: { founder: 0.2, each: 15, by: 0.97, pay: 1.1, grow: 0.097, gives: [0.15, 0.5, 1], wide: [1.5, 4, 1.5], bare: 200 },
  // share of the dead who come back, seconds until half of them are gone, and the
  // workers let go each minute under each order; what the living bring while nobody
  // goes, what one of the dead mines, and what each fights like in soldiers
  unburied: { back: 0.7, half: 2400, go: [0, 0.008, 0.008], living: [1.15, 1, 1], mine: [1, 2.5, 0.5], bones: [0, 0, 1.5], pay: 1, grow: 0.097 }
};

export const MAIN = "forager";

// digs: has a shaft. lacks: castes the queen never lays. shut: rooms she never builds
// (the garden stands for the one building that makes all her food better; what it is
// goes by the group: words.js)
const NO_FARM = ["herder", "gardener"];
export const LIVES = {
  root: { digs: false, lacks: ["digger", ...NO_FARM], shut: ["workings", "aphids"],
    shares: { forager: 0, excavator: 3, nurse: 5, soldier: 5, scout: 0 } },
  lone: { digs: false, lacks: ["digger", ...NO_FARM], shut: ["workings", "aphids"],
    shares: { forager: 0, excavator: 3, nurse: 5, soldier: 7, scout: 0 } },
  pack: { digs: false, main: "soldier", lacks: ["forager", ...NO_FARM], shut: ["scent", "aphids"],
    shares: { soldier: 0, digger: 14, excavator: 3, nurse: 5, scout: 0 } },
  trail: { digs: true, lacks: [], shut: [] },
  keeper: { digs: true, way: "herd", lacks: [], shut: [],
    shares: { forager: 0, excavator: 3, digger: 8, nurse: 5, soldier: 10, scout: 0, herder: 20, gardener: 2 } },
  elem: { digs: true, lacks: NO_FARM, shut: ["aphids"],
    shares: { forager: 0, excavator: 3, digger: 16, nurse: 5, soldier: 8, scout: 0 } },
  rooted: { digs: false, lacks: NO_FARM, shut: ["gallery", "aphids"],
    shares: { forager: 0, excavator: 6, digger: 15, nurse: 5, soldier: 9, scout: 0 } },
  amber: { digs: false, lacks: NO_FARM, shut: ["gallery", "aphids"],
    shares: { forager: 0, excavator: 6, digger: 22, nurse: 5, soldier: 8, scout: 0 } },
  joined: { digs: false, lacks: ["gardener"], shut: ["gallery", "workings"],
    shares: { forager: 0, excavator: 3, digger: 11, nurse: 5, soldier: 8, scout: 0, herder: 3 } },
  unburied: { digs: true, lacks: ["digger", "gardener"], shut: [],
    shares: { forager: 0, excavator: 3, nurse: 5, soldier: 8, scout: 0, herder: 3 } }
};

const OF_ELEMENT = {
  light: ["light", "mirage"],
  fire: ["scorch", "ember", "smoke", "blaze", "thunder", "lava"],
  wind: ["breeze", "kite", "gale", "cloud"],
  water: ["marsh", "mist", "dew", "frost", "tide", "snow", "river"],
  stone: ["pebble", "silt", "dust", "flint", "mud", "granite", "glass", "sand"]
};
const ELEMENT = {};
for (const e in OF_ELEMENT) for (const id of OF_ELEMENT[e]) ELEMENT["f_" + id] = e;
const DIG_TOO = ["fire", "stone"];

// Ants with a rule of their own in species.js keep the life they had.
const OWN_RULE = ["atta", "solenopsis", "camponotus", "eciton", "myrmecocystus", "polyergus"];

// ------------------------------------------------------------- who lives how

export function lifeFor(ant) {
  const a = antById(ant);
  if (!a || OWN_RULE.indexOf(ant) >= 0 || !LIVES[a.branch]) return null;
  return { g: a.branch, e: a.branch === "elem" ? ELEMENT[ant] || "light" : "", x: a.branch === "keeper" ? 1 : 0, o: START[a.branch] || 0, n: 0 };
}
const START = { pack: 1, keeper: 1, unburied: 1 };

export function beginLife(game) {
  game.life = lifeFor(nestAnt(game));
}

export const lifeGroup = game => (game.life && game.life.g) || "";
export const lives = (game, group) => !!game.life && game.life.g === group;
const rule = game => game.life ? LIVES[game.life.g] : null;

export function cleanLife(data) {
  if (!data || typeof data !== "object" || !LIVES[data.g]) return null;
  const n = (x, or) => Number.isFinite(x) && x >= 0 ? x : or;
  return { g: data.g, e: data.g === "elem" ? (OF_ELEMENT[data.e] ? data.e : "light") : "",
    x: Math.min(LIFE.keeper.most, n(data.x, 0)), o: Math.min(2, Math.floor(n(data.o, 0))), n: n(data.n, 0) };
}

export function lifeDigs(game) {
  const r = rule(game);
  return !r || (game.life.g === "elem" ? DIG_TOO.indexOf(game.life.e) >= 0 : r.digs);
}
// What her queen never lays. A few can still come from outside (a raid, an event),
// and then they work like any other.
export function lacksCaste(game, caste) {
  const r = rule(game);
  return !!r && r.lacks.indexOf(caste) >= 0;
}
export function shutRoom(game, kind) {
  const r = rule(game);
  return !!r && r.shut.indexOf(kind) >= 0;
}
// the worker the surplus goes to, and who stands in wherever a rule asks for a
// caste she has not got
export function mainCaste(game) {
  const r = rule(game);
  return (r && r.main) || MAIN;
}
export function standIn(game, caste) { return lacksCaste(game, caste) ? mainCaste(game) : caste; }

export function lifeShares(game) {
  const r = rule(game);
  return r && r.shares ? r.shares : null;
}
// the way of getting food (ways.js) that is hers by nature, and whether she may pick one
export function lifeWay(game) { const r = rule(game); return (r && r.way) || null; }
export function picksWay(game) { return !game.life || game.life.g === "trail"; }

// How far down a colony that digs nothing would be at its size. Everything that
// opens with depth goes by this for her: rows of the nest map, closing the
// entrance, studies, space in the rock.
export const reach = game => lifeDigs(game) ? (game.dig && game.dig.depth) || 0 : sizeNow(game);
function sizeNow(game) {
  const most = (game.run && game.run.peakPopulation) || 0;
  return Math.max(0, Math.floor(REACH * Math.log2(Math.max(1, most / 30))));
}
const REACH = 3.2;
// the other way round: how many ants a colony that digs nothing has to have had
export const sizeFor = layers => Math.ceil(30 * 2 ** (layers / REACH));
export const deepest = game => Math.max((game.stats && game.stats.deepestDig) || 0, lifeDigs(game) ? 0 : reach(game) * 10);

// Who has no work below lives on what crawls into the nest while nothing can be had
// outside: this share of the usual, in the depth of winter and behind a closed door.
const SCRAPS = 0.12;
export const scraps = game => lives(game, "root") || lives(game, "lone") || lives(game, "joined") ? SCRAPS : 0;

// ------------------------------------------------------------- what they bring

const held = game => {
  const cells = game.hunt && game.hunt.cells;
  let n = 0;
  if (cells) for (const c of cells) if (c.held && !c.monster) n++;
  return n;
};
export const livesByFights = game => lives(game, "root") || lives(game, "pack");
// What the fights won lately leave to eat. `calm`: nothing has found the nest yet.
export function fightsPay(game, calm) {
  const f = LIFE[game.life.g];
  return calm ? f.calm : f.rest + f.kill * Math.min(f.most, game.kills || 0);
}

// Her hour: 1 at its height, -1 at its lowest
export function hourNow(game) {
  return lives(game, "elem") ? Math.cos(2 * Math.PI * ((game.runTime || 0) % LIFE.elem.turn) / LIFE.elem.turn) : 0;
}
export function hourLeft(game) {
  const turn = LIFE.elem.turn, at = ((game.runTime || 0) / turn + 0.25) % 1;
  return (at < 0.5 ? 0.5 - at : 1 - at) * turn;
}
export const ORDER_PAYS = ["food", "hatch", "army"];
const OWN_ORDER = { light: 1, fire: 2, water: 0, stone: 2, wind: 0 };
export const ownOrder = game => lives(game, "elem") ? OWN_ORDER[game.life.e] : -1;
// What the nest itself grows when it is a plant, resin or the ants: the first of her
// orders feeds her, the second widens it for the brood, the third arms it.
export const GROWS = ["food", "hatch", "gate"];
// what her order adds to this now: an element's only in her hour
export function orderGives(game, pays) {
  const grows = game.life && LIFE[game.life.g].gives;
  if (grows) return GROWS[game.life.o] === pays ? grows[game.life.o] : 0;
  if (!lives(game, "elem") || ORDER_PAYS[game.life.o] !== pays) return 0;
  const f = LIFE.elem, top = [f.food, f.brood, f.jaws][game.life.o] * (ownOrder(game) === game.life.o ? f.own : 1);
  return Math.max(0, hourNow(game)) * top;
}

// what a worker outside is worth, beside her way (ants.js foodPerSecond)
// What a large colony has learned about living so. It stands where others have the
// aphids, the deep mine and what the shaft turns up.
const grown = game => 1 + (LIFE[game.life.g].grow || 0) * Math.max(0, sizeNow(game) - GROWS_FROM);
const GROWS_FROM = 9;   // about 210 ants
export const outsideLife = (game, calm) => game.life ? grown(game) * outside(game, calm) : 1;
function outside(game, calm) {
  const life = game.life, f = LIFE[life.g];
  if (life.g === "root") return fightsPay(game, calm);
  if (life.g === "lone") return f.young + (f.old - f.young) * life.x;
  if (life.g === "trail") return f.cold + (f.warm - f.cold) * life.x;
  if (life.g === "elem") return f.pay * (1 + f.swing * hourNow(game)) * (1 + orderGives(game, "food"));
  if (life.g === "unburied") return f.pay * f.living[life.o];
  return (f.pay || 1) * (1 + orderGives(game, "food"));
}
// what an ant at the working faces, or at what stands in their place, is worth
export const sourceLife = (game, calm) => game.life ? grown(game) * source(game, calm) : 1;
function source(game, calm) {
  const life = game.life, f = LIFE[life.g];
  if (life.g === "pack") return f.cache * fightsPay(game, calm);
  if (life.g === "elem") return f.well * (1 - f.source * hourNow(game));
  if (life.g === "unburied") return f.mine[life.o];
  return (f.sap || 1) * (1 + orderGives(game, "food"));
}
export const herdSize = game => lives(game, "keeper") ? game.life.x : 1;
export const herdMilk = game => lives(game, "keeper") ? LIFE.keeper.milk[game.life.o] : 1;

// strength of one ant beside what everybody has (raids.js combatPerCaste)
export function strengthLife(game, caste) {
  if (lives(game, "root") && caste === "forager") return LIFE.root.strong;
  return 1;
}
// what one of the dead fights like, in soldiers, while she is told to stand at the door
export const shadeFights = game => lives(game, "unburied") ? LIFE.unburied.bones[game.life.o] : 0;
export const soldierLife = game => lives(game, "pack") ? LIFE.pack.strong * LIFE.pack.guard[game.life.o] : 1;
export const packPay = (game, calm) => grown(game) * fightsPay(game, calm) * LIFE.pack.hunt[game.life.o];
// what an ant away with a column still sends home, as a share
export const columnHunts = (game, usual) => lives(game, "pack") ? LIFE.pack.out : usual;
export const packFigure = (game, key) => lives(game, "pack") ? LIFE.pack[key] : 1;

// ------------------------------------------------------------- the nest itself

// Overgrown ants and Sleepers build no galleries: the plant grows round them.
export const plantGrows = game => lives(game, "rooted") || lives(game, "amber");
export function growthWork(game) {
  const f = LIFE[game.life.g];
  return f.work * Math.pow(f.step, (game.dig && game.dig.gallery) || 0);
}
export function growthSpeed(game) {
  const f = LIFE[game.life.g];
  return (f.from + (game.ants.excavator || 0)) * (1 + f.region * held(game));
}
// The Joined: each link is room for others. The links themselves take none.
export function linkRoom(game) {
  const n = lives(game, "joined") ? (game.ants.digger || 0) + (game.ants.nanitic || 0) * LIFE.joined.founder : 0;
  return n > 0 ? LIFE.joined.each * Math.pow(n, LIFE.joined.by) : 0;
}
// Her links would hold fifty times her ants. They reach as wide as she tells them to,
// and never so close that they hold anybody back.
export function linksHold(game, room, ants) {
  const f = LIFE.joined;
  return lives(game, "joined") ? Math.min(room, Math.max(f.bare, Math.ceil(f.wide[game.life.o] * ants))) : room;
}
// ants who are in the nest and take no room in it
export const roomless = game => lives(game, "joined") || lives(game, "unburied") ? game.ants.digger || 0 : 0;

// ------------------------------------------------------------- what time does

// Deaths, wherever they are counted. Some of them get up again.
export function theDead(game, n) {
  if (!lives(game, "unburied") || !(n > 0)) return 0;
  const back = n * LIFE.unburied.back + (game.life.x || 0), up = Math.floor(back);
  game.life.x = back - up;
  game.ants.digger = (game.ants.digger || 0) + up;
  return up;
}

// `env`: closed, winter, rally, build (what makes building cheaper), room() for how
// many times her ants and eggs the nest has places, meat(n) for a herd that is slaughtered
export function lifeTick(game, dt, env) {
  const life = game.life;
  if (!life) return;
  const f = LIFE[life.g];
  if (life.g === "lone") {
    const now = game.ants.forager || 0;
    if (now > life.n && now > 0) life.x *= life.n / now;
    life.n = now;
    life.x = 1 - (1 - life.x) * Math.exp(-dt / f.learn);
  } else if (life.g === "trail") {
    life.x = env.closed || env.winter ? life.x * Math.pow(0.5, dt / f.fade)
      : 1 - (1 - life.x) * Math.exp(-dt * (env.rally ? f.rally : 1) / f.lay);
  } else if (life.g === "keeper") {
    const was = life.x;
    if (life.o === 0) life.x = Math.min(f.most, was * Math.pow(2, dt / f.breed));
    else if (life.o === 1) life.x = 1 + (was - 1) * Math.pow(0.5, dt / f.rest);
    else {
      life.x = Math.max(f.least, was * Math.pow(0.5, dt / f.cull));
      env.meat(was - life.x);
    }
  } else if (life.g === "rooted" || life.g === "amber") {
    life.n += growthSpeed(game) * env.build * dt;
    for (let i = 0; i < 60 && life.n >= growthWork(game); i++) {
      // wide enough: the next piece stands ready and waits for more ants
      if (env.room() >= f.wide[life.o]) { life.n = growthWork(game); break; }
      life.n -= growthWork(game);
      game.dig.gallery++;
    }
  } else if (life.g === "unburied") {
    const shades = game.ants.digger || 0;
    // whole ants, by chance where it comes to less than one
    const some = x => Math.floor(x) + (Math.random() < x - Math.floor(x) ? 1 : 0);
    game.ants.digger = Math.max(0, shades - some(shades * (1 - Math.pow(0.5, dt / f.half))));
    const go = Math.min(game.ants.forager || 0, some((game.ants.forager || 0) * f.go[life.o] * dt / 60));
    if (go > 0) { game.ants.forager -= go; theDead(game, go); }
  }
}

// an attack on the nest was lost: the trail is trampled
export function lifeLost(game) {
  if (lives(game, "trail")) game.life.x *= LIFE.trail.lost;
}

export const ORDERED = ["pack", "keeper", "elem", "unburied", "rooted", "amber", "joined"];
export function setLifeOrder(game, o) {
  if (!game.life || ORDERED.indexOf(game.life.g) < 0 || !(o >= 0 && o <= 2)) return false;
  game.life.o = Math.floor(o);
  return true;
}

// those whose third order is about the nest's own defence, and what they do otherwise
export const closesUp = game => !!game.life && ["pack", "unburied", "rooted", "amber", "joined"].indexOf(game.life.g) >= 0;
export const usualOrder = game => START[game.life.g] || 0;

// shares the player set, kept for each group
export function cleanLifeShares(data) {
  const out = {};
  for (const g in LIVES) if (LIVES[g].shares && data && data[g] && typeof data[g] === "object") out[g] = Object.assign({}, data[g]);
  return out;
}

// How she gets room, where there is no gallery to raise. null where there is.
export function roomHow(game) {
  if (plantGrows(game)) return "Room comes as the nest grows by itself, faster with more excavators and more held ground.";
  if (lives(game, "joined")) return "More diggers make room: each holds the nest together for thirteen others or more.";
  return null;
}
