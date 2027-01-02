// What each reset ends and pays, the crossing, and the two places that pay is
// spent: the royal table on the Nuptial tab (royaltable.js) and the kin scent on
// the Supercolony tab (kin.js). Rules live there and in game.js; this file only shows them.
import { game, buyKin, doCrossing, feedTable, flightAnts, flightGate, flightReady, trialElsewhere } from "./game.js";
import { fmt, setClass, setText } from "./panels.js";
import { inWords } from "./words.js";
import { challengeActive, challengeById, greatLevel } from "./challenges.js";
import { hiding } from "./reveal.js";
import { automationUnlocked, PRESTIGE_UPGRADES, prestigeUpgradeOwned } from "./prestige.js";
import { nestCount, nests, SUPER_SPECIES_NEEDED } from "./supercolony.js";
import { AREAS, kinGround } from "./hunt.js";
import { nestName, worth } from "./superpanel.js";
import { kindsText, paysText } from "./scoreui.js";
import { sheet } from "./score.js";
import { trialAsking, trialConfirmed } from "./trialcards.js";
import { TABLE, TABLE_LINES, JELLY_KINDS, tablePurse, tableCost, tableLevel, tableLevels, tableMultAt, tableOpen } from "./royaltable.js";
import { KIN, KIN_LINES, crossingReady, homeShareAt, kinCost, kinLevel, kinMaxed, scentEarned, scentReport,
  sisterHomes, speciesShare } from "./kin.js";

const el = id => document.getElementById(id);
const hide = (node, value) => { if (node && node.hidden !== value) node.hidden = value; };
const percent = x => Math.round(x * 100) + "%";
const tenths = x => Math.round(x * 1000) / 10 + "%";

function listed(words) {
  return words.length < 2 ? words.join("") : words.slice(0, -1).join(", ") + " and " + words[words.length - 1];
}

// ------------------------------------------------------------ what a reset pays

// What stands through a reset of the two lower layers: every nest but the one
// being played, and that one's place in the supercolony.
function standing() {
  const others = nestCount(game) - 1;
  if (!others) return "";
  return others === 1 ? "The other nest stands" : "The other " + others + " nests stand";
}

// what the flight window adds once there is more than one nest
export function flightNestsText() {
  return standing() ? " It ends the colony in " + nestName(game).replace("First", "the first") + " only. " + standing() + "." : "";
}

// A trial or a matriline ends the colony too, and is paid as a flight when the
// colony could have flown.
function endNote(act, flightPays) {
  if (challengeActive(game)) return "";
  const large = flightAnts() >= flightGate(game);
  if (!large && !standing()) return "";
  return act + " ends this colony." +
    (flightReady() ? " It counts as a flight" + flightPays + "."
      : large ? " No winged queen is ready, so it does not count as a flight. With one ready it would." : "") +
    (standing() ? " " + standing() + "." : "");
}

export function renderEndNotes() {
  const away = trialElsewhere();
  const trial = away
    ? nestName(away) + " is in " + ((challengeById(away.challenge) || {}).name || "a trial") + ". The line runs one trial at a time."
    : endNote("Entering a trial", " and pays " + paysText(sheet(game)));
  hide(el("trialEnds"), !trial);
  setText(el("trialEnds"), trial);
}

export function matrilineEnds() {
  const note = inWords(endNote("A new matriline", ", one more toward the Haplotype"));
  if (!note || !standing()) return note;
  const trying = trialElsewhere();
  return note.slice(0, -1) + ", and they become the new species too. A flight from one of them will pay only for ants raised from then on." +
    (trying ? " The trial in " + (nestName(trying) === "First nest" ? "the first nest" : nestName(trying).toLowerCase()) +
      " ends unpaid." : "");
}

// --------------------------------------------------------------------- cards

function make(parent, tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  parent.appendChild(node);
  return node;
}

function sinkCard(box, line, buy) {
  const card = make(box, "button", "super-card sink");
  const name = make(card, "b");
  const does = make(card, "span", "dim");
  does.textContent = line.desc;
  const gain = make(card, "span");
  const cost = make(card, "span", "upgrade-cost");
  card.onclick = () => { if (buy(line.id)) redraw(); };
  return { card, name, does, gain, cost };
}

