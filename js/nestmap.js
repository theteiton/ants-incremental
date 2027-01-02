// The nest seen from the side: the surface, the entrance, the shaft going down,
// the spots where rooms can stand, and ants moving through it. Diggers work the
// faces at the bottom; foragers walk up the shaft and out while the entrance is
// open, and stay below (mining, where there is room) while it is closed. Nurses
// stay with the brood, the queen in her chamber, soldiers by the door.
//
// The spots are the grid of humid.js: two either side of the shaft to a row.
// The blue in each stands as high as the spot is damp. nestShape() says where
// everything is, in page pixels, so the picture and the buttons humidui.js lays
// over it are the same size at any width.
//
// It only draws: what it shows is read from the game every frame and nothing
// here changes it. The dots are a picture of the colony, not a count: each
// group gets a handful, more as it grows.

import { population } from "./ants.js";
import { deepHeight, deepShown, drawDeep } from "./forksui.js";
import { LAYER_CM, ROOMS, digBarred, entranceClosed, miningDiggers, miningWorkers } from "./dig.js";
import { roomWord } from "./words.js";
import { COLS, ROWS, dampAt, groundOf, levelOf, openRows, roomAt, spotOpen } from "./humid.js";

const SKY = "#cfe0e6";
const GRASS = "#6f9a4a";
const SOIL = ["#a7825c", "#94714f", "#836246", "#73553d", "#5f4634"];
const TUNNEL = "#3f2e22";
const ROOM_FLOOR = "#4a3627";
const PLUG = "#7a5a3a";
const LABEL = "#f3e6d2";
const ANT = { forager: "#c9473a", digger: "#e2b27a", nurse: "#f0a49a", soldier: "#1c0d09", queen: "#ffd36b" };

// what fits on a spot 65 px wide, and the colour of each kind's walls
const ON_MAP = { gallery: ["Gallery", "#d3aa74"], brood: ["Brood", "#f0a49a"], royal: ["Queen", "#ffd36b"],
  garden: ["Garden", "#9ccf74"], guard: ["Guard", "#e0705f"], scent: ["Scent", "#d9a0d0"],
  aphids: ["Aphids", "#d6d36a"], larder: ["Larder", "#c98a6a"], granary: ["Granary", "#e0c088"], midden: ["Midden", "#a08a5a"],
  yard: ["Training", "#d08a7a"], masons: ["Masons", "#b9b4aa"] };
// her own word for the building, or the first half of it where the spot is narrow
function onMap(kind, letters) {
  const own = roomWord(kind, ON_MAP[kind][0]);
  return own.indexOf(" ") > 0 && own.length + 3 > letters ? own.split(" ")[0] : own;
}
const WATER = "#2f6788";
const STONE = "#8d8880";
const TONES = { good: "#a9e07f", fair: "#f0cf72", poor: "#ef9a86" };

export function dotsFor(n) {
  if (!(n > 0)) return 0;
  return Math.min(9, 1 + Math.floor(Math.log2(n + 1)));
}

// a stable pseudo-random number per ant, so each one keeps its own pace
export function jitter(i, k) {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function labelSize(w) {
  return Math.max(12, Math.round(w * 0.026));
}

// Where everything stands, in page pixels for a map `width` wide. One row more
// than has been dug is shown, so the next ground can be read before it is
// reached. A row is never lower than a fingertip.
export function nestShape(game, width) {
  const rows = digBarred(game) ? 2 : Math.min(ROWS, openRows(game) + 1);
  const wide = width >= 420;
  const rowH = wide ? 46 : 44;
  const lane = wide ? 60 : 42;
  const sky = 40;
  const first = sky + 10;
  const w = (width - lane - 12 - 8) / COLS;
  const bottom = first + rows * rowH + 20;
  return { rows, sky, first, rowH, lane, bottom, upper: bottom + 22,
    height: Math.round(bottom + 22 + deepHeight(game) * width),
    rect(spot) {
      const col = spot % COLS;
      return { x: 6 + col * (w + 4) + (col >= COLS / 2 ? lane - 4 : 0), y: first + Math.floor(spot / COLS) * rowH + 2, w, h: rowH - 4 };
    } };
}

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
}

