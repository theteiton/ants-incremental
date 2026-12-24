// The choice of landing place at the nuptial flight, and the strip under the
// queen that says what the land is doing. The rules are in landing.js; this
// only shows them, and the one button it has presses what the Dig tab already
// offers.

import { game, landingOffers, setEntrance } from "./game.js";
import { fmt, fmtTime } from "./panels.js";
import { digBarred, digUnlocked, entranceClosed, LAYER_CM } from "./dig.js";
import { AREAS, CELLS, newBoard, bossesLeft, heldCells, huntUnlocked } from "./hunt.js";
import { POOLS, runRoster } from "./bestiary.js";
import { FARM, HILLS, RIVER, habitatOf, nextSpaceAt, offerRng, roomsCut, roomSpaces, spacesFree } from "./landing.js";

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
      " minutes. Close the entrance before it does, or the water takes " + pct(RIVER.brood) +
      " of the brood and " + pct(RIVER.ants) + " of the workers, and nothing hatches or mines for " + minutes(RIVER.wet) + " minutes.",
    gain: () => "Water that gets in also brings drowned insects: protein. Once it falls, food from outside is doubled for " +
      minutes(RIVER.silt) + " minutes. Eggs develop " + pct(RIVER.hatch - 1) + " faster, and she can close the entrance from the start."
  },
  hills: {
    cost: () => "Rooms are cut into rock and need a space. The nest starts with " + HILLS.spaces + ", and every " +
      HILLS.layersPerSpace * LAYER_CM + " cm of shaft opens one more. Digging takes " + HILLS.work + " times the work.",
    gain: () => "Diggers mine " + HILLS.mine + " times as much, rooms cost half the food, and relics and empty chambers turn up twice as often."
  },
  farmland: {
    cost: () => "The plough passes every " + minutes(FARM.every) + " minutes and clears the Doorstep: held ground is lost and a column caught outside loses " +
      "a third of its fighters.",
    gain: () => "The ground starts empty, so columns can simply walk onto it. It pays double while it is held, and few creatures come. Only the bosses stay, at the field's edge."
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
  const tier = (game.hunt && game.hunt.tier) || 0;
  const cards = [];
  for (const offer of landingOffers()) {
    const facts = landFacts(offer, tier);
    const card = document.createElement("button");
    card.className = "land-offer";
    card.setAttribute("role", "radio");
    card.setAttribute("aria-checked", "false");
    const lines = [["b", LAND_NAMES[offer.habitat]], ["span", LAND_RULES[offer.habitat].cost()],
      ["span", LAND_RULES[offer.habitat].gain()], ["i", facts.ground + " " + facts.beasts]];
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
}

// ------------------------------------------------------------------- the strip

function lastText(last) {
  if (!last) return "";
  if (last.k === "dry") return " The nest stayed dry last time.";
  if (last.k === "soaked") {
    return " The last flood took " + fmt(last.n) + (last.n === 1 ? " egg" : " eggs") + " and " + fmt(last.a || 0) +
      (last.a === 1 ? " worker" : " workers") + ", and left " + fmt(last.p) + " protein.";
  }
  return " The last pass cleared " + fmt(last.held) + " held and " + fmt(last.beasts) +
    (last.beasts === 1 ? " creature" : " creatures") + (last.lost > 0 ? ", and " + fmt(last.lost) + " fighters died outside" : "") + ".";
}

function riverState(L) {
  const time = fmtTime(L.clock);
  const closed = entranceClosed(game);
  const door = !digBarred(game);
  if (L.phase === "rising") {
    return { text: "The river is rising. The water is here in " + time + "." +
      (!door ? "" : closed ? " The entrance is closed: the nest will stay dry." : " The entrance is open."),
    alert: !closed, act: door && !closed ? "close" : null };
  }
  if (L.phase === "flood") {
    return { text: L.soaked ? "The water is in the nest. It falls in " + time + "." + lastText(L.last)
      : "The water stands at the closed entrance. It falls in " + time + ". Opening now lets it in.", alert: L.soaked };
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
  if (!digUnlocked(game)) return { text: "The nest is cut into rock. Each room will need a space." };
  const free = spacesFree(game);
  return { text: roomsCut(game) + " of " + roomSpaces(game) + " spaces in the rock are used. The next opens at " +
    nextSpaceAt(game) * LAYER_CM + " cm" + (free > 0 ? "; the Dig tab is where you choose what a free one becomes." : "; more diggers reach it sooner."),
  alert: free > 0 };
}

function farmState(L) {
  if (!huntUnlocked(game)) return { text: "The field is freshly turned." };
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
  open: { label: "Open the entrance", run: () => setEntrance(false) }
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
  const button = el("landDo");
  setHidden(button, !st.act);
  if (st.act) {
    setText(button, DO[st.act].label);
    button.onclick = DO[st.act].run;
  }
}
