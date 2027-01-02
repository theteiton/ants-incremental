// What the player has reached, what of the rest is shown, and what opens next.
//
// Every thing that opens has an id here ("ant.nurse", "tab.dig", "up.forager").
// Once the line has reached it the id stands in game.seen.met for good, so no
// flight, trial or matriline hides what a player already knows. With "Hide what
// is not reached yet" on (settings.hideAhead) a screen shows what is met, and of
// each kind the next one with what opens it. Off, everything is listed.
//
// Nothing here is a rule: the gates stand where they always did (or, in the first
// colony of a save, in firsthour.js), and this file only reads them. ui.js looks once a frame (lookAround), and what is new then
// waits in game.seen.fresh until the little ant has said it.

import { CASTES, UPGRADES, casteUnlockAt, isUnlocked, layableCastes, levelReq, neverLaid, population, runPeakCount,
  upgradeLevel, upgradeUnlocked } from "./ants.js";
import { flightGate } from "./game.js";
import { exchangeReady, nestFound, raidUnlockAt, raidsUnlocked } from "./raids.js";
import { CLOSE_DEPTH, GARDEN_DEPTH, LAYER_CM, ROOMS, ROOM_KINDS, ROOM_SIZE, closeResearchReady, digBarred, digState, digUnlocked,
  roomOpen } from "./dig.js";
import { deepest, lifeDigs, reach, shutRoom, sizeFor, standIn } from "./lives.js";
import { FORK_DEPTH } from "./forks.js";
import { PRESTIGE_UPGRADES, prestigeUpgradeOwned } from "./prestige.js";
import { queensFrom } from "./alates.js";
import { INSTINCTS, instinctOwned } from "./instincts.js";
import { MATRILINE_UPGRADES, currentSpecies, matrilineUpgradeOwned, matrilineVisible } from "./matriline.js";
import { bestTrialLevel, challengesUnlocked, trialLevelsEver } from "./challenges.js";
import { libraryUnlocked } from "./library.js";
import { plansDepth, plansOpen, studyLocked } from "./plans.js";
import { FIRST, FIRST_BUILDINGS, FIRST_HATCHED, first, instinctsOpen, opensFirst, sizeFirst } from "./firsthour.js";
import { standing } from "./buildings.js";
import { STUDIES, studied } from "./research.js";
import { KINDS, TRAITS, TRAIT_IDS, traitOpen } from "./mutants.js";
import { onLand } from "./landing.js";
import { plural, word } from "./words.js";

export const hiding = game => game.settings.hideAhead !== false;

// ------------------------------------------------------------- what is met
//
// Each gate asks what the line has ever done where a figure of it is kept, so a
// save from before this file knows at once what it had.

const line = game => game.stats || {};
const flown = game => (line(game).flightsEver || 0) > 0 || ((game.prestige && game.prestige.flightsTaken) || 0) > 0;
const most = game => Math.max(game.peakPopulation || 0, runPeakCount(game, "population"));
const held = (game, caste) => Math.max((game.peakCastes || {})[caste] || 0, runPeakCount(game, caste));
const worked = game => game.emerged > 0 || (line(game).eggsHatched || 0) > 0 || flown(game);
const fought = game => (line(game).raidsWonTotal || 0) > 0 || (game.raidsWon || 0) + (game.raidsLost || 0) > 0 || flown(game);
const reached = (game, req) => req.count <= (req.caste === "population" ? most(game) : held(game, standIn(game, req.caste)));

export function prestigeOpen(game) {
  return Math.max(game.peakPopulation || 0, population(game)) >= queensFrom(flightGate(game)) || flown(game) ||
    ((game.prestige && game.prestige.royalJellyTotal) || 0) > 0;
}

