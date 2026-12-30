// The orders for automatic flights on the Nuptial tab. The rules are in
// autoflight.js, and every figure here is asked from there or from alates.js.
import { game, buyWings, flightAnts, flightGate, queensMost, setWings, wingsMost } from "./game.js";
import { fmt, fmtTime, setText } from "./panels.js";
import { foodPerSecond } from "./ants.js";
import { automationOn, autoShedOn } from "./game.js";
import { QUEENS, lastBroodOn, lastMeal, lastRoom, queenProtein, queenRoom, queensGrowing, queensReady } from "./alates.js";
import { WINGS, WINGS_LANDS, sizeFor, wantedSize, wingsHeld, wingsOpen, wingsOwned, wingsPurse } from "./autoflight.js";
import { LAND_NAMES } from "./landingui.js";
import { keepText } from "./keepers.js";
import { nextWay, wayName } from "./waysui.js";
import { dangerOpen, dangerReach } from "./danger.js";
import { waysOpen } from "./ways.js";

const el = id => document.getElementById(id);
const hide = (node, value) => { if (node && node.hidden !== value) node.hidden = value; };
const queens = n => n + (n === 1 ? " winged queen" : " winged queens");
const ui = {};

function make(parent, tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  parent.appendChild(node);
  return node;
}

function select(parent, label, options, change) {
  const row = make(parent, "label", "field inline", label + " ");
  const node = make(row, "select");
  for (const [value, text] of options) { const o = make(node, "option", "", text); o.value = value; }
  node.onchange = () => change(node.value);
  return node;
}

function check(parent, label, change) {
  const row = make(parent, "label", "field inline");
  const node = make(row, "input");
  node.type = "checkbox";
  node.onchange = () => change(node.checked);
  make(row, "span", "", label);
  return node;
}

export function buildWings(redraw) {
  const box = el("wingsBox");
  make(box, "h2", "", "Automatic flights");
  make(box, "p", "dim", "The colony hatches winged queens up to the number you set and flies when that many are ready. No queens, no flight. It works while you are away.");
  ui.shop = make(box, "div");
  ui.buy = make(ui.shop, "button", "", "Buy for " + WINGS.price + " Brood Jelly");
  ui.price = make(ui.shop, "p", "dim");
  ui.buy.onclick = () => { if (buyWings()) redraw(); };

  const orders = ui.orders = make(box, "div", "wings-orders");
  const set = key => value => { setWings(key, value); redraw(); };
  ui.on = check(orders, "Fly by itself", set("on"));
  ui.state = make(orders, "p");
  const pick = make(orders, "div", "danger-pick");
  const less = ui.less = make(pick, "button", "", "−");
  ui.count = make(pick, "b", "wings-count");
  const more = ui.more = make(pick, "button", "", "+");
  less.setAttribute("aria-label", "One winged queen less");
  more.setAttribute("aria-label", "One winged queen more");
  const step = by => () => { setWings("queens", game.settings.wings.queens + by); redraw(); };
  less.onclick = step(-1);
  more.onclick = step(1);
  ui.room = make(orders, "p");
  ui.last = check(orders, "Begin the last brood for them", set("last"));
  ui.size = select(orders, "Grow first to", WINGS.sizes.map(n => [String(n), ""]), v => { setWings("size", Number(v)); redraw(); });
  ui.land = select(orders, "Land at", [["", "wherever most of them go"]].concat(WINGS_LANDS.map(id => [id, LAND_NAMES[id]])), v => { setWings("land", v || null); redraw(); });
  ui.cost = make(orders, "p", "dim");
  ui.next = make(orders, "p", "dim");
  make(orders, "p", "dim", "It pays the jelly and the score of the flight. It is not counted as a flight for Haplotype, a species or the flights achievement, and it opens no Danger: those are for flights you take yourself.");
  ui.keep = make(orders, "p", "dim");
}

function roomText(order, ants, gate) {
  const usual = queenRoom(ants, gate), last = ants >= gate || lastBroodOn(game) ? lastRoom(ants, gate) : 0;
  const now = "Room now for " + usual + (last ? ", or " + last + " in a last brood. " : ". ");
  const at = sizeFor(order.queens, order.last, gate);
  if (at > wingsMost()) return now + queens(order.queens) + " would need " + fmt(at) + " ants, and this colony never grows past " + fmt(wingsMost() / 0.9) + ". Lower the number.";
  return now + queens(order.queens) + (order.last ? " fit in a last brood" : " fit") + " from " + fmt(at) + " ants on" +
    (at > order.size * gate ? ", so the colony grows to that and not only to " + fmt(order.size * gate) + "." : ".");
}

