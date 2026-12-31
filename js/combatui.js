// The Combat tab in order: what fights by itself, what the player decides, and
// how the last fights went and why.
//
// Nothing here is a rule. The army acts in raids.js, homeground.js and
// territory.js; this says what it is about to do and what keeps it, from the
// same functions it acts by.

import { fmt, fmtTime, setText } from "./panels.js";
import { setEntrance, researchClose } from "./game.js";
import { affordableUpgrades } from "./upgrades.js";
import { currentMonster, attackerPower, homeDefence, huntRate, hunting, inHiding, nestFound, raidUnlockAt, monsterById, monsterFullName, raidCountdown, raidsHalted } from "./raids.js";
import { maxMarches, soldierCount } from "./ants.js";
import { cellAt, garrisonAvailable, groundWon, heldCells, marchesOut } from "./hunt.js";
import { PATROL_SECONDS, lostRegions, nextRetake, pushAuto, pushState, retakeForce, setPushAuto } from "./homeground.js";
import { nextTarget, offence, sortieWait, targetPower, territory, territoryOpen } from "./territory.js";
import { colonySleeps, isWinter } from "./winter.js";
import { closeResearchReady, digBarred, digState, entranceClosed } from "./dig.js";
import { studied } from "./research.js";

let game = null, go = () => {}, redraw = () => {};
const node = id => document.getElementById(id);
const hide = (n, on) => { if (n && n.hidden !== !!on) n.hidden = !!on; };
const secs = n => fmtTime(Math.max(0, Math.ceil(n || 0)));

const nameOf = cell => cell && cell.monster ? cell.name || "the " + monsterFullName(monsterById(cell.monster), cell.mod || "plain") : "empty ground";

// ------------------------------------------------------- what runs by itself

function gateText() {
  if (raidsHalted(game)) return "The trial is lost, so nothing more is coming.";
  if (!nestFound(game)) return "Nothing has found this young nest. Attacks begin at " + fmt(raidUnlockAt(game)) + " ants.";
  if (inHiding(game)) return "The nest has gone to ground, so nothing attacks it.";
  if (entranceClosed(game)) return "The entrance is closed. No attack finds the nest.";
  if (isWinter(game)) return "Nothing attacks in winter.";
  return "Everyone at home fights whatever attacks the nest. " + (homeDefence(game) >= attackerPower(game) ? "They beat the next one." : "The next one is too strong for them.");
}

function columnText() {
  const state = pushState(game);
  if (state.id === "off") return "Off. Columns go only where you send them.";
  if (state.id === "closed") return "Waits: the entrance is closed.";
  if (state.id === "asleep") return "Waits: the colony sleeps until the thaw.";
  if (state.id === "hiding") return "Waits: the nest has gone to ground.";
  if (state.id === "unarmed") return "Waits for the first soldiers.";
  if (territoryOpen(game) && groundWon(game)) {
    const at = nextTarget(game);
    if (at < 0) return "Everything the army can reach in the Territory is held.";
    const need = targetPower(game, territory(game).cells[at]), has = offence(game);
    return has >= need ? "Next push into the Territory in " + secs(territory(game).sortieTimer) + ": " + fmt(has) + " against " + fmt(need) + "."
      : "Waits: the next sector of the Territory needs " + fmt(need) + ", and the column has " + fmt(has) + ".";
  }
  if (state.id === "out") return "A column is out. The next goes when it is home.";
  if (state.id === "whole") return "All the ground round the nest is held.";
  if (state.id === "none") return "Waits: the weakest, " + nameOf(cellAt(game, state.weakest.index)) + ", has " + fmt(state.weakest.power) +
    ". The army has " + fmt(state.army) + " and goes only at a fight it wins and ground it can keep.";
  const cell = cellAt(game, state.next.index);
  if (state.id === "raid") return "Waits until the next attack is over, then goes for " + nameOf(cell) + ".";
  return "In " + secs(game.hunt.pushTimer) + (cell.monster ? " with " + Math.round(state.next.share * 100) + "% of the army against " : " to ") + nameOf(cell) + ".";
}

