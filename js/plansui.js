// The Plans tab: the orders for this nest, the study under way and what there
// is to learn. plans.js and research.js keep the model; every write goes
// through game.js.

import { fmt, fmtTime, setText } from "./panels.js";
import { foodPerSecond } from "./ants.js";
import { onLand } from "./landing.js";
import { ROOMS, ROOM_KINDS, digBarred, entranceClosed, roomOpen } from "./dig.js";
import { WAYS, currentFork } from "./forks.js";
import { STUDIES, STUDY_GROUPS, currentStudy, studied, studyById, studyCost, studyFull, studySeconds } from "./research.js";
import { SHARES, openFood, planRoom, planSteps, planTarget, planWays, plannedSide, stepBlocked, stepCost, stepDone, stepGoal, studyLocked, wouldHold } from "./plans.js";
import { studyShown } from "./reveal.js";
import { addPlanStep, addPlanWay, beginStudy, changePlanStep, dropPlanWay, game, raisePlanStep, restartPlanWays, setPlan } from "./game.js";

const node = id => document.getElementById(id);
const pct = x => Math.round(x * 100) + "%";

const put = setText;

function hide(n, value) {
  if (n.__gone === value) return;
  n.__gone = value;
  n.hidden = value;
}

function off(n, value) {
  if (n.disabled !== value) n.disabled = value;
}

let redraw = () => {};

function button(parent, text, act, label) {
  const b = document.createElement("button");
  b.textContent = text;
  if (label) { b.title = label; b.setAttribute("aria-label", label); }
  b.className = "quiet";
  b.onclick = () => { act(); redraw(); };
  parent.appendChild(b);
  return b;
}

// ------------------------------------------------------------------ building

const roomButtons = {};
const wayButtons = {};
const studyRows = {};
const groupHeads = {};
const picks = {};

const CHOICES = {
  share: { box: "planShareBox", before: "Set aside", after: "of what is gathered",
    options: SHARES.map(s => [s, pct(s)]) },
  nest: { box: "planPlaces", before: "An abandoned nest", needs: "settlers",
    options: [["ask", "waits for me"], ["in", "is moved into"], ["strip", "is stripped for food"]] },
  war: { box: "planPlaces", before: "Termite galleries", needs: "below",
    options: [["ask", "wait for me"], ["war", "are fought at once"]] },
  cavern: { box: "planPlaces", before: "A cavern", needs: "below",
    options: [[0, "waits for me"], [1, "is taken as soon as the nest can win"], [1.5, "is taken at half again its strength"], [2, "is taken at twice its strength"]] },
  door: { box: "planDoor", before: "Close the entrance", needs: "doors",
    options: [["off", "only by hand"], ["nest", "when an attack on the nest is lost"], ["ground", "when an attack or ground next to the nest is lost"]] },
  reopen: { box: "planDoor", before: "Open it again", needs: "doors",
    options: [[5, "when the nest would win, or after 5 minutes"], [10, "when the nest would win, or after 10 minutes"],
      [20, "when the nest would win, or after 20 minutes"], [0, "only when the nest would win"]] }
};

export function buildPlans(render) {
  redraw = render;
  for (const [key, c] of Object.entries(CHOICES)) {
    const label = document.createElement("label");
    label.className = "field inline";
    const before = document.createElement("span");
    before.textContent = c.before;
    const select = document.createElement("select");
    c.options.forEach(([, text], i) => {
      const o = document.createElement("option");
      o.value = String(i);
      o.textContent = text;
      select.appendChild(o);
    });
    select.onchange = event => { setPlan(key, c.options[+event.target.value][0]); redraw(); };
    label.appendChild(before);
    label.appendChild(select);
    if (c.after) {
      const after = document.createElement("span");
      after.textContent = c.after;
      label.appendChild(after);
    }
    node(c.box).appendChild(label);
    picks[key] = { label, select };
  }
  node("planOn").onchange = event => { setPlan("on", event.target.checked); redraw(); };
  node("planRain").onchange = event => { setPlan("rain", event.target.checked); redraw(); };
  for (const kind of ROOM_KINDS) {
    roomButtons[kind] = button(node("planAddRoom"), "+ " + ROOMS[kind].name, () => addPlanStep({ k: "room", r: kind, to: roomsWanted(kind) + 1 }));
  }
  for (const way in WAYS) wayButtons[way] = button(node("planAddWay"), "+ " + wayName(way), () => addPlanWay(way));
  node("planRestart").onclick = () => { restartPlanWays(); redraw(); };
  for (const g of STUDY_GROUPS) {
    const head = document.createElement("h3");
    head.textContent = g.name;
    node("studyList").appendChild(head);
    groupHeads[g.id] = head;
    for (const s of STUDIES) if (s.group === g.id) buildStudy(s);
  }
}