const GATES = {
  "tab.upgrades": game => first(game) ? game.emerged >= FIRST_HATCHED : worked(game),
  "tab.achievements": game => { const early = opensFirst(game, "tab.achievements"); return early !== undefined ? early : worked(game); },
  "tab.library": libraryUnlocked,
  "tab.dig": game => digUnlocked(game) || !first(game) && most(game) >= CASTES.excavator.unlockAt,
  "tab.plans": plansOpen,
  "tab.combat": game => raidsUnlocked(game) || !first(game) && most(game) >= CASTES.soldier.unlockAt,
  "tab.prestige": prestigeOpen,
  "tab.challenges": game => challengesUnlocked(game) || trialLevelsEver(game) > 0,
  "tab.matriline": game => matrilineVisible(game) || ((game.kin && game.kin.crossings) || 0) > 0,
  close: game => closeResearchReady(game) || digState(game).research || deepest(game) >= CLOSE_DEPTH * LAYER_CM,
  instincts: game => instinctsOpen(game) && (game.achievementPoints || 0) >= INSTINCTS[0].cost || (game.instincts || []).length > 0,
  trade: exchangeReady,
  grades: game => bestTrialLevel(game, "siege") > 0
};

let all = null;
function gates() {
  if (all) return all;
  all = Object.assign({}, GATES);
  for (const id of layableCastes()) all["ant." + id] = game => held(game, id) > 0 || isUnlocked(game, id) ||
    !first(game) && !CASTES[id].needs && !neverLaid(game, id) && most(game) >= CASTES[id].unlockAt;
  for (const kind of ROOM_KINDS) all["room." + kind] = game => !digBarred(game) && digUnlocked(game) && roomOpen(game, kind);
  for (const u of UPGRADES) all["up." + u.id] = game => upgradeLevel(game, u) > 0 || upgradeUnlocked(game, u) ||
    reached(game, levelReq(u, 1)) && (!u.afterFirstRaid || fought(game));
  for (const s of STUDIES) all["study." + s.id] = game => studied(game, s.id) > 0 || plansOpen(game) && !studyLocked(game, s);
  for (const u of PRESTIGE_UPGRADES) all["line." + u.id] = game => prestigeUpgradeOwned(game, u) ||
    Math.max(line(game).jellyEver || 0, (game.prestige && game.prestige.royalJellyTotal) || 0) >= u.cost;
  for (const u of MATRILINE_UPGRADES) all["mat." + u.id] = game => matrilineUpgradeOwned(game, u.id) ||
    (game.matriline.haplotypeTotal || 0) >= u.cost && (!u.species || u.species === currentSpecies(game));
  for (const i of INSTINCTS) all["inst." + i.id] = game => instinctOwned(game, i.id) || (game.achievementPoints || 0) >= i.cost;
  return all;
}

export function met(game, id) {
  const seen = game.seen && game.seen.met;
  return !!(seen && seen[id]) || !!gates()[id](game);
}
// shown because it is reached, or because nothing is to be hidden
export const open = (game, id) => !hiding(game) || met(game, id);

// what the little ant speaks of; the rest just comes into view
const SAID = /^(tab|ant|room|own)\.|^(close|instincts)$/;
// every nest has these from its first building on, the gallery is her own hint, and
// the Library is there from the landing
const PLAIN = ["tab.library", "room.gallery", "room.brood", "room.royal", "room.workings", "ant.forager"];
// ...but in the first nest the others come one by one, and each is news
const silent = (game, id) => PLAIN.includes(id) && !(first(game) && id !== "room.gallery" && FIRST[id] !== undefined);

// Once a frame. A save from before this file only takes stock: what it had is no
// news, and neither is any building to a line that has flown.
export function lookAround(game) {
  const s = game.seen;
  const first = !s.met;
  if (first) s.met = {};
  if (!Array.isArray(s.fresh)) s.fresh = [];
  const found = id => {
    s.met[id] = 1;
    if (!first && SAID.test(id) && !silent(game, id)) s.fresh.push(id);
  };
  const list = gates();
  for (const id in list) if (!s.met[id] && (list[id](game) || first && flown(game) && id.startsWith("room."))) found(id);
  // an ant who lives in a way of her own has workers by other names
  if (game.life && game.wingsShed) for (const id of layableCastes(game)) {
    const own = "own." + (game.life.e || game.life.g) + "." + id;
    if (!s.met[own] && CASTES[id].usual !== CASTES[id].name && isUnlocked(game, id)) found(own);
  }
}

// -------------------------------------------------------- what of it is shown

