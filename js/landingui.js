// The choice of landing place at the nuptial flight, and the strip above every
// tab that says what the land is doing. The rules are in landing.js; this
// only shows them, and the one button it has presses what the Dig tab already
// offers.

import { game, flightLands, landingOffers, queenSpace, setEntrance } from "./game.js";
import { fmt, fmtTime } from "./panels.js";
import { lifeDigs } from "./lives.js";
import { digBarred, digUnlocked, entranceClosed, roomPayable, roomOpen, LAYER_CM, ROOM_KINDS } from "./dig.js";
import { AREAS, CELLS, newBoard, bossesLeft, heldCells, circlesTaken, huntUnlocked } from "./hunt.js";
import { POOLS, runRoster } from "./bestiary.js";
import { NANITIC_GENERATION } from "./ants.js";
import { LAND_WINTER } from "./winterui.js";
import { isWinter } from "./winter.js";
import { FARM, HILLS, HILLS_KEEP, RIVER, habitatOf, nextSpaceAt, offerRng, roomsCut, roomSpaces, spacesFree } from "./landing.js";

const el = id => document.getElementById(id);
const setText = (node, text) => { if (node && node.textContent !== text) node.textContent = text; };
const setHidden = (node, hidden) => { if (node && node.hidden !== hidden) node.hidden = hidden; };
const pct = x => Math.round(x * 100) + "%";
const minutes = s => Math.round(s / 60);

export const LAND_NAMES = { river: "Riverbank", hills: "Hills", farmland: "Farmland" };

// What she would be choosing. `cost` is the rule, `gain` what the land gives.
export const LAND_RULES = {
  river: {
    cost: () => "The river rises every " + minutes(RIVER.calm + RIVER.rising + RIVER.flood + RIVER.silt) +
      " minutes. Close the entrance in time, or it takes " + pct(RIVER.brood) + " of the brood and " + pct(RIVER.ants) +
      " of the workers, and nothing hatches or mines for " + minutes(RIVER.wet) + " minutes.",
    gain: () => "Eggs develop " + pct(RIVER.hatch - 1) + " faster, and after each rise food from outside is doubled for " + minutes(RIVER.silt) + " minutes."
  },
  hills: {
    cost: () => "The nest is cut into rock. It has space for " + HILLS.spaces + " rooms, and only digging opens more: one every " +
      HILLS.layersPerSpace * LAYER_CM + " cm, at " + HILLS.work + " times the work.",
    gain: () => "Diggers mine " + HILLS.mine + " times as much, and rooms cost half the food."
  },
  farmland: {
    cost: () => "The plough passes every " + minutes(FARM.every) + " minutes. All held ground is lost, and a third of any column caught outside.",
    gain: () => "After each pass the ground around the nest is empty. Columns just walk onto it, and it pays double until the next."
  }
};

// ----------------------------------------------------- what is known of a land
//
// Two true things about this seed: the ground there is more of than usual, and
// the less common families that live in it.
const AREA_WEIGHT = AREAS.reduce((n, a) => n + a.weight, 0);

export function landFacts(offer, tier) {
  const counts = {};
  for (const c of newBoard(offerRng(offer.land, tier), offer.land, tier)) counts[c.area] = (counts[c.area] || 0) + 1;
  let most = null;
  for (const a of AREAS) {
    const n = counts[a.id] || 0;
    const over = n / (CELLS * a.weight / AREA_WEIGHT);
    if (n >= 2 && (!most || over > most.over)) most = { name: a.name.toLowerCase(), n, over };
  }
  const roster = runRoster(offer.land, offer.habitat);
  const rare = POOLS.filter(p => roster.pools.has(p.id) && p.chance <= 0.75)
    .sort((a, b) => a.chance - b.chance).slice(0, 3).map(p => p.name);
  return {
    ground: "A lot of " + most.name + ": " + most.n + " of " + CELLS + " regions around the nest.",
    beasts: rare.length ? "Seen there: " + rare.join(", ") + "." : "Nothing rare has been seen there."
  };
}

// ------------------------------------------------------------------ the choice

let picked = null;

export function pickedLand() {
  return picked;
}

export function offerLands() {
  picked = null;
  const box = el("landOffers");
  box.replaceChildren();
  const tier = circlesTaken(game);
  const cards = [];
  const places = flightLands();
  for (const { offer, queens } of places) {
    const facts = landFacts(offer, tier);
    const card = document.createElement("button");
    card.className = "land-offer";
    card.setAttribute("role", "radio");
    card.setAttribute("aria-checked", "false");
    const lines = [["b", LAND_NAMES[offer.habitat]], ["span", LAND_RULES[offer.habitat].cost()],
      ["span", LAND_RULES[offer.habitat].gain()], ["i", LAND_WINTER[offer.habitat]()], ["i", facts.ground + " " + facts.beasts]];
    if (queens > 1) {
      lines.splice(1, 0, ["em", fmt(queens) + " queens come down here together: " + fmt(queens) +
        " times the reserves and wings, and " + fmt(NANITIC_GENERATION * queens) + " founding workers in place of " + NANITIC_GENERATION + "."]);
    }
    if (offer.habitat !== "farmland" && digBarred(game)) {
      lines.push(["i", offer.habitat === "hills"
        ? "A column on the march digs no nest, so the rock changes nothing for her."
        : "A column on the march has no entrance to close, so the water always reaches the brood."]);
    }
    for (const [tag, text] of lines) {
      const line = document.createElement(tag);
      line.textContent = text;
      card.appendChild(line);
    }
    card.onclick = () => {
      picked = offer;
      for (const c of cards) {
        const on = c.offer === offer;
        c.card.classList.toggle("picked", on);
        c.card.setAttribute("aria-checked", on ? "true" : "false");
      }
      el("flightConfirm").disabled = false;
      setText(el("flightConfirm"), "Fly to the " + LAND_NAMES[offer.habitat].toLowerCase());
    };
    cards.push({ card, offer });
    box.appendChild(card);
  }
  el("flightConfirm").disabled = true;
  setText(el("flightConfirm"), "Pick a place first");
  // somewhere else was in reach, and it takes another queen to find it
  const missed = landingOffers().length - places.length;
  setHidden(el("landMissed"), missed < 1);
  setText(el("landMissed"), "No queen found the " + (missed === 1 ? "third place" : "other " + missed + " places") + " this time." +
    (queenSpace() > 0 ? " Cancel and raise another, and she may." : ""));
  if (cards.length === 1) cards[0].card.onclick();
}

