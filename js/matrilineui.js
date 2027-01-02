// The Matriline tab: who the line is, what it can become, and what it buys.
//
// Rules are in matriline.js, tree.js, traits.js and species.js; this file only shows them. Every
// name goes through words.js, because the player picks which of its two names is
// the large one.

import { fmt, setText, watch } from "./panels.js";
import { buyMatrilineUpgrade, currentSpecies, doMatrilineReset, flightReady, game,
  flightAnts, haplotype, jellyBanked, lineageComplete, matrilineChoices, matrilineCount, matrilinePays, matrilineFlights, matrilineJellyNeeded,
  matrilineReady, matrilineTrialLevels, matrilineUpgradeOwned, MATRILINE_UPGRADES, passiveScale, prestigeUpgradeOwned,
  PRESTIGE_UPGRADES, SPECIES_TARGET, speciesFinished, speciesPoints } from "./game.js";
import { EVOLVE_HAPLOTYPE, FLIGHT_COUNTS, matrilineAutoLevels, MATRILINE_JELLY_PER_LEVEL, sizeNeeded, sizeReached } from "./matriline.js";
import { GENERIC, speciesById } from "./species.js";
import { lifeFor } from "./lives.js";
import { matrilineShown } from "./reveal.js";
import { FIRST_ANT, TOP_TIER, TRAIT_TOP, antById, becomes, givesOf, pathAfter, pathOf, sideOf, tierOf, traitLevel, traitsOfPath } from "./tree.js";
import { TRAITS, traitFigure, traitList, traitSays } from "./traits.js";
import { challengeById, greatLevel } from "./challenges.js";
import { keptByTrials, keptIds } from "./keepers.js";
import { matrilineEnds } from "./resetsui.js";
import { trialAsking, trialConfirmed } from "./trialcards.js";
import { antName, antOther, antShort, anAnt, capital, groupName, haplo, inWords, lifeSays, traitName, traitOther, upgradeName, upgradeOther, word } from "./words.js";

const el = id => document.getElementById(id);
const hide = (node, on) => { if (node.hidden !== !!on) node.hidden = !!on; };
const count = (n, one, many) => fmt(n) + " " + (n === 1 ? one : many || one + "s");

function make(parent, tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  parent.appendChild(node);
  return node;
}

// the small line under a name: "genus · Solenopsis", or "Fire ant · genus"
function smallLine(parent) {
  const box = make(parent, "span", "ant-other");
  const a = make(box, "span"), b = make(box, "i"), c = make(box, "span");
  return id => {
    const other = antOther(id);
    setText(a, other.latin ? other.tag + " · " : other.name);
    setText(b, other.latin ? other.name : "");
    setText(c, other.latin || !other.tag ? "" : " · " + other.tag);
  };
}

// ------------------------------------------------------------- who she is

let who = null;
function renderWho() {
  const id = currentSpecies(game), ant = antById(id), own = speciesById(id);
  setText(who.name, antName(id));
  setText(who.tier, ant ? "Tier " + ant.tier + " · " + groupName(ant.branch) : "");
  hide(who.small, !ant);
  who.other(id);
  setText(who.line, ant ? ant.line : "No kind of her own yet. The first " + word("matriline").toLowerCase() + " gives her one.");
  setText(who.rule, own ? own.rule : lifeSays(lifeFor(id)));
  setText(who.points, !own ? "" : speciesFinished(game, id) ? "Finished. " + traitName(ant.trait) + " stays with every later line."
    : speciesPoints(game, id) + " of " + SPECIES_TARGET + " points until she is finished and leaves " + traitName(ant.trait) +
      " to every later line. A flight is 1, a trial level 2, each of her first two adaptations 4.");
  const path = pathOf(game);
  who.dots.forEach((dot, i) => {
    dot.className = i < path.length - 1 ? "been" : i === path.length - 1 ? "here" : "";
    setText(dot, path[i] ? antShort(path[i]) : String(i + 1));
  });
}

// ------------------------------------------------------ what she can become

// a choice is kept by who it is, so a list that changes never moves it
let picked = null;
const cards = [];
const same = (a, b) => !!a && !!b && a.id === b.id && a.how === b.how;