// the first of a list that is not met yet, by what it asks for
function nextOf(game, list, id, cost) {
  let best = null;
  for (const x of list) if (!met(game, id(x)) && (!best || cost(x) < cost(best))) best = x;
  return best;
}
function shown(game, list, id, cost) {
  if (!hiding(game)) return () => true;
  const next = nextOf(game, list, id, cost);
  return x => x === next || met(game, id(x));
}

// the egg menu: who can be laid, who could be in an earlier nest, and the next
export function casteShown(game) {
  if (!hiding(game)) return () => true;
  const size = runPeakCount(game, "population");
  const ahead = layableCastes(game).filter(id => !met(game, "ant." + id) && casteUnlockAt(game, id) > size);
  const at = Math.min(...ahead.map(id => casteUnlockAt(game, id)));
  return id => met(game, "ant." + id) || casteUnlockAt(game, id) <= at;
}

// An adaptation asks for so many of one kind of ant: the next one of every kind she has.
export function upgradeShown(game) {
  if (!hiding(game)) return () => true;
  const next = {};
  for (const u of UPGRADES) {
    if (met(game, "up." + u.id)) continue;
    const req = levelReq(u, 1), caste = standIn(game, req.caste), kind = u.afterFirstRaid ? "raid" : req.caste;
    if (u.branch === "combat" && !met(game, "tab.combat")) continue;
    if (req.caste !== "population" && req.caste !== "nanitic" && !met(game, "ant." + caste)) continue;
    if (!next[kind] || req.count < next[kind].count) next[kind] = { id: u.id, count: req.count };
  }
  return u => met(game, "up." + u.id) || Object.values(next).some(n => n.id === u.id);
}

export const instinctShown = game => shown(game, INSTINCTS, i => "inst." + i.id, i => i.cost);
export const lineageShown = game => shown(game, PRESTIGE_UPGRADES, u => "line." + u.id, u => u.cost);
export function matrilineShown(game) {
  const own = MATRILINE_UPGRADES.filter(u => u.species), rest = MATRILINE_UPGRADES.filter(u => !u.species);
  const mine = shown(game, own.filter(u => u.species === currentSpecies(game)), u => "mat." + u.id, u => u.cost);
  const hers = shown(game, rest, u => "mat." + u.id, u => u.cost);
  return u => u.species ? mine(u) : hers(u);
}

// the studies: those she could begin, and the next one of each group
export function studyShown(game) {
  if (!hiding(game)) return () => true;
  const next = {};
  for (const s of STUDIES) if (!met(game, "study." + s.id) && !next[s.group] && (!s.river || onLand(game, "river"))) next[s.group] = s.id;
  return s => met(game, "study." + s.id) || next[s.group] === s.id;
}

// the traits of the kinds she has: the open ones, and the next one of each kind
export function traitShown(game) {
  if (!hiding(game)) return () => true;
  const next = {};
  for (const id of TRAIT_IDS) {
    const kind = TRAITS[id].kind;
    if (!traitOpen(game, id) && !next[kind]) next[kind] = id;
  }
  return id => met(game, "ant." + TRAITS[id].kind) && (traitOpen(game, id) || next[TRAITS[id].kind] === id);
}

// An achievement track is there once the thing it counts is, or a step is earned.
const TRACKS = {
  excavator: "ant.excavator", nurse: "ant.nurse", soldier: "ant.soldier", raids: "tab.combat", strength: "tab.combat", protein: "tab.combat",
  upgrades: "tab.upgrades", upgrades_combat: "tab.combat", flights: "tab.prestige", royal_jelly: "tab.prestige", trials: "tab.challenges",
  trained: "grades", guard: "grades", held: "tab.combat", trophies: "tab.combat"
};
const ALWAYS = ["population", "food", "eggs"];
export function trackShown(game, track, tier) {
  return !hiding(game) || tier > 0 || ALWAYS.includes(track.id) ||
    (TRACKS[track.id] ? met(game, TRACKS[track.id]) : track.id === "matriline" ? flown(game) : track.value(game) > 0);
}

// ------------------------------------------------------------- what is next

const PURPOSE = { excavator: "who make every building cheaper", digger: "who dig down and mine", nurse: "who make every egg develop faster",
  herder: "who milk the aphids", gardener: "who tend the fungus", soldier: "who fight and hunt", scout: "who find out how strong everything is" };
