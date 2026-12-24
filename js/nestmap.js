// The nest seen from the side: the surface, the entrance, the shaft going down
// as deep as it has been dug, the rooms the colony has built off it, and ants
// moving through it. Diggers work the faces at the bottom; foragers walk up the
// shaft and out while the entrance is open, and stay below (mining, where there
// is room) while it is closed. Nurses stay with the brood, the queen in her
// chamber, soldiers by the door.
//
// It only draws: what it shows is read from the game every frame and nothing
// here changes it. The dots are a picture of the colony, not a count: each
// group gets a handful, more as it grows.

import { population } from "./ants.js";
import { deepShown, drawDeep } from "./forksui.js";
import { LAYER_CM, entranceClosed, miningDiggers, miningWorkers, ROOMS } from "./dig.js";

const SKY = "#cfe0e6";
const GRASS = "#6f9a4a";
const SOIL = ["#a7825c", "#94714f", "#836246", "#73553d", "#5f4634"];
const TUNNEL = "#3f2e22";
const ROOM_FLOOR = "#4a3627";
const PLUG = "#7a5a3a";
const LABEL = "#f3e6d2";
const ANT = { forager: "#c9473a", digger: "#e2b27a", nurse: "#f0a49a", soldier: "#1c0d09", queen: "#ffd36b" };

// the rooms off the shaft, top to bottom (the working faces are the bottom)
const PLACES = { guard: 1, gallery: 1, brood: 1, royal: 1, garden: 1 };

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

// Rooms take turns either side of the shaft, evenly spaced down it, so two on
// the same side are always two steps apart. While the shaft is shallow it is
// drawn long enough to give every name its own line rather than stacking them.
export function nestLayout(game, w, h) {
  const d = game.dig || {};
  // below 2 m the forks have the lower part of the picture to themselves
  if (deepShown(game)) h = Math.round(w * 0.75);
  const top = Math.round(h * 0.16);
  const cx = Math.round(w * 0.5);
  const depth = deepShown(game) ? d.deep.from : d.depth || 0;
  const kinds = Object.keys(PLACES).filter(kind => (d[kind] || 0) > 0);
  const step = labelSize(w) * 1.7;
  const fromDepth = top + Math.round((h - top - 18) * Math.min(1, 0.35 + depth / 40));
  const room = top + Math.round((kinds.length + 1) * step) + 16;
  const bottom = Math.min(h - 18, Math.max(fromDepth, room));
  const gap = (bottom - top - 16) / (kinds.length + 1);
  const rooms = kinds.map((kind, i) => {
    const n = d[kind];
    const side = i % 2 === 0 ? -1 : 1;
    const y = Math.round(top + gap * (i + 1));
    const rw = Math.min(w * 0.3, w * (0.1 + 0.025 * Math.min(8, n)));
    const rh = Math.min(h * 0.09, gap * 0.9, 8 + 2 * Math.min(8, n));
    const x = cx + side * (w * 0.07 + rw / 2);
    return { kind, n, x, y, rw, rh, side };
  });
  return { top, cx, bottom, rooms, faceW: Math.min(w * 0.36, w * (0.1 + 0.03 * Math.min(8, d.workings || 0))) };
}

function roomOf(layout, kind) {
  return layout.rooms.find(r => r.kind === kind) || null;
}

