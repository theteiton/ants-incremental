// Kin scent -- what the nests of a supercolony are worth, standing and ended.
//
// Every nest of a real supercolony carries one shared scent, and that is why
// they never fight each other. Here it does two jobs:
//
//   standing   a nest shares part of her home ground with every sister nest,
//              the best of each kind of ground once
//   ended      every reset is total and ends every nest. A daughter who raised
//              enough ants of her own leaves scent behind, and scent buys what
//              the next supercolony starts from
//
// It belongs to the line, not to a nest, so no reset takes it. Imports
// supercolony.js alone, which imports nothing.
import { nests, raisedHere } from "./supercolony.js";

// exported so the balance sims can try other values; every number is Claude's
export const KIN = {
  from: 1000,       // ants a daughter raises herself before she leaves any scent
  power: 0.6,       // and how it grows from there: 5,000 ants leave 2.6
  share: 0.25,      // of a sister's home ground
  backAt: 500,      // ants for the first daughter back, as many again for each next
  party: 50
};

export const KIN_LINES = [
  { id: "back", name: "Followed Home", base: 4, growth: 2, max: 5,
    desc: "After a reset your strongest daughters find the new nest, one for each level. Each brings her ground and the traits she was sent with." },
  { id: "home", name: "Shared Ground", base: 3, growth: 2, max: 5, step: 0.15,
    desc: "Nests share more of their home ground with each other." },
  { id: "party", name: "Larger Party", base: 2, growth: 1.6, step: 50,
    desc: "More workers walk out with every daughter. They come from the brood of the whole line, so her mother does not lose them." },
  { id: "gate", name: "One Scent at the Gate", base: 3, growth: 1.8, step: 0.05,
    desc: "Every nest fights harder for each sister nest that stands." },
  { id: "air", name: "Kin in the Air", base: 5, growth: 1.6, step: 0.1,
    desc: "Daughter nests pay more Royal Jelly when the line takes a flight." }
];

const INDEX = {};
for (const line of KIN_LINES) INDEX[line.id] = line;

export function kinLineById(id) {
  return INDEX[id] || null;
}

const blank = () => ({ scent: 0, total: 0, levels: {}, coming: [], homes: [] });
const tidy = x => Math.round(x * 100) / 100;

// what a save holds, made safe; a save from before scent has none
export function cleanKin(data) {
  const out = blank();
  if (!data || typeof data !== "object") return out;
  const num = x => (Number.isFinite(x) && x > 0 ? x : 0);
  out.scent = num(data.scent);
  out.total = Math.max(out.scent, num(data.total));
  for (const line of KIN_LINES) {
    const n = Math.min(line.max || Infinity, Math.floor(num(data.levels && data.levels[line.id])));
    if (n) out.levels[line.id] = n;
  }
  if (Array.isArray(data.coming)) {
    out.coming = data.coming.filter(c => c && typeof c.area === "string" && num(c.ring))
      .slice(0, 64).map(c => ({ area: c.area, ring: Math.floor(c.ring),
        traits: Array.isArray(c.traits) ? c.traits.filter(t => typeof t === "string") : [] }));
  }
  return out;
}

export function kinLevel(game, id) {
  return (game.kin && game.kin.levels && game.kin.levels[id]) || 0;
}

export function kinMaxed(game, id) {
  return !!INDEX[id].max && kinLevel(game, id) >= INDEX[id].max;
}

export function kinCost(game, id) {
  return Math.round(INDEX[id].base * Math.pow(INDEX[id].growth, kinLevel(game, id)));
}

export function buyKin(game, id) {
  if (!INDEX[id] || !game.kin || kinMaxed(game, id)) return false;
  const cost = kinCost(game, id);
  if (!(game.kin.scent >= cost)) return false;
  game.kin.scent = tidy(game.kin.scent - cost);
  game.kin.levels = Object.assign({}, game.kin.levels, { [id]: kinLevel(game, id) + 1 });
  return true;
}

// ------------------------------------------------------------ while they stand

// Kept on the line because a nest running in the background cannot see the one
// being played; refreshed whenever the set of nests can have changed.
export function noteHomes(game) {
  if (!game.kin) game.kin = blank();
  const list = nests(game);
  game.kin.homes = list.length
    ? [game].concat(list).filter(n => n.seat && n.seat.area)
      .map(n => ({ no: n.seat.no, area: n.seat.area, ring: n.seat.ring }))
    : [];
}

export function homeShareAt(level) {
  return KIN.share + INDEX.home.step * level;
}

// The sisters' home ground this nest has a share in: the best of each kind,
// never her own nest's.
export function sisterHomes(game) {
  const homes = (game.kin && game.kin.homes) || [];
  if (!homes.length || !game.seat) return [];
  const best = {};
  for (const h of homes) {
    if (h.no === game.seat.no) continue;
    if (!best[h.area] || h.ring > best[h.area].ring) best[h.area] = h;
  }
  return Object.values(best);
}

export function homeShare(game) {
  return homeShareAt(kinLevel(game, "home"));
}

export function kinCombat(game) {
  const level = kinLevel(game, "gate");
  if (!level || !game.seat || game.challenge) return 1;
  return 1 + INDEX.gate.step * level * nests(game).length;
}

export function kinParty(game) {
  return INDEX.party.step * kinLevel(game, "party");
}

// what a daughter nest's jelly is multiplied by at a flight
export function kinJelly(game) {
  return 1 + INDEX.air.step * kinLevel(game, "air");
}

// ------------------------------------------------------------- when they end

// Every daughter, what she has raised herself and what she would leave. A second
// daughter on the same kind of ground leaves half, a third a third: what pays is
// a supercolony spread over different ground, not one kind of nest many times.
export function scentReport(game) {
  const list = [game].concat(nests(game)).filter(n => n.seat && n.seat.no > 1).map(n => {
    const raised = raisedHere(n);
    return { no: n.seat.no, area: n.seat.area, ring: n.seat.ring, traits: n.traits || [], raised,
      scent: raised >= KIN.from ? Math.pow(raised / KIN.from, KIN.power) : 0 };
  }).sort((a, b) => b.raised - a.raised || a.no - b.no);
  const seen = {};
  for (const d of list) {
    if (!d.scent) continue;
    seen[d.area] = (seen[d.area] || 0) + 1;
    d.scent = Math.round(d.scent / seen[d.area] * 10) / 10;
  }
  return list;
}

export function scentEarned(game) {
  return Math.round(scentReport(game).reduce((n, d) => n + d.scent, 0) * 10) / 10;
}

// Called once as a reset begins, while the nests still stand. Returns how many
// of them left scent and how much.
export function endKin(game) {
  if (!game.kin) game.kin = blank();
  const kin = game.kin;
  const report = scentReport(game);
  const earned = scentEarned(game);
  kin.scent = tidy(kin.scent + earned);
  kin.total = tidy(kin.total + earned);
  // the strongest follow, however young, or a line that flies often would lose
  // them; those who had not found this nest yet keep looking for the next
  kin.coming = report.filter(d => d.area).map(d => ({ area: d.area, ring: d.ring, traits: d.traits.slice() }))
    .concat(kin.coming).slice(0, kinLevel(game, "back"));
  kin.homes = [];
  return { nests: report.length, earned };
}
