// The Matriline tab: who the line is, what it can become, and what it buys.
//
// Rules are in matriline.js and species.js; this file only shows them. Every
// name goes through words.js, because the player picks which of its two names is
// the large one.

import { fmt, setText, watch } from "./panels.js";
import { buyMatrilineUpgrade, currentSpecies, doMatrilineReset, flightReady, game,
  haplotype, haplotypeEarned, jellyBanked, lineageComplete, matrilineCount, matrilineFlights, matrilineJellyNeeded,
  matrilineReady, matrilineTrialLevels, matrilineUpgradeOwned, MATRILINE_UPGRADES, prestigeUpgradeOwned,
  PRESTIGE_UPGRADES, SPECIES_TARGET, speciesFinished, speciesPoints } from "./game.js";
import { MATRILINE_JELLY_PER_LEVEL } from "./matriline.js";
import { GENERIC, SPECIES, speciesById } from "./species.js";
import { keptByTrials, keptIds } from "./keepers.js";
import { matrilineEnds } from "./resetsui.js";
import { trialAsking, trialConfirmed } from "./trialcards.js";
import { antName, antOther, antShort, anAnt, haplo, inWords, upgradeName, upgradeOther, word } from "./words.js";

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

// ------------------------------------------------------------- what she is

let now = null;
function renderNow() {
  const id = currentSpecies(game), own = speciesById(id);
  setText(now.name, antName(id));
  hide(now.small.parentElement, id === GENERIC);
  now.other(id);
  setText(now.line, own ? own.flavour : "No kind of her own yet. A new " + word("matriline").toLowerCase() + " gives her one.");
  setText(now.rule, own ? own.rule : "");
  const done = own && speciesFinished(game, id);
  setText(now.points, !own ? "" : done ? "Finished. What she knows stays with every later line."
    : speciesPoints(game, id) + " of " + SPECIES_TARGET + " points until she is finished: 1 for a flight, 2 for a trial level, 4 for each of her first two adaptations.");
}

// ------------------------------------------------------ what she can become

// a choice is kept by who it is, so a list that changes never moves it
let picked = null;
const cards = [];

function choices() {
  return SPECIES.map(s => ({ id: s.id, how: currentSpecies(game) === s.id ? "stay" : "up" }));
}

function renderChoices() {
  const list = choices();
  if (picked && !list.some(c => c.id === picked.id && c.how === picked.how)) picked = null;
  cards.forEach((card, i) => {
    const c = list[i];
    hide(card.box, !c);
    if (!c) return;
    const own = speciesById(c.id);
    card.choice = c;
    setText(card.name, antName(c.id));
    card.other(c.id);
    setText(card.mark, c.how === "stay" ? "she is this" : speciesFinished(game, c.id) ? "finished" : "");
    setText(card.gain, own.passiveName + ", once she is finished. " + own.passiveText);
    setText(card.rule, own.rule);
    card.box.classList.toggle("active", !!picked && picked.id === c.id);
  });
  return list;
}

// What still stands before the next one, each with how far it is.
function gates() {
  const owned = PRESTIGE_UPGRADES.filter(u => prestigeUpgradeOwned(game, u)).length;
  const need = matrilineJellyNeeded(game);
  return [
    { met: lineageComplete(game), text: "Royal Lineage: " + owned + " of " + PRESTIGE_UPGRADES.length + " adaptations" },
    { met: jellyBanked(game) >= need, text: "Royal Jelly earned since the last one: " + fmt(jellyBanked(game)) + " of " + fmt(need) }
  ];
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

function renderButton() {
  const button = el("btnMatriline"), ready = matrilineReady(game);
  button.disabled = !ready || !picked;
  setText(button, !ready ? "Not yet"
    : !picked ? "Pick one above"
    : trialAsking(button) ? "Sure? This ends the colony and the Royal Lineage."
    : picked.how === "stay" ? "Stay " + antShort(picked.id) : "Become " + anAnt(picked.id));
}

// ---------------------------------------------------------- the adaptations

const upgradeCards = {};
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
  for (const u of MATRILINE_UPGRADES) {
    const ui = upgradeCards[u.id];
    hide(ui.card, u.species && u.species !== line);
    const owned = matrilineUpgradeOwned(game, u.id), afford = haplotype(game) >= u.cost;
    const kept = u.effect.type === "inherit" && keptIds(game).includes(u.effect.prestige) &&
      (!u.effect.also || keptIds(game).includes(u.effect.also));
    setText(ui.name, upgradeName(u.id));
    setText(ui.other, upgradeOther(u.id));
    setText(ui.desc, inWords(u.desc) + (kept && !owned ? " The trials already keep this." : ""));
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
  now = { name, other, small: box.children[1].children[0], line: make(box, "p", "ant-line"), rule: make(box, "p"), points: make(box, "p", "dim") };
  for (let i = 0; i < 10; i++) {
    const card = { box: make(el("matPickList"), "button", "ant-card") };
    const head = make(card.box, "span", "ant-head");
    card.name = make(head, "b");
    card.mark = make(head, "span", "ant-mark");
    card.other = smallLine(card.box);
    card.gain = make(card.box, "span", "ant-gain");
    card.rule = make(card.box, "span", "ant-rule");
    card.box.addEventListener("click", () => { picked = card.choice; redraw(); });
    cards.push(card);
  }
  for (let i = 0; i < 3; i++) gateRows.push(make(el("matGate"), "li"));
  buildUpgrades();
  el("btnMatriline").addEventListener("click", () => {
    const button = el("btnMatriline");
    // asked on the button itself, as a trial does: confirm() returns false
    // inside a blocked embed and reads as a dead button
    if (!trialConfirmed(button, render)) { render(); return; }
    doMatrilineReset(picked.id);
    picked = null;
    render();
  });
}

export function renderMatriline(trialsText) {
  setText(el("matHaploTally"), haplo(haplotype(game), fmt));
  setText(el("matResetTally"), inWords(count(matrilineCount(game), "matriline") + " behind her"));
  setText(el("matBoxHead"), word("matriline"));
  renderNow();
  renderChoices();
  renderGate();
  setText(el("matDesc"), inWords("A new matriline ends this colony, the Royal Jelly and the Royal Lineage." +
    (keptByTrials(game).length ? " The trials keep " + keptByTrials(game).map(k => k.name).join(", ") + "." : "")));
  const last = flightReady() ? 1 : 0, flights = matrilineFlights(game) + last, levels = matrilineTrialLevels(game);
  setText(el("matYield"), matrilineReady(game)
    ? "It pays " + haplo(haplotypeEarned(game, last), fmt) + ", for " + count(flights, "flight") + " and " + count(levels, "trial level") + ". " + inWords(matrilineEnds())
    : "Each trial level ever cleared takes " + MATRILINE_JELLY_PER_LEVEL + " off the Royal Jelly it asks for.");
  setText(el("matTrials"), trialsText);
  renderButton();
  renderUpgrades();
}
