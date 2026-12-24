// What the player sees of the forks below 2 m: the choice at a fork, the list
// of places reached, and the lower part of the nest map. forks.js keeps the
// model; the only writes here go through game.js.

import { fmt } from "./panels.js";
import { homeDefence, huntRate } from "./raids.js";
import { effectTotal } from "./ants.js";
import { LAYER_CM, digBarred, entranceClosed, miningDiggers } from "./dig.js";
import { DEEP_RELICS, FORKS, PLACES, WAYS, cavernReady, currentFork, currentLeg, deepPlaces, fishPlaces, fishers,
  forkRead, nestRoom, nestStores, placeName, rootFood, rootPlaces, rootWorkers, scoutsToRead } from "./forks.js";
import { chooseWay, settleNest, setWar, takeCavern } from "./game.js";
import { forkPlanText } from "./plansui.js";
import { dotsFor, jitter, labelSize } from "./nestmap.js";

const node = id => document.getElementById(id);
const metres = cm => (cm / 100).toFixed(cm % 100 ? 1 : 0) + " m";

function put(n, text) {
  if (n.__text === text) return;
  n.__text = text;
  n.textContent = text;
}

function hide(n, value) {
  if (n.__gone === value) return;
  n.__gone = value;
  n.hidden = value;
}

export function deepShown(game) {
  return !digBarred(game) && !!(currentFork(game) || currentLeg(game) || deepPlaces(game).length);
}

// The line under the progress bar: what the crew is doing at or below a fork.
export function wayText(game, next) {
  if (digBarred(game)) return next;
  if (currentFork(game)) return "The shaft waits at a fork. Choose a way to dig on.";
  const leg = currentLeg(game);
  if (!leg) return next;
  const left = (FORKS.layers - leg.done) * LAYER_CM;
  return WAYS[leg.way].name + ": " + left + " cm to its end. " + next;
}

// --------------------------------------------------------------- the choice

const cards = [];
let redraw = () => {};

export function buildForks(render) {
  redraw = render;
  for (const side of [0, 1]) {
    const box = document.createElement("div");
    box.className = "fork-way";
    const parts = {};
    for (const [key, tag] of [["name", "b"], ["hint", "span"], ["offers", "span"], ["scouts", "span"], ["button", "button"]]) {
      parts[key] = document.createElement(tag);
      box.appendChild(parts[key]);
    }
    parts.hint.className = "dim";
    parts.button.textContent = side ? "Dig right" : "Dig left";
    parts.button.onclick = () => { chooseWay(side); redraw(); };
    node("forkWays").appendChild(box);
    cards.push(parts);
  }
}

function renderFork(game) {
  const fork = digBarred(game) ? null : currentFork(game);
  hide(node("forkPanel"), !fork);
  if (!fork) return;
  const reads = forkRead(game);
  put(node("forkText"), "The crew has stopped at " + metres(game.dig.depth * LAYER_CM) +
    ". Pick one way; the other is left behind. There is no hurry: the diggers mine meanwhile, and loosen rock for up to half of the way." +
    (reads ? "" : " " + fmt(scoutsToRead(game)) + " scouts could go ahead and tell what waits at the end.") + forkPlanText());
  fork.ways.forEach((way, side) => {
    const card = cards[side];
    put(card.name, (side ? "Right: " : "Left: ") + WAYS[way.way].name.toLowerCase());
    put(card.hint, WAYS[way.way].hint);
    put(card.offers, WAYS[way.way].offers);
    put(card.scouts, reads ? "Your scouts saw: " + PLACES[way.place].name.toLowerCase() + ". " + PLACES[way.place].gives : "");
    hide(card.scouts, !reads);
  });
}

// --------------------------------------------------------------- the places
//
// One row for each thing still to be decided, one row for each kind that only
// works. A row is rebuilt only when the set of rows changes, so a button is
// never replaced under the pointer.

