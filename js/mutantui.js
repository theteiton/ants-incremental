// The mutants' own window on the Ants tab: who they are, what each one gives,
// how far she is from her next level, and the pool their traits come from.
//
// It reads mutants.js and writes only through game.js.

import { fmt, fmtTime } from "./panels.js";
import { isUnlocked } from "./ants.js";
import { rankUp, rankUpEveryone } from "./game.js";
import { spriteFor } from "./sprites.js";
import { hers } from "./words.js";
import { traitShown } from "./reveal.js";
import { HERO_BODY, KINDS, KIND_IDS, RANKS, TOP_LEVEL, TRAITS, TRAIT_IDS, ageOf, expNeed, flightMult, isHero, kindMutants,
  mutantName, mutantsOf, mutantSum, rankCost, rankWaits, rankWins, threshold, traitOpen, traitWorth, waited,
  wounded, worthOf } from "./mutants.js";

const ORDER = ["soldier"].concat(KIND_IDS.filter(k => k !== "soldier"));
const groups = {};
const pool = {};
let redraw = () => {};

function make(tag, cls, parent) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (parent) parent.appendChild(n);
  return n;
}
const el = id => document.getElementById(id);
function setHidden(n, on) { if (n.hidden !== !!on) n.hidden = !!on; }
function put(n, text) { if (n.textContent !== text) n.textContent = text; }
// the words of the colony being played; a trait keeps its own name
const say = (n, text) => put(n, hers(text));

export function buildMutants(render) {
  redraw = render;
  const list = el("mutantKinds");
  for (const kind of ORDER) {
    const box = make("details", "mutant-kind", list);
    box.open = kind === "soldier" || kind === "forager";
    const head = make("summary", "", box);
    const name = make("b", "", head);
    const line = make("span", "dim", head);
    const cards = make("div", "mutant-cards", box);
    const about = make("p", "dim", box);
    groups[kind] = { box, name, line, cards, about, rows: [] };
  }
  const traits = el("traitPool");
  for (const id of TRAIT_IDS) {
    const row = make("li", "", traits);
    pool[id] = { name: make("b", "", row), text: make("span", "", row), row };
  }
  el("rankAll").onclick = () => { rankUpEveryone(); redraw(); };
}

function card(kind) {
  const g = groups[kind];
  const box = make("section", "mutant-card", g.cards);
  const art = make("div", "mutant-art", box);
  art.appendChild(spriteFor(kind, 2));
  const body = make("div", "mutant-body", box);
  const head = make("div", "mutant-head", body);
  const row = { box, name: make("b", "", head), rank: make("span", "", head), traits: make("p", "", body),
    bar: make("i", "", make("div", "mutant-bar", body)), line: make("p", "dim", body), button: make("button", "", body) };
  row.button.onclick = () => { if (row.m) { rankUp(row.m); redraw(); } };
  return row;
}

export function traitLine(game, m) {
  const arm = isHero(m) ? "Fights like " + fmt(HERO_BODY * worthOf(m)) + " soldiers. " : "";
  return arm + m.t.map(id => TRAITS[id].name + ": " + TRAITS[id].say(traitWorth(game, m, id)) + ".").join(" ");
}

function stands(game, m) {
  if (wounded(game, m)) return "Wounded. On her feet again in " + fmtTime(m.w - game.stats.playtime) + ".";
  const wins = isHero(m) ? fmt(m.won || 0) + (m.won === 1 ? " battle won" : " battles won") + (m.part ? ", " + Math.round(100 * m.part) + "% of the last" : "") : fmtTime(ageOf(game, m)) + " old";
  const waits = rankWaits(m);
  if (waits === "top" && m.l >= TOP_LEVEL) return "Fully grown · " + wins;
  if (waits === "wins") return "Needs " + fmt(rankWins(m)) + " battles won for the next rank, " + fmt(m.won || 0) + " so far";
  if (m.l >= TOP_LEVEL) return "Ready for the next rank · " + wins;
  return Math.floor(100 * m.x / expNeed(m)) + "% to level " + (m.l + 1) + " · " + wins;
}

