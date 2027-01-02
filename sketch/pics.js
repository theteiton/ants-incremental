import { drawSprite } from "../js/sprites.js";
const q = new URLSearchParams(location.search), P = document.getElementById("p"), pic = q.get("p");
const data = await (await fetch("data.json")).json(), O = data.order;
const head = (letter, title, sub) => `<div class="corner">sketch</div><div class="top">${letter ? `<div class="letter">${letter}</div>` : ""}<div><h1>${title}</h1><p class="sub">${sub}</p></div></div>`;
const phone = (src, w, h, k) => `<div class="phone" style="width:${w * k}px;height:${h * k}px"><iframe src="../sketch.html?${src}" width="${w}" height="${h}" style="transform:scale(${k})"></iframe></div>`;
const at = (o, k) => O[o][k][0];

// ------------------------------------------------ 1 the hour on one scale
// [ids, text]; the minute is the middle one of eight maps
const LINES = {
  now: [["tab.upgrades", "Upgrades, Achievements"], ["instincts", "Instincts"], ["tab.dig", "Dig tab|Excavators, Diggers|Gallery, Brood room|Royal chamber|Working faces", 7], ["ant.nurse", "Nurses"], ["room.scent", "Scent hall"], ["room.garden", "Fungus garden"], ["room.aphids", "Aphid barn, Herders"], ["ant.gardener", "Gardeners"], ["room.midden", "Midden"],
    ["tab.combat", "Soldiers, Scouts|Combat tab, map|Guard chamber, Larder|attacks begin", 7], ["tab.plans", "Plans, closing the nest"], ["room.yard", "Training yard"], ["room.granary", "Granary"], ["tab.prestige", "Winged queens"], ["room.masons", "Masons' yard"], ["flight", "Nuptial flight", 0, 1]],
  A: [["tab.upgrades", "Upgrades, Achievements"], ["tab.dig", "Dig tab|Excavators, Diggers|Gallery, Brood room|Royal chamber|Working faces", 7], ["room.scent", "Scent hall"], ["instincts", "Instincts"], ["ant.nurse", "Nurses"], ["room.garden", "Fungus garden"], ["room.aphids", "Aphid barn, Herders"], ["ant.gardener", "Gardeners"], ["room.midden", "Midden"],
    ["tab.combat", "Soldiers, Combat tab|map, attacks begin", 4], ["tab.plans", "Plans, closing the nest"], ["room.guard", "Guard chamber"], ["ant.scout", "Scouts"], ["room.larder", "Larder"], ["room.yard", "Training yard"], ["room.granary", "Granary"], ["tab.prestige", "Winged queens"], ["room.masons", "Masons' yard"], ["flight", "Nuptial flight", 0, 1]],
  B: [["tab.upgrades", "Upgrades"], ["tab.achievements", "Achievements"], ["tab.dig", "Dig tab, Gallery"], ["ant.excavator", "Excavators"], ["ant.digger", "Diggers, Working faces"], ["room.scent", "Scent hall"], ["ant.nurse", "Nurses"], ["room.brood", "Brood room"], ["room.royal", "Royal chamber"], ["instincts", "Instincts"], ["room.garden", "Fungus garden"], ["room.aphids", "Aphid barn, Herders"], ["ant.gardener", "Gardeners"], ["ant.soldier", "Soldiers"], ["room.midden", "Midden"],
    ["tab.combat", "Combat tab, map|attacks begin", 3], ["room.guard", "Guard chamber"], ["close", "Closing the nest"], ["ant.scout", "Scouts"], ["room.yard", "Training yard"], ["room.larder", "Larder"], ["tab.prestige", "Winged queens, Plans"], ["room.granary", "Granary"], ["room.masons", "Masons' yard"], ["flight", "Nuptial flight", 0, 1]],
  C: [["tab.upgrades", "Upgrades"], ["tab.achievements", "Achievements"], ["tab.dig", "Dig tab, Gallery"], ["ant.digger", "Diggers, Working faces"], ["ant.excavator", "Excavators"], ["instincts", "Instincts"], ["ant.nurse", "Nurses"], ["room.brood", "Brood room"], ["room.scent", "Scent hall"], ["ant.scout", "Scouts"],
    ["tab.combat", "She returns: Soldiers|Combat tab, map", 3], ["room.garden", "Fungus garden"], ["room.guard", "Guard chamber"], ["room.larder", "Larder, Royal chamber"], ["room.aphids", "Aphid barn, Herders"], ["ant.gardener", "Gardeners"], ["room.yard", "Training yard"], ["room.midden", "Midden"], ["close", "Closing the nest"], ["tab.prestige", "Winged queens, Plans"], ["room.granary", "Granary"], ["room.masons", "Masons' yard"], ["flight", "Nuptial flight", 0, 1]]
};
function timeline() {
  const top = 170, px = 40, lh = 22, W = 270, x0 = 56, H = top + 41 * px + 60;
  let s = `<svg width="1200" height="${H}" style="position:absolute;left:0;top:0;font-family:inherit">`;
  for (let m = 0; m <= 40; m += 5) s += `<line x1="${x0 - 6}" x2="1172" y1="${top + m * px}" y2="${top + m * px}" stroke="var(--line)" stroke-width="1"/><text x="${x0 - 12}" y="${top + m * px + 6}" text-anchor="end" font-size="18" fill="var(--dim)">${m}</text>`;
  const names = { now: ["Now", ""], A: ["1A", "Small shift"], B: ["1B", "One at a time"], C: ["1C", "By what you do"] };
  Object.keys(LINES).forEach((o, i) => {
    const x = x0 + 8 + i * (W + 8); let y = -99;
    s += `<text x="${x}" y="${top - 26}" font-size="26" font-weight="700" fill="var(--text)" font-family="Georgia,serif">${names[o][0]}<tspan font-size="20" font-weight="400" dx="8" font-family="inherit">${names[o][1]}</tspan></text>`;
    s += `<line x1="${x}" x2="${x}" y1="${top}" y2="${top + at(o, "flight") * px}" stroke="var(--dim)" stroke-width="2"/>`;
    for (const [id, text, many, end] of LINES[o]) {
      const t = at(o, id), ty = top + t * px, rows = text.split("|"), h = rows.length * lh + (many ? 8 : 0);
      const ly = Math.max(ty - lh / 2, y); y = ly + h + 2;
      if (many) s += `<rect x="${x + 22}" y="${ly - 1}" width="${W - 26}" height="${h}" rx="5" fill="${many > 4 ? "#f0cfc2" : "#ebdfc6"}" stroke="${many > 4 ? "#a8402a" : "#cdb994"}"/>`;
      s += `<path d="M${x} ${ty} L${x + 12} ${ly + lh / 2} L${x + 22} ${ly + lh / 2}" fill="none" stroke="var(--line)" stroke-width="1.5"/><circle cx="${x}" cy="${ty}" r="${many > 4 ? 9 : 5}" fill="${many > 4 ? "#a8402a" : "#33261a"}" stroke="#ece2cb" stroke-width="2"/>`;
      rows.forEach((r, k) => s += `<text x="${x + 28}" y="${ly + lh * (k + 1) - 5 + (many ? 2 : 0)}" font-size="18" ${end ? 'font-weight="700"' : ""} fill="var(--text)">${r}</text>`);
      if (many > 4) s += `<text x="${x + W - 12}" y="${ly + h - 8}" text-anchor="end" font-size="18" font-weight="700" fill="#a8402a">${many}</text>`;
    }
  });
  P.style.height = H + "px";
  P.innerHTML = head("1", "What opens when, until the first flight", "Minutes of play from top to bottom, calm player, middle of 8 maps. Red: seven at once.") + s + "</svg>";
}

