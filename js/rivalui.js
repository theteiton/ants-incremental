// The named neighbour on screen: her panel under the Territory map, what the
// Territory's log says of her, and what the map draws. The rules are in
// rival.js; nothing here changes the game except through the calls it makes
// there (the stance, and a robbery).

import { fmt, fmtTime, setText } from "./panels.js";
import { entranceClosed } from "./dig.js";
import { colonySleeps, isWinter } from "./winter.js";
import { territory, offence, patrolDefence, heldCount } from "./territory.js";
import { shownAnt } from "./words.js";
import { foe, foeMet, foeTemper, foeKind, foeSpeciesName, foeMood, foeGround, foeColumn,
  foeStrength, stance, setStance, rob, robBlock, robPower, robLoot } from "./rival.js";
import { kindOf } from "./worldmap.js";

const el = id => document.getElementById(id);
function show(node, on) {
  if (!node || node.__shown === on) return;
  node.__shown = on;
  node.hidden = !on;
}

export function placeName(game, index) {
  const cell = territory(game).cells[index];
  const kind = cell ? kindOf(1, cell.kind) : null;
  return (kind ? kind.name : "a sector") + " at ring " + (cell ? cell.ring : "?");
}

const fallen = dead => Object.values(dead || {}).reduce((n, v) => n + v, 0);
const patrolsLost = event => {
  const n = fallen(event.dead);
  return n > 0 ? ", " + fmt(n) + (n === 1 ? " Patroller lost" : " Patrollers lost") : "";
};

// One line of the Territory's log about her, or "" for an event that is not.
export function foeLine(game, event) {
  const where = placeName(game, event.cell);
  switch (event.kind) {
    case "foe-came": return event.foe + " holds ground here, with its nest in " + where + ".";
    case "foe-rim": return (event.won ? "Patrollers turned a new colony back at " : "A new colony came over the rim and took ") +
      where + patrolsLost(event) + ".";
    case "foe-robbed": return "Robbed " + event.foe + " of " + fmt(event.loot) + " protein.";
    case "foe-raid":
      if (event.won) return "Patrollers beat " + event.foe + " back from " + where + patrolsLost(event) + ".";
      return event.stolen !== undefined
        ? event.foe + " broke past the Patrollers and carried off " + fmt(event.stolen) + " protein" + patrolsLost(event) + "."
        : event.foe + " took " + where + patrolsLost(event) + ".";
    default: return "";
  }
}

// what the panel under the map says when one of her sectors is picked
export function foeCellText(game, cell) {
  const f = foe(game);
  if (!foeMet(game) || !cell.foe) return "";
  return cell.seat ? " The nest of " + f.name + " is here." +
    (foeKind(f).moves ? " Taken, it moves to other ground she holds." : " If it falls, she falls with it.")
    : " " + f.name + " holds it.";
}

function planText(game, f) {
  const column = foeColumn(game);
  if (f.plan) {
    const t = territory(game);
    const cell = t.cells[f.plan.cell];
    if (!cell || !cell.held) return "";
    const against = patrolDefence(game);
    return "Her column is gathering against " + placeName(game, f.plan.cell) + " and marches in " +
      fmtTime(Math.max(0, f.raidTimer)) + ": " + fmt(column) + " against the " + fmt(against) +
      " that holds your ground. " + (against >= column ? "The Patrollers should hold."
        : "More Patrollers would hold it.");
  }
  if (f.mass > 0) return "She has looked at your Patrollers and is gathering a larger column, now " + fmt(column) +
    " against your " + fmt(patrolDefence(game)) + ". Her own ground is thinner while she does.";
  if (f.spent > 0.2) return "Her columns are worn down, and her ground is weaker until they recover.";
  return "";
}

const ROB_WHY = {
  sleeps: "The colony sleeps until the thaw.",
  closed: "Nothing marches while the entrance is closed.",
  far: "None of her ground is within reach.",
  weak: "The column is too weak for it."
};

export function renderRival(game, onTerritory) {
  const f = onTerritory ? foe(game) : null;
  const stands = onTerritory && foeMet(game);
  show(el("foeKey"), !!stands);
  // before she is reached there is nothing to say; after a fall, there is
  const waiting = !!f && !stands && f.serial > 0;
  show(el("foePanel"), !!stands || waiting);
  if (!stands && !waiting) return;
  show(el("foeBody"), !!stands);
  if (waiting) {
    const gone = territory(game).fallen;
    setText(el("foeName"), (gone ? gone.name : "The neighbour") + " has fallen");
    setText(el("foeWho"), "Her ground is empty, but good ground does not stay empty. Another queen will find it in time.");
    return;
  }
  const temper = foeTemper(f);
  const kind = foeKind(f);
  setText(el("foeName"), f.name);
  setText(el("foeWho"), shownAnt(foeSpeciesName(f)) + " colony, " + temper.name.toLowerCase() + ". " + temper.note + " " + kind.note);
  const hers = foeGround(game).length;
  setText(el("foeState"), "About " + fmt(Math.round(f.ants)) + " ants on " + hers + (hers === 1 ? " sector" : " sectors") +
    ", against your " + heldCount(game) + ". Strength " + fmt(foeStrength(game)) + ". " + foeMood(f).name);
  const closed = entranceClosed(game);
  const plan = isWinter(game) ? "She keeps to her nest until the thaw and fights half asleep." : closed ? "The entrance is closed. She cannot find the colony, but she goes on taking empty ground." : planText(game, f);
  show(el("foePlan"), !!plan);
  if (plan) setText(el("foePlan"), plan);
  const why = colonySleeps(game) ? "sleeps" : robBlock(game, closed);
  el("foeRob").disabled = !!why;
  setText(el("foeRob"), "Rob her stores (+" + fmt(robLoot(game)) + " protein)");
  setText(el("foeRobNote"), why === "wait" ? "The column can go again in " + fmtTime(f.robWait) + "."
    : (ROB_WHY[why] ? ROB_WHY[why] + " " : "") + (why === "closed" || why === "far" || why === "sleeps" ? ""
      : "It needs " + fmt(robPower(game)) + " and has " + fmt(offence(game)) + ". She will remember it."));
  el("foePress").checked = stance(game) === "press";
}

export function mountRival(game, render) {
  el("foeRob").onclick = () => { rob(game, entranceClosed(game) || colonySleeps(game)); render(); };
  el("foePress").onchange = event => { setStance(game, event.target.checked ? "press" : "leave"); render(); };
}

// what of her the drawn map depends on, for the redraw key (ui.js mapKey)
export function foeMapKey(game) {
  const f = foe(game);
  return f ? (foeMet(game) ? f.name : "") + (f.plan ? ">" + f.plan.cell : "") : "";
}

// the sectors a gathering column stands on and is aimed at
export function foeAim(game) {
  const f = foe(game);
  if (!f || !f.plan) return null;
  const t = territory(game);
  const from = foeGround(game).find(i => (t.cells[f.plan.cell].adj || []).includes(i));
  return { from: from === undefined ? t.cells.findIndex(c => c.seat) : from, to: f.plan.cell };
}
