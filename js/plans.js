// The orders a player leaves, and the colony carrying them out.
//
// Nothing here decides anything. A plan says what to build or study next, which
// way to take at the forks to come, what to do with a place that is found, and
// when to shut the door, and the colony does exactly that, watched or not. What
// the plan does not cover waits for the player, as it always did. A plan lays no
// egg, buys no adaptation, sends no ant away and never flies.
//
// The list stays as it was written. A room on it is a level to reach, so a
// finished line is simply true, and a new colony starts again from the top.
//
// It pays from its own store. Out of everything gathered it sets a share aside
// until the first line that can go ahead is paid for, so neither the laying nor
// the automatic building can eat what it is saving, and it never holds back the rest.
//
// The orders belong to a nest (NEST_KEYS), what has been learned to the line
// (research.js).

import { lastBroodOn } from "./alates.js";
import { deepest, reach } from "./lives.js";
import { foodCap, foodPerSecond } from "./ants.js";
import { attackerPower, homeDefence, inHiding, raidsUnlocked } from "./raids.js";
import { ROOMS, buildRoom, byInstalments, digBarred, digState, entranceClosed, note, roomCost, roomFits, roomOpen, setEntrance } from "./dig.js";
import { FORKS, WAYS, cavernReady, chooseWay, currentFork, deepPlaces, setWar, settleNest, takeCavern } from "./forks.js";
import { RIVER, onLand, steadyLand } from "./landing.js";
import { isWinter } from "./winter.js";
import { FIRST_PLANS, first } from "./firsthour.js";
import { PLAN_ROOM, STUDIES, beginStudy, currentStudy, studied, studyById, studyCost, studyFull, studyTick } from "./research.js";

export const OPEN_DEPTH = 10;
// a layer or two further down in the first nest, or it would open with the door
export const plansDepth = game => first(game) ? FIRST_PLANS : OPEN_DEPTH;
export const SHARES = [0.1, 0.25, 0.5];
export const NEST_ORDERS = ["ask", "in", "strip"];
export const WAR_ORDERS = ["ask", "war"];
export const CAVERN_ORDERS = [0, 1, 1.5, 2];
export const DOOR_ORDERS = ["off", "nest", "ground"];
// minutes the entrance stays shut at most; 0 waits until the nest would win
export const REOPEN = [5, 10, 20, 0];
const SHUT_LEAST = 60;
const WATER_EARLY = 15;
const MOST = 99;
const PART = 0.25;

const DID = ["ways", "rooms", "studies", "places", "shut"];

export function cleanPlan(data) {
  const d = data && typeof data === "object" ? data : {};
  const from = (list, value, other) => list.indexOf(value) >= 0 ? value : other;
  const steps = (Array.isArray(d.steps) ? d.steps : []).map(cleanStep).filter(Boolean).slice(0, PLAN_ROOM[3].steps);
  const ways = (Array.isArray(d.ways) ? d.ways : []).filter(w => WAYS[w]).slice(0, PLAN_ROOM[3].ways);
  const did = {};
  for (const k of DID) did[k] = d.did && d.did[k] > 0 ? Math.floor(d.did[k]) : 0;
  const shut = d.shut && (d.shut.why === "fight" || d.shut.why === "water") ? { why: d.shut.why, time: d.shut.time > 0 ? d.shut.time : 0 } : null;
  return { on: d.on !== false, share: from(SHARES, d.share, 0.25), steps, ways,
    way: Number.isInteger(d.way) && d.way > 0 ? Math.min(d.way, ways.length) : 0,
    next: studyById(d.next) ? d.next : null,
    saved: d.saved > 0 && isFinite(d.saved) ? d.saved : 0,
    nest: from(NEST_ORDERS, d.nest, "ask"), war: from(WAR_ORDERS, d.war, "ask"), cavern: from(CAVERN_ORDERS, d.cavern, 0),
    door: from(DOOR_ORDERS, d.door, "ground"), reopen: from(REOPEN, d.reopen, 10), rain: d.rain !== false, shut, did };
}

// `next` is a study picked on its own: it goes before every line of the list,
// and needs no plan to be known.
// { k: "room", r: kind, to: the level to reach, at: where it should stand, if not where the ants choose }
// { k: "study", id, to: the level to reach }
function cleanStep(s) {
  if (!s || !(s.to >= 1)) return null;
  const to = Math.min(MOST, Math.floor(s.to));
  if (s.k === "room" && ROOMS[s.r]) return s.at === undefined || s.at === null ? { k: "room", r: s.r, to } : { k: "room", r: s.r, to, at: s.at };
  const study = s.k === "study" && studyById(s.id);
  return study ? { k: "study", id: study.id, to: Math.min(to, study.minutes.length) } : null;
}

