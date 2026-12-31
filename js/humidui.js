// Placing rooms on the nest map, by finger as well as by mouse.
//
// nestmap.js draws the spots; over each lies a real, see-through button, so a
// spot can be tapped, reached by keyboard and read out. Two ways in: press a
// room in the list and then a spot, or tap a spot and then a room. Nothing is
// built by the tap on the map alone: the card under it says what would change,
// and its button does it. While a choice is open the card stays in sight at the
// foot of the screen.
//
// Every number on the map is worked out by humid.js for the rooms as they
// stand; the only writes go through game.js.

import { fmt } from "./panels.js";
import { buildRoom, moveRoom } from "./game.js";
import { costLine, doesNow, raised } from "./buildui.js";
import { LAYER_CM, ROOMS, digBarred, moveCost, roomCost, roomFits, roomOpen, roomPayable } from "./dig.js";
import { buildingName } from "./buildings.js";
import { AIR, COLS, FAIR, GOOD, PLACED, airChange, airEgg, airFood, airHatch, airStrength, begun, bestSpot, dampAt, suits,
  groundOf, levelOf, levelPays, openRows, outerRooms, roomAt, roomPays, rooms, rowOpensAt, spotOpen, withMove, withRoom } from "./humid.js";
import { nestShape } from "./nestmap.js";

const node = id => document.getElementById(id);
const metres = cm => cm < 100 ? cm + " cm" : (cm / 100).toFixed(cm % 100 ? 1 : 0) + " m";
const points = x => (Math.round(Math.abs(x) * 1000 + 1e-6) / 10) + "%";
const signed = x => points(x) === "0%" ? "0%" : (x < 0 ? "−" : "+") + points(x);
const lower = kind => ROOMS[kind].name.toLowerCase();

let view = { doing: null, kind: null, from: -1, spot: -1 };
let redraw = () => {};

function show(doing, kind, from, spot) {
  view = { doing: doing || null, kind: kind || null, from: from === undefined ? -1 : from, spot: spot === undefined ? -1 : spot };
}

export function startPlacing(kind) {
  show("build", kind);
  const box = node("nestBox");
  if (box && box.scrollIntoView) box.scrollIntoView({ block: "start" });
}

// --------------------------------------------------------------- in words

const SIDES = ["far left", "left of the shaft", "right of the shaft", "far right"];

function where(spot) {
  return "Row " + (Math.floor(spot / COLS) + 1) + ", " + SIDES[spot % COLS];
}

function dampWord(damp) {
  return damp + "% damp" + (damp <= 35 ? ", dry" : damp >= 78 ? ", wet" : "");
}

const top = kind => points(AIR[kind].base + AIR[kind].gain);
const LIKES = {
  gallery: "Likes it dry, " + AIR.gallery.want[1] + "% or less: up to " + top("gallery") + " more food a level from its stores.",
  brood: "Likes it damp, " + AIR.brood.want.join(" to ") + "%: eggs develop up to " + top("brood") + " faster a level.",
  royal: "Likes it in between, " + AIR.royal.want.join(" to ") + "%: eggs cost up to " + top("royal") + " less a level.",
  garden: "Likes it wet, " + AIR.garden.want[0] + "% or more: " + top("garden") + " more food a level there, " + points(AIR.garden.base) + " in dry ground. It makes the spots next to it damper.",
  guard: "Best near the entrance, at any damp: " + top("guard") + " more strength a level there, " + points(AIR.guard.base) + " far below.",
  scent: "Best near the entrance: rallies bring " + top("scent") + " more a level there, " + points(AIR.scent.base) + " far below.",
  aphids: "Best near the surface, where the roots are green: up to " + top("aphids") + " more honeydew a level.",
  larder: "Likes it fairly dry, " + AIR.larder.want.join(" to ") + "%: " + top("larder") + " more protein a level, " + points(AIR.larder.base) + " elsewhere.",
  granary: "Likes it dry, " + AIR.granary.want[1] + "% or less: 21 more minutes a level, 6 elsewhere.",
  midden: "Put it next to the garden: what every building gets from its ground rises " + top("midden") + " a level, " + points(AIR.midden.base) + " elsewhere.",
  yard: "Put it next to the guard chamber: mutants and heroes learn " + top("yard") + " faster a level, " + points(AIR.yard.base) + " elsewhere.",
  masons: "Put it next to stone: buildings " + top("masons") + " cheaper a level, " + points(AIR.masons.base) + " elsewhere."
};

