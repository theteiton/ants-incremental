// The choice of a way of living, on the Flight tab and in the flight window, and
// the lines that say what the colony being played lives on. The rules and every
// figure are in ways.js.
//
// Both places show one setting (settings.next.way). The tab shows all of them as
// cards, because there is time to read there; the window shows them as buttons
// with the rule of the picked one under them.
import { game, setNextWay, automationUnlocked } from "./game.js";
import { fmt, setText } from "./panels.js";
import { CASTES, soldierCount } from "./ants.js";
import { huntBonus, huntersOut } from "./raids.js";
import { aphidPlaces, digBarred, entranceClosed, herdersAtWork, minePlaces, miningDiggers, miningWorkers, LAYER_CM } from "./dig.js";
import { CELLS } from "./hunt.js";
import { dulosis } from "./matriline.js";
import { nestAnt } from "./species.js";
import { dangerRule } from "./danger.js";
import { lifeFor, lifeShares, picksWay } from "./lives.js";
import { capital, lifeSays, theAnt } from "./words.js";
import { WAY, WAYS, herdsWatched, minePay, outsidePay, preyPay, regionsHeld, wayBarred, wayById, wayShares, waysOpen } from "./ways.js";

const el = id => document.getElementById(id);
const hide = (node, value) => { if (node && node.hidden !== value) node.hidden = value; };
const x = n => "× " + (Math.round(n * 100) / 100);
const pct = n => Math.round(n * 1000) / 10 + "%";
const down = cm => cm < 100 ? cm + " cm" : cm / 100 + " m";
const REST = () => "Every other source of food pays " + pct(WAY.other) + ".";

// `rule` in figures, then what it is good and bad at. Never which land it suits:
// finding that out is the point.
export const WAY_TEXT = {
  none: {
    name: "A bit of everything",
    rule: () => "No single way. Every source of food pays in full and none pays more.",
    good: "Nothing goes wrong with it.", bad: "Nothing stands out either."
  },
  gather: {
    rule: () => "Foragers bring " + x(WAY.gather.out) + " what they do elsewhere, and " + pct(WAY.gather.region) + " more for every region held around the nest. " + REST(),
    good: "A quick start, autumn, and a colony that holds its ground.",
    bad: "A closed entrance, winter and lost regions all cut into the food."
  },
  mine: {
    rule: () => "The mine has " + x(WAY.mine.places) + " the places and pays " + x(WAY.mine.rate) + ", with " + pct(WAY.mine.layer) + " more for every " + LAYER_CM + " cm of depth, down to " + down(WAY.mine.deep * LAYER_CM) + ". With the entrance closed, foragers work at " + pct(WAY.mine.worker) + " of a digger wherever a place is free. " + REST(),
    good: "Depth, winter, and a nest that has to stay shut.",
    bad: "A small army, and food only as fast as the mine is enlarged."
  },
  hunt: {
    rule: () => (dulosis(game) ? "A soldier brings" : "A soldier costs " + pct(WAY.hunt.egg) + " of the usual food and brings") + " home as much as " + round(WAY.hunt.each * WAY.hunt.rest) + " foragers outside, up to " + round(WAY.hunt.each * (WAY.hunt.rest + WAY.hunt.kill * WAY.hunt.most)) + " when " + WAY.hunt.most + " fights were won lately, and more with what makes hunting richer. One more column can be out, and the pushes into the Territory come twice as often. " + REST(),
    good: "A large army, strong enemies, and a flight worth a lot of Strength.",
    bad: "Fewer ants. A quiet map, a winter or a closed entrance leaves the army hungry."
  },
  herd: {
    rule: () => "Every region held is pasture: " + pct(WAY.herd.region) + " more herds for each, on top of a barn with " + x(WAY.herd.places) + " the places at " + pct(WAY.herd.price) + " of the price. A herd pays only with a herder beside it and a soldier to watch it: one soldier watches " + WAY.herd.watch + ", and the first " + WAY.herd.alone + " need none. " + REST(),
    good: "Steady food that keeps growing with the barn.",
    bad: "A slow start, and it needs herders, soldiers, ground and a barn all at once."
  }
};
const round = n => Math.round(n * 10) / 10;
export const wayName = id => (wayById(id) || WAY_TEXT.none).name;

// what Standing Orders will lay to, or what the player should
export function sharesText(id) {
  if (!id) return automationUnlocked(game, "autoRatio") ? "Standing Orders go by your own shares." : "Lay as you like.";
  const s = wayShares(game, id), used = Object.keys(s).filter(k => s[k] > 0 && CASTES[k] && k !== "excavator" && k !== "gardener" && k !== "scout");
  const main = used.sort((a, b) => s[b] - s[a]).map(k => Math.round(s[k]) + "% " + CASTES[k].name.toLowerCase() + "s");
  const rest = "the rest foragers";
  return automationUnlocked(game, "autoRatio")
    ? "Standing Orders have shares of their own for it: " + main.join(", ") + ", " + rest + "."
    : "Lay about " + main.slice(0, 3).join(", ") + ", " + rest + ".";
}

// what is picked and can really be lived by this line
export function nextWay() {
  const id = game.settings.next && game.settings.next.way;
  return id && !wayBarred(game, id) ? id : null;
}

const CHOICES = [null].concat(WAYS.map(w => w.id));
const cards = [], chips = [];
let detail = null, ownShares = null, oneWay = null, lists = [];

