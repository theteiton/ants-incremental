// The unique buildings: one for each colony trial, opened by clearing it once.
//
// A unique building is put up once in a nest and then has two or three parts of
// its own, each raised in levels. How far a part can go is what the line learned
// in the trial: three levels for every level of it cleared. Every level costs
// twice the last, as with any building (buildings.js).
//
// A leaf over the trials: game.dig.halls[id] = { part: level } once it stands.
// The sums are read through boosts.js.

import { bestTrialLevel } from "./challenges.js";
import { PRICE_STEP } from "./buildings.js";

export const LEVELS_PER_CLEAR = 3;
const pct = x => (Math.round(x * 1000) / 10) + "%";
const less = x => pct(1 - 1 / (1 + x));

// `cost` puts it up; a part's first level costs `part`. `each` is one level.
export const HALLS = {
  cistern: { trial: "drought", of: "Drought", name: "Deep Cistern", cost: 2e8, part: 6e7,
    text: "Water kept from the wet months, far below where the drought reaches.",
    parts: {
      well: { name: "Well shaft", pays: "food", each: 0.02, say: x => "all food +" + pct(x) },
      sluice: { name: "Sluice", pays: "mine", each: 0.04, say: x => "mining +" + pct(x) } } },
  infirmary: { trial: "blight", of: "The Blight", name: "Infirmary", cost: 1.2e8, part: 4e7,
    text: "The wounded are licked clean here, by workers who have seen worse.",
    parts: {
      beds: { name: "Moss beds", pays: "shield", each: 0.08, say: x => "a won fight costs " + less(x) + " fewer soldiers" },
      bath: { name: "Acid bath", pays: "heal", each: 0.2, say: x => "wounded heroes stand again " + less(x) + " sooner" } } },
  captives: { trial: "dulosis", of: "The Slave-Maker", name: "Captives' Quarter", cost: 1.6e8, part: 5e7,
    text: "Brood carried home from beaten nests wakes up here and thinks it was born here.",
    parts: {
      cells: { name: "Foreign brood", pays: "captives", each: 0.001, say: x => "every won battle brings home workers, " + pct(x) + " of the colony, as far as there is room" },
      tribute: { name: "Tribute store", pays: "spoils", each: 0.03, say: x => "spoils of battle +" + pct(x) } } },
  jars: { trial: "repletes", of: "The Living Jars", name: "Living Larder", cost: 1.6e8, part: 5e7,
    text: "Rows of workers hang from the ceiling, round as grapes and full of honey.",
    parts: {
      rows: { name: "Hanging rows", pays: "offline", each: 0.5, say: x => "the colony works " + (Math.round(x * 10) / 10) + " hours longer while you are away" },
      tap: { name: "Honey tap", pays: "rally", each: 0.03, say: x => "rallied foragers bring " + pct(x) + " more" } } },
  stone: { trial: "sealed", of: "Sealed Nest", name: "Stone Halls", cost: 2.4e8, part: 8e7,
    text: "Rooms cut where the soil is hard as stone. They need no props, so they can be wide.",
    parts: {
      pillars: { name: "Pillars", pays: "gallery", each: 0.02, say: x => "galleries hold " + pct(x) + " more" },
      keystone: { name: "Keystone", pays: "build", each: 0.03, say: x => "buildings cost " + less(x) + " less" } } },
  vault: { trial: "barren", of: "Cold Brood", name: "Warm Vault", cost: 2e8, part: 6e7,
    text: "Rotting leaves behind the walls keep it warm the whole year.",
    parts: {
      hearth: { name: "Leaf hearth", pays: "hatch", each: 0.04, say: x => "eggs develop " + pct(x) + " faster" },
      cribs: { name: "Cribs", pays: "brood", each: 0.03, say: x => "brood places +" + pct(x) } } },
  bastion: { trial: "siege", of: "Endless Siege", name: "Bastion", cost: 2.4e8, part: 8e7,
    text: "A gate within the gate, narrow enough for one attacker at a time.",
    parts: {
      wall: { name: "Wall", pays: "gate", each: 0.04, say: x => "strength at the gate +" + pct(x) },
      sally: { name: "Sally port", pays: "field", each: 0.03, say: x => "columns away from the nest fight " + pct(x) + " harder" },
      yard: { name: "Drill yard", pays: "learn", each: 0.05, say: x => "mutants and heroes learn " + pct(x) + " faster" } } },
  habit: { trial: "sterile", of: "Nothing Learned", name: "Hall of Habits", cost: 1.2e8, part: 4e7,
    text: "Every worker walks through it on the way out, and does what the one before her did.",
    parts: {
      trails: { name: "Worn trails", pays: "upgrades", each: 0.05, say: x => "upgrades cost " + less(x) + " less food" },
      rhythm: { name: "Digging rhythm", pays: "dig", each: 0.04, say: x => "the shaft goes down " + pct(x) + " faster" } } },
  founders: { trial: "callow", of: "Founders Only", name: "Founders' Hall", cost: 2e8, part: 6e7,
    text: "The first queen's first daughters lie here. The brood is carried past them once.",
    parts: {
      line: { name: "Old blood", pays: "birth", each: 0.05, say: x => "mutants hatch after " + less(x) + " fewer eggs" },
      tales: { name: "Old scents", pays: "learn", each: 0.05, say: x => "mutants and heroes learn " + pct(x) + " faster" } } }
};
export const HALL_IDS = Object.keys(HALLS);

