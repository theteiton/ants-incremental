// The lie of the land around the nest.
//
// Adapted from WGS Engine (theteiton/wgs-engine): the seeded generator from
// src/00-core.js (cyrb128 + sfc32), the simplex noise with fbm and ridged
// octaves from src/20-noise.js, and the hill-shade from shadeTerrain() in
// src/60-ui-map.js. WGS builds a planet; this builds one circle of ground a few
// metres across, so everything planetary (plates, climate, rivers, the sphere)
// is left behind and only the parts that make a landscape read as one are kept.
//
// A circle used to be thirty independent rolls. Now it is a heightfield and a
// wetness field, and each cell's ground is placed where that ground belongs:
// stony ridges on the high ground, seeps and loam in the hollows, aphid pasture
// where it is damp. The MIX of ground is still rolled exactly as before -- the
// same weights, the same thirty draws -- so what a board is worth does not move;
// only where each kind sits does.
//
// Imports nothing. hunt.js needs it, and hunt.js sits below ants.js and raids.js.

// ------------------------------------------------------------ randomness (WGS)
// cyrb128 string hash + sfc32 generator, public-domain designs collected by
// bryc. Any string is a seed, and equal seeds give identical ground.
function cyrb128(str) {
  let h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762;
  for (let i = 0, k; i < str.length; i++) {
    k = str.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  h1 ^= (h2 ^ h3 ^ h4); h2 ^= h1; h3 ^= h1; h4 ^= h1;
  return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0];
}

function sfc32(a, b, c, d) {
  return function () {
    a |= 0; b |= 0; c |= 0; d |= 0;
    const t = (a + b | 0) + d | 0;
    d = d + 1 | 0;
    a = b ^ b >>> 9;
    b = c + (c << 3) | 0;
    c = (c << 21 | c >>> 11);
    c = c + t | 0;
    return (t >>> 0) / 4294967296;
  };
}

// a () => [0,1) stream for a seed string, warmed up the way WGS warms its own
export function landRng(seed) {
  const h = cyrb128(String(seed));
  const next = sfc32(h[0], h[1], h[2], h[3]);
  for (let i = 0; i < 12; i++) next();
  return next;
}

// a fresh seed for a fresh nest's ground, drawn from the game's own randomness
// so a seeded test run gets the same ground every time
export function newLandSeed(rng) {
  return Math.floor((rng || Math.random)() * 2147483647).toString(36);
}

// --------------------------------------------------------------- noise (WGS)
// Seeded 3D simplex noise (after Stefan Gustavson's public-domain reference).
// The third axis is the tier, so each circle out is a different slice of the
// same country rather than a reroll of the first.
const GRAD = [1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1, 0, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, -1,
  0, 1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1];

