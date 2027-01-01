// The season strip, over every tab once the colony's year has started to turn.
// The rules are in winter.js; this shows them. Its buttons press what other
// tabs already offer, and its one switch has food put by in autumn.

import { game, setEntrance, winterPay } from "./game.js";
import { fmt, fmtTime, setText } from "./panels.js";
import { lifeDigs } from "./lives.js";
import { digBarred, entranceClosed } from "./dig.js";
import { huntUnlocked } from "./hunt.js";
import { currentFork } from "./forks.js";
import { habitatOf } from "./landing.js";
import { challengeActive } from "./challenges.js";
import { WINTER, awakeSeconds, colonySleeps, harvestMult, setSaving, winterGround, winterLength,
  winterSum } from "./winter.js";

const el = id => document.getElementById(id);
const setHidden = (node, hidden) => { if (node && node.hidden !== hidden) node.hidden = hidden; };
const minutes = s => Math.round(s / 60);

// what the cold does to each land the queen can pick
export const LAND_WINTER = {
  river: () => "The river freezes in winter and rises " + minutes(WINTER.melt) + " minutes after the thaw.",
  hills: () => "Winter is half as long again up here, and frost splits the rock: digging goes " +
    WINTER.frost + " times as fast.",
  farmland: () => "No plough passes in winter, the stubble fills the winter store sooner, and all ground taken in winter stays yours."
};

export function canShut() {
  return !digBarred(game) && !!(game.dig && game.dig.research);
}

function awakeText() {
  const open = awakeSeconds(game, false);
  const long = winterLength(game);
  if (open >= long) return "enough to stay awake all winter";
  const shut = awakeSeconds(game, true);
  return "enough for " + fmtTime(open) + " of the " + minutes(long) + " minutes" +
    (!canShut() ? "" : shut >= long ? ", or for all of it with the entrance closed" : ", or " + fmtTime(shut) + " with the entrance closed");
}

// Shut in the cold and forgotten: outside winter a closed entrance costs most of
// the food, and only the Dig tab said that it was closed.
function shutNow() {
  if (!canShut() || !entranceClosed(game)) return null;
  const kept = game.plan && game.plan.shut;
  return kept ? { text: "The entrance is closed: the plan opens it again by itself. ", act: null }
    : { text: "The entrance is closed, so nobody gathers outside. ", act: "open" };
}

function mildState(w) {
  return { name: "Mild season", text: "Autumn comes in " + fmtTime(w.clock) + ", winter " + minutes(WINTER.autumn) + " minutes later." +
    (w.last ? " Last winter: " + lower(winterSum(w.last)) + (w.last.paid > 0 ? " The ground paid " + fmt(w.last.paid) + " food." : "") : "") };
}

const lower = s => s.charAt(0).toLowerCase() + s.slice(1);

function autumnState(w) {
  const share = Math.floor(100 * w.store / w.goal);
  const land = LAND_WINTER[habitatOf(game)];
  return { name: "Autumn", save: true, bar: w.store / w.goal,
    text: "Winter comes in " + fmtTime(w.clock) + ". The foragers bring in " + (harvestMult(game) === 1 ? "twice" : (1 + harvestMult(game)) + " times") +
      " as much, and the extra goes into the winter store: " + share + "% full, " + awakeText() + "." +
      (land ? " " + land() : "") };
}

function winterState(w) {
  const thaw = fmtTime(w.clock);
  const bar = w.store / w.goal;
  if (colonySleeps(game)) {
    return { name: "Winter", bar, text: "The winter store is empty, so the colony sleeps until the thaw in " + thaw +
      ". No ant dies of it, but nothing hatches and nobody goes out." };
  }
  const closed = entranceClosed(game);
  const lasts = awakeSeconds(game, closed) >= w.clock - 5 ? "The store lasts until then." : "The store lasts " + fmtTime(awakeSeconds(game, closed)) +
    (closed || !canShut() ? "." : ", twice as long with the entrance closed.");
  const start = "The thaw is in " + thaw + ". " + lasts + " Nothing outside moves or attacks";
  if (closed) {
    return { name: "Winter", bar, act: "open", text: start + ", and everyone works below" + (lifeDigs(game) ? ": mining ×" + WINTER.mine + ", digging ×" + WINTER.dig : ", ×" + WINTER.mine + " as fast") + "." +
      (currentFork(game) ? " But the shaft waits at a fork: pick a way on the Dig tab." : "") };
  }
  const taken = winterGround(game).length;
  const pay = taken ? " " + taken + (taken === 1 ? " region" : " regions") + " taken so far, worth " + fmt(winterPay()) + " food at the thaw."
    : " Creatures sleep at " + Math.round(WINTER.asleep * 100) + "% strength and empty ground is free to walk onto. What you take pays at the thaw.";
  return { name: "Winter", bar, act: canShut() ? "close" : null, map: huntUnlocked(game), text: start + "." + (huntUnlocked(game) ? pay : "") };
}

let openMap = () => {}, letGo = () => {};
export function mountWinter(render, toMap, release) {
  openMap = toMap;
  // the strip gives its held height back when a press empties it
  letGo = release;
  el("seasonMap").onclick = () => openMap();
  el("seasonSave").onchange = event => { setSaving(game, event.target.checked); render(); };
}

export function renderWinter() {
  const w = game.winter;
  const strip = el("seasonStrip");
  const on = !!w && w.phase !== "before" && !challengeActive(game);
  setHidden(strip, !on);
  if (!on) return;
  const st = w.phase === "autumn" ? autumnState(w) : w.phase === "winter" ? winterState(w) : mildState(w);
  const shut = w.phase === "winter" ? null : shutNow();
  if (shut) { st.text = shut.text + st.text; st.act = shut.act; }
  strip.classList.toggle("shut", !!(shut && shut.act));
  setText(el("seasonName"), st.name);
  setText(el("seasonText"), st.text);
  strip.classList.toggle("autumn", w.phase === "autumn");
  strip.classList.toggle("winter", w.phase === "winter");
  setHidden(el("seasonBar"), st.bar === undefined);
  if (st.bar !== undefined) {
    const width = (100 * Math.max(0, Math.min(1, st.bar))).toFixed(1) + "%";
    const fill = el("seasonFill");
    if (fill.style.width !== width) fill.style.width = width;
  }
  setHidden(el("seasonSaveRow"), !st.save);
  if (el("seasonSave").checked !== !!w.saving) el("seasonSave").checked = !!w.saving;
  setHidden(el("seasonMap"), !st.map);
  const button = el("seasonDo");
  setHidden(button, !st.act);
  if (st.act) {
    setText(button, st.act === "open" ? "Open the entrance" : "Close the entrance");
    button.onclick = () => { setEntrance(st.act === "close"); letGo(strip); };
  }
}
