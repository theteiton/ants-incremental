// The list of buildings on the Dig tab: one low card each, with its level, what
// the next level makes of it and what that costs. The whole text is in the
// inspector and on the nest map.
//
// It reads dig.js and humid.js and writes only through game.js.

import { fmt, watch } from "./panels.js";
import { broodCapacity, foodPerSecond, population, populationCap } from "./ants.js";
import { lastBroodOn } from "./alates.js";
import { ORDERS, ORDER_IDS, buildGoal, buildOrder, choiceName, choices, nextBuild } from "./builders.js";
import { game as now, automationUnlocked, buildRoom, easyPrice, queenBound, raiseUnique, setBuildOrder, setSetting } from "./game.js";
import { ROOMS, ROOM_KINDS, aphidFood, aphidPlaces, excavatorMult, hallPrice, digBarred, diggers, guardPosts, layRate, minePlaces, roomCost,
  roomFits, roomOpen, roomPayable, byInstalments } from "./dig.js";
import { buildingName, houses } from "./buildings.js";
import { lifeDigs } from "./lives.js";
import { hiding, met } from "./reveal.js";
import { hers, livingAs, roomWord } from "./words.js";
import { AIR, levelOf, rooms, roomPays, spotGrade } from "./humid.js";
import { startPlacing } from "./humidui.js";
import { HALLS, HALL_IDS, LEVELS_PER_CLEAR, anyHallOpen, hallBuilt, hallOpen, partLevel, partTop } from "./halls.js";

const points = x => (Math.round(x * 1000 + 1e-6) / 10) + "%";

// the same nest with one more level of a building
export function raised(game, kind) {
  const with1 = Object.assign({}, game, { dig: Object.assign({}, game.dig, { [kind]: levelOf(game, kind) + 1 }) });
  // a building not begun yet is counted without what its spot adds
  return with1;
}

const rise = (a, b) => "+" + points(a) + " → " + points(b);
// what the nest map calls a building, for one that has grown out of its name
const CALLED = { gallery: "gallery", brood: "brood", royal: "queen", workings: "faces", garden: "garden", guard: "guard", aphids: "aphids" };

export function shortName(kind) { return ROOMS[kind].name.toLowerCase(); }

function pays(game, kind) {
  const r = rooms(game).find(x => x.k === kind);
  return r ? roomPays(game, r) : levelOf(game, kind) * AIR[kind].base;
}

// What a building does at the level it has, in figures. `value` is compared to
// tell whether a level changes anything.
// `brief` is the same for a card: what a level makes of it, before and after.
const DOES = {
  gallery: { read: g => populationCap(g), say: x => "room for " + fmt(x) + " ants", brief: (a, b) => "room for " + fmt(a) + " → " + fmt(b) + " ants" },
  brood: { read: g => broodCapacity(g), say: x => fmt(x) + " eggs at once", brief: (a, b) => fmt(a) + " → " + fmt(b) + " eggs at once" },
  royal: { read: g => layRate(g) * 60, say: x => fmt(x) + " eggs a minute", brief: (a, b) => fmt(a) + " → " + fmt(b) + " eggs a minute" },
  workings: { read: g => minePlaces(g), say: x => fmt(x) + " places to " + work(), brief: (a, b) => fmt(a) + " → " + fmt(b) + " places to " + work() },
  garden: { read: g => pays(g, "garden"), say: x => "all food +" + points(x), brief: (a, b) => "all food " + rise(a, b) },
  guard: { read: g => pays(g, "guard"), say: (x, g) => "strength +" + points(x) + ", " + fmt(guardPosts(g)) + " posts",
    brief: (a, b, g, then) => "strength " + rise(a, b) + ", " + fmt(guardPosts(g)) + " → " + fmt(guardPosts(then)) + " posts" },
  scent: { read: g => pays(g, "scent"), say: x => "rallied foragers bring " + points(x) + " more", brief: (a, b) => "rallies " + rise(a, b) },
  aphids: { read: g => aphidPlaces(g), say: (x, g) => fmt(x) + " places for herders, " + fmt(aphidFood(g)) + " food a second with those here now",
    brief: (a, b) => fmt(a) + " → " + fmt(b) + " places for herders" },
  larder: { read: g => pays(g, "larder"), say: x => "protein +" + points(x), brief: (a, b) => "protein " + rise(a, b) },
  granary: { read: g => pays(g, "granary"), say: x => fmt(Math.round(x * 60)) + " more minutes of work while you are away",
    brief: (a, b) => fmt(Math.round(a * 60)) + " → " + fmt(Math.round(b * 60)) + " more minutes while you are away" },
  midden: { read: g => pays(g, "midden"), say: x => "what buildings get from their ground +" + points(x), brief: (a, b) => "from the ground " + rise(a, b) },
  yard: { read: g => pays(g, "yard"), say: x => "mutants and heroes learn " + points(x) + " faster", brief: (a, b) => "learning " + rise(a, b) },
  masons: { read: g => pays(g, "masons"), say: x => "buildings cost " + points(1 - 1 / (1 + x)) + " less",
    brief: (a, b) => "buildings cost " + points(1 - 1 / (1 + a)) + " → " + points(1 - 1 / (1 + b)) + " less" }
};

