// Sketch only. Reads two files of figures and no save.
const P = new URLSearchParams(location.search).get("p") || "1A";
const page = document.getElementById("page");
page.setAttribute("aria-hidden", "true");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const top0 = (l, t, s) => `<div class="top"><span class="let">${l}</span><div><h3>${t}</h3><p>${s}</p></div></div><span class="sk">sketch</span>`;
const bar = (a) => `<div class="bar0">${a.map(x => `<div><b>${x[0]}</b><i>${x[1]}</i></div>`).join("")}</div>`;

const SHORT = {
  drought: ["All food is cut to 25%.", "190 ants", "× 2 food"],
  blight: ["A sickness spreads. Carry out the sick in time.", "675 healthy ants", "28% fewer ants lost"],
  dulosis: ["Only soldiers hatch. Win raids to take workers.", "415 ants", "× 1.6 workers taken"],
  repletes: ["No granary. Each ant holds 1.21K food.", "625K food at once", "× 1.5 time away"],
  sealed: ["Nobody digs. Room for 162 ants and no more.", "2.90M food gathered", "× 2 room"],
  barren: ["Nurses hurry no egg.", "1.20K ants", "× 2 brood slots"],
  siege: ["An attack every 60 seconds. Lose one and it is over.", "8 attacks beaten", "× 2 soldier strength"],
  sterile: ["Only 10 adaptation levels in all.", "1.05K ants", "adaptations a level deeper"],
  callow: ["Every egg hatches as a founder, and founders fade.", "2.70M food gathered", "founders × 1.6 better"],
  k_skies: ["Four skies take turns. Each takes one thing away.", "3.25K ants", "15% more from the mine"],
  great4: ["Drought, Endless Siege and The Repletes, one after the other.", "all three, one colony", "studies stay at a new matriline"]
};
const HAS = { drought: 2, blight: 2, dulosis: 2, repletes: 2, sealed: 2, barren: 1, siege: 1, sterile: 1, callow: 1, k_skies: 2, great4: 0 };
const dots = (n, of) => `<span class="dots">${"●".repeat(n)}<i>${"●".repeat(of - n)}</i></span>`;
const acts = (c, more) => `<div class="challenge-do"><button class="challenge-enter">Enter</button>${HAS[c.id] ? `<button class="challenge-auto">Play ${HAS[c.id]} known</button>` : ""}${more ? `<button class="lnk">${more}</button>` : ""}</div>`;

const today = c => `<div class="challenge${c.group === "great" ? " great" : ""}"><div class="challenge-head"><b>${c.name}</b><span class="challenge-level">${c.level} of ${c.top} cleared${c.open < c.top ? ", " + c.open + " open" : ""}</span></div>` +
  ["flavour", "rule", "hint", "target", "resets", "reward"].map(k => c[k] ? `<span class="challenge-${k}">${esc(c[k])}</span>` : "").join("") +
  `<div class="challenge-do"><button class="challenge-enter">Enter</button>${HAS[c.id] ? `<button class="challenge-auto">Play ${HAS[c.id]} known ${HAS[c.id] > 1 ? "levels by themselves" : "level by itself"}</button>` : ""}</div></div>`;
const cardA = c => { const s = SHORT[c.id]; return `<div class="challenge sh${c.group === "great" ? " great" : ""}"><div class="challenge-head"><b>${c.name}</b>${dots(c.level, c.top)}</div>
  <span class="r">${s[0]}</span><div class="gp"><span class="g">${s[1]}</span><span class="p">${s[2]}</span></div>${c.group === "great" ? '<span class="warn1">Sets every other trial back to level 0.</span>' : ""}${acts(c, "Details")}</div>`; };
const first = s => s.split(/(?<=\.) /)[0];
const cardC = c => `<div class="challenge sh${c.group === "great" ? " great" : ""}"><div class="challenge-head"><b>${c.name}</b><span class="challenge-level">${c.level} of ${c.top} cleared</span></div>
  <span class="challenge-rule">${esc(c.rule)}</span><span class="challenge-target">${esc(first(c.target))}</span>${c.resets ? `<span class="challenge-resets">${esc(first(c.resets))}</span>` : ""}${acts(c, "More ▾")}</div>`;