function fill(ui, line, level, gain, cost, purse, unit, maxed) {
  setText(ui.name, line.name + (level ? ", level " + level : ""));
  setText(ui.does, inWords(line.desc));
  setText(ui.gain, inWords(gain));
  setText(ui.cost, maxed ? "as far as it goes" : fmt(cost) + " " + unit);
  setClass(ui.cost, "upgrade-cost" + (!maxed && purse >= cost ? " affordable" : ""));
  ui.card.disabled = maxed || purse < cost;
}

const tableCards = {};
const kinCards = {};
let redraw = () => {};

export function buildResets(render) {
  redraw = render;
  for (const line of TABLE_LINES) tableCards[line.id] = sinkCard(el("tableList"), line, feedTable);
  for (const line of KIN_LINES) kinCards[line.id] = sinkCard(el("kinList"), line, buyKin);
  buildCrossing();
}

// ---------------------------------------------------------- the royal table

const TABLE_WORDS = {
  egg: m => "eggs " + percent(1 - 1 / m) + " cheaper",
  pace: m => "+" + percent(m - 1) + " speed",
  room: m => "+" + percent(m - 1) + " room",
  dig: m => "+" + percent(m - 1) + " mined and dug, buildings " + percent(1 - 1 / m) + " cheaper",
  fight: m => "+" + percent(m - 1) + " strength"
};

function step(level, words) {
  const next = words(level + 1) + ".";
  return level ? "Now " + words(level) + ", then " + next : next[0].toUpperCase() + next.slice(1);
}

export function tableAffordable() {
  return tableOpen(game) && TABLE_LINES.some(l => tablePurse(game, l.id) >= tableCost(game, l.id)) ? 1 : 0;
}

export function renderTable() {
  const open = tableOpen(game);
  const levels = tableLevels(game);
  const left = PRESTIGE_UPGRADES.filter(u => !prestigeUpgradeOwned(game, u)).length;
  // the table stands above the lineage's cards it follows, which by then are
  // all bought; until then there is only a line under them saying it is there
  hide(el("tableBox"), !open);
  hide(el("tableHint"), open || !(game.prestige.flightsTaken > 0));
  if (!open) {
    setText(el("tableHint"), "After these comes the royal table, where three kinds of jelly feed the brood without an end. " +
      left + (left === 1 ? " adaptation" : " adaptations") + " to go.");
    return;
  }
  setText(el("tableNote"), "Every flight now pays three kinds of jelly, one for each result, and each kind feeds its own lines. In hand: " + kindsText() + "." +
    (challengeActive(game) ? " Nothing here works inside a trial, like the rest of the lineage." : ""));
  setText(el("tableEnds"), inWords("A new matriline clears the table and starts the prices over. " +
    (levels ? "Its " + levels + (levels === 1 ? " level adds " : " levels add ") + tenths(levels * TABLE.haplotype) +
      " to the Haplotype that matriline pays." : "Each level adds " + tenths(TABLE.haplotype) + " to the Haplotype that matriline pays.")));
  for (const line of TABLE_LINES) {
    const level = tableLevel(game, line.id);
    fill(tableCards[line.id], line, level, step(level, n => TABLE_WORDS[line.id](tableMultAt(line.id, n))),
      tableCost(game, line.id), tablePurse(game, line.id), JELLY_KINDS.find(k => k.id === line.kind).name, false);
  }
}

// --------------------------------------------------------------- kin scent

const KIN_WORDS = {
  back: n => n + (n === 1 ? " daughter returns" : " daughters return"),
  ways: n => Math.min(PRESTIGE_UPGRADES.length, n * 3) + " adaptations known",
  home: n => percent(homeShareAt(n)) + " shared",
  party: n => "+" + n * 50 + " workers",
  gate: n => "+" + n * 5 + "% strength for each sister nest",
  air: n => "+" + n * 20 + "% Royal Jelly and Haplotype"
};

