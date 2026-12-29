// The winged queens on the Nuptial tab: how many are ready, where each picked,
// what is growing, and the two buttons that raise more. Rules in alates.js.

import { game, flightAnts, flightLands, flightGate, queenSpace, queensMost, raiseQueens } from "./game.js";
import { fmt, fmtTime } from "./panels.js";
import { foodPerSecond, hatchRate } from "./ants.js";
import { GENERIC, currentSpecies } from "./matriline.js";
import { challengeActive } from "./challenges.js";
import { LAND_NAMES } from "./landingui.js";
import { nestFlooded } from "./landing.js";
import { QUEENS, extraQueens, lastBroodOn, lastMeal, nextQueenAt, queenProtein, queenRoom, queensFrom, queensGrowing, queensReady } from "./alates.js";
import { colonySleeps } from "./winter.js";

const el = id => document.getElementById(id);
const setText = (node, text) => { if (node && node.textContent !== text) node.textContent = text; };
const setHidden = (node, hidden) => { if (node && node.hidden !== hidden) node.hidden = hidden; };
const queens = n => fmt(n) + (n === 1 ? " winged queen" : " winged queens");

export function placeText(place) {
  return LAND_NAMES[place.offer.habitat] + (place.queens > 1 ? " (" + place.queens + " together)" : "");
}

// the dot on the tab: the colony could be raising a queen and has none at all
export function queensWanted() {
  return queenSpace() > 0 && queensReady(game) + queensGrowing(game) === 0 ? 1 : 0;
}

// A nest that stood through a matriline flies with the ants it raised since.
export function inLine() {
  return game.since ? " raised in this bloodline" : "";
}

// what stands between the colony and the flight when it is not its size
export function noQueenText() {
  if (challengeActive(game) || flightAnts() < flightGate(game) || queensReady(game) > 0) return "";
  return "The colony is large enough (" + fmt(flightAnts()) + " ants" + inLine() + "), but nobody has wings yet. " +
    (queensGrowing(game) ? "Wait for the first winged queen." : "Raise a winged queen first.");
}

// what the next `count` queens eat: protein, and food past the ordinary room in
// the last brood
function eats(count, usual) {
  const have = queensReady(game) + queensGrowing(game), rate = game.tally.rate || foodPerSecond(game);
  let protein = 0, food = 0;
  for (let n = have; n < have + count; n++) if (n < usual) protein += queenProtein(n); else food += lastMeal(n - usual) * rate;
  return (protein ? fmt(protein) + " protein" : "") + (protein && food ? " and " : "") + (food ? fmt(food) + " food" : "");
}

const rows = [];

function renderGrowing() {
  const box = el("queensGrowing");
  // queens started together grow together, so they share a line
  const list = [];
  for (const q of (game.alates && game.alates.growing) || []) {
    const same = list.find(g => !g.food && !q.food && Math.abs(g.p - q.p) < 0.5);
    if (same) same.n++;
    else list.push({ p: q.p, n: 1, food: q.food, need: q.need });
  }
  while (rows.length < list.length) {
    const row = document.createElement("div");
    row.className = "queen-row";
    const name = document.createElement("span");
    const bar = document.createElement("div");
    bar.className = "bar";
    const fill = document.createElement("i");
    bar.appendChild(fill);
    row.appendChild(name);
    row.appendChild(bar);
    box.appendChild(row);
    rows.push({ row, name, fill });
  }
  const rate = Math.max(1e-9, hatchRate(game));
  rows.forEach((r, i) => {
    const q = list[i];
    setHidden(r.row, !q);
    if (!q) return;
    const share = Math.min(1, q.p / QUEENS.time);
    const left = (QUEENS.time - q.p) / rate;
    if (q.food) {
      setText(r.name, "1 growing, " + Math.floor(share * 100) + "%. She lives on food and still has to eat " + fmt(q.need * (1 - share)) + ".");
      r.fill.style.width = (share * 100).toFixed(1) + "%";
      return;
    }
    setText(r.name, fmt(q.n) + " growing, " + Math.floor(share * 100) + "%. " + (nestFlooded(game) ? "Nothing in the brood grows until the water drains." : colonySleeps(game) ? "Nothing in the brood grows until the thaw."
      : "Wings in " + fmtTime(left) + (q.n > 1 ? " if they are fed." : " if she is fed.")));
    r.fill.style.width = (share * 100).toFixed(1) + "%";
  });
}

export function renderQueens() {
  const pop = flightAnts();
  const gate = flightGate(game);
  const ready = queensReady(game);
  const growing = queensGrowing(game);
  const barred = challengeActive(game);
  const space = queenSpace();
  const usual = queenRoom(pop, gate), room = queensMost();
  const open = !barred && (room > 0 || ready + growing > 0);
  setText(el("queensState"), barred ? "Nobody can fly out of a trial, so no queens are raised here."
    : !open ? "At " + fmt(queensFrom(gate)) + " ants" + inLine() + " the colony can raise winged queens. The flight needs at least one."
    : ready ? queens(ready) + " ready: " + flightLands().map(placeText).join(", ") + "."
      : growing ? "None has her wings yet." : "None yet. The flight needs at least one.");
  renderGrowing();
  setHidden(el("queensControls"), !open);
  setHidden(el("queensNote"), !open);
  if (!open) return;
  el("btnQueen").disabled = space < 1;
  // those past the ordinary room cost twice as much each, so they go one at a time
  const together = lastBroodOn(game) ? Math.min(space, usual - ready - growing) : space;
  setHidden(el("btnQueenAll"), together < 2);
  setText(el("btnQueenAll"), "Raise " + fmt(Math.max(2, together)));
  setText(el("queensNote"), space > 0
    ? "The next one eats " + eats(1, usual) + (together > 1 ? ", all " + fmt(together) + " eat " + eats(together, usual) : "") +
      (lastBroodOn(game) ? ". Those past the ordinary room grow as fast as they are fed."
        : ". Each takes a tenth of the brood room while she grows, and without protein she grows four times slower.")
    : lastBroodOn(game) ? "No room for more: " + fmt(queensMost()) + " is twice what the nest keeps otherwise."
    : "No room for more until " + fmt(nextQueenAt(pop, gate)) + " ants" + inLine() + ".");
  // only a line that has a species to finish hears about points
  setHidden(el("queensPoints"), currentSpecies(game) === GENERIC);
  const extra = extraQueens(game, usual);
  setText(el("queensPoints"), "A flight now is worth " + fmt(1 + extra) + (extra ? " species points" : " species point") + ", and every queen past the third adds one" + (lastBroodOn(game) ? ", as far as the ordinary room goes." : "."));
}

export function buildQueens() {
  el("btnQueen").onclick = () => { raiseQueens(1); renderQueens(); };
  el("btnQueenAll").onclick = () => { raiseQueens(lastBroodOn(game) ? Math.min(queenSpace(), queenRoom(flightAnts(), flightGate(game)) - queensReady(game) - queensGrowing(game)) : queenSpace()); renderQueens(); };
}