function make(parent, tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  parent.appendChild(node);
  return node;
}

function option(parent, className, id, redraw) {
  const node = make(parent, "button", className);
  node.type = "button";
  node.setAttribute("role", "radio");
  node.onclick = () => { if (setNextWay(id)) redraw(); };
  return node;
}

function group(box, name) {
  const node = make(box, "div", name);
  node.setAttribute("role", "radiogroup");
  node.setAttribute("aria-label", "Way of living");
  return node;
}

export function buildWays(redraw) {
  const box = el("nextWay");
  make(box, "h3", "", "Way of living");
  make(box, "p", "dim", "What the next colony lives on, from its landing to its flight.");
  oneWay = make(box, "p", "way-now");
  oneWay.plain = true;
  ownShares = make(box, "p", "dim", "The shares each way lays by can be changed in Settings once it is picked; your own are kept for colonies without a way.");
  const list = group(box, "way-list");
  lists.push(list);
  for (const id of CHOICES) {
    const t = WAY_TEXT[id || "none"], node = option(list, "land-offer way-card", id, redraw);
    make(node, "b", "", wayName(id));
    make(node, "span", "", t.rule());
    make(node, "i", "", "Good: " + t.good);
    make(node, "i", "", "Bad: " + t.bad);
    cards.push({ id, node, shares: make(node, "i") });
  }
  const small = el("modalWay");
  make(small, "h3", "", "How they live there");
  const row = group(small, "way-chips");
  for (const id of CHOICES) chips.push({ id, node: option(row, "chip", id, redraw) });
  lists.push(row);
  detail = make(small, "p", "way-detail dim");
  detail.plain = true;
}

function mark(list, now) {
  for (const { id, node } of list) {
    const on = id === now;
    node.classList.toggle("picked", on);
    node.setAttribute("aria-checked", on ? "true" : "false");
    const barred = !!id && !!wayBarred(game, id);
    if (node.disabled !== barred) node.disabled = barred;
  }
}

export function renderWays() {
  const open = waysOpen(game);
  if (open) hide(el("nextBox"), false);
  hide(el("nextWay"), !open);
  hide(el("modalWay"), !open);
  if (!open) return;
  // an ant who lives one way only has nothing to pick
  const life = lifeFor(nestAnt(game)), picks = !life || picksWay({ life });
  for (const node of lists) hide(node, !picks);
  hide(oneWay, picks);
  hide(ownShares, !picks || !automationUnlocked(game, "autoRatio"));
  if (!picks) {
    const says = capital(theAnt(nestAnt(game))) + " lives one way only. " + lifeSays(life);
    setText(oneWay, says);
    setText(detail, says);
    return;
  }
  const now = nextWay();
  mark(cards, now);
  mark(chips, now);
  for (const { id, shares } of cards) setText(shares, (id && wayBarred(game, id)) || sharesText(id));
  for (const { id, node } of chips) setText(node, wayName(id));
  const t = WAY_TEXT[now || "none"];
  setText(detail, t.rule() + " Good: " + t.good + " Bad: " + t.bad + " " + sharesText(now));
}

// ------------------------------------------------------ the colony being played

// what decides its food right now
export function wayNow() {
  const held = regionsHeld(game), regions = dangerRule(game, "poor") ? "held regions give nothing at this Danger" : held + " of " + CELLS + " regions held";
  if (game.way === "gather") {
    return regions[0].toUpperCase() + regions.slice(1) + ", so a forager outside brings " + x(outsidePay(game)) + (entranceClosed(game) ? ", but the entrance is closed and nothing comes in." : ".");
  }
  if (game.way === "mine") {
    const shut = miningWorkers(game);
    return fmt(miningDiggers(game)) + (shut > 0 ? " diggers and " + fmt(shut) + " foragers" : " diggers") + " in " + fmt(minePlaces(game)) + " places, and at " +
      down((game.dig.depth || 0) * LAYER_CM) + " the mine pays " + x(minePay(game)) + ".";
  }
  if (game.way === "hunt") {
    const kills = Math.min(WAY.hunt.most, game.kills || 0);
    return fmt(huntersOut(game)) + " hunters out, each worth " + round(preyPay(game, huntBonus(game))) + " foragers. Fights won lately: " + round(kills) + " of the " + WAY.hunt.most + " that count" +
      (entranceClosed(game) ? ", but the entrance is closed and nobody hunts." : ".");
  }
  return fmt(herdersAtWork(game)) + " herds milked: " + fmt(game.ants.herder) + " herders, " + fmt(aphidPlaces(game)) + " places with " + regions + ", and " +
    fmt(soldierCount(game)) + " soldiers who can watch " + fmt(herdsWatched(game, soldierCount(game))) + ".";
}

export function renderWayNow() {
  const node = el("wayNow");
  hide(node, !game.way);
  if (!game.way) return;
  setText(el("wayNowName"), wayName(game.way));
  setText(el("wayNowText"), wayNow());
}

// over the shares in Settings: whose they are
export function sharesNote() {
  hide(el("ratioWay"), !game.way && !lifeShares(game));
  if (lifeShares(game)) setText(el("ratioWay"), "These are the shares for how this colony lives. What you change is kept for the next colony that lives so; your own shares are untouched.");
  else if (game.way) setText(el("ratioWay"), "This colony lives as " + wayName(game.way) + ", and these are the shares for that. What you change is kept for the next colony that lives so. Your own shares are untouched and come back with a colony that has no way.");
}
