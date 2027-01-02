// The Supercolony tab: the nests that are running, what each sister brings and what
// she is told to do, and the three choices behind a new one -- the ground she lives
// on, the ant she is and the traits she is sent with. The rules are in
// supercolony.js and sisters.js, the founding in game.js; this file only shows them
// and keeps what the player has picked until she is sent.
import { game, budNest, focusNest, networkNests, networkHours, orderSister, BUD_SHARE } from "./game.js";
import { TRAITS, INHERIT_WIDTH, nests, nestTraits, traitById, traitEarned, buddableCells }
  from "./supercolony.js";
import { SEVEN, SISTERS, SISTER_ORDERS, bringsOf, daughterPlaces, daughtersLeft, kindOf, nextPlace, orderOpen,
  sisterKinds, sisterReport } from "./sisters.js";
import { challengeById } from "./challenges.js";
import { AREAS, areaById, homeGround } from "./hunt.js";
import { lifeFor } from "./lives.js";
import { speciesById } from "./species.js";
import { pathOf } from "./tree.js";
import { TRAITS as LINE_TRAITS, traitWorth as lineWorth } from "./traits.js";
import { anAnt, antName, capital, groupName, lifeSays, theAnt, traitName } from "./words.js";
import { drawSprite } from "./sprites.js";
import { fmt, fmtTime, setText, setClass } from "./panels.js";

const el = id => document.getElementById(id);
const blankPick = nest => ({ nest, ground: "", kind: "", traits: [] });
let pick = blankPick(0);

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

// ------------------------------------------------------------- her kind

// who is drawn for a way of life
const FACE = { root: "nanitic", lone: "soldier", pack: "raider", trail: "forager", keeper: "herder", elem: "mutant",
  rooted: "gardener", amber: "digger", joined: "nurse", unburied: "scout" };
const KIND_WORD = { food: "food", protein: "protein", strength: "strength", brood: "eggs at once", cap: "room for ants" };

function face(canvas, kind, size) {
  const b = bringsOf(kind), who = b ? FACE[b.group] : "forager";
  if (canvas.face === who || !canvas.getContext) return;
  canvas.face = who;
  drawSprite(canvas, who, size);
}
// how such an ant lives, in one line
const livesSo = kind => { const own = speciesById(kind); return own ? own.rule : lifeSays(lifeFor(kind)); };
const groupSays = kind => { const b = bringsOf(kind); return b && b.group !== "root" ? groupName(b.group) + "." : ""; };
const lentSays = trait => LINE_TRAITS[trait].says(lineWorth(trait, 1), false, 1);

const ORDER_NAMES = { grow: "Grow", food: "Send food", guard: "Stand by", fly: "Fly" };
function orderSays(s) {
  const seat = s.nest.seat || {};
  if (game.challenge) return "Nothing goes into a trial, so she keeps everything.";
  if (s.order === "food") return "Sends up to " + percent(SISTERS.send) + " of her food, now " + fmt(seat.sends || 0) + " a second.";
  if (s.order === "guard") return "Her army stands at your gate: +" + percent(SISTERS.stand * s.size) + " strength for you. It eats " + percent(SISTERS.eats) + " of her food there.";
  if (s.order === "fly") return (game.prestige.flightsTaken > 0 ? "Flies by herself when she is large, for half the Royal Jelly, and starts small again. " : "Waits until the line has flown once by hand. ") +
    (seat.flown ? "Flown " + (seat.flown === 1 ? "once" : seat.flown + " times") + " for " + fmt(seat.paid) + "." : "");
  return "Keeps all she gathers and grows faster.";
}

// The four orders as one row of buttons. `give` is called with the one pressed.
function orderRow(box, give) {
  box.setAttribute("role", "group");
  box.orders = SISTER_ORDERS.map(id => {
    const b = make(box, "button");
    b.type = "button";
    b.textContent = ORDER_NAMES[id];
    b.onclick = () => { give(id); redraw(); };
    return b;
  });
}
function showOrders(box, now) {
  box.orders.forEach((b, i) => {
    hide(b, !orderOpen(game, SISTER_ORDERS[i]));
    setClass(b, SISTER_ORDERS[i] === now ? "picked" : "");
    b.setAttribute("aria-pressed", SISTER_ORDERS[i] === now ? "true" : "false");
  });
}