// the rooms of one kind, as places for the ants to be
function placesOf(game, L, kind) {
  const out = [];
  for (let s = 0; s < L.rows * COLS; s++) {
    const r = roomAt(game, s);
    if (!r || r.k !== kind) continue;
    const b = L.rect(s);
    out.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, rw: b.w, rh: b.h });
  }
  return out;
}

function drawSpots(ctx, game, L, k, marks, layer) {
  const ground = groundOf(game);
  const text = Math.round(12 * k);
  for (let s = 0; s < L.rows * COLS; s++) {
    const b = L.rect(s);
    const room = roomAt(game, s);
    const open = Math.floor(s / COLS) < openRows(game);
    const mark = marks(s);
    ctx.globalAlpha = open ? 1 : 0.5;
    if (ground[s] === null) {
      if (layer) continue;
      ctx.fillStyle = STONE;
      rounded(ctx, b.x + b.w * 0.14, b.y + b.h * 0.18, b.w * 0.72, b.h * 0.64, 12 * k);
      ctx.fill();
      continue;
    }
    const damp = dampAt(game, s);
    if (!layer) {
      if (room) {
        // the way in from the shaft, under whatever stands nearer to it
        ctx.fillStyle = TUNNEL;
        ctx.fillRect(Math.min(L.cx, b.x + b.w / 2), b.y + b.h - 7 * k, Math.abs(L.cx - b.x - b.w / 2), 4 * k);
      }
      ctx.fillStyle = room ? ROOM_FLOOR : "rgba(52, 36, 26, 0.72)";
      rounded(ctx, b.x, b.y, b.w, b.h, 7 * k);
      ctx.fill();
      const tall = b.h * damp / 100;
      ctx.fillStyle = WATER;
      if (tall > 2 * k) {
        rounded(ctx, b.x + k, b.y + b.h - tall, b.w - 2 * k, tall - k, Math.min(6 * k, tall / 2));
        ctx.fill();
      }
      continue;
    }
    const line = mark.chosen || mark.from ? "#ffffff" : mark.tone ? TONES[mark.tone] : room ? ON_MAP[room.k][1] : "rgba(243, 230, 210, 0.35)";
    ctx.strokeStyle = line;
    ctx.lineWidth = (mark.chosen ? 3 : room || mark.tone ? 2 : 1) * k;
    if (ctx.setLineDash) ctx.setLineDash(room || mark.chosen ? [] : [4 * k, 3 * k]);
    rounded(ctx, b.x + k, b.y + k, b.w - 2 * k, b.h - 2 * k, 6 * k);
    ctx.stroke();
    if (ctx.setLineDash) ctx.setLineDash([]);
    if (mark.quiet) ctx.globalAlpha = 0.55;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const mid = b.x + b.w / 2;
    const low = room && mark.text ? mark.text : damp + "%";
    ctx.font = (room || mark.text ? "600 " : "") + text + "px sans-serif";
    const top = room ? onMap(room.k, (b.w - 8 * k) / (text * 0.58)) + " " + levelOf(game, room.k) : mark.text ? mark.text : "";
    ctx.fillStyle = !room && mark.tone ? TONES[mark.tone] : LABEL;
    if (top) ctx.fillText(top, mid, b.y + b.h * 0.32);
    ctx.font = text + "px sans-serif";
    ctx.fillStyle = room && mark.tone ? TONES[mark.tone] : LABEL;
    const at = b.y + b.h * (top ? 0.7 : 0.52);
    // a drop before the figure, so it reads as how damp it is there
    if (low === damp + "%") {
      const r = 3.1 * k, x = mid - low.length * text * 0.29 - r, y = at + r * 0.5;
      ctx.beginPath();
      ctx.moveTo(x, y - r * 2.3);
      ctx.quadraticCurveTo(x + r, y - r, x + r, y);
      ctx.arc(x, y, r, 0, Math.PI);
      ctx.quadraticCurveTo(x - r, y - r, x, y - r * 2.3);
      ctx.fill();
      ctx.fillText(low, mid + r * 1.2, at);
    } else ctx.fillText(low, mid, at);
  }
  ctx.globalAlpha = 1;
}