// "Kept Trail 1 → 2", and what that means in figures
function gains(choice) {
  if (choice.how === "stay") return [];
  if (choice.how === "start" && choice.id !== FIRST_ANT) return traitsAfter(choice);
  const scale = passiveScale(game);
  return givesOf(choice.id).map(([id, n]) => {
    const from = choice.how === "up" ? traitLevel(game, id) : 0, to = Math.min(TRAIT_TOP, from + n);
    return { head: traitName(id) + " " + (from ? from + " → " + to : to), raises: from > 0,
      says: traitSays(id, to, scale), was: from ? "Now " + traitFigure(id, from, scale) + "." : "" };
  }).sort((a, b) => b.raises - a.raises);
}

// a line that begins with one of the six brings what the ants before her gave
function traitsAfter(choice) {
  const levels = traitsOfPath(pathAfter(game, choice));
  return [{ head: Object.keys(levels).map(id => traitName(id) + " " + levels[id]).join(", "), raises: false,
    says: "The line begins at tier " + tierOf(choice.id) + ", with the traits of the ants before her.", was: "" }];
}

function renderChoices(list) {
  if (picked && !list.some(c => same(c, picked))) picked = null;
  cards.forEach((card, i) => {
    const c = list[i];
    hide(card.box, !c);
    if (!c) return;
    const ant = antById(c.id), own = speciesById(c.id), got = gains(c), now = antById(currentSpecies(game));
    card.choice = c;
    setText(card.name, antName(c.id));
    card.other(c.id);
    setText(card.mark, c.how === "stay" ? "stays" : c.how === "start" ? now ? "new line" : "" : got.some(g => g.raises) ? "raises a trait" : "new trait");
    card.gains.forEach((row, j) => {
      const g = got[j];
      hide(row.box, !g);
      if (!g) return;
      setText(row.head, g.head);
      setText(row.says, g.says);
      hide(row.was, !g.was);
      setText(row.was, g.was);
    });
    setText(card.rule, c.how === "stay" ? "Another " + word("matriline").toLowerCase() + " as she is. It pays, and adds no trait."
      : own ? "Her own rule: " + own.rule : lifeSays(lifeFor(c.id)) ? "How she lives: " + lifeSays(lifeFor(c.id)) : "");
    hide(card.rule, !card.rule.textContent);
    setText(card.why, c.how === "up" && now ? capital(now.to[c.id]) + "." : c.how === "start" && now ? "The traits of this line end with it." : "");
    hide(card.why, !card.why.textContent);
    card.box.classList.toggle("active", same(c, picked));
    card.box.classList.toggle("fantasy", sideOf(c.id) === "fantasy");
  });
}

// What still stands before the next one, each with how far it is.
function gates() {
  const owned = PRESTIGE_UPGRADES.filter(u => prestigeUpgradeOwned(game, u)).length;
  const need = matrilineJellyNeeded(game), size = sizeNeeded(game);
  const best = sizeReached(game, flightReady() ? flightAnts() : 0);
  const rows = [
    { met: lineageComplete(game), text: "Royal Lineage: " + owned + " of " + PRESTIGE_UPGRADES.length + " adaptations" },
    { met: jellyBanked(game) >= need, text: "Royal Jelly: " + fmt(Math.min(need, jellyBanked(game))) + " of " + fmt(need) + ". A flight counts for " + FLIGHT_COUNTS + " at most" }
  ];
  if (size && becomes(currentSpecies(game)).length) {
    rows.push({ met: best >= size, text: "One flight by hand with " + fmt(size) + " ants" + (best >= size ? "" : best ? ". The largest so far had " + fmt(best) : "") });
  }
  return rows;
}

const gateRows = [];
function renderGate() {
  const list = gates();
  gateRows.forEach((row, i) => {
    hide(row, !list[i]);
    if (!list[i]) return;
    row.classList.toggle("met", list[i].met);
    setText(row, (list[i].met ? "✓ " : "○ ") + list[i].text);
  });
}