const traitCards = {};
let redraw = () => {}, board = () => null;

export function buildSuper(render, map) {
  redraw = render;
  board = map || board;
  orderRow(el("superAllOrders"), id => nests(game).forEach((n, i) => orderSister(i, id)));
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
    if (!spot || pick.traits.length < wanted() || (kinds().length && !pick.kind)) return;
    if (budNest(spot.index, pick.traits.slice(), pick.kind || undefined)) pick = blankPick(pick.nest);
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
  const art = make(row, "canvas", "sprite");
  const text = make(row, "div");
  row.parts = { art, name: make(text, "b"), brings: make(text, "span", "good"),
    told: make(text, "span"), orders: make(text, "div", "super-orders"), more: make(text, "details"), side: make(row, "div", "super-side") };
  make(row.parts.more, "summary").textContent = "How she lives";
  row.parts.lives = make(row.parts.more, "span", "dim");
  row.parts.home = make(row.parts.more, "span", "dim");
  // said of another ant than the one being played, so not in that one's words
  row.parts.lives.plain = true;
  row.parts.ants = make(row.parts.side, "b");
  row.parts.age = make(row.parts.side, "span", "dim");
  row.parts.go = make(row.parts.side, "button");
  row.parts.go.textContent = "Play this nest";
  row.parts.go.onclick = () => { focusNest(row.nestIndex); redraw(); };
  orderRow(row.parts.orders, id => orderSister(row.nestIndex, id));
}

function bringsText(s) {
  if (!s.brings) return "";
  if (game.challenge) return "";
  const half = s.nth > 1 ? " (" + (s.nth === 2 ? "half" : "a part") + ", a larger sister lives the same way)" : "";
  return "Brings +" + percent(s.share) + " " + KIND_WORD[s.brings.kind] + half + ", and a level of " + traitName(s.brings.trait) + ".";
}

function renderNests(report) {
  const here = { nest: game, index: -1, kind: kindOf(game, game) };
  const all = [here].concat(report).sort((a, b) => ((a.nest.seat && a.nest.seat.no) || 1) - ((b.nest.seat && b.nest.seat.no) || 1));
  const box = el("superNests");
  grow(box, all.length, nestRow);
  all.forEach((s, i) => {
    const row = box.children[i], p = row.parts, nest = s.nest, index = s.index;
    const seat = nest.seat || {};
    const sent = nest.traits || [];
    const earned = nestTraits(nest).filter(id => sent.indexOf(id) < 0);
    row.nestIndex = index;
    setClass(row, "super-nest" + (index < 0 ? " here" : ""));
    face(p.art, s.kind, 2);
    setText(p.name, nestName(nest) + ", " + antName(s.kind) + (index < 0 ? ", the one you are playing" : ""));
    setText(p.lives, [groupSays(s.kind), livesSo(s.kind)].filter(Boolean).join(" "));
    hide(p.lives, !p.lives.textContent);
    const gives = index < 0 ? "" : bringsText(s);
    setText(p.brings, gives);
    hide(p.brings, !gives);
    setText(p.home, [
      seat.area ? "Lives on " + areaById(seat.area).name.toLowerCase() + ", ring " + seat.ring + ": " +
        worth(areaById(seat.area).kind, homeGround(seat, areaById(seat.area).kind)) + "." : "",
      sent.length ? "Sent with " + listed(names(sent)) + "." : "",
      earned.length ? "Earned " + listed(names(earned)) + "." : ""
    ].filter(Boolean).join(" ") || "No traits yet.");
    let ants = 0;
    for (const caste in nest.ants) ants += nest.ants[caste] || 0;
    setText(p.ants, fmt(ants));
    setText(p.age, "ants, " + fmtTime(nest.runTime || 0) + " old" +
      (nest.challenge ? ", in " + (challengeById(nest.challenge) || {}).name : "") +
      (nest.hiding && (nest.raidsWon || nest.raidsLost) ? ", gone to ground" : ""));
    hide(p.told, index < 0);
    hide(p.orders, index < 0);
    if (index >= 0) { setText(p.told, orderSays(s)); showOrders(p.orders, s.order); }
    hide(p.go, index < 0);
  });
  const have = nests(game).length, places = daughterPlaces(game);
  setText(el("superTally"), networkNests() + (networkNests() === 1 ? " nest" : " nests"));
  setText(el("superPlaces"), have + " of " + Math.max(have, places) + (Math.max(have, places) === 1 ? " daughter" : " daughters"));
  setText(el("superHours"), (networkHours() / 3600).toFixed(1) + " nest-hours between them");
  hide(el("superResetNote"), !have);
  hide(el("superAll"), have < 2);
  if (have >= 2) showOrders(el("superAllOrders"), report.every(s => s.order === report[0].order) ? report[0].order : "");
}

