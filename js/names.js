// Names for the things that live out there, in the manner of WGS Engine.
//
// Ported in small from WGS Engine's language engine (src/10-lang.js) and its
// named great beasts (src/51-sim-monsters.js). Each run's land seed draws one
// tongue: a sound palette, a shuffled set of consonants and vowels skewed by a
// power law, a few syllable shapes and a spelling. Every named creature on the
// ground is then either a word of that tongue ("Krazhik") or, the way WGS
// names its beasts, a word of the land it walks ("Dustmaw"), and a boss also
// carries an epithet ("the Many-Eyed"). Same seed, same tongue, same names.
//
// Imports only terrain.js, which is a leaf.

import { landRng } from "./terrain.js";

const VOW = "aeiouyøɯɨæəAEIOU";
const isVow = c => VOW.indexOf(c) >= 0;

// The sound palettes that suit something that eats ants, from WGS. C/V are the
// consonants and vowels, L/S/F/N/P the liquids, sibilants, finals, nasals and
// stops a syllable shape can ask for.
const PALETTES = {
  chitinous: { C: "ktxzrʃqv", V: "aiɨ", L: "r", S: "zʃ", F: "kxrz", N: "n", P: "kt",
    structs: ["CVC", "CV", "CVF"], exp: [1.2, 1.7], maxCluster: 2,
    ortho: { "ɨ": ["y", "i"], x: ["x", "kh"], "ʃ": ["sh", "ss"] } },
  draconic: { C: "dkrzθvʃxʒgm", V: "aeiouA", L: "r", S: "zʃ", F: "rkθxz", N: "m", P: "dkg",
    structs: ["CVC", "CV", "CVF", "VC"], exp: [1.3, 1.8], maxCluster: 2,
    ortho: { "θ": ["th"], x: ["kh", "x"], "ʒ": ["zh", "j"], "ʃ": ["sh"] }, long: ["ā", "â"] },
  khazic: { C: "kgdbtrzxmnʃ", V: "auoiU", L: "r", S: "s", F: "rkmndgzx", N: "mn", P: "kgdbt",
    structs: ["CVC", "PLVC", "CVF", "CV", "CVC"], exp: [1.4, 2.0], maxCluster: 3,
    ortho: { x: ["kh", "ch"], "ʃ": ["sh"] }, long: ["û", "uu"] },
  abyssal: { C: "xkzgvʃrqbdm", V: "aouA", L: "r", S: "ʃz", F: "kxzgrʃ", N: "m", P: "kgbd",
    structs: ["CVC", "CVF", "CV", "CVC"], exp: [1.3, 1.9], maxCluster: 2,
    ortho: { x: ["x", "kh"], "ʃ": ["sh", "zh"], q: ["q", "qh"] }, long: ["aa"] },
  feral: { C: "rkgʃʧmtwbh", V: "aou", L: "r", S: "ʃ", F: "rkgʃ", N: "m", P: "kgbt",
    structs: ["CVC", "PLVC", "CV", "CVF"], exp: [1.3, 1.8], maxCluster: 2,
    ortho: { "ʃ": ["sh"], "ʧ": ["ch"] } },
  steppic: { C: "btdkgqsʃzmnlrʧx", V: "aeiouøɯ", L: "lr", S: "sʃ", F: "rlnmqkʃzt", N: "mn", P: "btdkg",
    structs: ["CVC", "CV", "VC", "CVF"], exp: [1.3, 1.8], maxCluster: 2,
    ortho: { "ɯ": ["ı", "y"], "ø": ["ö", "o"], "ʃ": ["sh", "ş"], "ʧ": ["ch", "ç"], q: ["q", "k"], x: ["kh", "x"] } },
  anglic: { C: "θðbdfghklmnprstw", V: "aeiouæ", L: "lr", S: "s", F: "ldnrstkmg", N: "mn", P: "bdfgkpt",
    structs: ["CVC", "CV", "CVL", "STVC", "CVF", "VC"], exp: [1.4, 2.0], maxCluster: 3,
    ortho: { "θ": ["th", "þ"], "ð": ["dh", "th"], "æ": ["ae", "a"] } }
};

// how often each palette is drawn for a run: the hard, clicking ones first
const PALETTE_WEIGHTS = { chitinous: 3, draconic: 3, khazic: 3, abyssal: 2, feral: 3, steppic: 2, anglic: 2 };

const SPELL = { "θ": "th", "ð": "dh", "ʃ": "sh", "ʒ": "zh", "ʧ": "ch", x: "kh", q: "q", "ø": "ö",
  "ɯ": "y", "ɨ": "y", "æ": "ae", "ə": "e", A: "aa", E: "ee", I: "ii", O: "oo", U: "uu" };

// WGS's beast words, keyed here by the run's start habitat (worldmap.js)
const LAND_WORDS = {
  woodland: ["Briar", "Oak", "Thorn", "Bark", "Hollow", "Moss"],
  steppe: ["Wind", "Steppe", "Dust", "Bleak", "Grass"],
  farmland: ["Furrow", "Chaff", "Grass", "Wind", "Dust"],
  hills: ["Crag", "Stone", "Peak", "Thunder", "Flint"],
  scrub: ["Thorn", "Sun", "Dust", "Scrub", "Scorch"],
  river: ["Mire", "Reed", "Fen", "Silt", "Drowned"]
};
const BEAST_NOUNS = ["maw", "fang", "claw", "spine", "horn", "scale", "stalker", "hound",
  "bane", "reaver", "crawler", "jaw", "hide", "tooth"];