const listB = (cs, open) => `<div class="li">${cs.map(c => { const s = SHORT[c.id], on = c.id === open;
  return `<div class="row${on ? " on" : ""}"><b>${c.name}</b>${dots(c.level, c.top)}<em>${on ? "▾" : "▸"}</em><span class="g">${s[1]}</span></div>` +
    (on ? `<div class="open sh"><span class="r">${s[0]}</span><span class="challenge-hint">${esc(c.hint.replace("What decides it: ", ""))}</span><span class="p">Pays ${s[2]}</span>${acts(c)}</div>` : ""); }).join("")}</div>`;

const ORDER = ["blight", "drought", "siege", "repletes", "sealed", "barren", "dulosis", "sterile", "callow", "k_skies", "great4"];
const words = h => { const d = document.createElement("div"); d.innerHTML = h.replace(/></g, "> <"); return d.textContent.split(/\s+/).filter(x => /\w/.test(x)).length; };
function tall(html) { const m = document.getElementById("measure"); m.innerHTML = `<div class="cl">${html}</div>`; return m.firstChild.offsetHeight; }
const group = "<div class=\"trial-group\"><b>Core trials</b><span>For every line, whoever she is.</span></div>";
const phone = body => `<div class="phone">${bar([["12.4M", "food"], ["96.1K/s", "food /s"], ["3.79K / 4.44K", "ants"]])}<div class="in"><div class="cl">${group}${body}</div></div><div class="fade"></div></div>`;
const stat = (html) => { const h = tall(html); return `<p class="stat"><b>${words(html)} words</b> for 11 trials, <b>${(h / 700).toFixed(1)} phone screens</b> to scroll</p>`; };

const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e5 ? Math.round(n / 1e3) + "K" : (n / 1e3).toFixed(1) + "K";

