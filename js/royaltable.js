// The royal table -- what Royal Jelly is for once the lineage is complete.
//
// Every larva gets a little jelly; what she is fed past that decides what she
// becomes. So the jelly goes to the brood, and the player says what the brood is
// raised for. Five lines without an end, one price shared by all of them: a
// level in one makes the next level of every line dearer, which is the choice.
//
// None of the five multiplies all food. Each adds the same step again rather
// than multiplying it, so a line pays less for every level and spreading out is
// as good a plan as going deep. A new matriline clears the table with the rest
// of what jelly bought, so every species is fed afresh.
//
// Imports prestige.js alone, which imports nothing, so anything may read this.
import { PRESTIGE_UPGRADES, prestigeUpgradeOwned } from "./prestige.js";

// exported so the balance sims can try other values; every number is Claude's
export const TABLE = { base: 8, growth: 1.2, haplotype: 0.02 };

export const TABLE_LINES = [
  { id: "egg", name: "Small Appetites", step: 0.08,
    desc: "Brood that wastes nothing. Every egg costs less food." },
  { id: "pace", name: "Quick Brood", step: 0.06,
    desc: "Eggs and larvae develop faster, and the queen lays faster to keep up." },
  { id: "room", name: "Close Quarters", step: 0.06,
    desc: "Sisters who sleep in a heap. The nest holds more ants and more brood." },
  { id: "dig", name: "Broad Shoulders", step: 0.12,
    desc: "Diggers mine more food and cut the shaft faster." },
  { id: "fight", name: "Heavy Heads", step: 0.12,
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

// what the next level costs, whichever line it goes to
export function tableCost(game) {
  return Math.round(TABLE.base * Math.pow(TABLE.growth, tableLevels(game)));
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
  const cost = tableCost(game);
  if (!(game.prestige.royalJelly >= cost)) return false;
  game.prestige.royalJelly = Math.round((game.prestige.royalJelly - cost) * 100) / 100;
  game.prestige.table = Object.assign({}, game.prestige.table, { [id]: tableLevel(game, id) + 1 });
  return true;
}