export function drawNest(ctx, game, w, h, now) {
  const L = nestLayout(game, w, h);
  const closed = entranceClosed(game);
  const shaftW = Math.max(6, Math.round(w * 0.025));
  // sky, then soil in bands down to the bottom
  ctx.fillStyle = SKY;
  ctx.fillRect(0, 0, w, L.top);
  const band = (h - L.top) / SOIL.length;
  for (let i = 0; i < SOIL.length; i++) {
    ctx.fillStyle = SOIL[i];
    ctx.fillRect(0, L.top + i * band, w, band + 1);
  }
  ctx.fillStyle = GRASS;
  ctx.fillRect(0, L.top - 4, w, 5);
  // the shaft and its entrance mound
  ctx.fillStyle = TUNNEL;
  ctx.fillRect(L.cx - shaftW / 2, L.top - 2, shaftW, L.bottom - L.top + 2);
  ctx.beginPath();
  ctx.fillStyle = SOIL[0];
  ctx.ellipse(L.cx, L.top - 2, shaftW * 2.2, shaftW * 0.9, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = closed ? PLUG : TUNNEL;
  ctx.fillRect(L.cx - shaftW / 2, L.top - 6, shaftW, 8);
  // the workings: a wide face at the bottom of the shaft
  ctx.fillStyle = ROOM_FLOOR;
  ctx.beginPath();
  ctx.ellipse(L.cx, L.bottom, L.faceW / 2, Math.max(6, shaftW), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = labelSize(w) + "px sans-serif";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = LABEL;
  if ((game.dig && game.dig.workings) > 0 || miningDiggers(game) > 0) {
    ctx.fillText("Working faces", L.cx + L.faceW / 2 + 6, L.bottom);
  }
  // rooms off the shaft, each joined by a short tunnel
  ctx.font = labelSize(w) + "px sans-serif";
  ctx.textBaseline = "middle";
  for (const r of L.rooms) {
    ctx.fillStyle = TUNNEL;
    const from = L.cx + r.side * shaftW / 2;
    const to = r.x - r.side * r.rw / 2;
    ctx.fillRect(Math.min(from, to), r.y - 2, Math.abs(to - from), 4);
    ctx.fillStyle = ROOM_FLOOR;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.rw / 2, r.rh / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = LABEL;
    ctx.textAlign = r.side > 0 ? "left" : "right";
    const name = ROOMS[r.kind].name + (r.n > 1 ? " ×" + r.n : "");
    const lx = r.side > 0 ? r.x - r.rw / 2 + 4 : r.x + r.rw / 2 - 4;
    ctx.fillText(name, lx, r.y - r.rh / 2 - 7);
  }
  ctx.textAlign = "left";
  ctx.fillStyle = LABEL;
  const depthCm = (game.dig && game.dig.depth || 0) * LAYER_CM;
  if (deepShown(game)) drawDeep(ctx, game, L, w, h, now, { TUNNEL, ROOM_FLOOR, LABEL, ANT, dot });
  else ctx.fillText(depthCm > 0 ? (depthCm >= 100 ? (depthCm / 100).toFixed(1) + " m" : depthCm + " cm") : "", 6, L.bottom);
  drawAnts(ctx, game, L, shaftW, now, closed, w);
}

function dot(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawAnts(ctx, game, L, shaftW, now, closed, w) {
  const t = now / 1000;
  const r = Math.max(1.6, w * 0.006);
  const a = game.ants || {};
  // diggers at the face, shuffling back and forth along it
  const atFace = dotsFor(miningDiggers(game));
  for (let i = 0; i < atFace; i++) {
    const p = Math.sin(t * (0.8 + jitter(i, 1)) + i * 2.1);
    dot(ctx, L.cx + p * L.faceW * 0.4, L.bottom + (jitter(i, 2) - 0.5) * shaftW, r, ANT.digger);
  }
  // foragers: up the shaft and out across the grass while the entrance is open
  const workers = (a.forager || 0) + (a.nanitic || 0) + (a.bigforager || 0);
  const gallery = roomOf(L, "gallery");
  if (!closed) {
    const n = dotsFor(workers);
    for (let i = 0; i < n; i++) {
      const cycle = (t * (0.08 + 0.05 * jitter(i, 3)) + jitter(i, 4)) % 1;
      const startY = gallery ? gallery.y : L.bottom;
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
    const home = gallery || { x: L.cx, y: L.bottom - 20, rw: 30, rh: 10 };
    for (let i = 0; i < idle; i++) {
      const p = Math.sin(t * 0.4 + i * 2.3);
      dot(ctx, home.x + p * home.rw * 0.35, home.y + (jitter(i, 9) - 0.5) * home.rh * 0.5, r, ANT.forager);
    }
  }
  const brood = roomOf(L, "brood");
  if (brood) {
    const n = dotsFor(a.nurse || 0);
    for (let i = 0; i < n; i++) {
      const p = Math.sin(t * 0.5 + i * 1.9);
      dot(ctx, brood.x + p * brood.rw * 0.35, brood.y + (jitter(i, 10) - 0.5) * brood.rh * 0.5, r, ANT.nurse);
    }
  }
  const royal = roomOf(L, "royal");
  const queenAt = royal || { x: L.cx + w * 0.12, y: L.top + (L.bottom - L.top) * 0.6 };
  dot(ctx, queenAt.x, queenAt.y, r * 2.2, ANT.queen);
  const guards = dotsFor((a.soldier || 0) + (a.major || 0) + (a.scout || 0));
  const guard = roomOf(L, "guard");
  for (let i = 0; i < guards; i++) {
    const p = Math.sin(t * 0.7 + i * 2.7);
    const x = guard ? guard.x + p * guard.rw * 0.35 : L.cx + (i % 2 ? 1 : -1) * shaftW * 1.2;
    const y = guard ? guard.y + (jitter(i, 11) - 0.5) * guard.rh * 0.5 : L.top + 8 + i * 3;
    dot(ctx, x, y, r, ANT.soldier);
  }
  // a colony too young to show anything still shows its queen
  if (population(game) <= 0) return;
}
