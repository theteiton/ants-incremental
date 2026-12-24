import { game, answerEvent } from "./game.js";
import { describeEvent, eventEffects, eventRecord, eventShutOut, waitingEvents } from "./events.js";
import { fmt, fmtTime, setText } from "./panels.js";

// The strip under the queen and the card it opens (events.js holds the events).
// The strip keeps its height whether something waits or not, so nothing under
// the pointer moves when something arrives.

const el = id => document.getElementById(id);

// the event on the card, or what its answer came to
let open = null;
let done = null;
// the last raid before an answer that brings a fight, until that fight is over
let before = null;
let fighting = false;
let afterAnswer = () => {};

export function eventsWaiting() {
  return waitingEvents(game).filter(w => !eventShutOut(game, w.event)).length;
}

function strip() {
  const waiting = waitingEvents(game);
  const effects = eventEffects(game);
  const used = waiting.length > 0 || effects.length > 0 || eventRecord(game).answered > 0;
  el("eventStrip").hidden = !used;
  if (!used) return;
  const ready = eventsWaiting();
  let line = "At the entrance: nobody.";
  if (waiting.length) {
    line = (ready ? "" : "Outside the closed entrance: ") + waiting[0].event.title +
      (waiting.length > 1 ? ", and " + (waiting.length - 1) + " more" : "") + ".";
  }
  setText(el("eventLine"), line);
  el("eventStrip").classList.toggle("waiting", ready > 0);
  el("eventLook").style.visibility = waiting.length ? "visible" : "hidden";
  const list = el("eventEffects");
  list.hidden = !effects.length;
  while (list.children.length > effects.length) list.removeChild(list.lastChild);
  while (list.children.length < effects.length) list.appendChild(document.createElement("li"));
  effects.forEach((e, i) => setText(list.children[i],
    e.name + ": " + e.does + ", " + fmtTime(e.left) + " left"));
}

function card() {
  const box = el("eventModal");
  if (box.hidden) return;
  const more = eventsWaiting();
  el("eventNext").hidden = !done || more === 0;
  setText(el("eventClose"), done ? "Close" : "Not now");
  if (done) { fight(); return; }
  const entry = waitingEvents(game).find(w => w.id === open);
  if (!entry) { box.hidden = true; return; }
  // read again every frame: the numbers are the colony's as it stands
  const d = describeEvent(game, entry, fmt, fmtTime);
  setText(el("eventTitle"), d.title);
  setText(el("eventStory"), d.story);
  setText(el("eventFact"), d.shut
    ? "The entrance is closed. This waits outside for as long as it takes; open the entrance on the Dig tab to answer." : d.fact);
  for (const key of ["a", "b"]) {
    const button = el(key === "a" ? "eventA" : "eventB");
    button.disabled = d.shut;
    setText(button.children[0], d[key].label);
    setText(button.children[1], d[key].says);
  }
}

function fight() {
  if (!fighting || game.lastRaid === before || !game.lastRaid) return;
  fighting = false;
  const raid = game.lastRaid;
  let dead = 0;
  for (const id in raid.dead || {}) dead += raid.dead[id];
  setText(el("eventFight"), (raid.won ? "The nest held it off with " : "The nest did not hold: it had ") +
    fmt(raid.defence) + " against " + fmt(raid.power) + ". +" + fmt(raid.protein) + " protein" +
    (raid.food > 0 ? " and +" + fmt(raid.food) + " food" : "") + ", " + fmt(dead) + (dead === 1 ? " ant" : " ants") + " lost.");
  el("eventFight").hidden = false;
}

function show() {
  const waiting = waitingEvents(game);
  if (!waiting.length) return;
  open = waiting[0].id;
  done = null;
  el("eventAnswers").hidden = false;
  el("eventFact").hidden = false;
  el("eventOutcome").hidden = true;
  el("eventFight").hidden = true;
  el("eventStory").hidden = false;
  el("eventModal").hidden = false;
  card();
}

function give(key) {
  const entry = waitingEvents(game).find(w => w.id === open);
  if (!entry || done) return;
  const side = describeEvent(game, entry, fmt, fmtTime)[key];
  before = game.lastRaid;
  if (!answerEvent(open, key)) return;
  done = key;
  fighting = side.fight && !game.hiding;
  el("eventStory").hidden = true;
  el("eventAnswers").hidden = true;
  el("eventFact").hidden = true;
  setText(el("eventOutcome"), side.told + " " + side.says);
  el("eventOutcome").hidden = false;
  afterAnswer();
}

export function closeEvent() {
  const box = el("eventModal");
  if (box.hidden) return false;
  box.hidden = true;
  return true;
}

export function renderEvents() {
  strip();
  card();
}

export function buildEvents(render) {
  afterAnswer = render;
  el("eventLook").onclick = show;
  el("eventA").onclick = () => give("a");
  el("eventB").onclick = () => give("b");
  el("eventNext").onclick = show;
  el("eventClose").onclick = closeEvent;
  el("eventModal").onclick = event => { if (event.target === el("eventModal")) closeEvent(); };
}
