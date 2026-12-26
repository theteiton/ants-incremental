// Regions: the thirty cells of a board, cut along the land instead of along
// rings and spokes.
//
// Every cell keeps its ring and sector (they still decide how hard a cell is
// and where it sits), but each gets a point near its old centre, nudged by the
// seed, and the ground is shared out from those points by the cheapest walk:
// climbing costs more than level ground and water more than both, so borders
// settle along ridges and shores the way real ones do. The nest is one more
// point in the middle. Which regions touch is read off the same picture, so
// the game's idea of "next to" is exactly what the player sees.
//
// Pure and deterministic: the same seed, points and height give the same
// regions to the pixel, in the generator (worldmap.js, which keeps the result
// in the save) and in the drawing (ui.js). Imports only terrain.js.

import { landRng, makeNoise, cellCentre, NEST_FRACTION, landscape } from "./terrain.js";

// how far the picture reaches past the rim of the board, in board radii
export const REGION_VIEW = 1.16;
// the grid the regions are worked out on; the drawing is this, scaled up
export const REGION_GRID = 384;
// the lowest share of the view's ground that is open water
export const REGION_WATER = 0.085;

const CLIMB = 55;        // what a full-height slope across one pixel-board costs
const WADE = 6;          // extra per pixel of water: borders like shores
const NEST = -1;
const BEYOND = -2;

// A point for every cell: its old centre, moved up to a third of a band in or
// out and a third of a sector round, so no two boards look alike.
export function regionPoints(seed, cells, rings, sectors) {
  const rng = landRng(seed + "|points");
  const band = (1 - NEST_FRACTION) / rings;
  return cells.map(c => {
    const base = cellCentre(c.ring, c.sector, rings, sectors);
    // the innermost ring hugs the nest, so it is the ground the nest touches
    const r = c.ring === 1
      ? NEST_FRACTION + band * (0.3 + rng() * 0.25)
      : Math.sqrt(base.x * base.x + base.y * base.y) + (rng() - 0.5) * band * 0.7;
    const a = Math.atan2(base.y, base.x) + (rng() - 0.5) * (Math.PI * 2 / sectors) * 0.7;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  });
}

// a small binary heap of [cost, pixel, label]
function heap() {
  const c = [], p = [], l = [];
  return {
    get size() { return c.length; },
    push(cost, px, label) {
      let i = c.length;
      c.push(cost); p.push(px); l.push(label);
      while (i > 0) {
        const up = (i - 1) >> 1;
        if (c[up] <= c[i]) break;
        [c[up], c[i]] = [c[i], c[up]]; [p[up], p[i]] = [p[i], p[up]]; [l[up], l[i]] = [l[i], l[up]];
        i = up;
      }
    },
    pop() {
      const out = [c[0], p[0], l[0]];
      const lc = c.pop(), lp = p.pop(), ll = l.pop();
      if (c.length) {
        c[0] = lc; p[0] = lp; l[0] = ll;
        let i = 0;
        for (;;) {
          const a = i * 2 + 1, b = a + 1;
          let m = i;
          if (a < c.length && c[a] < c[m]) m = a;
          if (b < c.length && c[b] < c[m]) m = b;
          if (m === i) break;
          [c[m], c[i]] = [c[i], c[m]]; [p[m], p[i]] = [p[i], p[m]]; [l[m], l[i]] = [l[i], l[m]];
          i = m;
        }
      }
      return out;
    }
  };
}

// The height of every pixel of the view, stretched to 0..1 so a flat valley
// still has hills and hollows. `height(x, y)` takes board coordinates.
export function sampleHeight(height, size) {
  const half = size / 2;
  const elev = new Float32Array(size * size);
  let lo = Infinity, hi = -Infinity;
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const e = height(((px + 0.5 - half) / half) * REGION_VIEW, ((py + 0.5 - half) / half) * REGION_VIEW);
      elev[py * size + px] = e;
      if (e < lo) lo = e;
      if (e > hi) hi = e;
    }
  }
  const range = Math.max(1e-6, hi - lo);
  for (let i = 0; i < elev.length; i++) elev[i] = (elev[i] - lo) / range;
  return elev;
}

