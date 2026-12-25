// The Supercolony tab: the nests that are running, and the two choices behind a
// new one -- the ground she lives on and the three traits she is sent with. The
// rules are in supercolony.js, the founding in game.js; this file only shows
// them and keeps what the player has picked until she is sent.
import { game, budNest, focusNest, networkNests, networkHours, BUD_SHARE } from "./game.js";
import { TRAITS, INHERIT_WIDTH, nests, nestTraits, traitById, traitEarned, buddableCells }
  from "./supercolony.js";
import { challengeById } from "./challenges.js";
import { AREAS, areaById, homeGround } from "./hunt.js";
import { fmt, fmtTime, setText, setClass } from "./panels.js";

const el = id => document.getElementById(id);
let pick = { nest: 0, ground: "", traits: [] };

function make(parent, tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  parent.appendChild(node);
  return node;
}

function hide(node, value) {
  if (node && node.hidden !== value) node.hidden = value;
}

const percent = x => Math.round(x * 100) + "%";

// What a share of this kind is worth to the nest that has it, in the player's
// words. Room and brood are still held by what she builds (dig.js ROOMS).
export function worth(kind, share) {
  if (kind === "food") return "+" + percent(share) + " food";
  if (kind === "protein") return "+" + percent(share) + " protein from hunting";
  if (kind === "strength" || kind === "combat") return "+" + percent(share) + " fighting strength";
  if (kind === "egg") return "eggs cost " + percent(1 - 1 / (1 + share)) + " less";
  if (kind === "cap") return "+" + percent(share) + " room for ants, up to what her galleries hold";
  return "+" + percent(share) + " eggs developing at once, up to what her brood rooms hold";
}

function traitWorth(t) {
  if (t.kind === "egg") return "eggs cost " + percent(1 - t.mult) + " less";
  if (t.kind === "brood") return "+" + t.add + " eggs developing at once, up to what the brood rooms hold";
  if (t.kind === "cap") return "+" + percent(t.mult - 1) + " room for ants, up to what the galleries hold";
  return worth(t.kind, t.mult - 1);
}

export function nestName(nest) {
  const no = (nest.seat && nest.seat.no) || 1;
  return no === 1 ? "First nest" : "Nest " + no;
}

const names = ids => ids.map(id => (traitById(id) || {}).name).filter(Boolean);

function listed(words) {
  return words.length < 2 ? words.join("") : words.slice(0, -1).join(", ") + " and " + words[words.length - 1];
}

// Two held regions of one kind in one ring make the same home, so they are one
// choice; the first of them is where she goes.
function grounds() {
  const found = new Map();
  for (const { cell, index } of buddableCells(game)) {
    const key = cell.area + "-" + cell.ring;
    if (!found.has(key)) found.set(key, { key, index, area: cell.area, ring: cell.ring, count: 0 });
    found.get(key).count++;
  }
  const order = AREAS.map(a => a.id);
  return [...found.values()].sort((a, b) =>
    order.indexOf(a.area) - order.indexOf(b.area) || b.ring - a.ring);
}

const wanted = () => Math.min(INHERIT_WIDTH, nestTraits(game).length);

function walkingOut() {
  let n = 0;
  for (const caste in game.ants) n += Math.floor((game.ants[caste] || 0) * BUD_SHARE);
  return n;
}

const traitCards = {};
let redraw = () => {};

export function buildSuper(render) {
  redraw = render;
  for (const t of TRAITS) {
    const card = make(el("superTraitList"), "button", "super-card");
    const name = make(card, "b");
    name.textContent = t.name;
    const pays = make(card, "span");
    pays.textContent = traitWorth(t);
    const state = make(card, "span", "dim");
    card.onclick = () => {
      const at = pick.traits.indexOf(t.id);
      if (at >= 0) pick.traits.splice(at, 1);
      else if (pick.traits.length < INHERIT_WIDTH) pick.traits.push(t.id);
      redraw();
    };
    traitCards[t.id] = { card, state };
  }
  el("superSend").onclick = () => {
    const spot = grounds().find(g => g.key === pick.ground);
    if (!spot || pick.traits.length < wanted()) return;
    if (budNest(spot.index, pick.traits.slice())) pick = { nest: pick.nest, ground: "", traits: [] };
    redraw();
  };
}

// rows are made once and refilled, so a press is never lost to a redraw
function grow(box, count, build) {
  while (box.children.length < count) build(box);
  for (let i = 0; i < box.children.length; i++) hide(box.children[i], i >= count);
}

function nestRow(box) {
  const row = make(box, "li", "super-nest");
  const text = make(row, "div");
  row.parts = { name: make(text, "b"), home: make(text, "span"), figures: make(text, "span", "dim"),
    go: make(row, "button") };
  row.parts.go.textContent = "Play this nest";
  row.parts.go.onclick = () => { focusNest(row.nestIndex); redraw(); };
}

