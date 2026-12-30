// The colony score on the Nuptial tab: what the colony is worth now, line by
// line, the last brood, and the flights behind it. Rules in score.js, alates.js
// and royaltable.js; this file only shows them, and every figure comes from
// sheet(), which is also what a flight pays.
//
// Nothing here is hidden and shown while the colony runs: a line that has
// nothing to say is empty and keeps its place (ui.js holdSteady).
import { game, endLastBrood, flightAnts, flightGate, lastBroodOpen, startLastBrood } from "./game.js";
import { fmt, fmtFactor, fmtTime, setText } from "./panels.js";
import { challengeActive } from "./challenges.js";
import { QUEENS, lastBroodOn, lastMeal, lastRoom, queenRoom, queensGrowing, queensReady } from "./alates.js";
import { foodCap, foodPerSecond } from "./ants.js";
import { PLUNDER } from "./raids.js";
import { JELLY_KINDS, jellyInHand, kindInHand, tableOpen } from "./royaltable.js";
import { scorePerHour, sheet } from "./score.js";
import { LAND_NAMES } from "./landingui.js";
import { DANGER, dangerLevel, dangerOpen, payAt } from "./danger.js";
import { wayById } from "./ways.js";

const el = id => document.getElementById(id);
const hide = (node, value) => { if (node && node.hidden !== value) node.hidden = value; };
const many = (n, word) => fmt(n) + " " + word + (n === 1 ? "" : "s");

function make(parent, tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  parent.appendChild(node);
  return node;
}

// "12 Brood Jelly, 4 Battle Jelly and 3 Store Jelly", or plain jelly
export function paysText(s) {
  if (!s.kinds) return fmt(s.jelly) + " Royal Jelly";
  const list = JELLY_KINDS.map(k => fmt(s.kinds[k.id]) + " " + k.name);
  return list.slice(0, -1).join(", ") + " and " + list[list.length - 1];
}

// what there is to feed the table with
export function kindsText() {
  const plain = game.prestige.royalJelly || 0;
  return JELLY_KINDS.map(k => fmt(kindInHand(game, k.id)) + " " + k.name).join(", ") +
    (plain > 0 ? " and " + fmt(plain) + " Royal Jelly, which fits any line" : "");
}

export function jellyTally() {
  return tableOpen(game) ? fmt(jellyInHand(game)) + " jelly in hand" : fmt(game.prestige.royalJelly || 0) + " Royal Jelly";
}

// ------------------------------------------------------------- the sheet

// "Danger 4", and what is missing for all of it
function dangerWhat() {
  const level = dangerLevel(game), best = game.danger.best;
  return "Danger " + level + (level && best < DANGER.row
    ? ", " + best + " of " + DANGER.row + " attacks in a row won; with all, × " + fmtFactor(payAt(level)) : "");
}

const LINES = [
  { id: "size", name: "Size", what: s => many(s.ants, "ant") + (game.since ? " raised in this line" : ""), points: s => fmt(s.size) },
  { id: "strength", name: "Strength", what: s => fmt(s.beaten) + " of enemy strength beaten", points: s => fmt(s.strength) },
  { id: "stores", name: "Stores", what: s => foodCap(game) > 0 ? "the jars have stood full for " + fmtTime(s.minutes * 60) : fmtFactor(Math.round(s.minutes * 10) / 10) + " minutes of food put by", points: s => fmt(s.stores) },
  { id: "queens", name: "Queens", what: s => s.queens ? many(s.queens, "winged queen") + " ready" : "nobody has wings yet", points: s => "× " + fmtFactor(s.queenMult) },
  { id: "danger", name: "Danger", what: dangerWhat, points: s => "× " + fmtFactor(s.danger) },
  { id: "score", name: "Colony score", what: () => (game.best.score > 0 ? "best so far " + fmt(game.best.score) : "no flight has set one yet"), points: s => fmt(s.score) }
];
const rows = {};

function buildSheet() {
  const box = el("scoreSheet");
  for (const line of LINES) {
    const row = make(box, "div", "score-row" + (line.id === "score" ? " total" : ""));
    make(row, "b", "", line.name);
    rows[line.id] = { row, what: make(row, "span", "dim"), points: make(row, "span", "score-points") };
  }
}

// Does waiting still pay? The colony is asked what it is worth an hour, and the
// tally keeps the most that has ever been.
function hourText(s) {
  const now = scorePerHour(game, s), best = game.tally.best, ago = (game.runTime || 0) - game.tally.bestAt;
  if (!(now > 0) || flightAnts() < flightGate(game)) return "";
  return "That is " + fmt(now) + " points for each hour this colony has lived. " + (ago < 90 || now >= best
    ? "It has never been more, so waiting still pays."
    : "It was " + fmt(best) + " " + fmtTime(ago) + " ago: since then waiting has cost more than it brought.");
}