// Shares the view out between the points. Returns the label of every pixel
// (a cell index, -1 the nest, -2 beyond the board), each region's centre and
// which regions touch.
export function regionMap(seed, points, elev, size, inner, ringOne) {
  const n = points.length;
  const half = size / 2;
  const toPx = v => Math.floor((v / REGION_VIEW) * half + half);
  // the rim of the board wanders a little, so the edge looks like a frontier
  // and not a compass circle
  const rimNoise = makeNoise(landRng(seed + "|rim"));
  const inside = new Uint8Array(size * size);
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = ((px + 0.5 - half) / half) * REGION_VIEW;
      const y = ((py + 0.5 - half) / half) * REGION_VIEW;
      const rim = 1 + 0.05 * rimNoise.fbm(x * 2.3, y * 2.3, 0.7, 3);
      inside[py * size + px] = Math.sqrt(x * x + y * y) < rim ? 1 : 0;
    }
  }
  const labels = new Int16Array(size * size).fill(BEYOND);
  const best = new Float64Array(size * size).fill(Infinity);
  const q = heap();
  // the nest: a disc of its own, claimed outright and going no further, so
  // the ground that touches it is the ground the nest can step onto
  const nestR = inner || NEST_FRACTION * 0.9;
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = ((px + 0.5 - half) / half) * REGION_VIEW;
      const y = ((py + 0.5 - half) / half) * REGION_VIEW;
      if (Math.sqrt(x * x + y * y) < nestR) {
        const k = py * size + px;
        best[k] = 0;
        labels[k] = NEST;
      }
    }
  }
  points.forEach((p, i) => {
    const px = Math.max(0, Math.min(size - 1, toPx(p.x)));
    const py = Math.max(0, Math.min(size - 1, toPx(p.y)));
    const k = py * size + px;
    best[k] = 0;
    q.push(0, k, i);
    // Round a small middle the first ring would not all reach it. Each of its
    // points grows from a strip running in to the edge, so all of them touch it.
    if (!inner || i >= ringOne) return;
    const far = Math.sqrt(p.x * p.x + p.y * p.y);
    for (let r = nestR; r < far; r += REGION_VIEW / half / 2) {
      const j = toPx(p.y * r / far) * size + toPx(p.x * r / far);
      if (labels[j] !== BEYOND || best[j] === 0) continue;
      best[j] = 0;
      q.push(0, j, i);
    }
  });
  const step = [1, -1, size, -size];
  while (q.size) {
    const [cost, k, label] = q.pop();
    if (labels[k] !== BEYOND || cost > best[k]) continue;
    labels[k] = label;
    const x = k % size;
    for (let d = 0; d < 4; d++) {
      if ((d === 0 && x === size - 1) || (d === 1 && x === 0)) continue;
      const j = k + step[d];
      if (j < 0 || j >= size * size || !inside[j] || labels[j] !== BEYOND) continue;
      const climb = Math.abs(elev[j] - elev[k]) * CLIMB * size / 100;
      const wade = elev[j] < REGION_WATER ? WADE : 0;
      const c = cost + 1 + climb + wade;
      if (c < best[j]) { best[j] = c; q.push(c, j, label); }
    }
  }
  // centres and who touches whom
  const sum = new Float64Array(n * 3);
  const touch = Array.from({ length: n }, () => new Set());
  const home = new Array(n).fill(false);
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const k = py * size + px;
      const a = labels[k];
      if (a >= 0) {
        sum[a * 3] += ((px + 0.5 - half) / half) * REGION_VIEW;
        sum[a * 3 + 1] += ((py + 0.5 - half) / half) * REGION_VIEW;
        sum[a * 3 + 2] += 1;
      }
      for (const j of [px < size - 1 ? k + 1 : -1, py < size - 1 ? k + size : -1]) {
        if (j < 0) continue;
        const b = labels[j];
        if (a === b || a === BEYOND || b === BEYOND) continue;
        if (a === NEST) home[b] = true;
        else if (b === NEST) home[a] = true;
        else { touch[a].add(b); touch[b].add(a); }
      }
    }
  }
  const centres = [];
  for (let i = 0; i < n; i++) {
    const c = sum[i * 3 + 2] || 1;
    centres.push({ x: sum[i * 3] / c, y: sum[i * 3 + 1] / c });
  }
  return {
    labels, size, centres, home,
    adj: touch.map(s => Array.from(s).sort((a, b) => a - b))
  };
}

// which region a point falls in, in board coordinates; -1 if none
export function regionAt(map, x, y) {
  const half = map.size / 2;
  const px = Math.floor((x / REGION_VIEW) * half + half);
  const py = Math.floor((y / REGION_VIEW) * half + half);
  if (px < 0 || py < 0 || px >= map.size || py >= map.size) return -1;
  const label = map.labels[py * map.size + px];
  return label >= 0 ? label : -1;
}

// A whole board's regions from its height, worked out once and kept: the
// generator, the drawing and the click on the map all ask for the same one.
// `key` names the board (seed and level), `height(x, y)` reads the ground in
// board coordinates, `inner` is the share of the board the level below fills
// (the nest's own disc without one). Returns { map, elev, points }.
const boards = new Map();
export function boardRegions(key, rings, sectors, height, inner) {
  const kept = boards.get(key);
  if (kept) return kept;
  const cells = [];
  for (let ring = 1; ring <= rings; ring++) {
    for (let sector = 0; sector < sectors; sector++) cells.push({ ring, sector });
  }
  const elev = sampleHeight(height, REGION_GRID);
  const points = regionPoints(key, cells, rings, sectors);
  const map = regionMap(key, points, elev, REGION_GRID, inner, sectors);
  if (boards.size > 12) boards.clear();
  const board = { map, elev, points };
  boards.set(key, board);
  return board;
}

// The Doorstep's regions: the Hunt board of a circle, cut along its own ground.
// One place for the key, so the board the monsters walk on (hunt.js) and the
// board the player sees (ui.js) are the same one.
export function doorstepRegions(land, tier, rings, sectors) {
  const ground = landscape(land, tier || 0);
  return boardRegions(land + "|doorstep|" + (tier || 0), rings, sectors, (x, y) => ground.height(x, y));
}

// Whether a board has been worked out already (so a caller can do it ahead of
// time, when nothing is waiting on it).
export function regionsReady(key) {
  return boards.has(key);
}