// ------------------------------------------------------------------- the strip

function lastText(last) {
  if (!last) return "";
  if (last.k === "dry") return " The nest stayed dry last time.";
  if (last.k === "soaked") {
    return " The last flood took " + fmt(last.n) + (last.n === 1 ? " egg" : " eggs") + " and " + fmt(last.a || 0) +
      (last.a === 1 ? " worker" : " workers") + ", and left " + fmt(last.p) + " protein.";
  }
  return " The last pass cleared " + (last.held > 0 ? fmt(last.held) + " held and " : "") + fmt(last.beasts) +
    (last.beasts === 1 ? " creature" : " creatures") + (last.lost > 0 ? ", and " + fmt(last.lost) + " fighters died outside" : "") + ".";
}

function riverState(L) {
  const time = fmtTime(L.clock);
  if (L.phase === "calm" && isWinter(game)) return { text: "The river is frozen. It rises soon after the thaw." };
  const closed = entranceClosed(game);
  const door = !digBarred(game);
  if (L.phase === "rising") {
    return { text: "The river is rising. The water is here in " + time + "." +
      (!door ? "" : closed ? " The entrance is closed: the nest will stay dry." : " The entrance is open."),
    alert: !closed, act: door && !closed ? "close" : null };
  }
  if (L.phase === "flood") {
    return { text: L.soaked ? "The water is in the nest. It falls in " + time + "." + lastText(L.last)
      : "The water stands at the closed entrance. It falls in " + time + ". Opening now lets it in." };
  }
  if (L.phase === "silt") {
    return { text: "The river has fallen. Food from outside is doubled for " + time + "." +
      (closed ? " The entrance is still closed." : ""), alert: closed, act: closed ? "open" : null };
  }
  return { text: (game.emerged > 0 ? "The river rises in " + time + "." : "The river is low until the first workers emerge.") +
    lastText(L.last) + (closed ? " The entrance is closed." : ""), act: closed ? "open" : null };
}

function hillState() {
  if (digBarred(game)) return { text: "A column on the march digs no nest here." };
  if (!digUnlocked(game)) return { text: "The nest is cut into rock. A building will need one space for every three levels." };
  const next = lifeDigs(game) ? " The next opens at " + nextSpaceAt(game) * LAYER_CM + " cm." : " The next opens as the colony grows.";
  const free = spacesFree(game);
  if (free > 0) {
    // the colony leaves these to the player, so say it as soon as one can be paid for
    const due = ROOM_KINDS.some(k => roomOpen(game, k) && roomPayable(game, k));
    return { text: free + " of " + roomSpaces(game) + " spaces in the rock " + (free === 1 ? "is" : "are") +
      " free. The colony cuts only the room it is short of and keeps the last " + HILLS_KEEP + " for galleries; the rest is for you to say." + next,
    due, act: due && el("tab-dig") && el("tab-dig").hidden ? "rooms" : null };
  }
  return { text: "All " + roomSpaces(game) + " spaces in the rock are used." + next + (lifeDigs(game) ? " More diggers reach it sooner." : "") };
}

function farmState(L) {
  if (!huntUnlocked(game)) return { text: "The field is freshly turned." };
  if (isWinter(game)) return { text: "The field is frozen and no plough passes. The next pass is " + fmtTime(L.clock) + " after the thaw." };
  const soon = L.clock <= FARM.warn;
  const held = heldCells(game).length;
  const bosses = bossesLeft(game);
  return { text: "The plough passes in " + fmtTime(L.clock) + "." + (soon ? " Call every column home before it does."
    : held > 0 ? " " + fmt(held) + " held at double until then." + (bosses ? "" : " No boss is left to stop the circle.")
      : " The ground is open: send columns out from the Hunt." + lastText(L.last)),
  alert: soon };
}

const DO = {
  close: { label: "Close the entrance", run: () => setEntrance(true) },
  open: { label: "Open the entrance", run: () => setEntrance(false) },
  rooms: { label: "Choose a room", run: () => el("tabButton-dig").click() }
};

export function renderLand() {
  const id = habitatOf(game);
  const strip = el("landStrip");
  setHidden(strip, !id);
  if (!id) return;
  const L = game.landing;
  const st = id === "river" ? riverState(L) : id === "hills" ? hillState() : farmState(L);
  setText(el("landName"), LAND_NAMES[id]);
  setText(el("landText"), st.text);
  strip.classList.toggle("alert", !!st.alert);
  strip.classList.toggle("due", !!st.due);
  const button = el("landDo");
  setHidden(button, !st.act);
  if (st.act) {
    setText(button, DO[st.act].label);
    button.onclick = DO[st.act].run;
  }
}