function sharedNow() {
  if (!sisterHomes(game).length) return "";
  const kinds = [...new Set(AREAS.map(a => a.kind))].filter(k => kinGround(game, k) > 0);
  return "This nest's share of her sisters' ground: " + listed(kinds.map(k => worth(k, kinGround(game, k)))) + ".";
}

// ------------------------------------------------------------- the crossing

function crossingYield() {
  const list = scentReport(game);
  if (!list.length) return "";
  const share = speciesShare(game);
  const finished = game.matriline.finished.length;
  return "Crossing now would pay " + fmt(scentEarned(game)) + " kin scent. " + listed(list.map(d => d.scent > 0
    ? "Nest " + d.no + " leaves " + fmt(d.scent)
    : "Nest " + d.no + " leaves nothing yet (" + fmt(d.raised) + " of " + fmt(KIN.from) + " ants raised)")) + "." +
    (share > 1 ? " With " + finished + " of the six ants finished it is " + percent(share - 1) + " more." : "");
}

function crossingGate() {
  const have = game.matriline.finished.length;
  if (challengeActive(game)) return "Nobody crosses out of a trial. Claim or abandon it first.";
  if (have < SUPER_SPECIES_NEEDED) return "It asks for " + SUPER_SPECIES_NEEDED +
    " of the six ants with a rule of their own, finished in this supercolony (" + have + " so far).";
  if (!(scentEarned(game) > 0)) return "It asks for a daughter nest that has raised " + fmt(KIN.from) + " ants of its own.";
  return "Ready.";
}

function buildCrossing() {
  const button = el("btnCrossing");
  button.onclick = () => {
    // pressed twice, the same as a new matriline
    if (trialConfirmed(button, redraw)) doCrossing();
    redraw();
  };
}

function renderCrossing() {
  const ready = crossingReady(game);
  const pays = crossingYield();
  hide(el("crossYield"), !pays);
  setText(el("crossYield"), pays);
  setText(el("crossGreat"), greatLevel(game) >= 2 ? challengeById("great4").name + " keeps your Haplotype, its adaptations and the traits older lines left." : "");
  setText(el("crossGate"), crossingGate());
  el("btnCrossing").disabled = !ready;
  setText(el("btnCrossing"), ready && trialAsking(el("btnCrossing")) ? "Really cross? Every nest and both layers below end." : "Cross the sea");
}

function comingText() {
  const n = game.kin.coming.length;
  if (!n) return "";
  const who = n === 1 ? "One daughter of the last supercolony is" : n + " daughters of the last supercolony are";
  return who + " looking for this nest. " + (challengeActive(game) ? "None comes into a trial."
    : !automationUnlocked(game, "autoLay") ? "They wait until Brood Instinct is owned, because a nest nobody plays needs it."
      : (n === 1 ? "She arrives" : "The next arrives") + " when a nest you play reaches " + fmt(KIN.backAt * nestCount(game)) + " ants.");
}

export function renderKin() {
  const kin = game.kin;
  setText(el("kinTally"), fmt(kin.scent) + " kin scent");
  hide(el("kinBox"), hiding(game) && !(kin.total > 0) && !(kin.crossings > 0));
  const alone = !nests(game).length;
  setText(el("kinNow"), alone ? "Two nests or more share a part of their home ground with each other, the best of each kind once."
    : sharedNow());
  renderCrossing();
  const coming = comingText();
  setText(el("kinComing"), coming);
  hide(el("kinComing"), !coming);
  for (const line of KIN_LINES) {
    const level = kinLevel(game, line.id);
    const maxed = kinMaxed(game, line.id);
    const words = KIN_WORDS[line.id];
    // sharing starts above nothing, so its first level names both figures
    const gain = maxed ? "Now " + words(level) + "."
      : line.id === "home" ? "Now " + words(level) + ", then " + words(level + 1) + "." : step(level, words);
    fill(kinCards[line.id], line, level, gain, kinCost(game, line.id), kin.scent, "kin scent", maxed);
  }
}