// ------------------------------------------------------------- what they bring

function renderGifts(report) {
  hide(el("superOver"), !report.length);
  if (!report.length) return;
  const sum = {}, from = {};
  if (!game.challenge) for (const s of report) {
    if (s.share > 0) {
      sum[s.brings.kind] = (sum[s.brings.kind] || 0) + s.share;
      from[s.brings.kind] = (from[s.brings.kind] || new Set()).add(s.brings.group === "root" ? "the first ant" : groupName(s.brings.group).toLowerCase());
    }
    if (s.order === "guard") {
      sum.strength = (sum.strength || 0) + SISTERS.stand * s.size;
      from.strength = (from.strength || new Set()).add("the army at your gate");
    }
  }
  const sent = game.challenge ? 0 : report.reduce((n, s) => n + (s.order === "food" && s.nest.seat.sends || 0), 0);
  const lines = Object.keys(KIND_WORD).filter(k => sum[k] > 0).map(k => "+" + percent(sum[k]) + " " + KIND_WORD[k] + ", from " + listed([...from[k]]));
  if (sent > 0) lines.push("+" + fmt(sent) + " food a second, sent over");
  if (!lines.length) lines.push(game.challenge ? "Nothing goes into a trial." : "Nothing yet.");
  const box = el("superGifts");
  grow(box, lines.length, b => make(b, "li"));
  lines.forEach((t, i) => setText(box.children[i], t));
  const lent = {};
  if (!game.challenge) for (const s of report) if (s.share > 0) lent[s.brings.trait] = (lent[s.brings.trait] || 0) + 1;
  setText(el("superLent"), Object.keys(lent).map(t => traitName(t) + (lent[t] > 1 ? " (" + lent[t] + " levels)" : "")).join(", ") || "None.");
  setText(el("superSizeNote"), "A larger sister brings more, up to your own size. Of two who live the same way the smaller brings half. All the food they send is never more than you gather yourself.");
  renderMap(report);
}