export function makeNoise(rng) {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = p[i]; p[i] = p[j]; p[j] = t;
  }
  const perm = new Uint8Array(512);
  const pm = new Uint8Array(512);
  for (let i = 0; i < 512; i++) { perm[i] = p[i & 255]; pm[i] = perm[i] % 12; }

  function noise(xin, yin, zin) {
    const F3 = 1 / 3, G3 = 1 / 6;
    let n0, n1, n2, n3;
    const s = (xin + yin + zin) * F3;
    const i = Math.floor(xin + s), j = Math.floor(yin + s), k = Math.floor(zin + s);
    const t = (i + j + k) * G3;
    const x0 = xin - (i - t), y0 = yin - (j - t), z0 = zin - (k - t);
    let i1, j1, k1, i2, j2, k2;
    if (x0 >= y0) {
      if (y0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
      else if (x0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 0; k2 = 1; }
      else { i1 = 0; j1 = 0; k1 = 1; i2 = 1; j2 = 0; k2 = 1; }
    } else {
      if (y0 < z0) { i1 = 0; j1 = 0; k1 = 1; i2 = 0; j2 = 1; k2 = 1; }
      else if (x0 < z0) { i1 = 0; j1 = 1; k1 = 0; i2 = 0; j2 = 1; k2 = 1; }
      else { i1 = 0; j1 = 1; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
    }
    const x1 = x0 - i1 + G3, y1 = y0 - j1 + G3, z1 = z0 - k1 + G3;
    const x2 = x0 - i2 + 2 * G3, y2 = y0 - j2 + 2 * G3, z2 = z0 - k2 + 2 * G3;
    const x3 = x0 - 1 + 3 * G3, y3 = y0 - 1 + 3 * G3, z3 = z0 - 1 + 3 * G3;
    const ii = i & 255, jj = j & 255, kk = k & 255;
    let t0 = 0.6 - x0 * x0 - y0 * y0 - z0 * z0;
    if (t0 < 0) n0 = 0;
    else { const g = pm[ii + perm[jj + perm[kk]]] * 3; t0 *= t0; n0 = t0 * t0 * (GRAD[g] * x0 + GRAD[g + 1] * y0 + GRAD[g + 2] * z0); }
    let t1 = 0.6 - x1 * x1 - y1 * y1 - z1 * z1;
    if (t1 < 0) n1 = 0;
    else { const g = pm[ii + i1 + perm[jj + j1 + perm[kk + k1]]] * 3; t1 *= t1; n1 = t1 * t1 * (GRAD[g] * x1 + GRAD[g + 1] * y1 + GRAD[g + 2] * z1); }
    let t2 = 0.6 - x2 * x2 - y2 * y2 - z2 * z2;
    if (t2 < 0) n2 = 0;
    else { const g = pm[ii + i2 + perm[jj + j2 + perm[kk + k2]]] * 3; t2 *= t2; n2 = t2 * t2 * (GRAD[g] * x2 + GRAD[g + 1] * y2 + GRAD[g + 2] * z2); }
    let t3 = 0.6 - x3 * x3 - y3 * y3 - z3 * z3;
    if (t3 < 0) n3 = 0;
    else { const g = pm[ii + 1 + perm[jj + 1 + perm[kk + 1]]] * 3; t3 *= t3; n3 = t3 * t3 * (GRAD[g] * x3 + GRAD[g + 1] * y3 + GRAD[g + 2] * z3); }
    return 32 * (n0 + n1 + n2 + n3);
  }
  // fractal Brownian motion, roughly in [-1, 1]
  function fbm(x, y, z, oct) {
    let a = 1, f = 1, s = 0, n = 0;
    for (let i = 0; i < oct; i++) { s += a * noise(x * f, y * f, z * f); n += a; a *= 0.5; f *= 2; }
    return s / n;
  }
  // ridged multifractal, in [0, 1]: the WGS mountain-chain term, here a stony spine
  function ridged(x, y, z, oct) {
    let a = 1, f = 1, s = 0, n = 0;
    for (let i = 0; i < oct; i++) {
      const v = 1 - Math.abs(noise(x * f, y * f, z * f));
      s += a * v * v; n += a; a *= 0.5; f *= 2.1;
    }
    return s / n;
  }
  return { noise, fbm, ridged };
}

// ----------------------------------------------------------------- the ground
// The board is a disc of radius 1 with the nest inside NEST_FRACTION of it,
// the same proportions the map is drawn in.
export const NEST_FRACTION = 0.22;
const SCALE = 1.6;          // features per disc: a couple of rises and hollows
const TIER_STEP = 3.7;      // how far apart consecutive circles sit in the noise

const fields = new Map();   // pure cache of noise tables, keyed by seed and tier

export function landscape(seed, tier) {
  const key = seed + "|" + (tier || 0);
  let land = fields.get(key);
  if (land) return land;
  const n = makeNoise(landRng(seed + "|ground"));
  const w = makeNoise(landRng(seed + "|water"));
  const z = (tier || 0) * TIER_STEP;
  land = {
    // raw height, roughly 0..1: rolling ground with a ridged spine through it
    height(x, y) {
      const roll = n.fbm(x * SCALE, y * SCALE, z, 4) * 0.5 + 0.5;
      const spine = n.ridged(x * SCALE * 0.8 + 9.1, y * SCALE * 0.8, z + 1.3, 3);
      return roll * 0.65 + spine * 0.35;
    },
    // raw wetness, roughly 0..1, and drier the higher the ground
    wet(x, y) {
      return w.fbm(x * SCALE * 1.3, y * SCALE * 1.3, z, 3) * 0.5 + 0.5;
    }
  };
  if (fields.size > 32) fields.clear();
  fields.set(key, land);
  return land;
}

export function cellCentre(ring, sector, rings, sectors) {
  const band = (1 - NEST_FRACTION) / rings;
  const r = NEST_FRACTION + (ring - 0.5) * band;
  const a = ((sector + 0.5) / sectors) * Math.PI * 2 - Math.PI / 2;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r };
}