function placeRows(game) {
  const places = deepPlaces(game);
  const rows = [];
  places.forEach((p, i) => {
    const at = placeName(p) + ", " + metres(p.depth) + ": ";
    if (p.kind === "nest" && !p.state) {
      rows.push({ key: "nest" + i, text: () => at + "empty, and the colony can have it once.", buttons: [
        { label: () => "Move in: room for " + fmt(nestRoom(game)) + " more", act: () => settleNest(i, true) },
        { label: () => "Strip it: +" + fmt(nestStores(game)) + " food", act: () => settleNest(i, false) }] });
    } else if (p.kind === "cavern" && p.state !== "won") {
      rows.push({ key: "cavern" + i, text: () => at + "beating it needs " + fmt(p.power) + " fighting strength; the nest has " +
        fmt(homeDefence(game)) + ". It never comes up, so it can wait.", buttons: [
        { label: () => "Send the soldiers down", act: () => takeCavern(i), off: () => !cavernReady(game, i) }] });
    } else if (p.kind === "termites") {
      const on = p.state === "war";
      rows.push({ key: "war" + i + on, text: () => at + (on
        ? "war, +" + fmt(huntRate(game) * FORKS.warHunt) + " protein/s. Each minute " + FORKS.warRise * 100 +
          "% of the plain soldiers become Majors and " + FORKS.warToll * 100 + "% die."
        : "walled off. War would bring protein and Majors, and cost some soldiers, with the entrance open or closed."),
        buttons: [{ label: () => on ? "Wall it off" : "Start the war", act: () => setWar(i, !on) }] });
    }
  });
  const some = (kind, state) => places.filter(p => p.kind === kind && (!state || p.state === state));
  const title = (name, list) => name + (list.length > 1 ? " ×" + list.length : "") + ", " + list.map(p => metres(p.depth)).slice(-3).join(", ") + ": ";
  const add = (key, list, text) => { if (list.length) rows.push({ key, text: () => text(list), buttons: [] }); };
  add("streams", some("stream"), list => title("Underground stream", list) + fmt(fishers(game)) + " of " + fmt(fishPlaces(game)) +
    " places fished, +" + fmt(fishers(game) * FORKS.fish * (1 + effectTotal(game, "proteinYield"))) + " protein/s. " +
    "Each fungus garden gives " + Math.round(FORKS.garden * list.length * 100) + " points more food.");
  add("roots", some("roots"), list => title("Root hall", list) + fmt(rootWorkers(game)) + " of " + fmt(rootPlaces(game)) +
    " places worked by foragers, +" + fmt(rootFood(game)) + " food/s" + (entranceClosed(game) ? "." : " over what they gather outside."));
  add("faces", some("faces"), list => title("Old workings", list) + "+" + Math.round(FORKS.faces * list.length *
    (game.dig.deep.relics.indexOf("lamp") >= 0 ? 1.5 : 1) * 100) + "% places at the working faces.");
  add("in", some("nest", "in"), list => title("Old nest moved into", list) + "room for " + fmt(list.reduce((n, p) => n + (p.got || 0), 0)) + " more ants.");
  add("stripped", some("nest", "stripped"), list => title("Old nest stripped", list) + "nothing left.");
  add("won", some("cavern", "won"), list => title("Cavern cleared", list) + "fighting strength +" + Math.round(FORKS.strength * list.length * 100) + "%.");
  for (const r of DEEP_RELICS) {
    if ((game.dig.deep.relics || []).indexOf(r.id) >= 0) rows.push({ key: r.id, text: () => r.name + ": " + r.text, buttons: [] });
  }
  return rows;
}

let drawnKey = "";
let drawn = [];

function renderPlaces(game) {
  const list = node("placeList");
  const rows = digBarred(game) || !deepPlaces(game).length ? [] : placeRows(game);
  hide(node("placesHead"), !rows.length);
  const key = rows.map(r => r.key).join("|");
  if (key !== drawnKey) {
    drawnKey = key;
    list.textContent = "";
    drawn = rows.map(r => {
      const box = document.createElement("div");
      box.className = "hunt-controls room-row";
      const text = document.createElement("span");
      box.appendChild(text);
      const buttons = r.buttons.map((b, n) => {
        const button = document.createElement("button");
        button.onclick = () => { drawn[drawn.findIndex(x => x.key === r.key)].row.buttons[n].act(); redraw(); };
        box.appendChild(button);
        return button;
      });
      list.appendChild(box);
      return { key: r.key, text, buttons };
    });
  }
  rows.forEach((r, n) => {
    drawn[n].row = r;
    put(drawn[n].text, r.text());
    r.buttons.forEach((b, k) => {
      put(drawn[n].buttons[k], b.label());
      const off = !!(b.off && b.off());
      if (drawn[n].buttons[k].disabled !== off) drawn[n].buttons[k].disabled = off;
    });
  });
}

export function renderForks(game) {
  renderFork(game);
  renderPlaces(game);
}