function buildStudy(s) {
  const box = document.createElement("div");
  box.className = "study";
  const row = { box };
  for (const [key, tag] of [["name", "b"], ["text", "span"], ["cost", "span"]]) {
    row[key] = document.createElement(tag);
    box.appendChild(row[key]);
  }
  row.text.textContent = s.text;
  row.cost.className = "dim";
  const acts = document.createElement("div");
  acts.className = "study-acts";
  box.appendChild(acts);
  row.begin = button(acts, "Study", () => beginStudy(s.id));
  row.begin.className = "";
  row.plan = button(acts, "Add to the plan", () => addPlanStep({ k: "study", id: s.id, to: studied(game, s.id) + 1 }), "Add " + s.name + " to the plan");
  node("studyList").appendChild(box);
  studyRows[s.id] = row;
}

const wayName = way => WAYS[way].name.replace(/^The /, "").replace(/^./, c => c.toUpperCase());

// the most of a room any line already asks for, so a second line goes on from it
function roomsWanted(kind) {
  return game.plan.steps.reduce((n, s) => s.k === "room" && s.r === kind ? Math.max(n, s.to) : n, (game.dig && game.dig[kind]) || 0);
}

// ------------------------------------------------------------------- the plan

let stepKey = "";
let stepRows = [];

function stepText(step, i, target, room) {
  const p = game.plan;
  const have = step.k === "room" ? (game.dig && game.dig[step.r]) || 0 : studied(game, step.id);
  const name = step.k === "room" ? ROOMS[step.r].name + ": level " + fmt(have) + " of " + fmt(step.to)
    : studyById(step.id).name + (studyById(step.id).minutes.length > 1 ? " " + step.to : "") + ", a study";
  let state;
  if (i >= room.steps) state = "past what the plan can hold";
  else if (step === target) state = (stepDone(game, step) ? "going round, " : "") + "saving " + fmt(p.saved) + " of " + fmt(stepCost(game, step)) + " food" + (stepGoal(game, step) < stepCost(game, step) ? ", paid in parts" : "") + waitText(step);
  else if (stepDone(game, step)) state = "done";
  else state = (p.on && stepBlocked(game, step)) || "waits its turn";
  return (i + 1) + ". " + name + " · " + state;
}

function waitText(step) {
  const rate = foodPerSecond(game) * game.plan.share;
  const left = stepCost(game, step) - game.plan.saved;
  return rate > 0 && left > 0 ? ", about " + fmtTime(left / rate) : "";
}