function renderNests() {
  const here = { nest: game, index: -1 };
  const all = [here].concat(nests(game).map((nest, index) => ({ nest, index })))
    .sort((a, b) => ((a.nest.seat && a.nest.seat.no) || 1) - ((b.nest.seat && b.nest.seat.no) || 1));
  const box = el("superNests");
  grow(box, all.length, nestRow);
  all.forEach(({ nest, index }, i) => {
    const row = box.children[i];
    const seat = nest.seat || {};
    const sent = nest.traits || [];
    const earned = nestTraits(nest).filter(id => sent.indexOf(id) < 0);
    row.nestIndex = index;
    setClass(row, "super-nest" + (index < 0 ? " here" : ""));
    setText(row.parts.name, nestName(nest) + (index < 0 ? ", the one you are playing" : ""));
    setText(row.parts.home, [
      seat.area ? "Lives on " + areaById(seat.area).name.toLowerCase() + ", ring " + seat.ring + ": " +
        worth(areaById(seat.area).kind, homeGround(seat, areaById(seat.area).kind)) + "." : "",
      sent.length ? "Sent with " + listed(names(sent)) + "." : "",
      earned.length ? "Earned " + listed(names(earned)) + "." : ""
    ].filter(Boolean).join(" ") || "No traits yet.");
    let ants = 0;
    for (const caste in nest.ants) ants += nest.ants[caste] || 0;
    setText(row.parts.figures, fmt(ants) + " ants, " + fmtTime(nest.runTime || 0) + " old" +
      (nest.challenge ? ", in " + (challengeById(nest.challenge) || {}).name : "") +
      (nest.hiding && (nest.raidsWon || nest.raidsLost) ? ", gone to ground" : ""));
    hide(row.parts.go, index < 0);
  });
  setText(el("superTally"), networkNests() + (networkNests() === 1 ? " nest" : " nests"));
  setText(el("superHours"), (networkHours() / 3600).toFixed(1) + " nest-hours between them");
  hide(el("superResetNote"), !nests(game).length);
}

function groundCard(box) {
  const card = make(box, "button", "super-card");
  card.parts = { name: make(card, "b"), pays: make(card, "span"), note: make(card, "span", "dim") };
  card.onclick = () => { pick.ground = card.groundKey; redraw(); };
}

function choose(card, chosen) {
  setClass(card, "super-card" + (chosen ? " picked" : ""));
  card.setAttribute("aria-pressed", chosen ? "true" : "false");
}

function renderGrounds(list) {
  const box = el("superGroundList");
  grow(box, list.length, groundCard);
  list.forEach((g, i) => {
    const card = box.children[i];
    const area = areaById(g.area);
    card.groundKey = g.key;
    setText(card.parts.name, area.name + ", ring " + g.ring);
    setText(card.parts.pays, worth(area.kind, homeGround(g, area.kind)));
    setText(card.parts.note, g.count > 1 ? g.count + " regions like it" : "");
    choose(card, g.key === pick.ground);
  });
  setText(el("superGroundNote"), list.length
    ? "She lives on one region you hold, and it pays her for good. Ground further out pays more. You keep holding it too."
    : "She needs ground you hold. Take a region on the Doorstep (Combat tab), with nothing standing on it and no nest there yet.");
}

function renderTraits() {
  const held = nestTraits(game);
  const need = wanted();
  setText(el("superTraitNote"), !held.length
    ? "This nest has earned no traits yet, so a daughter sent now carries none."
    : held.length <= INHERIT_WIDTH
      ? "This nest holds " + held.length + ". She can carry " + (held.length === 1 ? "it." : "them all.")
      : "This nest holds " + held.length + ". Pick " + INHERIT_WIDTH + " to send, " +
        pick.traits.length + " picked. The rest she has to earn herself.");
  for (const t of TRAITS) {
    const { card, state } = traitCards[t.id];
    const has = held.indexOf(t.id) >= 0;
    const chosen = pick.traits.indexOf(t.id) >= 0;
    card.disabled = !has || (!chosen && pick.traits.length >= need);
    choose(card, chosen);
    if (!has) card.className = card.__cls = "super-card missing";
    const spoiled = t.clean && !t.clean(game);
    setText(state, has ? (traitEarned(game, t) ? "Earned here" : "Sent with this nest")
      : spoiled ? "Out of reach for this nest: " + t.earn
        : "To earn: " + t.earn + " (" + fmt(Math.min(t.need, t.count(game))) + " so far)");
  }
}

export function renderSuper() {
  // a pick belongs to the nest it was made in, and only while it still holds
  const no = (game.seat && game.seat.no) || 1;
  if (pick.nest !== no) pick = { nest: no, ground: "", traits: [] };
  const list = grounds();
  if (!list.some(g => g.key === pick.ground)) pick.ground = "";
  const held = nestTraits(game);
  pick.traits = pick.traits.filter(id => held.indexOf(id) >= 0);

  renderNests();
  renderGrounds(list);
  renderTraits();

  const spot = list.find(g => g.key === pick.ground);
  const short = wanted() - pick.traits.length;
  el("superSend").disabled = !spot || short > 0;
  const missing = [];
  if (!spot) missing.push("her ground");
  if (short > 0) missing.push(short + (short === wanted() ? "" : " more") + (short === 1 ? " trait" : " traits"));
  const ants = fmt(walkingOut()) + " ants, a tenth of this nest,";
  setText(el("superSummary"), missing.length
    ? "Still to pick: " + listed(missing) + ". " + ants + " will walk out with her."
    : ants + " walk out with her to the " + areaById(spot.area).name.toLowerCase() + " in ring " + spot.ring + "." +
      (pick.traits.length ? " She carries " + listed(names(pick.traits)) + "." : ""));
}