// What a new colony takes over from the one before it: the orders as written,
// and none of what they had come to. The store goes back to the food.
export function carryPlan(game) {
  releaseSaved(game);
  return Object.assign(copyPlan(game.plan), { did: Object.assign({}, game.plan && game.plan.did) });
}

// a daughter nest leaves with her mother's orders
export function copyPlan(plan) {
  return cleanPlan(Object.assign({}, plan, { way: 0, saved: 0, shut: null, did: null }));
}

function releaseSaved(game) {
  const p = game.plan;
  if (!p || !(p.saved > 0)) return;
  game.food += p.saved;
  p.saved = 0;
}

// ------------------------------------------------------------- reading it

export function plansOpen(game) {
  return deepest(game) >= plansDepth(game) * 10 || STUDIES.some(s => studied(game, s.id) > 0) || !!currentStudy(game);
}

export function planRoom(game) {
  return PLAN_ROOM[studied(game, "trails")];
}

const active = game => game.plan.on && studied(game, "trails") > 0;

// what the colony gathers with its entrance open and the river in its bed, so
// neither a closed door nor a flood makes a study cheap
export function openFood(game) {
  const g = steadyLand(game);
  if (!entranceClosed(g)) return foodPerSecond(g);
  return foodPerSecond(Object.assign({}, g, { dig: Object.assign({}, g.dig, { closed: false }) }));
}

export function costOfStudy(game, study) {
  return studyCost(game, study, openFood(game));
}

// why a study cannot be begun yet, or null
export function studyLocked(game, study) {
  if (study.after && studied(game, study.after[0]) < study.after[1]) {
    return "Needs " + studyById(study.after[0]).name + (study.after[1] > 1 ? " " + study.after[1] : "") + ".";
  }
  if (study.depth && deepest(game) < study.depth * 10) return "From " + study.depth / 10 + " m down.";
  if (study.raids && !raidsUnlocked(game)) return "Once something has attacked the nest.";
  if (study.garden && !roomOpen(game, "garden")) return "From the first fungus garden.";
  if (study.river && !onLand(game, "river")) return "Only learned on a river bank.";
  return null;
}

export function stepDone(game, step) {
  if (step.k === "study") return studied(game, step.id) >= step.to;
  return ((game.dig && game.dig[step.r]) || 0) >= step.to;
}

// why a line has to be passed over for now, or null
export function stepBlocked(game, step) {
  if (step.k === "study") {
    const now = currentStudy(game);
    if (now) return now.id === step.id ? "being studied" : "waits for the study under way";
    const locked = studyLocked(game, studyById(step.id));
    if (locked) return locked.charAt(0).toLowerCase() + locked.slice(1, -1);
  } else {
    if (digBarred(game)) return "nothing can be dug here";
    if (!roomOpen(game, step.r)) return "cannot be built yet";
    if (!roomFits(game, step.r)) return "waits for a space in the rock";
  }
  // a building can be paid for in parts, a study cannot
  const holds = foodCap(game);
  if (step.k === "study" && holds > 0 && stepCost(game, step) > holds) return "costs more than the colony can hold";
  return null;
}

export function stepCost(game, step) {
  return step.k === "study" ? costOfStudy(game, studyById(step.id)) : roomCost(game, step.r);
}

export function planSteps(game) {
  return game.plan.steps.slice(0, planRoom(game).steps);
}

// The line the store is filling for: the first that is not done and can go
// ahead, or with Going round, once every room on the list stands, the cheapest.
export function planTarget(game) {
  const wish = game.plan.next && { k: "study", id: game.plan.next, to: studied(game, game.plan.next) + 1 };
  if (wish && !stepBlocked(game, wish)) return wish;
  if (!active(game)) return null;
  const steps = planSteps(game);
  const next = steps.find(s => !stepDone(game, s) && !stepBlocked(game, s));
  if (next) return next;
  if (!studied(game, "rounds") || steps.some(s => s.k === "room" && !stepDone(game, s))) return null;
  let best = null;
  for (const s of steps) {
    if (s.k === "room" && !stepBlocked(game, s) && (!best || stepCost(game, s) < stepCost(game, best))) best = s;
  }
  return best;
}

export function planWays(game) {
  return game.plan.ways.slice(0, planRoom(game).ways);
}

