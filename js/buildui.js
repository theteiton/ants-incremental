// The list of buildings on the Dig tab: one card each, with its level, what it
// does now, what the next level makes of it and what that costs.
//
// It reads dig.js and humid.js and writes only through game.js.

import { fmt, watch } from "./panels.js";
import { broodCapacity, population, populationCap } from "./ants.js";
import { buildRoom, queenBound } from "./game.js";
import { ROOMS, ROOM_KINDS, builderMult, digBarred, diggers, guardPosts, layRate, minePlaces, roomCost,
  roomFits, roomOpen, roomPayable, byInstalments } from "./dig.js";
import { buildingName } from "./buildings.js";
import { AIR, levelOf, rooms, roomPays } from "./humid.js";
import { startPlacing } from "./humidui.js";

const points = x => (Math.round(x * 1000 + 1e-6) / 10) + "%";

// the same nest with one more level of a building
export function raised(game, kind) {
  const with1 = Object.assign({}, game, { dig: Object.assign({}, game.dig, { [kind]: levelOf(game, kind) + 1 }) });
  // a building not begun yet is counted without what its spot adds
  return with1;
}

export function shortName(kind) { return ROOMS[kind].name.toLowerCase(); }

function pays(game, kind) {
  const r = rooms(game).find(x => x.k === kind);
  return r ? roomPays(game, r) : levelOf(game, kind) * AIR[kind].base;
}

// What a building does at the level it has, in figures. `value` is compared to
// tell whether a level changes anything.
const DOES = {
  gallery: { read: g => populationCap(g), say: x => "room for " + fmt(x) + " ants" },
  brood: { read: g => broodCapacity(g), say: x => fmt(x) + " eggs at once" },
  royal: { read: g => layRate(g) * 60, say: x => fmt(x) + " eggs a minute" },
  workings: { read: g => minePlaces(g), say: x => fmt(x) + " places to mine" },
  garden: { read: g => pays(g, "garden"), say: x => "all food +" + points(x) },
  guard: { read: g => pays(g, "guard"), say: (x, g) => "strength +" + points(x) + ", " + fmt(guardPosts(g)) + " posts" }
};

export function doesNow(game, kind) { return DOES[kind].say(DOES[kind].read(game), game); }

// what the air adds on top, for buildings whose work is something else
const AIRED = { food: x => "food +" + points(x) + " from its stores", hatch: x => "eggs develop " + points(x) + " faster",
  egg: x => "eggs cost " + points(x) + " less" };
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

const cards = {};
let redraw = () => {};

export function buildBuildings(list, render) {
  redraw = render;
  for (const kind of ROOM_KINDS) {
    const card = document.createElement("section");
    card.className = "build-card";
    card.innerHTML = '<div class="build-head"><b></b><span class="build-level"></span></div>' +
      '<p class="build-now"></p><p class="build-next dim"></p><button></button>';
    const c = { card, name: card.querySelector("b"), level: card.querySelector(".build-level"),
      now: card.querySelector(".build-now"), next: card.querySelector(".build-next"), button: card.querySelector("button") };
    c.button.onclick = () => {
      if (AIR[kind] && !levelOf(c.game, kind)) startPlacing(kind); else buildRoom(kind);
      redraw();
    };
    watch(card, { title: ROOMS[kind].name, body: ROOMS[kind].text,
      note: () => "Every level costs twice the last one. Excavators make all buildings cheaper: they save " +
        points(1 - builderMult(c.game || { ants: {} })) + " now.", warn: false });
    list.appendChild(card);
    cards[kind] = c;
  }
}

function put(n, text) { if (n.textContent !== text) n.textContent = text; }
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
    put(c.name, buildingName(ROOMS[kind], Math.max(1, n)));
    // the grown name on its own hides which building it is, and the map uses the plain one
    const plain = shortName(kind), grownName = buildingName(ROOMS[kind], Math.max(1, n)).toLowerCase();
    put(c.level, (plain !== grownName ? plain + ", " : "") + (n ? "level " + n : "not built") + (back ? " · holds the colony back" : ""));
    put(c.now, n ? "Now " + [doesNow(game, kind), airNow(game, kind)].filter(Boolean).join("; ") + "."
      : ROOMS[kind].text);
    const then = raised(game, kind);
    const next = buildingName(ROOMS[kind], n + 1);
    put(c.next, "Level " + (n + 1) + (n && next !== buildingName(ROOMS[kind], n) ? ", " + next.toLowerCase() : "") + ": " + doesNow(then, kind) + ".");
    put(c.button, (n ? "Raise it · " : "Place it · ") + costLine(game, kind));
    if (!n && !AIR[kind]) put(c.button, "Build it · " + costLine(game, kind));
    const off = !roomPayable(game, kind) || !roomFits(game, kind);
    // the first level can be placed on the map before it can be paid for
    const wait = n || !AIR[kind] ? off : false;
    if (c.button.disabled !== wait) c.button.disabled = wait;
  }
}