function groundText() {
  const held = heldCells(game).length, lost = lostRegions(game).length;
  if (entranceClosed(game)) return "Held ground stands without help while the entrance is closed.";
  if (!held && !lost) return "No ground is held yet.";
  if (!lost) return "Guards, half the army at home and every Patroller defend all " + held + " held regions.";
  const force = retakeForce(game), next = force > 0 ? nextRetake(game, force) : null;
  return lost + (lost === 1 ? " region has fallen. " : " regions have fallen. ") + (next
    ? "The army takes one back in " + secs(Number.isFinite(game.hunt.patrolTimer) ? game.hunt.patrolTimer : PATROL_SECONDS) + "."
    : "What stands there is too strong for the " + fmt(force) + " that can go.");
}

function huntText() {
  if (colonySleeps(game)) return "The soldiers sleep until the thaw.";
  if (!(soldierCount(game) > 0)) return "Waits for the first soldiers.";
  return hunting(game) ? "Soldiers bring +" + fmt(huntRate(game)) + " protein a second between attacks." : "The soldiers are home for the fight. They go out again after it.";
}

function doorOrderText() {
  if (game.plan.door === "off") return "Off, on the Plans tab. The entrance stays as you leave it.";
  return entranceClosed(game) && game.plan.shut ? "Shut after a lost fight. It opens by itself again." : "It shuts after a lost fight. The order is on the Plans tab.";
}

const AUTO = [
  { id: "gate", name: "Defending the nest", text: gateText },
  { id: "column", name: "Sending columns out", text: columnText, on: () => pushAuto(game), set: on => setPushAuto(game, on) },
  { id: "ground", name: "Defending held ground", text: groundText },
  { id: "hunt", name: "Hunting", text: huntText },
  { id: "door", name: "Shutting the entrance", text: doorOrderText, show: () => studied(game, "doors") > 0 && !digBarred(game) }
];

// -------------------------------------------------------- what is yours to do

const YOURS = [
  { id: "send", name: "Send a column", label: "Open the map", go: () => go("hunt"),
    text: () => {
      if (entranceClosed(game)) return "Not while the entrance is closed.";
      if (colonySleeps(game)) return "Not before the thaw.";
      const max = Math.max(1, maxMarches(game)), free = max - marchesOut(game).length;
      return (free > 0 ? free + " of " + max + " free. " : "All " + max + " out. ") + "Pick a creature or empty ground, and how much of the army goes.";
    } },
  { id: "post", name: "Post Guards", label: "Open the map", go: () => go("hunt"), show: () => garrisonAvailable(game) > 0,
    text: () => fmt(garrisonAvailable(game)) + " free. A Guard makes one region harder to take." },
  { id: "train", name: "Train the army", label: "Open Units", go: () => go("units"),
    text: () => fmt(game.protein) + " protein. Patrollers defend ground, Raiders and Sprayers take it." },
  { id: "arm", name: "Combat upgrades", label: "Open Upgrades", go: () => go("upgrades"),
    text: () => { const n = affordableUpgrades("combat"); return n ? fmt(n) + " can be paid for now." : "None can be paid for now."; } },
  { id: "shut", name: "The entrance", label: () => !digState(game).research ? "Learn to close it" : entranceClosed(game) ? "Open it" : "Close it",
    go: () => { if (digState(game).research) setEntrance(!entranceClosed(game)); else researchClose(); redraw(); },
    show: () => !digBarred(game) && (digState(game).research || closeResearchReady(game)),
    text: () => entranceClosed(game) ? "Closed. Nothing attacks, and nothing goes out or comes in." : "Open. Closed, no attack finds the nest, but nothing is gathered outside." }
];

// ------------------------------------------------------------ the last fights

const WHERE = { gate: "at the nest", ground: "on held ground", column: "with your column", retake: "for lost ground", push: "in the Territory", rival: "in the Territory" };

export function fightHead(f) {
  const kind = f.m && monsterById(f.m);
  const who = f.name ? f.name + (kind ? ", " + monsterFullName(kind, f.mod || "plain") : "") : kind ? monsterFullName(kind, f.mod || "plain") : f.k === "push" ? "a new sector" : f.k === "rival" ? "a neighbour" : "something";
  return (f.won ? "Won " : "Lost ") + (f.k === "column" && f.auto ? "with a column that went by itself" : WHERE[f.k]) + ": " + who;
}