// ------------------------------------------- 2 one picture for each order
const row = (a, b, hot) => `<tr class="${hot ? "hot" : ""}"><td>${a}</td><td>${b}</td></tr>`;
const ORDERS = {
  A: () => option("1A", "Small shift", "Four things open later, one earlier. The rest as it is.", "save=A3&ORDER=A", "256 ants, minute 19", [
    row("16 ants", "Dig tab, 2 kinds of ants, 4 rooms: 7 at once", 1), row("40", "Scent hall (was 100)"), row("30 points", "Instincts (was 8)"), row("64", "Nurses"), row("150", "Aphid barn"), row("200", "Gardeners"),
    row("256", "Soldiers, Combat tab and map"), row("280", "Guard chamber"), row("300", "Scouts"), row("350", "Larder"), row("400", "Granary"), row("500", "Winged queens")],
    "<b>At 256 ants:</b> 4 things, now 7.<br><b>At 16 ants:</b> still 7.<br><b>First attack:</b> minute 25, held on 8 of 8 maps. Fast player 7 of 8."),
  B: () => option("1B", "One thing at a time", "A ladder of ant counts. Each step brings one thing and its ants.", "save=B3&ORDER=B", "256 ants, minute 19", [
    row("4 ants", "Upgrades"), row("10", "Achievements"), row("16", "Dig tab, Gallery"), row("24", "Excavators"), row("32", "Diggers"), row("45", "Scent hall"), row("64", "Nurses"), row("80", "Brood room"), row("110", "Royal chamber"), row("130", "Instincts"), row("150", "Aphid barn"), row("200", "Gardeners"), row("225", "Soldiers"),
    row("256", "Combat tab and map"), row("285", "Guard chamber"), row("330", "Scouts"), row("400", "Larder"), row("500", "Winged queens"), row("620", "Granary")],
    "<b>Most at once:</b> 3, now 7.<br><b>First attack:</b> minute 26, held on 8 of 8 maps."),
  C: () => option("1C", "By what you do", "A deed opens the next thing. Who never does it gets it by ant count.", "save=C3&ORDER=C&BACK=1&RALLY=3", "119 ants, minute 8: her Scout is back", [
    row("Gallery", "opens Diggers"), row("3 levels", "opens Excavators"), row("55 eggs", "opens Nurses"), row("3 Nurses", "open the Brood room"), row("3 rallies", "open the Scent hall"), row("60 foragers", "open Scouts"),
    row("Scout back", "opens Combat, map and Soldiers", 1).replace("hot", "warm"), row("1st fight", "opens the Guard chamber"), row("2 wins", "open the Larder"), row("Brood room", "opens the Royal chamber"), row("Garden", "opens the Aphid barn"), row("500 ants", "Winged queens, as now")],
    "<b>Most at once:</b> 3, now 7.<br><b>First attack:</b> minute 15, held on 8 of 8 maps. Closest fight of the three.")
};
function option(letter, title, sub, src, cap, list, facts) {
  const k = 1.42; P.style.height = "992px";
  P.innerHTML = head(letter, title, sub) + `<div class="cols"><div><p class="cap">${cap}</p>${phone(src + "&guide=" + (q.get("s") || 175), 390, 570, k)}</div><div style="flex:1"><p class="cap">What opens what</p><div class="card"><table>${list.join("")}</table></div><p class="facts">${facts}</p></div></div>`;
}

