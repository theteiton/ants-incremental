// Dev mode: a test bench, not part of the game. It is off unless the page is
// opened with ?dev=1. Then it speeds the clock up or down (away time too),
// skips ahead any length of time, loads the prepared saves in dev/saves/ and
// keeps a log of what the colony did (js/devlog.js). Nothing here is saved in
// the colony.

import { SAVE_KEY, LOCK_KEY } from "./save.js";
import { setAway } from "./raids.js";

const SCALE_KEY = "ants_dev_scale";
export const DEV_PRESETS = [1, 10, 100, 1000];
export const DEV_SCALE_MIN = 0.1;
export const DEV_SCALE_MAX = 100000;

function readFlag() {
  try {
    return typeof location !== "undefined" &&
      new URLSearchParams(location.search || "").get("dev") === "1";
  } catch (err) {
    return false;
  }
}
const on = readFlag();
const bench = { scale: 1, observer: null };
if (on) {
  try {
    const stored = Number(localStorage.getItem(SCALE_KEY));
    if (stored >= DEV_SCALE_MIN && stored <= DEV_SCALE_MAX) bench.scale = stored;
  } catch (err) { /* stays x1 */ }
}

export function devOn() {
  return on;
}

// how many game seconds pass for each real one; always 1 without ?dev=1
export function devScale() {
  return on ? bench.scale : 1;
}

export function setDevScale(scale) {
  const s = Number(scale);
  if (!on || !(s >= DEV_SCALE_MIN && s <= DEV_SCALE_MAX)) return false;
  bench.scale = s;
  try { localStorage.setItem(SCALE_KEY, String(s)); } catch (err) { /* this tab only */ }
  return true;
}

// ui.js calls this after every tick it drives; a no-op until the log is on
export function devAfterTick(game, dt) {
  if (bench.observer) bench.observer(game, dt);
}