function renderSteps(room) {
  const steps = game.plan.steps;
  const key = steps.map(s => s.k + (s.r || s.id)).join("|");
  if (key !== stepKey) {
    stepKey = key;
    node("planSteps").textContent = "";
    stepRows = steps.map((s, i) => {
      const box = document.createElement("div");
      box.className = "hunt-controls room-row";
      const text = document.createElement("span");
      box.appendChild(text);
      const row = { text };
      const what = s.k === "room" ? ROOMS[s.r].name : studyById(s.id).name;
      const to = by => changePlanStep(i, game.plan.steps[i].to + by);
      row.less = button(box, "−", () => to(-1), "One less " + what);
      row.more = button(box, "+", () => to(1), "One more " + what);
      row.up = button(box, "↑", () => raisePlanStep(i), "Move " + what + " up");
      button(box, "✕", () => changePlanStep(i, 0), "Take " + what + " off the plan");
      node("planSteps").appendChild(box);
      return row;
    });
  }
  const target = planTarget(game);
  steps.forEach((s, i) => {
    put(stepRows[i].text, stepText(s, i, target, room));
    off(stepRows[i].less, s.to <= 1);
    off(stepRows[i].more, s.k === "study" && s.to >= studyById(s.id).minutes.length);
    off(stepRows[i].up, i === 0);
  });
  const full = steps.length >= room.steps;
  for (const kind of ROOM_KINDS) {
    hide(roomButtons[kind], !roomOpen(game, kind));
    off(roomButtons[kind], full);
  }
  put(node("planCount"), steps.length + " of " + room.steps + " lines" +
    (steps.length ? "." : ". Add a building here, or a study from the list below.") +
    (studied(game, "rounds") ? " When every building on it is done, the cheapest is raised again." : ""));
}

let wayKey = "";

function renderWays(room) {
  const p = game.plan;
  const ways = planWays(game);
  const key = p.ways.join("|") + "/" + p.way + "/" + room.ways;
  if (key !== wayKey) {
    wayKey = key;
    node("planWays").textContent = "";
    p.ways.forEach((w, i) => {
      const gone = i < p.way;
      const b = button(node("planWays"), (gone ? "✓ " : (i + 1) + ". ") + wayName(w) + " ✕", () => dropPlanWay(i), "Take " + wayName(w).toLowerCase() + " off the list");
      if (gone || i >= room.ways) b.className = "quiet used";
    });
  }
  const full = p.ways.length >= room.ways;
  for (const w in WAYS) off(wayButtons[w], full);
  const round = studied(game, "rounds") > 0;
  const left = ways.length - p.way;
  hide(node("planRestart"), round || !(p.way > 0));
  let text = p.ways.length + " of " + room.ways + " forks. ";
  if (!ways.length) text += "Below 2 m the crew takes these ways without asking. A fork the plan says nothing about waits for you.";
  else if (new Set(ways).size < 2) text += "A fork without " + WAYS[ways[0]].name.toLowerCase() + " waits for you. With a second kind on the list, none ever has to.";
  else if (round) text += "After the last it begins again from the top. If a fork lacks the way that is next, the crew takes the one after it.";
  else if (left <= 0) text += "All used. The next fork waits for you.";
  else text += (left === 1 ? "One is" : fmt(left) + " are") + " left. If a fork lacks the way that is next, the crew takes the one after it.";
  put(node("planWaysText"), text);
}

// what the plan would do at the fork that waits now, for the Dig tab
export function forkPlanText() {
  if (!studied(game, "trails") || !currentFork(game) || plannedSide(game) >= 0) return "";
  if (!game.plan.on) return " The plan is not being followed.";
  return planWays(game).length ? " Your plan has nothing left for this fork." : " A list of forks on the Plans tab would spare you the stop.";
}

// ---------------------------------------------------------------- the entrance

// said on the Dig tab too, while the ants themselves hold it shut
export function doorText() {
  const p = game.plan;
  if (!p.shut || !entranceClosed(game)) return "";
  if (p.shut.why === "water") return "Closed against the river. It opens when the water has gone.";
  const left = p.reopen * 60 - p.shut.time;
  return "Closed by the door ants after a lost fight. They open " + (wouldHold(game) ? "in a moment." : "when the nest would win the next one" +
    (p.reopen ? ", or in " + fmtTime(Math.max(0, left)) : "") + ".");
}

// ---------------------------------------------------------------- the studies

function studyName(s) {
  const n = studied(game, s.id);
  return s.name + (s.minutes.length > 1 ? " " + Math.min(n + 1, s.minutes.length) + " of " + s.minutes.length : "");
}