// what raising that many eats, at the size where it begins
function costText(order, ants, gate) {
  const usual = queenRoom(Math.max(ants, wantedSize(order, gate, wingsMost())), gate), rate = game.tally.rate || foodPerSecond(game);
  let protein = 0, meals = 0;
  for (let n = 0; n < order.queens; n++) if (n < usual) protein += queenProtein(n); else meals += lastMeal(n - usual);
  return "They eat " + fmt(protein) + " protein" + (meals ? " and " + fmt(meals * rate) + " food, " + fmtTime(meals) + " of what the colony earns" : "") + ". " +
    (order.last ? "No workers' egg is laid from the last brood to the flight, and the colony does not grow in that time: a queen who gets no food takes " + fmtTime(QUEENS.slowest) + "."
      : "Each takes " + Math.round(QUEENS.share * 100) + "% of the brood room while she grows.");
}

function stateText(order, ants, gate) {
  const held = wingsHeld(game);
  if (held === "off") return "Off. Nothing is raised and nobody flies by itself. Going to another nest, or calling off a last brood, switches it off too.";
  if (held === "trial") return "Waiting: nobody flies out of a trial.";
  if (held === "first") return "Waiting: the first flight of a line is yours to take.";
  const have = "Ready: " + queensReady(game) + " of " + order.queens + (queensGrowing(game) ? ", and " + queensGrowing(game) + " growing. " : ". ");
  const missing = [!autoShedOn() && "shedding her wings", !automationOn("autoLay") && "laying (Brood Instinct)"].filter(Boolean);
  const idle = missing.length ? " Not automatic: " + missing.join(" and ") + ". A new colony waits for you there." : "";
  const want = wantedSize(order, gate, wingsMost());
  if (lastBroodOn(game)) return have + "The last brood is running, and they fly when the number is reached." + idle;
  return have + (ants < want ? "The colony grows to " + fmt(want) + " ants first and has " + fmt(ants) + "." : "They fly when the number is reached.") + idle;
}

export function renderWings() {
  const open = wingsOpen(game);
  hide(el("wingsBox"), !open);
  if (!open) return;
  const owned = wingsOwned(game), order = game.settings.wings, ants = flightAnts(), gate = flightGate(game);
  hide(ui.shop, owned);
  hide(ui.orders, !owned);
  if (!owned) {
    ui.buy.disabled = wingsPurse(game) < WINGS.price;
    setText(ui.price, "You have " + fmt(wingsPurse(game)) + " to pay with, plain Royal Jelly included. " + keepText(game, "wings"));
    return;
  }
  if (ui.on.checked !== order.on) ui.on.checked = order.on;
  if (ui.last.checked !== order.last) ui.last.checked = order.last;
  ui.less.disabled = order.queens <= 1;
  ui.more.disabled = order.queens >= WINGS.most || lastBroodOn(game) && order.queens >= queensMost();
  setText(ui.count, order.queens + (order.queens === 1 ? " queen" : " queens"));
  [...ui.size.children].forEach((o, i) => setText(o, fmt(WINGS.sizes[i] * gate) + " ants"));
  if (document.activeElement !== ui.size) ui.size.value = String(order.size);
  if (document.activeElement !== ui.land) ui.land.value = order.land || "";
  setText(ui.state, stateText(order, ants, gate));
  setText(ui.room, roomText(order, ants, gate));
  setText(ui.cost, costText(order, ants, gate));
  setText(ui.next, "The next colony: " + (waysOpen(game) ? wayName(nextWay()) : "no way of living yet") +
    (dangerOpen(game) ? ", Danger " + Math.min(dangerReach(game), game.settings.next.danger || 0) : "") + ", as picked above for any flight." +
    (order.land ? " If no queen chooses the " + LAND_NAMES[order.land] + ", they land where most of them went." : ""));
  setText(ui.keep, keepText(game, "wings"));
}