// who lives where they work: "room for 12 ants", and what the next level makes of it
const homes = (game, kind) => { const n = houses(kind, levelOf(game, kind)); return n > 0 ? "room for " + fmt(n) + " ants" : ""; };
const homesNext = (game, kind) => { const n = levelOf(game, kind), then = houses(kind, n + 1);
  return then > 0 ? ", room for " + (n ? fmt(houses(kind, n)) + " → " : "") + fmt(then) + " ants" : ""; };

export function doesNow(game, kind) { return [DOES[kind].say(DOES[kind].read(game), game), homes(game, kind)].filter(Boolean).join(", "); }

// what the air adds on top, for buildings whose work is something else
const AIRED = { food: x => "food +" + points(x) + " from its stores", hatch: x => "eggs develop " + points(x) + " faster",
  egg: x => "eggs cost " + points(x) + " less", aphid: x => "honeydew +" + points(x) };
export function airNow(game, kind) {
  if (!AIR[kind] || AIR[kind].base > 0) return "";
  const x = pays(game, kind);
  return x >= 0.0005 ? "its ground: " + AIRED[AIR[kind].pays](x) : "";
}

// is this the building the colony is waiting for?
export function holdsBack(game, kind) {
  if (digBarred(game)) return false;
  if (kind === "gallery") return population(game) + game.eggs.length >= populationCap(game) * 0.98;
  if (kind === "brood") return game.eggs.length >= broodCapacity(game);
  if (kind === "royal") return queenBound();
  if (kind === "workings") return diggers(game) > minePlaces(game);
  return false;
}

// a building the colony is waiting for that it can pay for right now
export function buildingsWaiting(game) {
  if (digBarred(game)) return 0;
  return ROOM_KINDS.some(k => roomOpen(game, k) && holdsBack(game, k) && roomPayable(game, k) && roomFits(game, k)) ? 1 : 0;
}

export function costLine(game, kind) {
  return fmt(roomCost(game, kind)) + " food" + (byInstalments(game, kind) ? " to go, paid in parts" : "") + (roomFits(game, kind) ? "" : " and a free space in the rock");
}

// The state of a card, in colour and in a word. "ready": not there yet, and it can
// be put up now. It stays so until the food falls under half the price, or it
// would come and go with every egg. "poor": it stands where it gets the least.
function mark(c, state) {
  if (c.state === state) return;
  c.state = state;
  c.card.classList.toggle("ready", state === "ready");
  c.card.classList.toggle("poor", state === "poor");
}
const canStart = (c, now, food, cost) => now || (c.state === "ready" && food >= cost / 2);

const cards = {};
// what a card says beside its name, for the tests
export const cardWords = kind => cards[kind].level.textContent;
let redraw = () => {};

export function buildBuildings(list, render) {
  redraw = render;
  for (const kind of ROOM_KINDS) {
    const card = document.createElement("section");
    card.className = "build-card";
    card.innerHTML = '<div class="build-what"><div><b></b> <span class="build-level"></span></div><p class="build-now"></p></div><button></button>';
    const c = { card, name: card.querySelector("b"), level: card.querySelector(".build-level"),
      now: card.querySelector(".build-now"), button: card.querySelector("button") };
    c.button.onclick = () => {
      if (AIR[kind] && !levelOf(c.game, kind)) startPlacing(kind); else buildRoom(kind);
      redraw();
    };
    watch(card, { get title() { return ROOMS[kind].name; }, body: () => ROOMS[kind].text,
      note: () => (c.state === "poor" ? (spotGrade(c.game, kind) === "none" ? "It has no spot yet and stands in the outer nest. " + (lifeDigs(c.game) ? "Digging deeper" : "A larger colony") + " opens spots. "
        : "It stands in a poor spot. Tap it on the map to move it. ") : "") + (c.game && levelOf(c.game, kind) ? "Now " + [doesNow(c.game, kind), airNow(c.game, kind)].filter(Boolean).join("; ") + ". " : "") +
        (kind === "gallery" ? "Every level costs about twice the last one, the first six a little less. " : "Every level costs twice the last one. ") + "Excavators make all buildings cheaper: they save " +
        points(1 - excavatorMult(c.game || { ants: {} })) + " now.", warn: false });
    list.appendChild(card);
    cards[kind] = c;
  }
}