// ------------------------------------------------- 3 room for the ants
function space() {
  const map = +(q.get("map") || 5), W = 364, H = 330, mins = 22, top = 470, X = m => m / mins * (W - 50) + 42, Y = n => H - 26 - n / top * (H - 50);
  const panel = (o) => {
    const t = data.space[o][map].slice(0, mins), pts = [[0, 0], ...t.map((n, i) => [i + 1, Math.min(n, top + 10)])]; let s = `<svg width="${W}" height="${H}" style="font-family:inherit;display:block">`;
    for (const n of [0, 100, 200, 300, 400]) s += `<line x1="42" x2="${W}" y1="${Y(n)}" y2="${Y(n)}" stroke="var(--line)"/><text x="36" y="${Y(n) + 6}" font-size="16" text-anchor="end" fill="var(--dim)">${n}</text>`;
    for (const m of [0, 5, 10, 15, 20]) s += `<text x="${X(m)}" y="${H - 4}" font-size="16" text-anchor="middle" fill="var(--dim)">${m}</text>`;
    s += `<path d="M${pts.map(p => X(p[0]) + " " + Y(p[1])).join("L")}" fill="none" stroke="#33261a" stroke-width="3" stroke-linejoin="round"/>`;
    for (let i = 1; i < pts.length; i++) if (pts[i][1] <= pts[i - 1][1]) s += `<line x1="${X(pts[i - 1][0])}" x2="${X(pts[i][0])}" y1="${Y(pts[i][1])}" y2="${Y(pts[i][1])}" stroke="#a8402a" stroke-width="8" stroke-linecap="round"/>`;
    return s + "</svg>";
  };
  const col = (l, title, what, card, facts) => `<div style="width:${W}px"><div class="top" style="margin-bottom:8px"><div class="letter">2${l}</div><h1 style="font-size:27px">${title}</h1></div><p class="sub" style="min-height:88px;font-size:20px">${what}</p>${panel(l)}<div class="card" style="margin-top:14px;min-height:118px"><b>${card[0]}</b><br><span style="color:var(--dim);font-size:19px">${card[1]}</span></div><p class="facts">${facts}</p></div>`;
  P.style.height = "960px";
  P.innerHTML = head("2", "Room for more ants", "Ants in the nest, minute by minute, one map, calm player. Red: a minute with no new ant.") + `<div class="cols" style="gap:26px">` +
    col("A", "As it is", "Only the gallery gives room, and each level costs twice the last.", ["Gallery, level 9", "384K food before Excavators. Room for 240 ants, was 190."], "<b>Nest full</b> 27% of the time<br><b>Longest wait</b> 2.8 minutes<br><b>First flight</b> minute 39") +
    col("B", "Cheaper galleries", "The first nine levels cost 1.7 times the last instead of twice.", ["Gallery, level 9", "105K food before Excavators. Room for 240 ants, was 190."], "<b>Nest full</b> 1% of the time<br><b>Longest wait</b> 1.3 minutes<br><b>First flight</b> minute 35") +
    col("C", "Every building houses ants", "Each building that stands adds room for 15 of its workers.", ["Scent hall, level 1", "20K food. A rally brings more, and room for 15 ants."], "<b>Nest full</b> 1% of the time<br><b>Longest wait</b> 1.2 minutes<br><b>First flight</b> minute 35") + "</div>";
}