// Which side of this fork the plan takes, or -1. Each fork uses up one entry.
// The two ways offered are always of two kinds out of three, so an entry can be
// missing; then the fork goes to whichever comes next in the list.
export function plannedSide(game) {
  const fork = currentFork(game);
  if (!fork || !active(game)) return -1;
  const ways = planWays(game);
  let at = game.plan.way;
  if (at >= ways.length) {
    if (!studied(game, "rounds")) return -1;
    at = 0;
  }
  for (let i = 0; i < ways.length; i++) {
    const side = fork.ways.findIndex(w => w.way === ways[(at + i) % ways.length]);
    if (side >= 0) return side;
  }
  return -1;
}

export function wouldHold(game) {
  return homeDefence(game) >= attackerPower(game);
}

// ------------------------------------------------------- what the player does

export function setPlan(game, key, value) {
  game.plan = cleanPlan(Object.assign({}, game.plan, { [key]: value }));
  if (key === "on" && !value) releaseSaved(game);
}

export function addStep(game, step) {
  const s = cleanStep(step);
  if (!s || game.plan.steps.length >= planRoom(game).steps) return false;
  const same = game.plan.steps.find(x => x.k === s.k && (s.k === "room" ? x.r === s.r && x.at === s.at : x.id === s.id));
  if (same && s.k === "study") return false;
  game.plan.steps.push(s);
  return true;
}

// up or down the list, a new number to reach, or off it with 0
export function changeStep(game, index, to) {
  const steps = game.plan.steps;
  if (!steps[index]) return false;
  if (!(to >= 1)) steps.splice(index, 1);
  else steps[index] = cleanStep(Object.assign({}, steps[index], { to }));
  return true;
}

export function raiseStep(game, index) {
  const steps = game.plan.steps;
  if (!(index > 0) || !steps[index]) return false;
  [steps[index - 1], steps[index]] = [steps[index], steps[index - 1]];
  return true;
}

export function addWay(game, way) {
  if (!WAYS[way] || game.plan.ways.length >= planRoom(game).ways) return false;
  game.plan.ways.push(way);
  return true;
}

export function dropWay(game, index) {
  const p = game.plan;
  if (!p.ways[index]) return false;
  p.ways.splice(index, 1);
  if (index < p.way) p.way--;
  return true;
}

export function restartWays(game) {
  game.plan.way = 0;
}

// Begun at once if it can be, or else the next thing the store is filled for;
// asked for a second time, it is not.
export function wantStudy(game, id) {
  if (study(game, id)) return true;
  const s = studyById(id);
  if (!s || studyFull(game, s) || studyLocked(game, s)) return false;
  game.plan.next = game.plan.next === id ? null : id;
  return true;
}

function study(game, id) {
  const s = studyById(id);
  if (!s || currentStudy(game) || studyFull(game, s) || studyLocked(game, s)) return false;
  const cost = costOfStudy(game, s);
  if (game.food < cost) return false;
  game.food -= cost;
  beginStudy(game, s);
  if (game.plan.next === id) game.plan.next = null;
  return true;
}

// the player's own hand on the door ends whatever the door ants were doing
export function doorByHand(game) {
  game.plan.shut = null;
}

// ------------------------------------------------------------ carrying it out

// How full the store has to be before it pays: the whole price, or for a colony
// that lives from its jars and pays in parts, a quarter of what they hold.
export function stepGoal(game, step) {
  const cost = stepCost(game, step);
  return step.k === "room" && byInstalments(game, step.r) ? Math.min(cost, foodCap(game) * PART) : cost;
}

// Paid out of the store alone, so a building bought in parts leaves the food
// the colony lives from where it is.
function pay(game, p, target, goal) {
  const aside = game.food;
  game.food = Math.max(p.saved, goal);
  p.saved = 0;
  if (target.k === "study") study(game, target.id);
  else {
    const was = game.dig[target.r] || 0;
    buildRoom(game, target.r, target.at);
    if (game.dig[target.r] > was) p.did.rooms++;
  }
  game.food += aside;
}

function stepsTick(game, p, earned) {
  const target = planTarget(game);
  if (!target) { releaseSaved(game); return; }
  const goal = stepGoal(game, target);
  const part = Math.max(0, Math.min(game.food, earned * p.share, goal - p.saved));
  game.food -= part;
  p.saved += part;
  if (p.saved >= goal * (1 - 1e-9)) pay(game, p, target, goal);
}