const work = () => lifeDigs(now) ? "mine" : "work";
function put(n, raw) { const text = hers(raw); if (n.textContent !== text) n.textContent = text; }
function hide(n, on) { if (n.hidden !== !!on) n.hidden = !!on; }

export function renderBuildings(game) {
  const barred = !!digBarred(game);
  for (const kind of ROOM_KINDS) {
    const c = cards[kind];
    if (!c) continue;
    c.game = game;
    const open = roomOpen(game, kind) && !barred;
    hide(c.card, !open);
    if (!open) continue;
    const n = levelOf(game, kind);
    const back = holdsBack(game, kind);
    if (c.back !== back) { c.back = back; c.card.classList.toggle("wanted", back); }
    // the grown name on its own hides which building it is, and the map uses the plain one
    const plain = livingAs() && roomWord(kind, "") ? shortName(kind) : CALLED[kind] || shortName(kind), grownName = buildingName(ROOMS[kind], Math.max(1, n));
    put(c.name, grownName);
    const grade = n ? spotGrade(game, kind) : "";
    const off = !roomPayable(game, kind) || !roomFits(game, kind);
    mark(c, n ? (grade === "poor" || grade === "none" ? "poor" : "") : roomFits(game, kind) && canStart(c, !off, game.food, roomCost(game, kind)) ? "ready" : "");
    put(c.level, (grownName.toLowerCase().includes(plain) || n < 4 ? "" : plain + ", ") + (n ? "level " + n : c.state === "ready" ? "can build" : "not built") +
      (grade === "poor" ? " · poor spot" : grade === "none" ? " · no spot yet" : grade === "fair" ? " · fair spot" : "") + (back ? " · needed now" : ""));
    const does = DOES[kind], then = raised(game, kind);
    put(c.now, n || !AIR[kind] || ["gallery", "brood", "royal"].includes(kind) ? does.brief(does.read(game), does.read(then), game, then) + homesNext(game, kind) : ROOMS[kind].short);
    put(c.button, (n ? "Raise · " : AIR[kind] ? "Place · " : "Build · ") + (byInstalments(game, kind) || !roomFits(game, kind) ? costLine(game, kind) : fmt(roomCost(game, kind))));
    // the first level can be placed on the map before it can be paid for
    const wait = n || !AIR[kind] ? off : false;
    if (c.button.disabled !== wait) c.button.disabled = wait;
  }
}

// ----------------------------------------------------------- building by itself

const auto = {};
export function buildAuto(node, render) {
  for (const id of ["buildAuto", "buildAutoOn", "buildAutoLocked", "buildOrder", "buildOrderText", "buildNext"]) auto[id] = node(id);
  for (const id of ORDER_IDS) {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = ORDERS[id].name;
    auto.buildOrder.appendChild(option);
  }
  auto.buildAutoOn.onchange = event => { setSetting("autoBuild", event.target.checked); render(); };
  auto.buildOrder.onchange = event => { setBuildOrder(event.target.value); render(); };
}

const seconds = n => n < 10 ? Math.ceil(n * 10) / 10 : Math.round(n);

// What it builds next, in a line. Nothing is ever left out for good, so what is
// said here is the whole of it: the next one, or what everything waits for.
export function nextLine(game) {
  if (lastBroodOn(game)) return "The last brood is on, so the food stays in the store and nothing is built.";
  const list = choices(game);
  // built only while the rock has room for it (landing.js)
  const waits = ROOM_KINDS.some(k => roomOpen(game, k) && !list.some(c => c.kind === k)) ? " The rest waits for space in the rock." : "";
  if (!list.length) return "Nothing can be built now." + waits;
  if (buildOrder(game) !== "need") {
    const c = nextBuild(game), goal = buildGoal(game, c);
    const put = Math.min(100, Math.floor(100 * ((game.dig && game.dig.put) || 0) / goal));
    return "Next: " + choiceName(c) + ", " + fmt(c.cost) + " food, " + put + "% put by." + waits;
  }
  const short = list.find(c => c.kind && holdsBack(game, c.kind));
  if (short) return "Next: " + choiceName(short) + ", because the colony is short of it, " + fmt(short.cost) + " food." + waits;
  const rate = foodPerSecond(game);
  const c = list.filter(x => x.kind !== "gallery").sort((a, b) => a.cost - b.cost)[0];
  if (!c || !(rate > 0)) return "Next: the gallery, once the nest is nine tenths full." + waits;
  return "Nothing is short. Cheapest: " + choiceName(c) + ", " + seconds(c.cost / rate) + " seconds of food. It is built once that is under " + easyPrice(c.kind) + "." + waits;
}