const names = list => list.length < 2 ? list.join("") : list.slice(0, -1).join(", ") + " and " + list[list.length - 1];

const THREE = ["no", "one", "two", "three"][FIRST_BUILDINGS];
// the buildings that open with the size of the nest, and the size
function roomSizes(game) {
  const list = Object.assign({}, ROOM_SIZE);
  if (first(game)) for (const kind of ROOM_KINDS) if (kind !== "gallery" && FIRST["room." + kind]) list[kind] = FIRST["room." + kind];
  return list;
}

// What opens with the size of this colony, nearest first. Only what this ant can
// have: her own workers by their own names, and no room she never builds.
export function ahead(game) {
  const size = runPeakCount(game, "population"), list = [], dig = !digBarred(game);
  const early = first(game);
  // `once`: what opens it before that size
  const add = (at, name, why, rank, once) => { if (at > size) list.push({ at, name, why, rank, once }); };
  for (const id of layableCastes(game)) {
    if (isUnlocked(game, id) || CASTES[id].needs && !(digState(game)[CASTES[id].needs] > 0)) continue;
    add(casteUnlockAt(game, id), plural(CASTES[id].name), CASTES[id].name === CASTES[id].usual ? PURPOSE[id] : "", 0, early && id === "excavator" ? "once " + THREE + " buildings stand" : "");
  }
  if (dig && !met(game, "tab.dig")) add(sizeFirst(game, "tab.dig", CASTES.excavator.unlockAt), "the Dig tab", "where the colony builds", 1, early ? "once a Digger has hatched" : "");
  if (early && !met(game, "tab.achievements")) add(FIRST["tab.achievements"], "the Achievements tab", "where every step feeds the colony a little better", 1);
  if (early && !met(game, "instincts")) add(FIRST.instincts, "instincts", "which are kept for good", 2);
  if (!raidsUnlocked(game)) add(raidUnlockAt(game), "the Combat tab", "", 1);
  if (!nestFound(game)) add(raidUnlockAt(game), "the first attack", "", 2);
  const sizes = roomSizes(game);
  if (dig) for (const kind in sizes) if (!roomOpen(game, kind) && !shutRoom(game, kind)) {
    add(sizes[kind], ROOMS[kind].name, ROOMS[kind].short, 3);
  }
  if (dig && !lifeDigs(game)) {
    if (!roomOpen(game, "garden") && !shutRoom(game, "garden")) add(sizeFor(GARDEN_DEPTH), ROOMS.garden.name, ROOMS.garden.short, 3);
    if (!digState(game).research) add(sizeFor(CLOSE_DEPTH), "closing the entrance", "", 4);
    if (!met(game, "tab.plans")) add(sizeFor(plansDepth(game)), "the Plans tab", "", 4);
  }
  const gate = flightGate(game);
  add(queensFrom(gate), "winged queens", "who are raised for the nuptial flight", 1);
  add(gate, "the nuptial flight", "", 1);
  return list.sort((a, b) => a.at - b.at || a.rank - b.rank);
}

export function nextText(game, fmt) {
  const list = ahead(game);
  if (!list.length) return "";
  const at = list[0].at, here = list.filter(x => x.at === at), one = here[0];
  if (here.length === 1 && one.once) return "Next: " + one.name + ", " + one.why + ", " + one.once + ". At " + fmt(at) + " ants in any case.";
  const what = here.length > 1 || !one.why ? names(here.map(x => x.name)) + "."
    : one.name + (/^[A-Z]/.test(one.why) ? ". " + one.why : ", " + one.why + ".");
  return "Next at " + fmt(at) + " ants: " + what + " " + fmt(Math.max(1, at - runPeakCount(game, "population"))) + " to go.";
}

// What opens further down the shaft, for who digs one.
export function nextBelow(game) {
  if (digBarred(game) || !lifeDigs(game)) return "";
  const now = reach(game), list = [];
  if (!roomOpen(game, "garden") && !shutRoom(game, "garden")) list.push([GARDEN_DEPTH, ROOMS.garden.name]);
  if (!digState(game).research) list.push([CLOSE_DEPTH, "how to close the entrance"]);
  if (!met(game, "tab.plans")) list.push([plansDepth(game), "the Plans tab"]);
  list.push([FORK_DEPTH, "the first fork, with two ways to choose from"]);
  const left = list.filter(x => x[0] > now);
  if (!left.length) return "";
  const at = Math.min(...left.map(x => x[0]));
  return "Next at " + (at * LAYER_CM < 100 ? at * LAYER_CM + " cm" : at * LAYER_CM / 100 + " m") + " down: " +
    names(left.filter(x => x[0] === at).map(x => x[1])) + ".";
}