// WGS's epithets, for the ones that hold ground
export const EPITHETS = ["the Dread", "the Undying", "the Pale", "the Red", "the Iron-Hided",
  "the Blind", "the Hollow", "the Ravenous", "the Many-Eyed", "the Silent", "the Crowned",
  "the Patient", "the Unmoved"];

function pickWeighted(rng, table) {
  let total = 0;
  for (const k in table) total += table[k];
  let roll = rng() * total;
  for (const k in table) {
    roll -= table[k];
    if (roll <= 0) return k;
  }
  return Object.keys(table)[0];
}

function shuffle(rng, list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ------------------------------------------------------------------ a tongue
function makeTongue(seed) {
  const rng = landRng(seed + "|tongue");
  const key = pickWeighted(rng, PALETTE_WEIGHTS);
  const p = PALETTES[key];
  const cons = shuffle(rng, Array.from(p.C));
  // a long vowel, where the palette has one, sits rare at the end of the list
  const shorts = shuffle(rng, Array.from(p.V).filter(v => !/[AEIOU]/.test(v)));
  const longs = Array.from(p.V).filter(v => /[AEIOU]/.test(v));
  const ortho = Object.assign({}, SPELL);
  for (const k in p.ortho) ortho[k] = p.ortho[k][Math.floor(rng() * p.ortho[k].length)];
  if (p.long) for (const v of longs) ortho[v] = p.long[Math.floor(rng() * p.long.length)];
  const shapes = Math.min(p.structs.length, 2 + Math.floor(rng() * 3));
  const structs = [p.structs[0]].concat(shuffle(rng, p.structs).slice(0, shapes));
  return {
    key, C: cons.join(""), V: shorts.join("") + longs.join(""),
    L: p.L, S: p.S, F: p.F, N: p.N, P: p.P,
    structs, exp: p.exp[0] + rng() * (p.exp[1] - p.exp[0]),
    maxCluster: p.maxCluster, ortho
  };
}

// a phoneme from a set, the first ones far commoner than the last (WGS's power law)
function choose(t, set, rng) {
  const arr = Array.from(set);
  return arr[Math.min(arr.length - 1, Math.floor(Math.pow(rng(), t.exp) * arr.length))];
}

function syllable(t, rng) {
  const st = t.structs[Math.floor(rng() * t.structs.length)];
  let out = "";
  for (const k of st) {
    if (k === "V") out += choose(t, t.V, rng);
    else if ("CLSFNPT".indexOf(k) >= 0) out += choose(t, t[k] || t.C, rng);
    else out += k;
  }
  return out;
}

// WGS's legality test, cut to what a short name needs: no long runs of
// consonants or vowels, no doubled letters, at most one long vowel
function legal(t, ph) {
  if (ph.length > 9) return false;
  let run = 0, vrun = 0, prev = "";
  for (const c of ph) {
    if (isVow(c)) { vrun++; run = 0; if (vrun > 2 || c === prev) return false; }
    else { run++; vrun = 0; if (run > t.maxCluster || c === prev) return false; }
    prev = c;
  }
  if ((ph.match(/[AEIOU]/g) || []).length > 1) return false;
  return /[aeiouyøɯɨæəAEIOU]/.test(ph);
}

function spell(t, ph) {
  let s = "";
  for (const c of ph) s += t.ortho[c] !== undefined ? t.ortho[c] : c;
  return s.replace(/(.)\1\1+/g, "$1$1");
}

function word(t, rng) {
  for (let tries = 0; tries < 60; tries++) {
    const n = rng() < 0.25 ? 1 : 2;
    let ph = "";
    for (let i = 0; i < n; i++) ph += syllable(t, rng);
    if (legal(t, ph) && ph.length >= 4) return spell(t, ph);
  }
  return spell(t, choose(t, t.C, rng) + choose(t, t.V, rng) + choose(t, t.F || t.C, rng));
}

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

const tongues = new Map();
export function tongueFor(seed) {
  const key = String(seed || "");
  let t = tongues.get(key);
  if (!t) {
    t = makeTongue(key);
    if (tongues.size > 16) tongues.clear();
    tongues.set(key, t);
  }
  return t;
}

// The name of the `serial`th named creature of a run. Pure in its arguments,
// so the same run names its creatures the same way every time.
// `habitat` is the start region's id; `boss` adds an epithet.
export function creatureName(seed, serial, habitat, boss) {
  const t = tongueFor(seed);
  const rng = landRng(String(seed || "") + "|name|" + serial);
  const land = LAND_WORDS[habitat];
  let name;
  if (land && rng() < 0.4) {
    name = land[Math.floor(rng() * land.length)] + BEAST_NOUNS[Math.floor(rng() * BEAST_NOUNS.length)];
  } else {
    name = cap(word(t, rng));
  }
  if (boss) name += " " + EPITHETS[Math.floor(rng() * EPITHETS.length)];
  return name;
}

// A seeded stream for anything else that has to be the same every time a run
// is read (the roster in bestiary.js).
export function seededRng(seed) {
  return landRng(seed);
}