const EFFECT = {
  food: x => "food " + signed(x),
  hatch: x => "eggs develop " + points(x) + (x < 0 ? " slower" : " faster"),
  egg: x => "eggs cost " + points(x) + (x < 0 ? " more" : " less"),
  strength: x => "strength " + signed(x),
  aphid: x => "honeydew " + signed(x),
  protein: x => "protein " + signed(x),
  shape: x => "every building's ground " + signed(x),
  build: x => "buildings " + points(x) + (x < 0 ? " dearer" : " cheaper"),
  rally: x => "rallies " + signed(x),
  learn: x => "mutants and heroes learn " + points(x) + (x < 0 ? " slower" : " faster"),
  offline: x => (x < 0 ? "-" : "+") + Math.round(Math.abs(x) * 60) + " minutes of work while you are away"
};

function changeText(change) {
  const parts = Object.keys(EFFECT).filter(k => Math.abs(change[k]) >= 0.0005).map(k => EFFECT[k](change[k]));
  return parts.length ? parts.join(", ") : "nothing from the air";
}

// ------------------------------------------------------------- on the map

// What is written on a spot, and how good it is: nestmap.js draws it. Worked
// out again only when the rooms, the rows or the choice change.
let kept = { list: null, key: "", marks: [] };

export function nestMarks(game) {
  const list = rooms(game);
  const key = [view.doing, view.kind, view.from, view.spot, openRows(game), digBarred(game) ? "-" : groundOf(game).join()].join("|");
  if (kept.list !== list || kept.key !== key) {
    const mark = markSpots(game);
    kept = { list, key, marks: digBarred(game) ? [] : groundOf(game).map((x, spot) => mark(spot)) };
  }
  return spot => kept.marks[spot] || {};
}

function markSpots(game) {
  const building = view.doing === "build";
  const moving = view.doing === "move";
  const kind = moving ? (roomAt(game, view.from) || {}).k : view.kind;
  const pays = kind && AIR[kind].pays;
  const best = building ? bestSpot(game, kind) : -1;
  const then = building ? begun(game, kind) : game;
  return spot => {
    const mark = { chosen: spot === view.spot, from: moving && spot === view.from };
    if (!pays || !spotOpen(game, spot) || mark.from) return mark;
    const there = roomAt(game, spot);
    if (building && there) { mark.quiet = true; return mark; }
    const change = airChange(then, building ? withRoom(game, kind, spot) : withMove(game, view.from, spot))[pays];
    mark.text = pays === "offline" ? Math.round(change * 60) + " min" : signed(change);
    const fit = suits(game, kind, spot);
    mark.tone = moving ? (change > 0.0005 ? "good" : change < -0.0005 ? "poor" : "fair") : fit >= GOOD || spot === best ? "good" : fit >= FAIR ? "fair" : "poor";
    return mark;
  };
}

const spots = [];
let laidOut = "";

export function buildNest(render) {
  redraw = render;
}

function press(game, spot) {
  // the room being moved, pressed again, calls the move off
  if (view.doing === "move" && spot === view.from) show(null, null, -1, spot);
  else if (view.spot === spot && !view.doing) show();
  else view.spot = spot;
  redraw();
}

function layOut(game, width) {
  const shape = nestShape(game, width);
  const barred = !!digBarred(game);
  const key = [width, shape.rows, barred].join("|");
  if (key === laidOut) return;
  laidOut = key;
  const box = node("nestSpots");
  const count = barred ? 0 : shape.rows * COLS;
  while (spots.length < count) {
    const spot = spots.length;
    const button = document.createElement("button");
    button.className = "nest-spot";
    button.onclick = () => press(game, spot);
    box.appendChild(button);
    spots.push({ button, label: "" });
  }
  spots.forEach((s, spot) => {
    s.button.hidden = spot >= count;
    if (spot >= count) return;
    const r = shape.rect(spot);
    s.button.style.left = r.x + "px";
    s.button.style.top = r.y + "px";
    s.button.style.width = r.w + "px";
    s.button.style.height = r.h + "px";
  });
}