function renderSheet() {
  const s = sheet(game);
  for (const line of LINES) {
    setText(rows[line.id].what, line.what(s));
    setText(rows[line.id].points, line.points(s));
  }
  // there is no Danger to choose before it opens (danger.js)
  hide(rows.danger.row, !(s.danger !== 1 || dangerOpen(game)));
  setText(el("scorePays"), "It pays " + paysText(s) + ": one for every ten points, × " + fmtFactor(s.line) + " for what the line knows." +
    (s.old ? " This colony began before scores were kept, so it is paid in plain Royal Jelly and sets no record." : ""));
  setText(el("scoreHour"), hourText(s));
}

// ------------------------------------------------------------ the last brood

function lastText() {
  const usual = queenRoom(flightAnts(), flightGate(game));
  const have = queensReady(game) + queensGrowing(game), room = lastRoom(flightAnts(), flightGate(game));
  if (lastBroodOn(game)) {
    const over = Math.max(0, have - usual);
    return "It has run for " + fmtTime(game.alates.last) + ". " + (game.eggs.length ? many(game.eggs.length, "egg") + " still to hatch. " : "The brood has hatched. ") +
      "The nest keeps " + room + " winged queens and has " + have + ". " +
      (over ? "Calling it off loses " + many(over, "queen") + ": there is ordinary room for " + usual + "." : "Calling it off loses no queen.");
  }
  return "End the growth and put everything into the flight. No more workers' eggs are laid and nothing is bought; the brood hatches, and all food stays in the store. " +
    (lastBroodOpen() ? "The nest then keeps " + room + " winged queens instead of " + usual + ". " : "It opens at " + fmt(flightGate(game)) + " ants, with room for twice as many winged queens. ") +
    "Those past the ordinary room live on food alone, so the food goes into queens or into Stores.";
}

function mealText() {
  const usual = queenRoom(flightAnts(), flightGate(game)), rate = game.tally.rate || foodPerSecond(game);
  const past = lastBroodOn(game) ? Math.max(0, queensReady(game) + queensGrowing(game) - usual) : 0;
  return (past ? "The next one past the ordinary room eats " : "The first one past the ordinary room eats ") + fmt(lastMeal(past) * rate) + " food (" +
    fmtTime(lastMeal(past)) + " of what the colony earns), and each one after twice the last. " +
    "An attack that breaks in takes " + PLUNDER.last + " winged queens then instead of " + PLUNDER.queens + ", and a quarter of the food.";
}

function renderLast() {
  // one new thing at a time: a first colony only has the score
  const known = (game.stats.flightsEver || 0) > 0 && !challengeActive(game);
  hide(el("lastBox"), !known);
  if (!known) return;
  setText(el("lastState"), lastText());
  setText(el("lastMeal"), mealText());
  const on = lastBroodOn(game);
  setText(el("btnLast"), on ? "Call it off" : "Begin the last brood");
  el("btnLast").disabled = !on && !lastBroodOpen();
}

// ------------------------------------------------------------ the last flights

const flown = [];

function flightText(f) {
  return fmt(f.size) + " Size, " + fmt(f.strength) + " Strength, " + fmt(f.stores) + " Stores, " + many(f.queens, "queen") +
    (f.danger ? ", Danger " + f.danger : "") + ". " + fmt(f.jelly) + " jelly after " + fmtTime(f.minutes * 60) +
    (LAND_NAMES[f.land] ? ", " + LAND_NAMES[f.land] : "") + (wayById(f.way) ? ", " + wayById(f.way).name : "") + (f.auto ? ", by itself" : "") + ".";
}

function renderFlights() {
  const list = game.flights || [];
  hide(el("flownBox"), !list.length);
  while (flown.length < list.length) {
    const row = make(el("flownList"), "li");
    flown.push({ row, score: make(row, "b"), text: make(row, "span", "dim") });
  }
  flown.forEach((r, i) => {
    hide(r.row, !list[i]);
    if (!list[i]) return;
    setText(r.score, fmt(list[i].score));
    setText(r.text, flightText(list[i]));
  });
}

export function buildScore(redraw) {
  buildSheet();
  el("btnLast").onclick = () => {
    if (lastBroodOn(game)) endLastBrood(); else startLastBrood();
    redraw();
  };
}

export function renderScore() {
  renderSheet();
  renderLast();
  renderFlights();
}