export function renderAuto(game) {
  const barred = !!digBarred(game), has = automationUnlocked(game, "autoBuild");
  hide(auto.buildAuto, barred || !has);
  hide(auto.buildAutoLocked, barred || has || !((game.stats.flightsEver || 0) > 0));
  if (barred) return;
  if (!has) { put(auto.buildAutoLocked, "Builders' Instinct, for Royal Jelly on the Nuptial tab, builds and raises these by itself."); return; }
  const on = game.settings.autoBuild !== false, id = buildOrder(game);
  if (auto.buildAutoOn.checked !== on) auto.buildAutoOn.checked = on;
  if (auto.buildOrder.value !== id) auto.buildOrder.value = id;
  if (auto.buildOrder.disabled !== !on) auto.buildOrder.disabled = !on;
  put(auto.buildOrderText, ORDERS[id].text);
  put(auto.buildNext, on ? nextLine(game) : "Off. You raise every building by hand.");
}

// ------------------------------------------------------- the unique buildings

const halls = {};
const locks = {};
export function buildHalls(list, render) {
  const locked = document.getElementById("hallLockedList");
  for (const id of HALL_IDS) {
    const h = HALLS[id];
    const card = document.createElement("section");
    card.className = "build-card hall-card";
    card.innerHTML = '<div class="build-what"><div><b></b> <span class="build-level"></span></div><p class="build-now"></p></div><button></button>';
    const c = { card, name: card.querySelector("b"), level: card.querySelector(".build-level"),
      text: card.querySelector(".build-now"), up: card.querySelector("button"), rows: {} };
    c.up.onclick = () => { raiseUnique(id); render(); };
    for (const part in h.parts) {
      const row = document.createElement("div"), line = document.createElement("p"), button = document.createElement("button");
      row.className = "hall-part";
      button.onclick = () => { raiseUnique(id, part); render(); };
      row.append(line, button);
      card.appendChild(row);
      c.rows[part] = { row, line, button };
    }
    watch(card, { title: h.name, body: h.text, note: () => "It opens with the trial " + h.of + ".", warn: false });
    list.appendChild(card);
    halls[id] = c;
    const li = locks[id] = document.createElement("li");
    li.textContent = h.name + ": clear " + h.of + " once. " + Object.values(h.parts).map(p => p.name).join(", ") + ".";
    if (locked) locked.appendChild(li);
  }
}

export function renderHalls(game, box) {
  // the block shows from the first flight on, so what the trials are for can be
  // seen before one is cleared; what is locked stays folded away in one line
  const show = !digBarred(game) && (anyHallOpen(game) || (hiding(game) ? met(game, "tab.challenges") : (game.stats.flightsEver || 0) > 0));
  hide(box, !show);
  if (!show) return;
  const shut = HALL_IDS.filter(id => !hallOpen(game, id));
  hide(document.getElementById("hallIntro"), shut.length === HALL_IDS.length);
  hide(document.getElementById("hallLocked"), !shut.length);
  put(document.getElementById("hallLockedHead"), shut.length === HALL_IDS.length ? "Nine to open, one with each trial"
    : shut.length + " more " + (shut.length === 1 ? "opens" : "open") + " with a trial");
  for (const id of HALL_IDS) {
    const h = HALLS[id], c = halls[id];
    if (!c) continue;
    const open = hallOpen(game, id), built = hallBuilt(game, id);
    hide(locks[id], open);
    hide(c.card, !open);
    if (!open) continue;
    put(c.name, h.name);
    mark(c, !built && canStart(c, game.food >= hallPrice(game, id), game.food, hallPrice(game, id)) ? "ready" : "");
    put(c.level, built ? "parts to level " + partTop(game, id) : c.state === "ready" ? "can build" : "not built");
    put(c.text, h.text);
    hide(c.text, built);
    hide(c.up, built);
    if (!built) {
      const cost = hallPrice(game, id);
      put(c.up, "Build · " + fmt(cost));
      if (c.up.disabled !== game.food < cost) c.up.disabled = game.food < cost;
    }
    for (const part in c.rows) {
      const p = h.parts[part], row = c.rows[part], n = partLevel(game, id, part), top = n >= partTop(game, id);
      hide(row.row, !built);
      if (!built) continue;
      put(row.line, p.name + ", level " + n + (n ? ": " + p.say(p.each * n) : "") + ". " +
        (top ? "Clear " + h.of + " again for " + LEVELS_PER_CLEAR + " more levels." : "Next: " + p.say(p.each * (n + 1)) + "."));
      hide(row.button, top);
      if (top) continue;
      const cost = hallPrice(game, id, part);
      put(row.button, "Raise · " + fmt(cost));
      if (row.button.disabled !== game.food < cost) row.button.disabled = game.food < cost;
    }
  }
}