// which cell a point on the disc falls in, or -1; the inverse of cellCentre
export function cellIndexAt(x, y, rings, sectors) {
  const dist = Math.sqrt(x * x + y * y);
  const band = (1 - NEST_FRACTION) / rings;
  const ring = Math.ceil((dist - NEST_FRACTION) / band);
  if (ring < 1 || ring > rings) return -1;
  let angle = Math.atan2(y, x) + Math.PI / 2;
  while (angle < 0) angle += Math.PI * 2;
  const sector = Math.floor((angle / (Math.PI * 2)) * sectors) % sectors;
  return (ring - 1) * sectors + sector;
}

// A cell's height and wetness are RANKS within its circle, 0 at the lowest and
// 1 at the highest. Every circle therefore has the same spread of ground, its
// mean height is exactly one half, and the height edge in a fight averages to
// nothing across a board: the land decides where a fight is hard, not how hard
// the Hunt is overall.
function ranks(values) {
  const order = values.map((v, i) => i).sort((a, b) => values[a] - values[b]);
  const out = new Array(values.length);
  const top = Math.max(1, values.length - 1);
  order.forEach((idx, r) => { out[idx] = Math.round((r / top) * 1000) / 1000; });
  return out;
}

// Gives every cell its height and wetness from the seed. Safe to call on a board
// that already has its ground: it only writes the two figures.
export function surveyCells(cells, seed, tier, rings, sectors) {
  const land = landscape(seed, tier);
  const hs = [];
  const ws = [];
  for (const c of cells) {
    const p = cellCentre(c.ring, c.sector, rings, sectors);
    const h = land.height(p.x, p.y);
    hs.push(h);
    ws.push(land.wet(p.x, p.y) - 0.5 * h);
  }
  const hr = ranks(hs);
  const wr = ranks(ws);
  cells.forEach((c, i) => { c.elev = hr[i]; c.wet = wr[i]; });
  return cells;
}

// Places a rolled mix of ground onto surveyed cells. `kinds` is the list of
// area ids exactly as they were drawn; `fit(id, elev, wet)` says how well a kind
// suits a spot. The most particular kinds choose first, and the plainest ground
// takes whatever is left, so the counts are exactly what was rolled.
export function placeAreas(cells, kinds, fit, order, rng) {
  const roll = rng || Math.random;
  const rank = id => { const i = order.indexOf(id); return i < 0 ? order.length : i; };
  const queue = kinds.slice().sort((a, b) => rank(a) - rank(b));
  const free = cells.map((c, i) => i);
  for (const id of queue) {
    let best = 0;
    let bestScore = -Infinity;
    for (let k = 0; k < free.length; k++) {
      const c = cells[free[k]];
      // a little jitter, so two boards with the same shape do not lay out alike
      const score = fit(id, c.elev, c.wet) + roll() * 0.15;
      if (score > bestScore) { bestScore = score; best = k; }
    }
    cells[free[best]].area = id;
    free.splice(best, 1);
  }
  return cells;
}

// ---------------------------------------------------------------- the fight
// High ground favours whoever holds it. A march goes UP to a cell the creature
// is standing on, so the higher the cell the harder the fight; a defence is the
// colony standing on its own cell, so there the height is the colony's. At
// HEIGHT_EDGE 0.3 the highest cell on a board is +15% to a march's foe and -15%
// to a breach's, the lowest the reverse, and the board averages to x1.000.
// Set it to 0 to take the land out of combat entirely.
export const HEIGHT_EDGE = 0.3;