async function go() {
  const cs = await (await fetch("cards.json")).json(), all = ORDER.map(id => cs.find(c => c.id === id));
  const before = all.map(today).join("");
  const D = {
    "1A": ["Short cards", "One line on the rule, the goal, the pay. Everything else one tap away.", () => all.map(cardA).join("")],
    "1B": ["A list, one trial open", "All trials in sight at once. Tap one and it opens in its place.", () => listB(all, "blight")],
    "1C": ["Same words, folded", "Today's text stays. The rule and the goal show, the rest waits under More.", () => all.map(cardC).join("")]
  };
  if (D[P]) {
    const [t, s, f] = D[P], after = f();
    page.innerHTML = top0(P, t, s) + `<div class="two"><div><p class="cap"><b>Today</b></p>${phone(before)}${stat(before)}</div><div><p class="cap"><b>${P}</b> <span>on a phone</span></p>${phone(after)}${stat(after)}</div></div>`;
  } else if (P === "1pc") {
    page.style.width = "1000px"; page.style.zoom = 1.2;
    const c = all[0], four = ["drought", "siege"].map(id => cs.find(x => x.id === id));
    page.innerHTML = top0("1", "The same trial on a PC", "The Blight, as wide as its card is on a computer.") +
      `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;align-items:start"><div><p class="cap"><b>Today</b> <span>${words(today(c))} words</span></p>${today(c)}</div><div><p class="cap"><b>1A Short cards</b> <span>${words(cardA(c))} words</span></p>${cardA(c)}<div style="height:10px"></div>${four.map(cardA).join('<div style="height:10px"></div>')}</div><div><p class="cap"><b>1C Folded</b> <span>${words(cardC(c))} words</span></p>${cardC(c)}</div></div>
      <p class="cap" style="margin-top:12px"><b>1B A list, one trial open</b> <span>across the whole tab</span></p>${listB(all.slice(0, 5), "blight")}`;
  } else if (P === "2") {
    const g = await (await fetch("growth.json")).json(), T = [5, 10, 20, 30, 40, 60], W = 764, H = 395, L = 44, R = 168, B = 26, max = 340e3;
    const X = t => L + (W - L - R) * t / 60, Y = v => 8 + (H - 8 - B) * (1 - v / max);
    const line = (v, c, w, d) => `<path d="M${X(0)} ${Y(0)}${v.map((y, i) => `L${X(T[i]).toFixed(1)} ${Y(y).toFixed(1)}`).join("")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
    const rest = Object.keys(g).filter(k => !["A", "B", "C", "myrmecocystus", "solenopsis", "f_scorch", "f_ember", "f_blaze", "f_lava"].includes(k));
    const lab = (v, c, t, s, dy = 0) => `<circle cx="${X(60)}" cy="${Y(v)}" r="4" fill="${c}"/><text x="${X(60) + 9}" y="${Y(v) + 4 + dy}" font-size="13" font-weight="700">${t}</text>${s ? `<text x="${X(60) + 9}" y="${Y(v) + 19 + dy}" font-size="12" fill-opacity=".75">${s}</text>` : ""}`;
    const bl = "#2f5f94", red = "#a8402a", ink = "#33261a";
    page.innerHTML = top0("2", "Ants in the first hour", "Fire ants are in the middle. Honeypot ants get four times as many as the middle of the field.") +
      `<div class="tile"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="max-width:100%;display:block">
      ${[0, 1e5, 2e5, 3e5].map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#cdb994" stroke-width="1"/><text x="${L - 7}" y="${Y(v) + 4}" font-size="12" text-anchor="end">${v ? v / 1e3 + "K" : 0}</text>`).join("")}
      ${[0, 20, 40, 60].map(t => `<text x="${X(t)}" y="${H - 6}" font-size="12" text-anchor="middle">${t ? t + " min" : "0"}</text>`).join("")}
      ${rest.map(k => line(g[k], "#c2b08c", 1.5)).join("")}
      ${line(g.solenopsis, red, 2.5)}${line(g.f_ember, red, 2.5)}${line(g.f_scorch, red, 2.5)}
      ${line(g.C, bl, 2.5, "2 5")}${line(g.B, bl, 2.5, "9 5")}${line(g.A, bl, 2.5)}${line(g.myrmecocystus, ink, 3)}
      ${lab(g.myrmecocystus[5], ink, "Honeypot, today", fmt(g.myrmecocystus[5]))}${lab(g.C[5], bl, "Honeypot, 2C", fmt(g.C[5]))}${lab(g.B[5], bl, "Honeypot, 2B", fmt(g.B[5]), -10)}${lab(g.A[5], bl, "Honeypot, 2A", fmt(g.A[5]), -5)}${lab(g.solenopsis[5], red, "Fire ants, all five", "74K to 83K", 12)}
      <text x="${X(60) + 9}" y="${Y(3.2e4)}" font-size="12" fill-opacity=".75">grey: ${rest.length} other ants,</text><text x="${X(60) + 9}" y="${Y(3.2e4) + 15}" font-size="12" fill-opacity=".75">25K to 120K</text></svg></div>
      <table class="t" style="margin-top:7px"><tr><th>Honeypot ants</th><th>1 hour</th><th>3 hours</th><th>her own trial, level 3</th></tr>
      <tr><td><b>Today</b></td><td>330K</td><td>1.1M to 1.7M</td><td>22 min</td></tr>
      <tr><td><b>2A</b> Eggs get dearer with size, nearly as for everyone</td><td>106K</td><td>249K to 401K</td><td>36 min</td></tr>
      <tr><td><b>2B</b> The same, half as strongly</td><td>143K</td><td>362K to 579K</td><td>29 min</td></tr>
      <tr><td><b>2C</b> Her three adaptations stop making eggs cheaper</td><td>194K</td><td>643K to 1.3M</td><td>29 min</td></tr></table>
      <p class="cap" style="margin:5px 0 0"><span>Simulated players, a grown line, six maps (middle value), no trial levels for anyone. The 3 hours are two maps or three. Others after 3 hours: 145K to 295K.</span></p>`;
  } else if (P === "3") {
    const tile = (l, t, a, r, pct, text, foot, chips) => `<div class="tile"><h4>${l ? `<span class="let">${l}</span>` : ""}${t}</h4><div class="rd"><b>${a} / ${r}</b><i>ants</i></div><div class="meter"><i style="width:${pct}%"></i></div>
      <p class="way-now"><b>Overgrown.</b> ${text}</p>${chips || ""}<p class="foot">${foot}</p></div>`;
    page.innerHTML = top0("3", "What the nest's room says", "Moss ants after an hour. Sleepers and Joined get the same.") + `<div class="two" style="gap:12px">` +
      tile("", "Today", "95.4K", "58.7M", 0.3, "There is room for 58.7M ants, far more than live here. Food is what holds the nest back now.", "Room is 600 times the ants and grows without end.") +
      tile("3A", "It stops", "97.9K", "392K", 25, "Room for four times her ants. The plant rests, and grows on when more hatch.", "Only the number changes. She grows as fast as before.") +
      tile("3B", "Tenders hold it", "95.4K", "143K", 67, "Each shoot tender keeps 25 places open. 5.73K of them hold room for 143K.", "Same growth with 6 tenders in 100. Below 4 in 100 the nest fills and growth stops.") +
      tile("3C", "You say what grows", "103K", "175K", 59, "The plant is growing nectar. Room stays as it is until you need more.", "Fits four times her ants at most. Goes back to room by itself before the nest is full.",
        `<div class="way-chips"><button class="chip">Room</button><button class="chip picked">Nectar</button><button class="chip">Thorns</button></div><p class="way-detail dim" style="margin:6px 0 8px">15% more food from outside. Thorns: 25% more strength at home.</p>`) + `</div>
      <table class="t" style="margin-top:10px"><tr><th>Ants after an hour, four maps</th><th>Today</th><th>3A</th><th>3B</th><th>3C, nectar</th></tr><tr><td>Overgrown</td><td>95.4K</td><td>97.9K</td><td>95.4K</td><td>103K</td></tr><tr><td>Sleepers</td><td>98.9K</td><td>97.6K</td><td>98.9K</td><td>97.2K</td></tr><tr><td>Joined</td><td>71.1K</td><td>71.1K</td><td>71.1K</td><td>68.8K</td></tr></table>`;
  } else if (P === "4") {
    const tabs = (b) => `<div class="tabs" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"><button>Trials</button><button class="active">Library${b}</button><button>Settings</button></div>`;
    const ent = (t, s, n) => `<div class="library-entry"><b>${t}${n ? '<span class="nw">new</span>' : ""}</b><span class="library-text">${s}</span></div>`;
    const spot = (n, d, t) => `<g transform="translate(${t} 0)"><rect x="4" y="6" width="96" height="66" rx="16" fill="#cbb48a" stroke="#8a6f48"/><rect x="5" y="${72 - 60 * d / 100}" width="94" height="${60 * d / 100}" rx="12" fill="#7fa6b8" fill-opacity=".55"/><text x="52" y="32" text-anchor="middle" font-size="12.5" font-weight="700">${n}</text>`;
    const drop = (x, y) => `<path transform="translate(${x} ${y})" d="M0 -7C3 -3 5 0 5 3A5 5 0 0 1 -5 3C-5 0 -3 -3 0 -7Z" fill="#2f5f94"/>`;
    const pic = after => `<svg width="340" height="80" viewBox="0 0 340 80" style="max-width:100%">${[["Gallery", 31, 0], ["Brood room", 62, 112], ["Free", 84, 224]].map(([n, d, x]) => spot(n, d, x) + (after ? drop(33, 52) : "") + `<text x="${after ? 62 : 52}" y="56" text-anchor="middle" font-size="13">${d}%</text></g>`).join("")}</svg>`;
    page.innerHTML = top0("4", "Two small things, built with any choice", "New Library pages, and the percentages on the Dig tab.") + `<div class="two">
      <div><p class="cap"><b>Today</b></p><div class="tile">${tabs('<span class="badge">89</span>')}${ent("The queen", "Lays every egg there is. She is never counted among the ants.")}${ent("Forager", "Gathers food outside the nest.")}<p class="foot">The number counts every page not read. Opening the tab wipes it, and no page says that it is new.</p></div></div>
      <div><p class="cap"><b>After</b></p><div class="tile">${tabs('<span class="badge"></span>')}<h4 style="font-size:14px">New since you last looked: 7</h4>${ent("Ember ant", "Your line can become her, or once could.", 1)}${ent("Four Skies", "Four skies take turns, and each takes one thing away.", 1)}<p class="foot">A quiet dot, no number. New pages stand first and lose the mark once you have seen them.</p></div></div>
      <div><div class="tile"><h4>Dig tab</h4>${pic(false)}<p class="foot">What is 31% of a gallery? Only a line under the picture says damp.</p></div></div>
      <div><div class="tile"><h4>Dig tab</h4>${pic(true)}<p class="foot">A drop beside each number: this spot is 31% damp.</p></div></div></div>`;
  }
  document.title = "ready";
}
go();