function halls(game) { return (game.dig && game.dig.halls) || {}; }
export function hallOpen(game, id) { return !!HALLS[id] && bestTrialLevel(game, HALLS[id].trial) > 0; }
export function hallBuilt(game, id) { return !!halls(game)[id]; }
export function partLevel(game, id, part) { const h = halls(game)[id]; return (h && h[part]) || 0; }
export function partTop(game, id) { return LEVELS_PER_CLEAR * bestTrialLevel(game, HALLS[id].trial); }
export function anyHallOpen(game) { return HALL_IDS.some(id => hallOpen(game, id)); }

// before what makes buildings cheaper (dig.js hallPrice)
export function hallBase(game, id, part) {
  return part ? HALLS[id].part * Math.pow(PRICE_STEP, partLevel(game, id, part)) : HALLS[id].cost;
}

// puts the hall up, or raises one of its parts; the price is the caller's
export function raiseHall(game, id, part) {
  const d = game.dig;
  d.halls = Object.assign({}, d.halls);
  if (!part) { if (d.halls[id]) return false; d.halls[id] = {}; return true; }
  if (!d.halls[id] || !HALLS[id].parts[part] || partLevel(game, id, part) >= partTop(game, id)) return false;
  d.halls[id] = Object.assign({}, d.halls[id], { [part]: partLevel(game, id, part) + 1 });
  return true;
}

const kept = new WeakMap();
export function hallSum(game, pays) {
  const all = game.dig && game.dig.halls;
  if (!all) return 0;
  let out = kept.get(all);
  if (!out) {
    out = {};
    for (const id in all) for (const part in all[id]) {
      const p = HALLS[id] && HALLS[id].parts[part];
      if (p) out[p.pays] = (out[p.pays] || 0) + p.each * all[id][part];
    }
    kept.set(all, out);
  }
  return out[pays] || 0;
}

// a save's halls made safe
export function cleanHalls(halls) {
  const out = {};
  if (halls && typeof halls === "object") for (const id of HALL_IDS) {
    if (!halls[id] || typeof halls[id] !== "object") continue;
    out[id] = {};
    for (const part in HALLS[id].parts) { const n = Math.floor(+halls[id][part] || 0); if (n > 0) out[id][part] = Math.min(60, n); }
  }
  return out;
}