export function heightEdge(cell, attacking) {
  if (!cell || typeof cell.elev !== "number") return 1;
  const lift = HEIGHT_EDGE * (cell.elev - 0.5);
  return attacking ? 1 + lift : 1 - lift;
}

export function heightWord(cell) {
  if (!cell || typeof cell.elev !== "number") return "";
  if (cell.elev >= 0.8) return "high ground";
  if (cell.elev >= 0.6) return "rising ground";
  if (cell.elev <= 0.2) return "a hollow";
  if (cell.elev <= 0.4) return "low ground";
  return "level ground";
}

// ------------------------------------------------------------- the picture
// A relief map of the circle: each cell painted in its ground's colour, lit
// from the north-west by the WGS hill-shade, with contour lines every tenth of
// the height range. Returned as RGBA bytes for putImageData, so this file never
// touches the DOM and can be measured from node.
const SHADE_GAIN = 0.02;

export function paintLand(seed, tier, cells, size, colours, rings, sectors) {
  const land = landscape(seed, tier);
  const px = new Uint8ClampedArray(size * size * 4);
  const elev = new Float32Array(size * size);
  const half = size / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      elev[y * size + x] = land.height((x - half) / half, (y - half) / half);
    }
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const k = y * size + x;
      const dx = (x - half) / half;
      const dy = (y - half) / half;
      const index = cellIndexAt(dx, dy, rings, sectors);
      if (index < 0 || !cells[index]) continue;
      const base = colours[cells[index].area] || colours.default || [120, 110, 90];
      const e = elev[k];
      const ex = elev[k + (x < size - 1 ? 1 : 0)] - elev[k - (x > 0 ? 1 : 0)];
      const ey = elev[k + (y < size - 1 ? size : 0)] - elev[k - (y > 0 ? size : 0)];
      // the WGS rule (light from the north-west), with the gain scaled to the
      // pixel size so the relief reads the same at any resolution
      const sh = Math.max(0.6, Math.min(1.3, 1 + (-ex - ey) * size * SHADE_GAIN));
      // ...and the WGS height tint, so the high ground reads as high from across
      // the board and not only where a slope catches the light
      const lift = sh * (1 + (e - 0.5) * 0.7);
      let r = base[0] * lift;
      let g = base[1] * lift;
      let b = base[2] * lift;
      // contours: a darker line wherever the height crosses a tenth
      const band = Math.floor(e * 10);
      const right = Math.floor(elev[k + (x < size - 1 ? 1 : 0)] * 10);
      const below = Math.floor(elev[k + (y < size - 1 ? size : 0)] * 10);
      if (band !== right || band !== below) { r *= 0.8; g *= 0.8; b *= 0.8; }
      const o = k * 4;
      px[o] = r; px[o + 1] = g; px[o + 2] = b; px[o + 3] = 255;
    }
  }
  return px;
}

// ------------------------------------------------------------ the wider world
// One field for every scale, the way WGS keeps a town on the same river at
// every zoom. Octave k has a fixed wavelength in metres and its own slice of
// the noise, so any two views that share an octave agree on it exactly: the
// hillside seen at thirty metres is the same hillside, smoothed, seen at a
// kilometre. A view only sums the octaves it can show -- finer than two pixels
// is invisible and coarser than eight times its span is a flat tilt that the
// ranks remove anyway -- so painting a continent costs what painting a garden
// does.
const WORLD_TOP = 4194304;           // metres: the longest wavelength, ~4,000 km
const WORLD_OCTAVES = 24;            // down to a quarter of a metre