function renderCard(game, row, m) {
  row.m = m;
  put(row.name, mutantName(game, m));
  put(row.rank, RANKS[m.r].name + ", level " + m.l);
  if (row.r !== m.r) { row.r = m.r; row.box.dataset.rank = String(m.r); }
  say(row.traits, traitLine(game, m));
  const w = Math.min(100, Math.floor(100 * m.x / expNeed(m))) + "%";
  if (row.w !== w) { row.w = w; row.bar.style.width = w; }
  put(row.line, stands(game, m));
  const ready = !rankWaits(m);
  if (row.button.hidden !== !ready) row.button.hidden = !ready;
  if (ready) {
    put(row.button, "Raise to " + RANKS[m.r + 1].name + " · " + fmt(rankCost(m)) + " protein");
    const off = !(game.protein >= rankCost(m));
    if (row.button.disabled !== off) row.button.disabled = off;
  }
}

const TOTALS = ["food", "protein", "rally", "hatch", "larva", "brood", "build", "gallery", "shape", "mine", "finds", "dig",
  "march", "field", "army", "shield", "spoils"];
function together(game) {
  const parts = [];
  for (const pays of TOTALS) {
    const x = mutantSum(game, pays);
    if (x > 0) parts.push(TRAITS[TRAIT_IDS.find(id => TRAITS[id].pays === pays)].say(x).split(", and")[0]);
  }
  return parts.join("; ");
}

export function renderMutants(game) {
  const all = mutantsOf(game);
  const show = all.length > 0;
  setHidden(el("mutantBox"), !show);
  if (!show) return;
  const sum = together(game);
  say(el("mutantIntro"), "Any egg can hatch an ant with a trait of her own. She is not counted with her kind." +
    (sum ? " Together they give: " + sum + "." : ""));
  const ready = all.filter(m => !rankWaits(m) && game.protein >= rankCost(m)).length;
  setHidden(el("rankAll"), ready < 2);
  put(el("rankAll"), "Raise everyone who is ready (" + fmt(ready) + ")");
  setHidden(el("autoRankRow"), !all.some(m => m.r > (isHero(m) ? 1 : 0) || m.l >= TOP_LEVEL));
  if (el("autoRank").checked !== !!game.settings.autoRank) el("autoRank").checked = !!game.settings.autoRank;
  for (const kind of ORDER) {
    const g = groups[kind];
    const mine = kindMutants(game, kind).sort((a, b) => worthOf(b) - worthOf(a) || a.b - b.b);
    const on = mine.length > 0 || isUnlocked(game, kind);
    if (g.box.hidden === on) g.box.hidden = !on;
    if (!on) continue;
    say(g.name, KINDS[kind].hero ? "Heroes" : KINDS[kind].name + "s");
    const left = Math.max(1, threshold(game, kind) - waited(game, kind));
    put(g.line, fmt(mine.length) + (mine.length === 1 ? " mutant" : " mutants") + " · the next within " + fmt(left) + " hatches at most");
    while (g.rows.length < mine.length) g.rows.push(card(kind));
    while (g.rows.length > mine.length) g.rows.pop().box.remove();
    if (!g.box.open) continue;
    mine.forEach((m, i) => renderCard(game, g.rows[i], m));
    say(g.about, KINDS[kind].hero
      ? "She learns only from battles, more from a hard one and by her own part in it. A lost battle leaves her wounded for five minutes, never dead."
      : "She grows by living, " + KINDS[kind].works + ".");
  }
  if (!el("traitPoolBox").open) { put(el("traitPoolHead"), poolHead(game)); return; }
  put(el("traitPoolHead"), poolHead(game));
  const inSight = traitShown(game);
  for (const id of TRAIT_IDS) {
    const t = TRAITS[id], row = pool[id], open = traitOpen(game, id);
    setHidden(row.row, !inSight(id));
    if (!inSight(id)) continue;
    if (row.open !== open) { row.open = open; row.row.classList.toggle("locked", !open); }
    put(row.name, t.name);
    const n = all.filter(m => m.t.indexOf(id) >= 0).length;
    say(row.text, KINDS[t.kind].name + ". " + (open ? "A newborn: " + t.say(t.each * flightMult(game)) + ". " + fmt(n) + " carry it." : "Locked. " + t.how));
  }
}

function poolHead(game) {
  return "Trait pool: " + TRAIT_IDS.filter(id => traitOpen(game, id)).length + " of " + TRAIT_IDS.length + " unlocked";
}