function renderButton(list) {
  const button = el("btnMatriline"), choice = list.find(c => same(c, picked));
  button.disabled = !choice || !choice.open;
  setText(button, !list.some(c => c.open) ? "Not yet"
    : !choice ? "Pick one above"
    : !choice.open ? "She needs the larger flight first"
    : trialAsking(button) ? "Sure? This ends the colony and the Royal Lineage."
    : choice.how === "stay" ? "Stay " + antShort(choice.id)
    : choice.how === "start" && currentSpecies(game) !== GENERIC ? "Begin a new line as " + anAnt(choice.id) : "Become " + anAnt(choice.id));
}

// -------------------------------------------------------- what she carries

const traitRows = [];
function renderTraits() {
  const list = traitList(game), scale = passiveScale(game);
  hide(el("matCarries"), !list.length);
  while (traitRows.length < list.length) {
    const box = make(el("matTraits"), "li");
    traitRows.push({ box, name: make(box, "b"), other: make(box, "span", "ant-other"), says: make(box, "span", "ant-gain") });
  }
  traitRows.forEach((row, i) => {
    const t = list[i];
    hide(row.box, !t);
    if (!t) return;
    setText(row.name, traitName(t.id) + " " + t.level);
    setText(row.other, traitOther(t.id));
    setText(row.says, traitSays(t.id, t.level, scale));
  });
}

// ---------------------------------------------------------- the adaptations

const upgradeCards = {};
const OLDEST = Object.keys(TRAITS).filter(id => TRAITS[id].old);
function buildUpgrades() {
  for (const u of MATRILINE_UPGRADES) {
    const card = make(el(u.species ? "matHerList" : "matUpgradeList"), "button", "upgrade mat-upgrade " + u.group);
    const head = make(card, "div", "upgrade-head");
    const ui = upgradeCards[u.id] = { card, name: make(head, "b"), other: make(card, "span", "ant-other"),
      desc: make(card, "span", "upgrade-desc"), cost: make(card, "span", "upgrade-cost") };
    setText(ui.desc, u.desc);
    card.addEventListener("click", () => { if (buyMatrilineUpgrade(u.id)) redraw(); });
    watch(card, { title: u.name, body: u.desc, note: () => "COSTS\n  · " + haplo(u.cost, fmt), warn: false });
  }
}

function renderUpgrades() {
  const line = currentSpecies(game);
  hide(el("matHer"), !speciesById(line));
  const inSight = matrilineShown(game), beyond = MATRILINE_UPGRADES.filter(u => !u.species && !inSight(u)).length;
  hide(el("matAhead"), !beyond);
  setText(el("matAhead"), beyond + (beyond === 1 ? " more comes" : " more come") + " into view as you gather " + word("haplotype") + ".");
  for (const u of MATRILINE_UPGRADES) {
    const ui = upgradeCards[u.id];
    hide(ui.card, u.species && u.species !== line || !inSight(u));
    const owned = matrilineUpgradeOwned(game, u.id), afford = haplotype(game) >= u.cost;
    const kept = u.effect.type === "inherit" && keptIds(game).includes(u.effect.prestige) &&
      (!u.effect.also || keptIds(game).includes(u.effect.also));
    setText(ui.name, upgradeName(u.id));
    setText(ui.other, upgradeOther(u.id));
    setText(ui.desc, inWords(u.desc) + (u.id === "mat_express_1" ? " They are " + OLDEST.map(traitName).join(", ") + "." : "") + (kept && !owned ? " The trials already keep this." : ""));
    setText(ui.cost, owned ? "bought" : haplo(u.cost, fmt));
    ui.cost.classList.toggle("affordable", !owned && afford);
    ui.cost.classList.toggle("owned-tag", owned);
    ui.card.classList.toggle("owned", owned);
    ui.card.disabled = owned || !afford;
  }
}

// ----------------------------------------------------------------- the tab