// The panel. ui.js hands in what it needs, so game.js can import the clock
// reader above without a cycle back through it.
export async function mountDevPanel({ game, save, tick, lastAway }) {
  if (!on || typeof document === "undefined") return;
  const L = await import("./devlog.js");
  L.restoreLog();
  bench.observer = L.observe;
  if (lastAway) L.noteAway(game, lastAway);
  L.record(game, "session", { scale: devScale(), url: location.search });
  window.addEventListener("beforeunload", () => L.storeLog());

  const box = document.createElement("div");
  box.id = "devPanel";
  box.style.cssText = "position:fixed;right:4px;top:4px;z-index:9999;max-width:340px;" +
    "max-height:calc(100vh - 8px);overflow:auto;" +
    "background:var(--panel,#222);color:var(--text,#eee);border:2px solid var(--accent,#c44);" +
    "border-radius:6px;padding:6px 8px;font:12px/1.4 monospace;box-shadow:0 2px 8px #0008";
  const head = document.createElement("button");
  head.type = "button";
  head.style.cssText = "all:unset;cursor:pointer;font-weight:bold;display:block";
  const body = document.createElement("div");
  body.hidden = true;
  head.onclick = () => { body.hidden = !body.hidden; };
  box.append(head, body);

  const row = label => {
    const r = document.createElement("div");
    r.style.cssText = "margin-top:6px";
    const t = document.createElement("div");
    t.textContent = label;
    t.style.opacity = "0.75";
    r.append(t);
    body.append(r);
    return r;
  };
  const button = (parent, text, onclick) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.style.cssText = "margin:2px 4px 0 0;padding:2px 6px;font:inherit;cursor:pointer";
    b.onclick = onclick;
    parent.append(b);
    return b;
  };
  const input = (parent, value, width, label) => {
    const i = document.createElement("input");
    i.type = "text";
    i.value = value;
    i.setAttribute("aria-label", label);
    i.style.cssText = "width:" + width + ";font:inherit;margin:2px 4px 0 0;padding:1px 3px";
    parent.append(i);
    return i;
  };
  const status = document.createElement("div");

  // ---------------------------------------------------------------- speed
  const speed = row("Clock speed x" + DEV_SCALE_MIN + " to x" + DEV_SCALE_MAX + " (away time too)");
  const presets = DEV_PRESETS.map(s => button(speed, "x" + s, () => { setDevScale(s); paint(); }));
  const speedField = input(speed, String(devScale()), "70px", "Clock speed");
  button(speed, "Set", () => {
    if (!setDevScale(parseFloat(speedField.value))) {
      status.textContent = "Speed must be a number from " + DEV_SCALE_MIN + " to " + DEV_SCALE_MAX + ".";
    }
    paint();
  });
  const measured = document.createElement("div");
  measured.style.opacity = "0.75";
  speed.append(measured);

  // ---------------------------------------------------------------- skip
  const skip = row("Skip ahead");
  const skipField = input(skip, "1", "50px", "Skip length");
  const unit = document.createElement("select");
  unit.style.cssText = "font:inherit;margin:2px 4px 0 0";
  for (const [text, secs] of [["min", 60], ["h", 3600], ["days", 86400]]) {
    const o = document.createElement("option");
    o.value = String(secs);
    o.textContent = text;
    if (text === "h") o.selected = true;
    unit.append(o);
  }
  skip.append(unit);
  const asAway = document.createElement("label");
  const asAwayBox = document.createElement("input");
  asAwayBox.type = "checkbox";
  asAway.append(asAwayBox, " as time away (reload, 8 h cap, away report)");
  asAway.style.cssText = "display:block;margin-top:2px";
  skip.append(asAway);
  const skipButton = button(skip, "Skip", () => {
    const secs = parseFloat(skipField.value) * Number(unit.value);
    if (!(secs > 0)) { status.textContent = "Type how long to skip."; return; }
    if (asAwayBox.checked) {
      try {
        save();
        const data = JSON.parse(localStorage.getItem(SAVE_KEY));
        // load() multiplies the gap by the clock speed, so undo that here
        data.lastSave = Date.now() - secs * 1000 / devScale();
        L.record(game, "skip", { seconds: secs, how: "away" });
        reloadWith(data);
      } catch (err) { status.textContent = "Could not skip: " + err.message; }
      return;
    }
    fastForward(secs);
  });

  // Ticks straight through the time in frame-sized pieces, so a day does not
  // freeze the tab and every tick is logged like ordinary play. No cap.
  const ff = { left: 0, total: 0, step: 1 };
  function fastForward(secs) {
    if (ff.left > 0) return;
    ff.total = ff.left = secs;
    ff.step = Math.max(1, secs / 20000);
    L.record(game, "skip", { seconds: secs, how: "in place", step: Math.round(ff.step * 100) / 100 });
    skipButton.disabled = true;
    const run = () => {
      const until = performance.now() + 30;
      while (ff.left > 0 && performance.now() < until) {
        const dt = Math.min(ff.step, ff.left);
        setAway(true);      // nobody sees the time that is skipped
        tick(dt);
        setAway(false);
        devAfterTick(game, dt);
        ff.left -= dt;
      }
      status.textContent = ff.left > 0 ?
        "Skipping: " + Math.round(100 * (1 - ff.left / ff.total)) + "%" : "Skipped " + fmtSpan(ff.total) + ".";
      if (ff.left > 0) setTimeout(run, 0);
      else { skipButton.disabled = false; L.record(game, "skip-done", { seconds: ff.total }); }
    };
    run();
  }

  // Writes the save straight to storage and reloads. The lock is handed to
  // nobody first, so this tab's own save-on-unload (which only runs while the
  // tab holds the lock) does not write the old colony back over it.
  function reloadWith(data) {
    L.storeLog();
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    localStorage.setItem(LOCK_KEY, "dev-bench");
    location.reload();
  }

  // ---------------------------------------------------------------- saves
  const saves = row("Test saves (dev/saves/)");
  const pick = document.createElement("select");
  pick.style.cssText = "max-width:100%;font:inherit;margin-top:2px";
  saves.append(pick);
  const load = button(saves, "Load", async () => {
    const file = pick.value;
    if (!file) return;
    try {
      const res = await fetch("dev/saves/" + file, { cache: "no-store" });
      if (!res.ok) throw new Error(res.status + " " + res.statusText);
      const data = await res.json();
      if (!data || typeof data !== "object" || !data.ants) throw new Error("not a save");
      data.lastSave = Date.now();
      L.record(game, "load-save", { file });
      reloadWith(data);
    } catch (err) {
      status.textContent = "Could not load " + file + ": " + err.message;
    }
  });
  fetch("dev/saves/index.json", { cache: "no-store" })
    .then(res => res.ok ? res.json() : Promise.reject(new Error(res.status)))
    .then(list => {
      for (const entry of list) {
        const opt = document.createElement("option");
        opt.value = entry.file;
        opt.textContent = entry.name;
        opt.title = entry.about || "";
        pick.append(opt);
      }
    })
    .catch(() => {
      load.disabled = true;
      status.textContent = "No save list. Serve the folder over http (python -m http.server 8000); file:// cannot fetch.";
    });

  // ---------------------------------------------------------------- the log
  const logRow = row("Log");
  const logCount = document.createElement("div");
  logRow.append(logCount);
  const snapLabel = document.createElement("span");
  snapLabel.textContent = "snapshot every ";
  logRow.append(snapLabel);
  const snapField = input(logRow, String(L.log.snapEvery), "40px", "Seconds between snapshots");
  const snapUnit = document.createElement("span");
  snapUnit.textContent = "game s, keep ";
  logRow.append(snapUnit);
  const maxField = input(logRow, String(L.log.max), "60px", "Entries kept");
  button(logRow, "Set", () => {
    const every = parseFloat(snapField.value);
    const max = Math.floor(parseFloat(maxField.value));
    if (every > 0) L.log.snapEvery = every;
    if (max >= 100) L.log.max = max;
    paint();
  });
  const actions = document.createElement("div");
  logRow.append(actions);
  button(actions, "Snapshot now", () => { L.snapshot(game); paint(); });
  button(actions, "Download NDJSON", () => download("ants-devlog-" + fileStamp() + ".ndjson",
    L.toNDJSON(), "application/x-ndjson"));
  button(actions, "Download CSV", () => download("ants-snapshots-" + fileStamp() + ".csv",
    L.toCSV(), "text/csv"));
  const clear = button(actions, "Clear", () => {
    if (clear.dataset.armed !== "1") { clear.dataset.armed = "1"; clear.textContent = "Clear: sure?"; return; }
    clear.dataset.armed = "";
    clear.textContent = "Clear";
    L.clearLog();
    L.record(game, "cleared");
    paint();
  });
  const tail = document.createElement("pre");
  tail.id = "devLogTail";
  tail.style.cssText = "margin:4px 0 0;white-space:pre-wrap;max-height:180px;overflow:auto;font:11px/1.35 monospace";
  logRow.append(tail);

  status.style.cssText = "margin-top:6px;opacity:0.85;white-space:pre-wrap";
  body.append(status);

  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = "Downloaded " + name + " (" + Math.round(text.length / 1024) + " KB).";
  }

  // what the clock really managed: at high speeds the browser, not the
  // setting, is the limit, and the panel says so
  const rate = { play: game.stats.playtime || 0, at: performance.now(), shown: 0 };
  function paint() {
    head.textContent = "DEV x" + devScale();
    presets.forEach((b, i) => { b.style.fontWeight = DEV_PRESETS[i] === devScale() ? "bold" : ""; });
    if (document.activeElement !== speedField) speedField.value = String(devScale());
    const now = performance.now();
    if (now - rate.at >= 1000) {
      const play = game.stats.playtime || 0;
      rate.shown = (play - rate.play) / ((now - rate.at) / 1000);
      rate.play = play;
      rate.at = now;
    }
    measured.textContent = "running at about x" + (Math.round(rate.shown * 10) / 10) + " right now";
    logCount.textContent = L.log.entries.length + " entries kept" +
      (L.log.dropped ? ", " + L.log.dropped + " oldest dropped" : "") + ".";
    if (!body.hidden) {
      const last = [];
      for (let i = L.log.entries.length - 1; i >= 0 && last.length < 12; i--) {
        if (L.log.entries[i].ev !== "snap" || last.length < 2) last.push(L.describe(L.log.entries[i]));
      }
      tail.textContent = last.join("\n");
    }
  }
  paint();
  setInterval(paint, 1000);
  document.body.append(box);
}

function fmtSpan(secs) {
  if (secs >= 86400) return Math.round(secs / 864) / 100 + " days";
  if (secs >= 3600) return Math.round(secs / 36) / 100 + " h";
  return Math.round(secs / 6) / 10 + " min";
}

function fileStamp() {
  return new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
}
