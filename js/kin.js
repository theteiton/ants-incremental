// Kin scent -- what the nests of a supercolony are worth, standing and ended.
//
// Every nest of a real supercolony carries one shared scent, and that is why
// they never fight each other. Here it does two jobs:
//
//   standing   a nest shares part of her home ground with every sister nest,
//              the best of each kind of ground once
//   ended      the crossing, the reset of this layer, ends every nest and both
//              layers below. A daughter who raised enough ants of her own
//              leaves scent behind, and scent buys what the next supercolony
//              starts from
//
// Nothing stands above it, so no reset takes it. Imports supercolony.js alone,
// which imports nothing.
import { nests, raisedHere, SUPER_SPECIES_NEEDED } from "./supercolony.js";

// exported so the balance sims can try other values; every number is Claude's
export const KIN = {
  from: 1000,       // ants a daughter raises herself before she leaves any scent
  power: 0.45,      // and how it grows from there: 10,000 ants leave 2.8
  share: 0.25,      // of a sister's home ground
  species: 0.25,    // more scent for each species finished past the two it asks
  backAt: 500,      // ants for the first daughter back, as many again for each next
  party: 50
};

export const KIN_LINES = [
  { id: "back", name: "Followed Home", base: 4, growth: 2, max: 5,
    desc: "After a crossing your strongest daughters find the new nest, one for each level. Each brings her ground and the traits she was sent with." },
  { id: "ways", name: "Old Ways", base: 4, growth: 1.8, max: 5, step: 3,
    desc: "Every new matriline, and every crossing, begins with the first adaptations of the Royal Lineage already known, three for each level." },
  { id: "home", name: "Shared Ground", base: 3, growth: 2, max: 5, step: 0.15,
    desc: "Nests share more of their home ground with each other." },
  { id: "party", name: "Larger Party", base: 2, growth: 1.6, step: 50,
    desc: "More workers walk out with every daughter. They come from the brood of the whole line, so her mother does not lose them." },
  { id: "gate", name: "One Scent at the Gate", base: 3, growth: 1.8, step: 0.05,
    desc: "Every nest fights harder for each sister nest that stands." },
  { id: "air", name: "Kin in the Air", base: 4, growth: 1.6, step: 0.2,
    desc: "Every flight pays more Royal Jelly, and every new matriline more Haplotype." }
];

const INDEX = {};
for (const line of KIN_LINES) INDEX[line.id] = line;

export function kinLineById(id) {
  return INDEX[id] || null;
}

// tier and been: how far up the lines of this supercolony have come and the ants they
// were. before: it had daughters in a save from before places (sisters.js). gift, lent
// and senders are reckoned while it runs and mean nothing in a save.
const blank = () => ({ scent: 0, total: 0, crossings: 0, levels: {}, coming: [], homes: [],
  tier: 0, been: [], before: false, gift: null, lent: null, senders: 0 });
const tidy = x => Math.round(x * 100) / 100;

// what a save holds, made safe; a save from before scent has none
export function cleanKin(data) {
  const out = blank();
  if (!data || typeof data !== "object") return out;
  const num = x => (Number.isFinite(x) && x > 0 ? x : 0);
  out.scent = num(data.scent);
  out.total = Math.max(out.scent, num(data.total));
  out.crossings = Math.floor(num(data.crossings));
  for (const line of KIN_LINES) {
    const n = Math.min(line.max || Infinity, Math.floor(num(data.levels && data.levels[line.id])));
    if (n) out.levels[line.id] = n;
  }
  if (Array.isArray(data.coming)) {
    out.coming = data.coming.filter(c => c && typeof c.area === "string" && num(c.ring))
      .slice(0, 64).map(c => ({ area: c.area, ring: Math.floor(c.ring),
        traits: Array.isArray(c.traits) ? c.traits.filter(t => typeof t === "string") : [],
        kind: typeof c.kind === "string" ? c.kind : null }));
  }
  out.tier = Math.floor(num(data.tier));
  if (Array.isArray(data.been)) out.been = [...new Set(data.been.filter(id => typeof id === "string"))];
  out.before = data.before === true;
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

// what a flight's jelly and a matriline's Haplotype are multiplied by
export function kinPay(game) {
  return 1 + INDEX.air.step * kinLevel(game, "air");
}

// how many of the lineage's first adaptations a new line already knows
export function kinWays(game) {
  return INDEX.ways.step * kinLevel(game, "ways");
}

// What her sisters bring to the nest being played (sisters.js reckons it), never into
// a trial.
export function sisterGift(game, kind) {
  const gift = game.kin && game.kin.gift;
  return gift && game.seat && game.seat.no === gift.no && !game.challenge ? gift[kind] || 0 : 0;
}

// ------------------------------------------------------------- when they end

// Every daughter, what she has raised herself and what she would leave. A second
// daughter on the same kind of ground leaves half, a third a third: what pays is
// a supercolony spread over different ground, not one kind of nest many times.
export function scentReport(game) {
  const list = [game].concat(nests(game)).filter(n => n.seat && n.seat.no > 1).map(n => {
    const raised = raisedHere(n);
    return { no: n.seat.no, area: n.seat.area, ring: n.seat.ring, traits: n.traits || [], kind: n.seat.kind || null, raised,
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

const finished = game => ((game.matriline && game.matriline.finished) || []).length;

// The crossing ends the matrilines too, so what they reached is paid for in it.
export function speciesShare(game) {
  return 1 + KIN.species * Math.max(0, finished(game) - SUPER_SPECIES_NEEDED);
}

export function scentEarned(game) {
  return Math.round(scentReport(game).reduce((n, d) => n + d.scent, 0) * speciesShare(game) * 10) / 10;
}

// Two species finished in THIS supercolony, every time, and a daughter with
// something to leave. Never out of a trial.
export function crossingReady(game) {
  return !game.challenge && finished(game) >= SUPER_SPECIES_NEEDED && scentEarned(game) > 0;
}

// Called once as the crossing begins, while the nests still stand. Returns how
// many daughters there were and what they left.
export function endKin(game) {
  if (!game.kin) game.kin = blank();
  const kin = game.kin;
  const report = scentReport(game);
  const earned = scentEarned(game);
  kin.scent = tidy(kin.scent + earned);
  kin.total = tidy(kin.total + earned);
  kin.crossings = (kin.crossings || 0) + 1;
  // the strongest follow, however young; those who had not found this nest yet
  // keep looking for the next
  kin.coming = report.filter(d => d.area).map(d => ({ area: d.area, ring: d.ring, traits: d.traits.slice(), kind: d.kind }))
    .concat(kin.coming).slice(0, kinLevel(game, "back"));
  kin.homes = [];
  return { nests: report.length, earned };
}