let redraw = () => {};
export function buildMatriline(render) {
  redraw = render;
  const box = el("matNow");
  const name = make(box, "b", "ant-name"), other = smallLine(box);
  who = { name, other, small: box.children[1], tier: make(box, "span", "ant-tier"), line: make(box, "p", "ant-line"), rule: make(box, "p"), points: make(box, "p", "dim") };
  const row = make(box, "ol", "ant-path");
  who.dots = Array.from({ length: TOP_TIER }, () => make(row, "li"));
  for (let i = 0; i < 9; i++) {
    const card = { box: make(el("matPickList"), "button", "ant-card") };
    const head = make(card.box, "span", "ant-head");
    card.name = make(head, "b");
    card.mark = make(head, "span", "ant-mark");
    card.other = smallLine(card.box);
    card.gains = [0, 1].map(() => {
      const box = make(card.box, "span", "ant-gain");
      return { box, head: make(box, "b"), says: make(box, "span", "ant-says"), was: make(box, "span", "ant-was") };
    });
    card.rule = make(card.box, "span", "ant-rule");
    card.why = make(card.box, "span", "ant-why");
    card.box.addEventListener("click", () => {
      // the question on the button was asked about the ant picked before
      if (!same(card.choice, picked)) el("btnMatriline").dataset.asked = "";
      picked = card.choice;
      redraw();
    });
    cards.push(card);
  }
  for (let i = 0; i < 3; i++) gateRows.push(make(el("matGate"), "li"));
  buildUpgrades();
  el("btnMatriline").addEventListener("click", () => {
    const button = el("btnMatriline");
    // asked on the button itself, as a trial does: confirm() returns false
    // inside a blocked embed and reads as a dead button
    if (!trialConfirmed(button, render)) { render(); return; }
    doMatrilineReset(picked.id, picked.how);
    picked = null;
    render();
  });
}

export function renderMatriline(trialsText) {
  setText(el("matHaploTally"), haplo(haplotype(game), fmt));
  setText(el("matResetTally"), inWords(count(matrilineCount(game), "matriline") + " behind her"));
  setText(el("matBoxHead"), word("matriline"));
  const list = matrilineChoices(), id = currentSpecies(game), end = !!antById(id) && !becomes(id).length;
  renderWho();
  setText(el("matNextHead"), end ? "Her line is complete" : id === GENERIC ? "What the line becomes" : "What she can become");
  hide(el("matEnd"), !end);
  hide(el("matSides"), sideOf(id) === "fantasy" || !list.some(c => c.how === "up" && sideOf(c.id) === "fantasy"));
  renderChoices(list);
  renderGate();
  renderTraits();
  setText(el("matDesc"), inWords("The Royal Jelly and the Royal Lineage begin again. " + (picked && picked.how === "stay" ? "The line stays as it is and keeps its traits."
    : picked && picked.how === "start" && currentSpecies(game) !== GENERIC ? "A new line begins without the traits of this one. What finished ants left stays." : end && !picked ? "" : "The line goes one tier up and keeps its traits.") +
    (keptByTrials(game).length ? " The trials keep " + keptByTrials(game).map(k => k.name).join(", ") + "." : "") +
    (greatLevel(game) >= 1 ? " The studies stay, thanks to " + challengeById("great4").name + "." : "") +
    (greatLevel(game) >= 3 && picked && picked.how === "start" && currentSpecies(game) !== GENERIC ? " One level of this line's strongest trait stays as well." : "")));
  const last = flightReady() ? 1 : 0, flights = matrilineFlights(game) + last, levels = matrilineTrialLevels(game);
  setText(el("matYield"), matrilineReady(game)
    ? "It pays " + haplo(matrilinePays(picked ? picked.how : "stay"), fmt) + ", for " + count(flights, "flight")+ " and " + count(levels, "trial level") + (matrilineAutoLevels(game) ? ", " + matrilineAutoLevels(game) + " more that played themselves" : "") + (picked && picked.how === "up" ? ", and " + EVOLVE_HAPLOTYPE + " for the step" : "") + ". " + inWords(matrilineEnds())
    : "Each trial level ever cleared takes " + MATRILINE_JELLY_PER_LEVEL + " off the Royal Jelly it asks for.");
  setText(el("matTrials"), trialsText);
  renderButton(list);
  renderUpgrades();
}