// ------------------------------------------------- 4 how it is explained
function explain() {
  const k = 1.62, g = (say, h) => phone("save=B3&ORDER=B&only=guide&say=" + say, 390, h, k).replace('class="phone"', 'class="phone" data-g');
  const r = (l, title, what, right) => `<div style="display:flex;gap:26px;align-items:center;margin-bottom:18px"><div style="width:470px"><div class="top" style="margin-bottom:6px"><div class="letter">3${l}</div><h1 style="font-size:28px">${title}</h1></div><p class="sub">${what}</p></div><div>${right}</div></div>`;
  P.style.height = "1110px";
  P.innerHTML = head("3", "How a new thing is explained", "The same moment in all three: the map has just opened.") +
    r("A", "She says it once", "As it is now. One line for 15 seconds, then it is in the Library.", g("A", 112)) +
    r("B", "She stays until you tried it", "One short task. When it is done she says what it brought, in numbers.", g("B1", 130) + `<p class="cap" style="margin:8px 0">after the first region:</p>` + g("B2", 112)) +
    r("C", "A card over the page", "A large picture, one line, one button. The game waits behind it.", `<div class="phone" style="width:632px;height:330px;background:rgba(8,5,5,.62);display:flex;align-items:center;justify-content:center"><div style="background:var(--panel);border:2px solid var(--accent);border-radius:16px;width:470px;padding:16px;text-align:center"><canvas id="big" class="sprite" style="margin:0 auto 10px"></canvas><h1 style="font-size:28px">The map</h1><p style="font-size:21px;color:var(--dim);margin:8px 0 16px">Each region you hold helps the nest. Send soldiers to a green one.</p><button style="font-size:20px;padding:10px 24px;background:var(--accent);color:#fff;border:0;border-radius:9px">Open the map</button></div></div>`);
  drawSprite(document.getElementById("big"), "soldier", 6);
}
({ time: timeline, A: ORDERS.A, B: ORDERS.B, C: ORDERS.C, space, explain })[pic]();
scrollTo(0, +(q.get("y") || 0)); document.documentElement.scrollTop = +(q.get("y") || 0);
if (q.get("y")) P.style.marginTop = -q.get("y") + "px";