function waysTick(game, p) {
  const side = plannedSide(game);
  if (side < 0) return;
  const ways = planWays(game);
  const name = WAYS[currentFork(game).ways[side].way].name.toLowerCase();
  if (!chooseWay(game, side)) return;
  p.way = (p.way >= ways.length ? 0 : p.way) + 1;
  p.did.ways++;
  const d = digState(game);
  note(d, d.depth * 10, "The crew takes " + name + ", as planned.");
}

function placesTick(game, p) {
  const settle = studied(game, "settlers") > 0 && p.nest !== "ask";
  const fight = studied(game, "below") > 0;
  if (!settle && !fight) return;
  deepPlaces(game).forEach((place, i) => {
    if (settle && place.kind === "nest" && !place.state) {
      if (settleNest(game, i, p.nest === "in")) p.did.places++;
    } else if (fight && place.kind === "termites" && p.war === "war" && !place.told) {
      // told once: a war the player ends stays ended
      place.told = true;
      if (!place.state && setWar(game, i, true)) p.did.places++;
    } else if (fight && p.cavern && place.kind === "cavern" && place.state !== "won" && cavernReady(game, i)) {
      // never when what comes home could not hold the next attack
      const home = homeDefence(game);
      const left = home * (1 - FORKS.toll * place.power / home);
      if (home >= place.power * p.cavern && left >= attackerPower(game) && takeCavern(game, i)) p.did.places++;
    }
  });
}

// Whether the water is at the door before this step is over. With nobody
// watching a step is close to a minute, longer than the flood itself.
function waterDue(game, dt) {
  const L = game.landing;
  if (!onLand(game, "river") || !(game.emerged > 0)) return false;
  if (L.phase === "flood") return !L.soaked;
  if (L.phase === "rising") return L.clock <= Math.max(dt, WATER_EARLY);
  // a frozen river stays in its bed (winter.js)
  return L.phase === "calm" && !isWinter(game) && L.clock + RIVER.rising <= dt;
}

function doorTick(game, p, dt) {
  const doors = studied(game, "doors") > 0;
  const rain = studied(game, "rain") > 0 && p.rain;
  if ((!doors && !rain) || digBarred(game)) return;
  const d = digState(game);
  if (doors && !d.research && reach(game) >= OPEN_DEPTH) d.research = true;
  if (!d.research) return;
  const water = rain && p.on && waterDue(game, dt);
  if (!entranceClosed(game)) {
    p.shut = null;
    if (water) shut(game, p, "water");
    return;
  }
  if (!p.shut) return;
  p.shut.time += dt;
  if (water) return;
  if (p.shut.why === "fight") {
    if (p.shut.time < SHUT_LEAST) return;
    // a nest gone to ground is not attacked, and foraging warily beats sitting shut in
    // and in winter nothing comes to the door at all
    if (!inHiding(game) && !isWinter(game) && !wouldHold(game) && !(p.reopen && p.shut.time >= p.reopen * 60)) return;
  }
  setEntrance(game, false);
  p.shut = null;
}

function shut(game, p, why) {
  if (!setEntrance(game, true)) return;
  p.shut = { why, time: 0 };
  p.did.shut++;
}

// A fight around the nest is over: `cell` is the held ground it was on, or
// nothing for an attack on the nest itself.
export function afterFight(game, result, cell) {
  const p = game.plan;
  if (!result || result.won || !p.on || p.door === "off" || !studied(game, "doors") || entranceClosed(game)) return;
  // a stray that takes a region further out is an ordinary day, and what fell is
  // retaken within minutes, but only while the entrance is open: shut, the ground
  // stands without its guards (raids.js groundGuard)
  if (cell && (p.door !== "ground" || cell.ring > 1)) return;
  shut(game, p, "fight");
}

// `earned` is what was gathered in this step. `background` is a nest of the
// network nobody is looking at: it follows its own plan, but the line studies
// once, not once a nest.
export function planTick(game, dt, earned, background) {
  const p = game.plan;
  if (!background && studyTick(game, dt)) p.did.studies++;
  doorTick(game, p, dt);
  if (active(game)) {
    placesTick(game, p);
    waysTick(game, p);
  }
  // in the last brood the food stays in the store (alates.js)
  if (!lastBroodOn(game)) stepsTick(game, p, earned);
}

// what waits on the Plans tab: nothing under study, nothing to follow, and something to learn
export function plansWaiting(game) {
  if (!plansOpen(game) || currentStudy(game) || game.plan.next) return 0;
  if (active(game) && planSteps(game).some(s => s.k === "study" && !stepDone(game, s) && !studyLocked(game, studyById(s.id)))) return 0;
  return STUDIES.some(s => !studyFull(game, s) && !studyLocked(game, s)) ? 1 : 0;
}