// `k` is canvas pixels to a page pixel, `marks` what humidui.js wants written
// on each spot
export function drawNest(ctx, game, w, h, now, k, marks) {
  const S = nestShape(game, w / k);
  const L = { top: S.sky * k, cx: Math.round(w / 2), bottom: S.bottom * k, rows: digBarred(game) ? 0 : S.rows,
    faceW: Math.min(w * 0.36, w * (0.1 + 0.012 * Math.min(20, (game.dig && game.dig.workings) || 0))),
    rect(s) { const r = S.rect(s); return { x: r.x * k, y: r.y * k, w: r.w * k, h: r.h * k }; } };
  const closed = entranceClosed(game);
  const shaftW = Math.max(6, Math.round(9 * k + w * 0.008));
  // sky, then soil in bands down to the bottom
  ctx.fillStyle = SKY;
  ctx.fillRect(0, 0, w, L.top);
  const band = (h - L.top) / SOIL.length;
  for (let i = 0; i < SOIL.length; i++) {
    ctx.fillStyle = SOIL[i];
    ctx.fillRect(0, L.top + i * band, w, band + 1);
  }
  ctx.fillStyle = GRASS;
  ctx.fillRect(0, L.top - 4 * k, w, 5 * k);
  // the shaft and its entrance mound
  ctx.fillStyle = TUNNEL;
  ctx.fillRect(L.cx - shaftW / 2, L.top - 2, shaftW, L.bottom - L.top + 2);
  ctx.beginPath();
  ctx.fillStyle = SOIL[0];
  ctx.ellipse(L.cx, L.top - 2, shaftW * 2.2, shaftW * 0.9, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = closed ? PLUG : TUNNEL;
  ctx.fillRect(L.cx - shaftW / 2, L.top - 6 * k, shaftW, 8 * k);
  // the workings: a wide face at the bottom of the shaft
  ctx.fillStyle = ROOM_FLOOR;
  ctx.beginPath();
  ctx.ellipse(L.cx, L.bottom, L.faceW / 2, Math.max(6, shaftW), 0, 0, Math.PI * 2);
  ctx.fill();
  if (L.rows) drawSpots(ctx, game, L, k, marks, 0);
  drawAnts(ctx, game, L, shaftW, now, closed, w, k);
  if (L.rows) drawSpots(ctx, game, L, k, marks, 1);
  ctx.font = labelSize(w) + "px sans-serif";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = LABEL;
  if ((game.dig && game.dig.workings) > 0 || miningDiggers(game) > 0) {
    ctx.fillText(ROOMS.workings.name, L.cx + L.faceW / 2 + 6 * k, L.bottom);
  }
  const depthCm = (game.dig && game.dig.depth || 0) * LAYER_CM;
  if (deepShown(game)) drawDeep(ctx, game, L, w, h, now, { TUNNEL, ROOM_FLOOR, LABEL, ANT, dot });
  else ctx.fillText(depthCm > 0 ? (depthCm >= 100 ? (depthCm / 100).toFixed(1) + " m" : depthCm + " cm") : "", 6 * k, L.bottom);
}

function dot(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawAnts(ctx, game, L, shaftW, now, closed, w, k) {
  const t = now / 1000;
  const r = Math.max(1.6, Math.min(w * 0.006, 2.8 * k));
  const a = game.ants || {};
  // diggers at the face, shuffling back and forth along it
  const atFace = dotsFor(miningDiggers(game));
  for (let i = 0; i < atFace; i++) {
    const p = Math.sin(t * (0.8 + jitter(i, 1)) + i * 2.1);
    dot(ctx, L.cx + p * L.faceW * 0.4, L.bottom + (jitter(i, 2) - 0.5) * shaftW, r, ANT.digger);
  }
  // foragers: up the shaft and out across the grass while the entrance is open
  const workers = (a.forager || 0) + (a.nanitic || 0) + (a.mutant || 0);
  const galleries = placesOf(game, L, "gallery");
  if (!closed) {
    const n = dotsFor(workers);
    for (let i = 0; i < n; i++) {
      const cycle = (t * (0.08 + 0.05 * jitter(i, 3)) + jitter(i, 4)) % 1;
      const startY = galleries.length ? galleries[i % galleries.length].y : L.bottom;
      let x;
      let y;
      if (cycle < 0.35) {
        x = L.cx;
        y = startY - (startY - L.top) * (cycle / 0.35);
      } else if (cycle < 0.65) {
        const out = (cycle - 0.35) / 0.3;
        const dir = jitter(i, 5) < 0.5 ? -1 : 1;
        x = L.cx + dir * Math.sin(out * Math.PI) * w * (0.15 + 0.3 * jitter(i, 6));
        y = L.top - 6;
      } else {
        x = L.cx;
        y = L.top + (startY - L.top) * ((cycle - 0.65) / 0.35);
      }
      dot(ctx, x + (jitter(i, 7) - 0.5) * shaftW * 0.5, y, r, ANT.forager);
    }
  } else {
    // closed: those with a place mine at the face, the rest stay in the galleries
    const mining = dotsFor(miningWorkers(game));
    for (let i = 0; i < mining; i++) {
      const p = Math.sin(t * (0.6 + jitter(i, 8)) + i * 1.7);
      dot(ctx, L.cx + p * L.faceW * 0.45, L.bottom - shaftW * 0.6, r, ANT.forager);
    }
    const idle = Math.max(0, dotsFor(workers) - mining);
    for (let i = 0; i < idle; i++) {
      const home = galleries[i % (galleries.length || 1)] || { x: L.cx, y: L.bottom - 20, rw: 30, rh: 10 };
      const p = Math.sin(t * 0.4 + i * 2.3);
      dot(ctx, home.x + p * home.rw * 0.35, home.y + (jitter(i, 9) - 0.5) * home.rh * 0.5, r, ANT.forager);
    }
  }
  const nurseries = placesOf(game, L, "brood");
  if (nurseries.length) {
    const n = dotsFor(a.nurse || 0);
    for (let i = 0; i < n; i++) {
      const brood = nurseries[i % nurseries.length];
      const p = Math.sin(t * 0.5 + i * 1.9);
      dot(ctx, brood.x + p * brood.rw * 0.35, brood.y + (jitter(i, 10) - 0.5) * brood.rh * 0.5, r, ANT.nurse);
    }
  }
  // with no chamber yet she sits in the shaft, just under the entrance
  const chamber = placesOf(game, L, "royal")[0];
  const queenAt = chamber ? { x: chamber.x - chamber.rw * 0.36, y: chamber.y } : { x: L.cx, y: L.top + shaftW * 1.6 };
  dot(ctx, queenAt.x, queenAt.y, r * 2.2, ANT.queen);
  const guards = dotsFor((a.soldier || 0) + (a.major || 0) + (a.scout || 0));
  const posts = placesOf(game, L, "guard");
  for (let i = 0; i < guards; i++) {
    const guard = posts[i % (posts.length || 1)];
    const p = Math.sin(t * 0.7 + i * 2.7);
    const x = guard ? guard.x + p * guard.rw * 0.35 : L.cx + (i % 2 ? 1 : -1) * shaftW * 1.2;
    const y = guard ? guard.y + (jitter(i, 11) - 0.5) * guard.rh * 0.5 : L.top + 8 + i * 3;
    dot(ctx, x, y, r, ANT.soldier);
  }
  // a colony too young to show anything still shows its queen
  if (population(game) <= 0) return;
}
