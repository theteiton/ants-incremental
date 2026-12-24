// The combat map drawn as an atlas: paper, contour lines, open water, and the
// ring-and-sector board cut into regions whose borders wander with the land.
//
// The regions themselves come from regions.js; this file only paints them.
// Everything here is pure: RGBA bytes and plain arrays, no DOM, so it can be
// measured from node.

import { REGION_WATER } from "./regions.js";

const WATER = REGION_WATER;
const COAST = 0.012;
const CONTOURS = 10;

const PAPER = [236, 224, 196];
const SEA = [174, 199, 204];
const SEA_DEEP = [150, 182, 192];
const COAST_LINE = [92, 128, 140];
const CONTOUR = [150, 120, 84];
const BORDER = [112, 82, 60];
const FOG = [222, 210, 182];
const HELD = [86, 150, 66];
const HELD_LINE = [52, 112, 44];
const RIVAL = [198, 72, 52];
const FOE = [122, 74, 146];
const PICK = [56, 40, 28];

// the same inks as CSS colours, for what is drawn over the paper
const css = c => "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
export const ATLAS_INK = { ink: css(PICK), held: css(HELD_LINE), rival: css(RIVAL), foe: css([96, 48, 124]), paper: css(PAPER),
  water: css(COAST_LINE) };

// a creature's mark by how hard it would be to march on (hunt.js DANGER):
// hollow paper, amber, the rival red, and a dried-blood red
export const DANGER_INK = { easy: css(PAPER), fair: css([222, 158, 48]), hard: css(RIVAL),
  deadly: css([122, 30, 24]), unknown: css([150, 140, 125]) };

function mix(c, to, t) {
  c[0] += (to[0] - c[0]) * t;
  c[1] += (to[1] - c[1]) * t;
  c[2] += (to[2] - c[2]) * t;
}

// cheap, fixed grain so the paper is not flat colour
function grain(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) & 255) / 255 - 0.5;
}

// The paper itself: tinted by each region's ground, contoured, with water in
// the lowest ground. `elev` is regions.js's sampleHeight for the same view;
// `tint(label)` gives an [r, g, b] for a region or null for plain paper.
export function paintAtlas(regions, elev, tint) {
  const { labels, size } = regions;
  const out = new Uint8ClampedArray(size * size * 4);
  const c = [0, 0, 0];
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const k = py * size + px;
      const e = elev[k];
      const right = elev[k + (px < size - 1 ? 1 : 0)];
      const below = elev[k + (py < size - 1 ? size : 0)];
      if (e < WATER) {
        const deep = Math.min(1, (WATER - e) / WATER);
        c[0] = SEA[0]; c[1] = SEA[1]; c[2] = SEA[2];
        mix(c, SEA_DEEP, deep);
        // ripple lines along the shore
        const ripple = Math.floor((WATER - e) * 90);
        if (ripple === 1 && Math.floor((WATER - right) * 90) !== 1) mix(c, COAST_LINE, 0.35);
      } else {
        c[0] = PAPER[0]; c[1] = PAPER[1]; c[2] = PAPER[2];
        const t = tint(labels[k]);
        if (t) mix(c, t, 0.32);
        // a soft lift on the high ground and the WGS light from the north-west
        const sh = Math.max(0.9, Math.min(1.08, 1 + (-(right - e) - (below - e)) * size * 0.012));
        c[0] *= sh * (0.97 + e * 0.05); c[1] *= sh * (0.97 + e * 0.05); c[2] *= sh * (0.97 + e * 0.04);
        if (Math.floor(e * CONTOURS) !== Math.floor(right * CONTOURS) ||
            Math.floor(e * CONTOURS) !== Math.floor(below * CONTOURS)) mix(c, CONTOUR, 0.42);
        if (e < WATER + COAST) mix(c, COAST_LINE, 0.55);
      }
      const g = grain(px, py) * 7;
      const o = k * 4;
      out[o] = c[0] + g; out[o + 1] = c[1] + g; out[o + 2] = c[2] + g; out[o + 3] = 255;
    }
  }
  return out;
}

// What the colony knows and holds, laid over the paper. `state[i]` for each
// cell is one of "held", "rival", "foe", "open" or "fog"; `pick` is a cell to ring.
// The nest counts as held, so the colony's border closes around it.
export function composeAtlas(regions, paper, state, pick, beyond) {
  const { labels, size } = regions;
  const out = new Uint8ClampedArray(paper);
  const kind = label => label === -1 ? "held" : label === -2 ? (beyond || "fog") : (state[label] || "open");
  const c = [0, 0, 0];
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const k = py * size + px;
      const o = k * 4;
      const label = labels[k];
      const s = kind(label);
      c[0] = out[o]; c[1] = out[o + 1]; c[2] = out[o + 2];
      if (s === "fog") {
        mix(c, FOG, 0.72 + grain(px >> 3, py >> 3) * 0.12);
      } else if (s === "held") {
        mix(c, HELD, 0.2);
      } else if (s === "rival") {
        mix(c, RIVAL, 0.2);
      } else if (s === "foe") {
        mix(c, FOE, 0.3);
      }
      // borders: where the region changes to the right or below
      const rl = px < size - 1 ? labels[k + 1] : label;
      const bl = py < size - 1 ? labels[k + size] : label;
      const edge = rl !== label || bl !== label;
      if (edge && s !== "fog" && label !== -2 && rl !== -2 && bl !== -2) mix(c, BORDER, 0.55);
      // the colony's border, two pixels thick, wherever held meets not held
      const heldHere = s === "held";
      let heldEdge = false;
      for (let d = 1; d <= 2 && !heldEdge; d++) {
        for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) {
          const nx = px + dx, ny = py + dy;
          if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue;
          const other = kind(labels[ny * size + nx]) === "held";
          if (other !== heldHere) { heldEdge = true; break; }
        }
      }
      if (heldEdge && heldHere) { c[0] = HELD_LINE[0]; c[1] = HELD_LINE[1]; c[2] = HELD_LINE[2]; }
      // the picked region, ringed in ink
      if (pick >= 0 && label === pick) {
        let rim = false;
        for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) {
          const nx = px + dx, ny = py + dy;
          if (nx < 0 || ny < 0 || nx >= size || ny >= size || labels[ny * size + nx] !== pick) { rim = true; break; }
        }
        if (rim) { c[0] = PICK[0]; c[1] = PICK[1]; c[2] = PICK[2]; }
      }
      out[o] = c[0]; out[o + 1] = c[1]; out[o + 2] = c[2];
    }
  }
  return out;
}

// metres as a scale bar would print them
export function scaleWord(metres) {
  if (metres >= 1000) return (Math.round(metres / 100) / 10).toLocaleString("en") + " km";
  if (metres >= 1) return Math.round(metres) + " m";
  return Math.round(metres * 100) + " cm";
}