// ------------------------------------------------------------------- the map
//
// Below the working faces the picture follows the ways that were dug: each leg
// leans left or right as it was chosen, ends in the place it reached, and
// leaves a short dark stub where the other way was. Only the last few fit; a
// dashed piece of shaft stands for the ones above.

const SHOWN = 5;
const LEG_HEIGHT = 0.11;
const WATER = "#5f9fb8";
const ROOT = "#c9a873";
const FACE = "#d8a24a";
const EYES = "#ffd36b";
const TERMITE = "#f0dcb8";

// how tall the picture is for its width: it grows with the ways it has to show
export function nestHeight(game) {
  if (!deepShown(game)) return 0.75;
  const legs = Math.min(SHOWN, deepPlaces(game).length + (currentLeg(game) ? 1 : 0));
  return 0.75 + LEG_HEIGHT * (legs + 0.7);
}

function deepLayout(game, L, w, h) {
  const places = deepPlaces(game);
  const leg = currentLeg(game);
  const legs = places.concat(leg ? [Object.assign({}, leg, { kind: null, part: leg.done / FORKS.layers })] : []);
  const shown = legs.slice(-SHOWN);
  const top = L.bottom + (legs.length > SHOWN ? h * 0.05 : 0);
  const steps = [];
  let at = 0;
  let far = 1;
  for (const p of shown) {
    at += p.side ? 1 : -1;
    steps.push(at);
    far = Math.max(far, Math.abs(at));
  }
  const dx = Math.min(w * 0.17, w * 0.38 / far);
  const dy = (h - 16 - top) / (shown.length + 0.6);
  let x = L.cx;
  let y = top;
  const out = shown.map((p, i) => {
    const seg = { p, x0: x, y0: y, x1: L.cx + steps[i] * dx, y1: y + dy };
    x = seg.x1;
    y = seg.y1;
    return seg;
  });
  return { top, dx, dy, segs: out, x, y, hidden: legs.length - shown.length, fork: currentFork(game) };
}