function renderStudies() {
  const now = currentStudy(game);
  hide(node("studyBar"), !now);
  if (now) {
    const s = studyById(now.id);
    put(node("studyNow"), studyName(s) + ": " + fmtTime(now.left) + " left. It goes on while you are away.");
    const width = (100 * (1 - now.left / now.total)).toFixed(1) + "%";
    const bar = node("studyDone");
    if (bar.__w !== width) { bar.__w = width; bar.style.width = width; }
  } else {
    put(node("studyNow"), "Nothing is being studied. One study at a time: it is paid for at the start and goes on while you are away.");
  }
  const rate = openFood(game);
  const planning = studied(game, "trails") > 0;
  const full = game.plan.steps.length >= planRoom(game).steps;
  const inSight = studyShown(game), beyond = STUDIES.filter(s => !inSight(s)).length;
  for (const g of STUDY_GROUPS) hide(groupHeads[g.id], !STUDIES.some(s => s.group === g.id && inSight(s)));
  hide(node("studyAhead"), !beyond);
  put(node("studyAhead"), beyond + (beyond === 1 ? " more study comes" : " more studies come") + " with depth, with fights and with what is learned.");
  for (const s of STUDIES) {
    const row = studyRows[s.id];
    hide(row.box, !inSight(s));
    if (!inSight(s)) continue;
    const n = studied(game, s.id);
    const done = studyFull(game, s);
    const locked = done ? null : studyLocked(game, s);
    const cost = done ? 0 : studyCost(game, s, rate);
    const busy = !!now && now.id === s.id;
    put(row.name, studyName(s) + (done ? ", known" : ""));
    const next = s.gives && !done ? (n ? "Now: " + s.gives(n) + ". " : "") + "Next: " + s.gives(n + 1) + ". "
      : s.gives ? "Now: " + s.gives(n) + "." : "";
    put(row.cost, next + (done ? "" : locked || fmt(cost) + " food and " + fmtTime(studySeconds(game, s)) + "."));
    hide(row.begin, done || !!locked || busy);
    const wanted = game.plan.next === s.id;
    put(row.begin, wanted ? "Never mind" : now ? "Study next" : game.food < cost ? "Save up for it" : "Study");
    if (wanted) put(row.cost, (now ? "Next in line" : "Saving " + fmt(game.plan.saved) + " of " + fmt(cost) + " food") + ". " + next);
    hide(row.plan, done || busy || wanted || !planning || game.plan.steps.some(x => x.id === s.id));
    off(row.plan, full);
  }
}

export function renderPlans() {
  const room = planRoom(game);
  const planning = room.steps > 0;
  const p = game.plan;
  hide(node("planBody"), !planning);
  put(node("planIntro"), planning
    ? "The colony follows these orders whether you are here or not. It decides nothing itself: what the plan does not say waits for you."
    : "Once the colony has learned Trail marks it can follow a plan: what to build and study next, and which way to take at the forks below, also while you are away.");
  if (planning) {
    if (node("planOn").checked !== p.on) node("planOn").checked = p.on;
    renderSteps(room);
    renderWays(room);
  }
  for (const key in CHOICES) {
    const c = CHOICES[key];
    hide(picks[key].label, !!c.needs && !studied(game, c.needs) || key === "reopen" && p.door === "off");
    const at = String(c.options.findIndex(o => o[0] === p[key]));
    if (picks[key].select.value !== at) picks[key].select.value = at;
  }
  hide(node("planPlacesHead"), !studied(game, "settlers") && !studied(game, "below"));
  const rain = studied(game, "rain") > 0;
  hide(node("planDoorHead"), !studied(game, "doors") && !rain);
  hide(node("planRainRow"), !rain || !onLand(game, "river"));
  if (node("planRain").checked !== p.rain) node("planRain").checked = p.rain;
  const door = digBarred(game) ? "" : doorText();
  hide(node("planDoorText"), !door);
  put(node("planDoorText"), door);
  renderStudies();
}