// Each sister where her daughter's ground is on the board of this nest. After a
// flight the land is new, and she gets a region like hers.
function renderMap(report) {
  const map = board(el("superBoard")), marks = el("superMarks");
  const at = [], used = new Set(), mid = 135;
  const all = report.map(s => s.nest);
  all.forEach((nest, i) => {
    const seat = nest.seat || {}, cells = map ? map.cells : [];
    const find = ok => cells.findIndex((c, k) => !used.has(k) && ok(c));
    let k = find(c => c.nest === seat.no);
    if (k < 0) k = find(c => c.area === seat.area && c.ring === seat.ring);
    if (k < 0) k = find(c => c.ring === (seat.ring || 3));
    used.add(k);
    const turn = i / all.length * 2 * Math.PI;
    at.push({ no: seat.no || 1, x: k < 0 ? mid + Math.sin(turn) * 84 : mid + map.at[k].x / map.view * mid,
      y: k < 0 ? mid - Math.cos(turn) * 84 : mid + map.at[k].y / map.view * mid });
  });
  const key = at.map(p => [p.no, Math.round(p.x), Math.round(p.y)].join()).join("|") + "/" + ((game.seat && game.seat.no) || 1);
  if (marks.marksKey === key) return;
  marks.marksKey = key;
  const dot = (p, mine) => '<g class="super-mark' + (mine ? " here" : "") + '"><circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="13"/><text x="' + p.x.toFixed(1) +
    '" y="' + (p.y + 5).toFixed(1) + '">' + p.no + "</text></g>";
  marks.innerHTML = at.map(p => '<line x1="' + mid + '" y1="' + mid + '" x2="' + p.x.toFixed(1) + '" y2="' + p.y.toFixed(1) + '"/>').join("") +
    dot({ no: (game.seat && game.seat.no) || 1, x: mid, y: mid }, true) + at.map(p => dot(p)).join("");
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

const kinds = () => sisterKinds(game);

function kindCard(box) {
  const card = make(box, "button", "super-card");
  card.parts = { name: make(card, "b"), group: make(card, "span", "dim"), pays: make(card, "span", "good"), trait: make(card, "span", "dim") };
  card.onclick = () => { pick.kind = card.kind; redraw(); };
}

function renderKinds(report) {
  const list = kinds();
  const box = el("superKindList"), path = pathOf(game), stand = {};
  hide(el("superKindBox"), !list.length);
  setText(el("superTraitHead"), (list.length ? "3" : "2") + ". The traits she carries");
  for (const s of report) if (s.brings) stand[s.brings.group] = true;
  // whoever lives a way no sister does yet comes first
  const taken = kind => stand[bringsOf(kind).group] ? 1 : 0;
  list.sort((a, b) => taken(a) - taken(b));
  const note = el("superKindNote");
  note.plain = true;
  setText(note, pick.kind ? capital(theAnt(pick.kind)) + ": " + livesSo(pick.kind) : "Any ant the line has been. She lives like her, and brings this nest more the larger she grows.");
  grow(box, list.length, kindCard);
  list.forEach((kind, i) => {
    const card = box.children[i], b = bringsOf(kind), p = card.parts;
    card.kind = kind;
    setText(p.name, antName(kind));
    setText(p.group, [b.group === "root" ? "" : groupName(b.group), stand[b.group] ? "there is one already" : "", path.includes(kind) ? "" : "from an earlier line"].filter(Boolean).join(", ") || "The first ant");
    setText(p.pays, "Up to +" + percent(b.most) + " " + KIND_WORD[b.kind]);
    setText(p.trait, traitName(b.trait) + ": " + lentSays(b.trait));
    choose(card, kind === pick.kind);
  });
}

function nextPlaceSays(have, places) {
  const next = nextPlace(game), left = places - have;
  const now = left > 0 ? "There is a place for " + (left === 1 ? "one more daughter" : left + " more daughters") + "." : "Every place is taken.";
  const great = challengeById(SEVEN);
  const more = !next ? "" : next.tier ? " The next place comes with tier " + next.tier + "." : great ? " Level " + next.level + " of " + great.name + " gives one more." : "";
  return now + (have > places ? "" : more);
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
  if (pick.nest !== no) pick = blankPick(no);
  const list = grounds(), report = sisterReport(game), who = kinds();
  if (!list.some(g => g.key === pick.ground)) pick.ground = "";
  if (!who.includes(pick.kind)) pick.kind = "";
  const held = nestTraits(game);
  pick.traits = pick.traits.filter(id => held.indexOf(id) >= 0);

  renderGifts(report);
  renderNests(report);
  setText(el("superNextPlace"), nextPlaceSays(nests(game).length, daughterPlaces(game)));
  hide(el("superSendBox"), !daughtersLeft(game));
  if (!daughtersLeft(game)) return;
  renderGrounds(list);
  renderKinds(report);
  renderTraits();

  const spot = list.find(g => g.key === pick.ground);
  const short = wanted() - pick.traits.length;
  const nobody = who.length > 0 && !pick.kind;
  el("superSend").disabled = !spot || short > 0 || nobody;
  const missing = [];
  if (!spot) missing.push("her ground");
  if (nobody) missing.push("the ant she is");
  if (short > 0) missing.push(short + (short === wanted() ? "" : " more") + (short === 1 ? " trait" : " traits"));
  const ants = fmt(walkingOut()) + " ants, a tenth of this nest,";
  setText(el("superSummary"), missing.length
    ? "Still to pick: " + listed(missing) + ". " + ants + " will walk out with her."
    : ants + " walk out with her to the " + areaById(spot.area).name.toLowerCase() + " in ring " + spot.ring + "." +
      (pick.kind ? " She founds the nest as " + anAnt(pick.kind) + "." : "") +
      (pick.traits.length ? " She carries " + listed(names(pick.traits)) + "." : ""));
}