export function worldField(seed) {
  const key = seed + "|world";
  let field = fields.get(key);
  if (field) return field;
  const n = makeNoise(landRng(seed + "|world-ground"));
  const w = makeNoise(landRng(seed + "|world-water"));
  const span = (fine, coarse) => {
    const out = [];
    for (let k = 0; k < WORLD_OCTAVES; k++) {
      const wave = WORLD_TOP / Math.pow(2, k);
      if (wave > coarse * 8 || wave < fine * 2) continue;
      // rougher than plain fbm (gain 0.6 rather than 0.5), so every scale has relief
      out.push({ f: 1 / wave, z: k * 7.31, a: Math.pow(0.6, k) });
    }
    return out;
  };
  field = {
    // height and wetness at (x, y) metres from the nest, for a view whose
    // pixels are `pixel` metres across and whose radius is `radius` metres
    sampler(pixel, radius) {
      const oct = span(pixel, radius);
      let norm = 0;
      for (const o of oct) norm += o.a;
      norm = norm || 1;
      return {
        height(x, y) {
          let s = 0;
          for (const o of oct) s += o.a * n.noise(x * o.f, y * o.f, o.z);
          return s / norm * 0.5 + 0.5;
        },
        wet(x, y) {
          let s = 0;
          for (const o of oct) s += o.a * w.noise(x * o.f, y * o.f, o.z + 3.1);
          return s / norm * 0.5 + 0.5;
        }
      };
    }
  };
  fields.set(key, field);
  return field;
}

// paintLand's twin for a wider view: same light, same contours, but the height
// comes from worldField and the cells are this level's sectors
export function paintWorld(seed, radius, sectors, size, colours, rings, sectorCount) {
  const view = worldField(seed).sampler((radius * 2) / size, radius);
  const px = new Uint8ClampedArray(size * size * 4);
  const elev = new Float32Array(size * size);
  const half = size / 2;
  let lo = Infinity, hi = -Infinity;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const e = view.height(((x - half) / half) * radius, ((y - half) / half) * radius);
      elev[y * size + x] = e;
      if (e < lo) lo = e;
      if (e > hi) hi = e;
    }
  }
  // stretch to the view, so a flat valley still reads as relief
  const range = Math.max(1e-6, hi - lo);
  for (let i = 0; i < elev.length; i++) elev[i] = (elev[i] - lo) / range;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const k = y * size + x;
      const index = cellIndexAt((x - half) / half, (y - half) / half, rings, sectorCount);
      if (index < 0 || !sectors[index]) continue;
      const base = colours[sectors[index].kind] || colours.default || [120, 110, 90];
      const e = elev[k];
      const ex = elev[k + (x < size - 1 ? 1 : 0)] - elev[k - (x > 0 ? 1 : 0)];
      const ey = elev[k + (y < size - 1 ? size : 0)] - elev[k - (y > 0 ? size : 0)];
      const sh = Math.max(0.6, Math.min(1.3, 1 + (-ex - ey) * size * SHADE_GAIN * 0.6));
      const lift = sh * (1 + (e - 0.5) * 0.7);
      let r = base[0] * lift, g = base[1] * lift, b = base[2] * lift;
      const band = Math.floor(e * 10);
      const right = Math.floor(elev[k + (x < size - 1 ? 1 : 0)] * 10);
      const below = Math.floor(elev[k + (y < size - 1 ? size : 0)] * 10);
      if (band !== right || band !== below) { r *= 0.8; g *= 0.8; b *= 0.8; }
      const o = k * 4;
      px[o] = r; px[o + 1] = g; px[o + 2] = b; px[o + 3] = 255;
    }
  }
  return px;
}

// a level's sectors, surveyed on the world field at their centres
export function surveyWorld(cells, seed, radius, rings, sectorCount) {
  const view = worldField(seed).sampler(radius / 40, radius);
  const hs = [], ws = [];
  for (const c of cells) {
    const p = cellCentre(c.ring, c.sector, rings, sectorCount);
    const h = view.height(p.x * radius, p.y * radius);
    hs.push(h);
    ws.push(view.wet(p.x * radius, p.y * radius) - 0.5 * h);
  }
  const hr = ranks(hs), wr = ranks(ws);
  cells.forEach((c, i) => { c.elev = hr[i]; c.wet = wr[i]; });
  return cells;
}
