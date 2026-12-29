// The royal table -- what Royal Jelly is for once the lineage is complete.
//
// Every larva gets a little jelly; what she is fed past that decides what she
// becomes. So the jelly goes to the brood, and the player says what the brood is
// raised for. Five lines without an end. Each of the three results of a flight
// (score.js) pays its own kind of jelly and each kind feeds its own lines: Brood
// Jelly the three that make a colony large, on one price they share, Battle
// Jelly the one for strength and Store Jelly the one for diggers and builders.
// Plain Royal Jelly, from before there were kinds or kept through a matriline,
// fits any line.
//
// None of the five multiplies all food. Each adds the same step again rather
// than multiplying it, so a line pays less for every level and spreading out is
// as good a plan as going deep. A new matriline clears the table with the rest
// of what jelly bought, so every species is fed afresh.
//
// Imports prestige.js alone, which imports nothing, so anything may read this.
import { PRESTIGE_UPGRADES, prestigeUpgradeOwned } from "./prestige.js";

// exported so the balance sims can try other values; every number is Claude's
export const TABLE = { haplotype: 0.015,
  kinds: { brood: { base: 8, growth: 1.2 }, battle: { base: 10, growth: 1.6 }, store: { base: 8, growth: 1.6 } } };

export const JELLY_KINDS = [
  { id: "brood", name: "Brood Jelly", from: "Size" },
  { id: "battle", name: "Battle Jelly", from: "Strength" },
  { id: "store", name: "Store Jelly", from: "Stores" }
];

export const TABLE_LINES = [
  { id: "egg", kind: "brood", name: "Small Appetites", step: 0.08,
    desc: "Brood that wastes nothing. Every egg costs less food." },
  { id: "pace", kind: "brood", name: "Quick Brood", step: 0.06,
    desc: "Eggs and larvae develop faster, and the queen lays faster to keep up." },
  { id: "room", kind: "brood", name: "Close Quarters", step: 0.06,
    desc: "Sisters who sleep in a heap. The nest holds more ants and more brood." },
  { id: "dig", kind: "store", name: "Broad Shoulders", step: 0.12,
    desc: "Diggers mine more food and cut the shaft faster, and every building costs less." },
  { id: "fight", kind: "battle", name: "Heavy Heads", step: 0.12,
    desc: "Bigger jaws on every ant. The whole colony fights harder." }
];

const INDEX = {};
for (const line of TABLE_LINES) INDEX[line.id] = line;

export function tableLineById(id) {
  return INDEX[id] || null;
}

export function cleanTable(data) {
  const out = {};
  if (!data || typeof data !== "object") return out;
  for (const line of TABLE_LINES) {
    const n = Math.floor(data[line.id]);
    if (n > 0 && Number.isFinite(n)) out[line.id] = n;
  }
  return out;
}

export function tableLevel(game, id) {
  const table = game.prestige && game.prestige.table;
  return (table && table[id]) || 0;
}

export function tableLevels(game) {
  let total = 0;
  for (const line of TABLE_LINES) total += tableLevel(game, line.id);
  return total;
}

export function tableOpen(game) {
  return PRESTIGE_UPGRADES.every(u => prestigeUpgradeOwned(game, u));
}

// ------------------------------------------------------------ the three kinds

export function blankKinds() {
  return { brood: 0, battle: 0, store: 0 };
}

export function cleanKinds(data) {
  const out = blankKinds();
  for (const key in out) if (data && Number.isFinite(data[key]) && data[key] > 0) out[key] = data[key];
  return out;
}

export function kindInHand(game, kind) {
  const kinds = game.prestige && game.prestige.kinds;
  return (kinds && kinds[kind]) || 0;
}

// everything in hand, plain jelly and the three kinds
export function jellyInHand(game) {
  return JELLY_KINDS.reduce((n, k) => n + kindInHand(game, k.id), (game.prestige && game.prestige.royalJelly) || 0);
}

// what there is to pay a line with: its own kind, and plain jelly after that
export function tablePurse(game, id) {
  return tidy(kindInHand(game, INDEX[id].kind) + ((game.prestige && game.prestige.royalJelly) || 0));
}

const tidy = n => Math.round(n * 100) / 100;

// What the next level of this line costs. Lines fed with the same kind share
// one price, and a level in one makes the next of all of them dearer.
export function tableCost(game, id) {
  const kind = INDEX[id].kind;
  let levels = 0;
  for (const line of TABLE_LINES) if (line.kind === kind) levels += tableLevel(game, line.id);
  return Math.round(TABLE.kinds[kind].base * Math.pow(TABLE.kinds[kind].growth, levels));
}

export function tableMultAt(id, level) {
  return 1 + INDEX[id].step * level;
}

// A trial leaves behind everything jelly bought that makes the colony stronger,
// the table with it (prestige.js suppressed()).
export function tableMult(game, id) {
  return game.challenge ? 1 : tableMultAt(id, tableLevel(game, id));
}

// what a finished table adds to the Haplotype of the matriline that clears it
export function tableHaplotype(game) {
  return 1 + TABLE.haplotype * tableLevels(game);
}

export function feedTable(game, id) {
  if (!INDEX[id] || !tableOpen(game)) return false;
  const cost = tableCost(game, id);
  if (!(tablePurse(game, id) >= cost)) return false;
  const kind = INDEX[id].kind;
  const own = Math.min(cost, kindInHand(game, kind));
  game.prestige.kinds = Object.assign(cleanKinds(game.prestige.kinds), { [kind]: tidy(kindInHand(game, kind) - own) });
  game.prestige.royalJelly = tidy(Math.max(0, game.prestige.royalJelly - (cost - own)));
  game.prestige.table = Object.assign({}, game.prestige.table, { [id]: tableLevel(game, id) + 1 });
  return true;
}