function labelSpots(game) {
  const mark = nestMarks(game);
  spots.forEach((s, spot) => {
    if (s.button.hidden) return;
    const stone = groundOf(game)[spot] === null;
    const room = roomAt(game, spot);
    const m = mark(spot);
    const label = where(spot) + ": " + (stone ? "stone" : (room ? lower(room.k) : spotOpen(game, spot) ? "free" : "not dug yet") +
      ", " + dampAt(game, spot) + "% damp" + (m.text ? ", " + m.text : ""));
    if (s.label !== label) { s.label = label; s.button.setAttribute("aria-label", label); }
    if (s.button.disabled !== stone) s.button.disabled = stone;
    const pressed = String(!!m.chosen);
    if (s.pressed !== pressed) { s.pressed = pressed; s.button.setAttribute("aria-pressed", pressed); }
  });
}

// --------------------------------------------------------------- the card

const price = n => fmt(n) + " food";

// why this cannot be built just now, or ""
function held(game, kind) {
  return roomFits(game, kind) ? "" : " The rock has no free space, so it has to wait until the shaft is deeper.";
}

function buildAct(game, kind, spot, label) {
  return { label, off: !roomPayable(game, kind) || !roomFits(game, kind),
    act: () => { if (buildRoom(kind, spot) && levelOf(game, kind)) show(null, null, -1, -1); } };
}

const CANCEL = { label: "Cancel", act: () => show() };

function summary(game) {
  const n = rooms(game).length;
  if (!n) return "Every spot has its own damp, and every building likes a different one. Tap a spot, or press a building in the list below.";
  const all = [];
  if (airFood(game) >= 0.0005) all.push(EFFECT.food(airFood(game)));
  if (airHatch(game) > 1.0005) all.push(EFFECT.hatch(airHatch(game) - 1));
  if (airEgg(game) < 0.9995) all.push(EFFECT.egg(1 - airEgg(game)));
  if (airStrength(game) >= 0.0005) all.push(EFFECT.strength(airStrength(game)));
  const outer = outerRooms(game).length;
  return (all.length ? "From where the buildings stand: " + all.join(", ") + "." : "No building stands where it likes to.") +
    (outer ? " " + (outer === 1 ? "One building has" : fmt(outer) + " buildings have") + " no spot and stand" + (outer === 1 ? "s" : "") + " in the outer nest." : "") +
    " Tap a spot to build there or to move what is there.";
}

