// Dev mode: a test bench, not part of the game. It is off unless the page is
// opened with ?dev=1, and then it only speeds the clock up (away time too) and
// loads the prepared saves in dev/saves/. Nothing here is saved in the colony.

import { SAVE_KEY, LOCK_KEY } from "./save.js";

const SCALE_KEY = "ants_dev_scale";
export const DEV_SCALES = [1, 10, 100, 1000];

function readFlag() {
  try {
    return typeof location !== "undefined" &&
      new URLSearchParams(location.search || "").get("dev") === "1";
  } catch (err) {
    return false;
  }
}
const on = readFlag();
const bench = { scale: 1 };
if (on) {
  try {
    const stored = Number(localStorage.getItem(SCALE_KEY));
    if (DEV_SCALES.indexOf(stored) >= 0) bench.scale = stored;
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
  if (!on || DEV_SCALES.indexOf(scale) < 0) return;
  bench.scale = scale;
  try { localStorage.setItem(SCALE_KEY, String(scale)); } catch (err) { /* this tab only */ }
}

// The panel. ui.js hands in what it needs, so game.js can import the clock
// reader above without a cycle back through it.
export function mountDevPanel({ game, save, fmtTime }) {
  if (!on || typeof document === "undefined") return;
  const box = document.createElement("div");
  box.id = "devPanel";
  box.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:9999;max-width:300px;" +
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

  const speed = row("Clock speed (away time too, still capped)");
  const scaleButtons = DEV_SCALES.map(s => button(speed, "x" + s, () => { setDevScale(s); paint(); }));

  // Writes the save straight to storage and reloads. The lock is handed to
  // nobody first, so this tab's own save-on-unload (which only runs while the
  // tab holds the lock) does not write the old colony back over it.
  const reloadWith = data => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    localStorage.setItem(LOCK_KEY, "dev-bench");
    location.reload();
  };

  const skip = row("Skip ahead (reloads through the away path)");
  for (const [text, secs] of [["10 min", 600], ["1 h", 3600], ["8 h", 8 * 3600]]) {
    button(skip, text, () => {
      try {
        save();
        const data = JSON.parse(localStorage.getItem(SAVE_KEY));
        // load() multiplies the gap by the clock speed, so undo that here
        data.lastSave = Date.now() - secs * 1000 / devScale();
        reloadWith(data);
      } catch (err) { status.textContent = "Could not skip: " + err.message; }
    });
  }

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
      reloadWith(data);
    } catch (err) {
      status.textContent = "Could not load " + file + ": " + err.message;
    }
  });
  const status = document.createElement("div");
  status.style.cssText = "margin-top:6px;opacity:0.85;white-space:pre-wrap";
  body.append(status);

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

  function paint() {
    head.textContent = "DEV x" + devScale() + "  \u00b7  " + fmtTime(game.runTime || 0) + " this run";
    scaleButtons.forEach((b, i) => { b.style.fontWeight = DEV_SCALES[i] === devScale() ? "bold" : ""; });
  }
  paint();
  setInterval(paint, 1000);
  document.body.append(box);
}