function tunnel(ctx, x0, y0, x1, y1, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

function drawPlace(ctx, game, seg, size, c, now) {
  const { p, x1, y1 } = seg;
  const rw = size * 2.6;
  const rh = size * 0.95;
  ctx.fillStyle = p.kind === "cavern" ? c.TUNNEL : c.ROOM_FLOOR;
  ctx.beginPath();
  ctx.ellipse(x1, y1, rw, rh, 0, 0, Math.PI * 2);
  ctx.fill();
  const t = now / 1000;
  const r = Math.max(1.6, size * 0.16);
  if (p.kind === "stream") {
    ctx.strokeStyle = WATER;
    ctx.lineWidth = r * 1.6;
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const x = x1 - rw * 0.8 + rw * 1.6 * i / 12;
      const y = y1 + rh * 0.35 + Math.sin(i * 1.1 + t * 2) * rh * 0.12;
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.stroke();
  } else if (p.kind === "roots") {
    for (let i = 0; i < 6; i++) {
      const x = x1 - rw * 0.65 + rw * 1.3 * i / 5;
      tunnel(ctx, x, y1 - rh * 0.65, x + size * (jitter(i, 21) - 0.5) * 0.6, y1 + rh * (0.1 + 0.4 * jitter(i, 22)), r * 0.7, ROOT);
    }
  } else if (p.kind === "faces") {
    for (let i = 0; i < 4; i++) {
      const x = x1 - rw * 0.55 + rw * 1.1 * i / 3;
      tunnel(ctx, x - r, y1 - rh * 0.4, x + r, y1 + rh * 0.4, r, FACE);
    }
  } else if (p.kind === "nest") {
    for (const k of [-0.5, 0, 0.5]) {
      ctx.fillStyle = p.state === "in" ? c.ANT.forager : c.TUNNEL;
      ctx.beginPath();
      ctx.arc(x1 + rw * k, y1, rh * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p.kind === "cavern" && p.state !== "won" && Math.sin(t * 0.9 + p.depth) > -0.92) {
    c.dot(ctx, x1 - size * 0.4, y1, r * 1.1, EYES);
    c.dot(ctx, x1 + size * 0.4, y1, r * 1.1, EYES);
  } else if (p.kind === "termites") {
    for (let i = 0; i < 7; i++) {
      c.dot(ctx, x1 + rw * 0.7 * Math.sin(t * (0.3 + 0.4 * jitter(i, 23)) + i * 1.3), y1 + rh * (jitter(i, 24) - 0.5), r * 0.8, TERMITE);
    }
  }
}

function drawCrowd(ctx, seg, size, n, color, c, now) {
  for (let i = 0; i < n; i++) {
    const p = Math.sin(now / 1000 * (0.5 + 0.4 * jitter(i, 25)) + i * 2.1);
    c.dot(ctx, seg.x1 + p * size * 1.8, seg.y1 + (jitter(i, 26) - 0.6) * size * 0.8, Math.max(1.6, size * 0.16), color);
  }
}

export function drawDeep(ctx, game, L, w, h, now, c) {
  const D = deepLayout(game, L, w, h);
  const size = labelSize(w);
  const width = Math.max(5, Math.round(w * 0.02));
  ctx.lineJoin = "round";
  if (D.hidden > 0) {
    for (let y = L.bottom; y < D.top; y += width * 1.8) tunnel(ctx, L.cx, y, L.cx, Math.min(D.top, y + width * 0.4), width, c.TUNNEL);
  }
  const stub = (x, y, side, long) => tunnel(ctx, x, y, x + (side ? 1 : -1) * D.dx * long, y + D.dy * long, width * 0.8, c.TUNNEL);
  for (const seg of D.segs) {
    const part = seg.p.part === undefined ? 1 : seg.p.part;
    stub(seg.x0, seg.y0, !seg.p.side, 0.28);
    if (part < 1) tunnel(ctx, seg.x0, seg.y0, seg.x0 + (seg.x1 - seg.x0) * Math.max(0.12, part), seg.y0 + (seg.y1 - seg.y0) * Math.max(0.12, part), width, c.TUNNEL);
    else tunnel(ctx, seg.x0, seg.y0, seg.x1, seg.y1, width, c.TUNNEL);
  }
  ctx.font = size + "px sans-serif";
  ctx.textBaseline = "middle";
  const closed = entranceClosed(game);
  for (const seg of D.segs) {
    if (!seg.p.kind) continue;
    drawPlace(ctx, game, seg, size, c, now);
    if (seg.p.kind === "roots") drawCrowd(ctx, seg, size, Math.min(5, dotsFor(rootWorkers(game))), c.ANT.forager, c, now);
    if (seg.p.kind === "stream") drawCrowd(ctx, seg, size, Math.min(5, dotsFor(fishers(game))), closed ? c.ANT.forager : c.ANT.digger, c, now);
    if (seg.p.kind === "termites" && seg.p.state === "war") drawCrowd(ctx, seg, size, 5, c.ANT.soldier, c, now);
    ctx.fillStyle = c.LABEL;
    const right = seg.x1 <= L.cx;
    ctx.textAlign = right ? "left" : "right";
    ctx.fillText((seg.p.kind === "cavern" && seg.p.state === "won" ? "Cleared cavern" : PLACES[seg.p.kind].name) + ", " + metres(seg.p.depth),
      seg.x1 + (right ? 1 : -1) * size * 3, seg.y1);
  }
  // the crew at the end of the way, or at the fork, looking both ways
  const last = D.segs[D.segs.length - 1];
  const digging = last && last.p.part !== undefined ? Math.max(0.12, last.p.part) : 0;
  const tipX = digging ? last.x0 + (last.x1 - last.x0) * digging : D.x;
  const tipY = digging ? last.y0 + (last.y1 - last.y0) * digging : D.y + (last ? size * 1.3 : 0);
  if (D.fork) {
    ctx.textAlign = "center";
    for (const side of [0, 1]) {
      stub(D.x, D.y, side, 0.4);
      ctx.fillStyle = c.LABEL;
      ctx.fillText("?", D.x + (side ? 1 : -1) * D.dx * 0.55, D.y + D.dy * 0.5);
    }
  }
  const crew = Math.min(4, dotsFor(miningDiggers(game)));
  for (let i = 0; i < crew; i++) {
    c.dot(ctx, tipX + Math.sin(now / 1000 * (0.9 + jitter(i, 27)) + i * 2) * width * 0.7, tipY + (jitter(i, 28) - 0.7) * width, Math.max(1.6, w * 0.006), c.ANT.digger);
  }
  ctx.textAlign = "left";
  ctx.fillStyle = c.LABEL;
  ctx.fillText(metres(game.dig.depth * LAYER_CM), 6, tipY);
}