// ...and the next building, whatever it asks for.
const ROOM_ASKS = { midden: () => "with the " + ROOMS.garden.name.toLowerCase() + " at level 3", yard: () => "after five attacks won",
  masons: () => "with the gallery at level 12" };
export function nextRoom(game, fmt) {
  if (digBarred(game)) return "";
  const size = runPeakCount(game, "population");
  const shut = ROOM_KINDS.filter(k => !roomOpen(game, k) && !shutRoom(game, k));
  const bySize = Object.assign({ guard: raidUnlockAt(game), larder: raidUnlockAt(game) }, roomSizes(game));
  const sized = shut.filter(k => bySize[k] > size).sort((a, b) => bySize[a] - bySize[b]);
  if (sized.length) return "Next building: " + names(sized.filter(k => bySize[k] === bySize[sized[0]]).map(k => ROOMS[k].name)) + ", at " + fmt(bySize[sized[0]]) + " ants." +
    (first(game) && !isUnlocked(game, "excavator") ? " Excavators come once " + THREE + " different buildings stand, and " + ["none stands", "one stands", "two stand"][standing(game)] + " now." : "");
  const other = shut.find(k => ROOM_ASKS[k] && (k !== "midden" || roomOpen(game, "garden")) && !(k === "masons" && shutRoom(game, "gallery")));
  return other ? "Next building: " + ROOMS[other].name + ", " + ROOM_ASKS[other]() + "." : "";
}

// ------------------------------------------------------------- what is new

const TAB = { upgrades: ["Upgrades", "Each one shows what it does to your rates right now."], achievements: ["Achievements", "Every step there feeds the colony a little better."],
  library: ["Library", "It explains what the colony has met."], dig: ["Dig", "The colony builds there."], plans: ["Plans", "Studies, and orders for the nest to follow."],
  combat: ["Combat", "The army, the map and the last fights."], prestige: ["Nuptial", "Winged queens are raised there for the flight."],
  challenges: ["Trials", "Hard colonies that teach the line something for good."], matriline: ["", "There the line becomes a kind of ant of its own."] };
const tabName = id => TAB[id][0] || word("matriline");

// { text, ants, tab }: what the little ant says of these, whom to lay, where to look
export function newsOf(ids) {
  const ants = [...new Set(ids.filter(id => /^(ant|own)\./.test(id)).map(id => id.split(".").pop()))].filter(id => CASTES[id]);
  const tabs = ids.filter(id => id.startsWith("tab.")).map(id => id.slice(4)).filter(id => TAB[id]);
  const built = ids.filter(id => id.startsWith("room.")).map(id => id.slice(5)).filter(id => ROOMS[id]);
  const list = ants.map(id => CASTES[id].name);
  if (tabs.length) list.push("the " + names(tabs.map(tabName)) + (tabs.length > 1 ? " tabs" : " tab"));
  list.push(...built.map(kind => ROOMS[kind].name));
  if (ids.includes("close")) list.push("closing the entrance");
  if (ids.includes("instincts")) list.push("instincts");
  const why = list.length !== 1 ? "" : ants.length ? CASTES[ants[0]].role : tabs.length ? TAB[tabs[0]][1] : built.length ? ROOMS[built[0]].short
    : ids.includes("close") ? "No attack finds a closed nest. It is learned on the Dig tab." : "Bought with achievement points, on the Upgrades tab, and kept for good.";
  const places = { dig: built.length || ids.includes("close"), upgrades: ids.includes("instincts") };
  return { text: list.length ? "New: " + names(list) + "." + (why ? " " + why : "") : "", ants,
    tab: tabs.length === 1 || ants.length && tabs.length ? tabs[0] : Object.keys(places).find(t => places[t]) || "" };
}