function card(game) {
  const { doing, kind, spot, from } = view;
  if (doing === "build") {
    const name = lower(kind);
    if (spot < 0 || !spotOpen(game, spot) || roomAt(game, spot)) {
      const best = bestSpot(game, kind);
      return { title: "Where should the " + name + " stand?",
        text: LIKES[kind] + " " + (best < 0 ? "Every spot is taken, so it would go into the outer nest and give the least."
          : "Tap a spot.") + " It costs " + price(roomCost(game, kind)) + ". Higher levels stay on the same spot." + held(game, kind),
        acts: [best < 0 ? buildAct(game, kind, -1, "Build it anyway") : { label: "Show the best spot", act: () => {
          view.spot = best;
          if (spots[best].button.scrollIntoView) spots[best].button.scrollIntoView({ block: "center" });
        } }, CANCEL] };
    }
    return { title: ROOMS[kind].name + ", " + where(spot).toLowerCase() + ", " + dampWord(dampAt(game, spot)),
      text: "Each level gives " + changeText(airChange(begun(game, kind), withRoom(game, kind, spot))) + " here. For the nest: " +
        doesNow(raised(game, kind), kind) + ". It costs " + price(roomCost(game, kind)) + "." + held(game, kind),
      acts: [buildAct(game, kind, spot, "Build it here"), CANCEL] };
  }
  if (doing === "move") {
    const room = roomAt(game, from);
    const there = roomAt(game, spot);
    if (spot < 0 || !spotOpen(game, spot)) {
      return { title: "Where should the " + lower(room.k) + " go?",
        text: LIKES[room.k] + " Each spot shows what would change. A spot with a building on it changes places.", acts: [CANCEL] };
    }
    const cost = moveCost(game, spot);
    return { title: (there ? "Change places with the " + lower(there.k) : "Move the " + lower(room.k) + " here") + "? " + where(spot) + ", " + dampWord(dampAt(game, spot)),
      text: "Then: " + changeText(airChange(game, withMove(game, from, spot))) + ". It costs " + price(cost) + ".",
      acts: [{ label: there ? "Swap them" : "Move it here", off: game.food < cost,
        act: () => { if (moveRoom(from, spot)) show(null, null, -1, spot); } }, CANCEL] };
  }
  if (spot < 0) return { title: "", text: summary(game), acts: [] };
  const damp = dampAt(game, spot);
  const room = roomAt(game, spot);
  if (damp === null) return { title: where(spot) + ": stone", text: "Nothing can be cut here.", acts: [{ label: "Close", act: () => show() }] };
  if (room) {
    const pays = roomPays(game, room);
    const n = levelOf(game, room.k);
    const more = levelPays(game, room);
    return { title: buildingName(ROOMS[room.k], n) + ", level " + n + " · " + where(spot).toLowerCase() + ", " + dampWord(damp),
      text: "Now " + doesNow(game, room.k) + (AIR[room.k].base > 0 ? "" : pays >= 0.0005 ? "; its ground gives " + EFFECT[AIR[room.k].pays](pays) : "; its ground gives nothing") +
        ". Level " + (n + 1) + ": " + doesNow(raised(game, room.k), room.k) + (AIR[room.k].base > 0 || more < 0.0005 ? "" : ", and " + EFFECT[AIR[room.k].pays](more) + " from its ground") + ". " + LIKES[room.k],
      acts: [{ label: "Raise it · " + costLine(game, room.k), off: !roomPayable(game, room.k) || !roomFits(game, room.k),
        act: () => buildRoom(room.k) }, { label: "Move it", act: () => show("move", null, spot) }, { label: "Close", act: () => show() }] };
  }
  if (!spotOpen(game, spot)) {
    return { title: where(spot) + ", " + dampWord(damp), text: "Not dug yet. The shaft opens this row at " +
      metres(rowOpensAt(Math.floor(spot / COLS)) * LAYER_CM) + ".", acts: [{ label: "Close", act: () => show() }] };
  }
  return { title: where(spot) + ", " + dampWord(damp), text: PLACED.some(k => roomOpen(game, k) && !levelOf(game, k)) ? "Free. Press a building to begin it here."
      : "Free. Every building you know already stands somewhere. Tap one to move it here.",
    acts: PLACED.filter(k => roomOpen(game, k) && !levelOf(game, k)).map(k =>
      buildAct(game, k, spot, ROOMS[k].name + ": " + changeText(airChange(begun(game, k), withRoom(game, k, spot))) + " a level · " + price(roomCost(game, k)))).concat([{ label: "Close", act: () => show() }]) };
}

let acts = [];

function put(n, text) {
  if (n.__text === text) return;
  n.__text = text;
  n.textContent = text;
}

function renderCard(game) {
  const box = node("nestCard");
  const barred = !!digBarred(game);
  if (box.__gone !== barred) { box.__gone = barred; box.hidden = barred; }
  if (barred) return;
  const c = card(game);
  const busy = !!(view.doing || view.spot >= 0);
  if (box.__busy !== busy) { box.__busy = busy; box.classList.toggle("busy", busy); }
  put(node("nestTitle"), c.title);
  if (node("nestTitle").hidden !== !c.title) node("nestTitle").hidden = !c.title;
  put(node("nestText"), c.text);
  // the buttons stay the same nodes while their number does, so none is
  // replaced under a finger
  const row = node("nestActs");
  while (acts.length < c.acts.length) {
    const at = acts.length;
    const button = document.createElement("button");
    button.onclick = () => { if (acts[at].act) { acts[at].act(); redraw(); } };
    row.appendChild(button);
    acts.push({ button, act: null });
  }
  acts.forEach((a, i) => {
    const want = c.acts[i];
    if (a.button.hidden !== !want) a.button.hidden = !want;
    a.act = want ? want.act : null;
    if (!want) return;
    put(a.button, want.label);
    if (a.button.disabled !== !!want.off) a.button.disabled = !!want.off;
  });
}

export function renderNest(game, width) {
  // whatever the choice was about may be gone: a flight, a trial, another nest
  if (view.doing === "move" && !roomAt(game, view.from)) show();
  if (view.doing === "build" && (!roomOpen(game, view.kind) || levelOf(game, view.kind) > 0)) show();
  if (view.spot >= (openRows(game) + 1) * COLS) view.spot = -1;
  if (digBarred(game)) show();
  layOut(game, width);
  if (!digBarred(game)) labelSpots(game);
  renderCard(game);
}