// why it went the way it did, in the one figure that decides it
export function fightWhy(f) {
  const ratio = f.p > 0 ? f.d / f.p : Infinity;
  let text = fmt(f.d) + " against " + fmt(f.p) + ", ";
  if (f.won) text += ratio >= 1.5 ? (ratio >= 100 ? "far stronger" : (Math.round(ratio * 10) / 10) + " times as strong") : "a close fight";
  else text += Math.max(1, Math.round(100 * (1 - ratio))) + "% too weak";
  text += ". " + (f.dead > 0 ? fmt(f.dead) + (f.dead === 1 ? " ant" : " ants") + " lost" : "Nobody lost") + (f.got > 0 ? ", +" + fmt(f.got) + " protein" : "") + ".";
  if (!f.won && f.k === "gate" && f.away > 0.01) {
    text += " " + Math.round(f.away * 100) + "% of the army was out with columns" + (f.d / Math.max(0.01, 1 - f.away) >= f.p ? "; with all of it home the nest would have held." : ".");
  }
  return text;
}

// ------------------------------------------------------------------- the page

const autoRows = {}, yourRows = {}, fightRows = [];

function row(list, name) {
  const box = document.createElement("div"), text = document.createElement("div");
  box.className = "combat-row";
  const b = document.createElement("b"), p = document.createElement("p");
  b.textContent = name;
  text.append(b, p);
  box.appendChild(text);
  list.appendChild(box);
  return { box, p };
}

export function mountCombat(theGame, render, open) {
  game = theGame; redraw = render; go = open;
  for (const a of AUTO) {
    const r = autoRows[a.id] = row(node("combatAuto"), a.name);
    if (a.set) {
      const label = document.createElement("label"), box = document.createElement("input"), word = document.createElement("span");
      label.className = "toggle"; box.type = "checkbox"; box.id = "combatAuto-" + a.id;
      box.onchange = event => { a.set(event.target.checked); render(); };
      word.textContent = "On";
      label.append(box, word);
      r.box.appendChild(label);
      r.check = box;
    } else {
      const word = document.createElement("span");
      word.className = "dim"; word.textContent = "always on";
      if (a.id !== "door") r.box.appendChild(word);
    }
  }
  for (const y of YOURS) {
    const r = yourRows[y.id] = row(node("combatYours"), y.name);
    r.button = document.createElement("button");
    r.button.onclick = y.go;
    r.box.appendChild(r.button);
  }
}

// The two lines over every part of the tab: what comes, and what the army does.
export function renderCombatNow() {
  const calm = raidsHalted(game) || !nestFound(game) || inHiding(game) || entranceClosed(game);
  const mine = homeDefence(game), theirs = attackerPower(game);
  setText(node("combatNow"), calm || isWinter(game) ? gateText()
    : currentMonster(game).name + " attacks in " + secs(raidCountdown(game)) + ": " + fmt(theirs) + " against " + fmt(mine) + " at your gate" + (mine >= theirs ? "." : ", too strong."));
  setText(node("combatArmy"), "Columns by themselves: " + columnText());
}

export function renderCombatOverview() {
  for (const a of AUTO) {
    const r = autoRows[a.id], show = !a.show || a.show();
    hide(r.box, !show);
    if (!show) continue;
    setText(r.p, a.text());
    if (r.check && r.check.checked !== a.on()) r.check.checked = a.on();
  }
  for (const y of YOURS) {
    const r = yourRows[y.id], show = !y.show || y.show();
    hide(r.box, !show);
    if (!show) continue;
    setText(r.p, y.text());
    setText(r.button, typeof y.label === "function" ? y.label() : y.label);
  }
  const list = node("fightLog"), fights = game.fights || [];
  setText(node("fightNone"), fights.length ? "" : "No fight yet.");
  hide(node("fightNone"), fights.length > 0);
  while (fightRows.length < fights.length) {
    const li = document.createElement("li"), b = document.createElement("b"), p = document.createElement("p");
    li.append(b, p);
    list.appendChild(li);
    fightRows.push({ li, b, p });
  }
  fightRows.forEach((r, i) => {
    const f = fights[i];
    hide(r.li, !f);
    if (!f) return;
    if (r.won !== f.won) { r.won = f.won; r.li.className = f.won ? "fight won" : "fight lost"; }
    setText(r.b, fightHead(f));
    setText(r.p, fightWhy(f));
  });
}
