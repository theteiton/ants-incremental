// How the colony being played lives (lives.js), on the Ants tab: what its founder's
// kind does differently, how that stands right now, and the order the player gives
// where there is one.
import { game, giveLifeOrder } from "./game.js";
import { fmt, fmtTime, setText } from "./panels.js";
import { LIFE, ORDERED, growthSpeed, growthWork, hourLeft, hourNow, ownOrder, outsideLife, packPay, sourceLife } from "./lives.js";
import { nestFound } from "./raids.js";
import { population, populationCap } from "./ants.js";
import { aphidPlaces, builderMult } from "./dig.js";
import { groupName, lifeSays } from "./words.js";

const el = id => document.getElementById(id);
const hide = (node, value) => { if (node && node.hidden !== value) node.hidden = value; };
const x = n => "× " + (Math.round(n * 100) / 100).toFixed(2);
const pct = n => Math.round(n * 100) + "%";

// The three positions of the switch and what each does, in figures.
const P = LIFE.pack, K = LIFE.keeper, E = LIFE.elem, U = LIFE.unburied;
// What a nest grows that is a plant, resin or the ants: the same three, each in her words.
const grows = (g, names, says) => names.map((name, o) => ({ name, text: () => says[o] + " " +
  ["It brings " + pct(LIFE[g].gives[0]) + " more food, from outside and from inside.",
    "Eggs develop " + pct(LIFE[g].gives[1]) + " faster. It pays most while the nest is young, and when a raid brings workers home.",
    "Whoever defends the nest fights " + pct(LIFE[g].gives[2]) + " harder. It pays when attacks get in, in a siege and at a higher danger."][o] +
  " There is room for up to " + LIFE[g].wide[o] + " times her ants." }));
const ORDERS = {
  pack: [
    { name: "Spread out", text: () => "Everybody hunts: " + pct(P.hunt[0] - 1) + " more food, and " + pct(1 - P.guard[0]) + " less strength." },
    { name: "Hunt", text: () => "The pack hunts and guards the nest as it comes." },
    { name: "Close ranks", text: () => "The pack stays close: " + x(P.guard[2]) + " strength, and " + pct(1 - P.hunt[2]) + " less food." }
  ],
  keeper: [
    { name: "Breed", text: () => "The herd grows to " + x(K.most) + " its size, doubling in " + fmtTime(K.breed) + ". It gives little until you milk it, and that is when it pays." },
    { name: "Milk", text: () => "The herd gives the most honeydew and keeps its usual size." },
    { name: "Eat", text: () => "The herd shrinks by half every " + fmtTime(K.cull) + ", and the meat is protein." }
  ],
  elem: [
    { name: "Store", text: () => "At its best hour, up to " + pct(E.food * own(0)) + " more food from outside." },
    { name: "Brood", text: () => "At its best hour, eggs develop up to " + pct(E.brood * own(1)) + " faster." },
    { name: "Army", text: () => "At its best hour, every ant fights up to " + pct(E.jaws * own(2)) + " harder." }
  ],
  rooted: grows("rooted", ["Nectar", "Room", "Thorns"], ["The plant puts out nectar.", "The plant opens wide stems for the brood.", "The plant grows thorns round the nest."]),
  amber: grows("amber", ["Gum", "Room", "Shell"], ["The resin runs, and she drinks it.", "The resin sets in wide, warm chambers.", "The resin hardens round the nest."]),
  joined: grows("joined", ["Reach", "Hold", "Close up"], ["The links reach out for food.", "The links open wide and hold the brood between them.", "The links close up, jaws outwards."]),
  unburied: [
    { name: "Stay", text: () => "Nobody walks out, and the living bring " + pct(U.living[0] - 1) + " more food from outside. Only those who die in fights come back." },
    { name: "Dig", text: () => pct2(U.go[1]) + " of the foragers walk out each minute. " + pct(U.back) + " of them come back to dig, and mine " + U.mine[1] + " times as hard." },
    { name: "Guard", text: () => pct2(U.go[2]) + " of the foragers walk out each minute. " + pct(U.back) + " of them come back to stand at the door. Each fights like " + U.bones[2] + " soldiers and mines half as much." }
  ]
};
const pct2 = n => Math.round(n * 1000) / 10 + "%";
const own = o => ownOrder(game) === o ? E.own : 1;

// one line on where it stands now
function standsNow() {
  const life = game.life, calm = !nestFound(game), f = LIFE[life.g];
  switch (life.g) {
    case "root": case "pack":
      return calm ? "Nothing has found the nest yet, so there is prey enough."
        : "Fights won lately: " + Math.round(Math.min(f.most, game.kills || 0)) + " of the " + f.most + " that count, so each " +
          (life.g === "pack" ? "hunter brings " + x(packPay(game, calm)) : "worker brings " + x(outsideLife(game, calm))) + ".";
    case "lone": return "The hunters know " + pct(life.x) + " of their trade, so each brings " + x(outsideLife(game, calm)) + ".";
    case "trail": return "The trail is laid to " + pct(life.x) + ", so each forager brings " + x(outsideLife(game, calm)) + ". A rally lays it faster, and a lost attack tramples half of it.";
    case "keeper": return "The herd stands at " + pct(life.x) + " of its usual size, with room for " + fmt(aphidPlaces(game)) + " herders.";
    case "elem": return (hourNow(game) > 0 ? "Her hour: outside pays " : "It is low: outside pays ") + x(outsideLife(game, calm)) + " and the diggers' work " + x(sourceLife(game, calm)) +
      ". " + (hourNow(game) > 0 ? "It lasts " : "Her hour comes in ") + fmtTime(hourLeft(game)) + ".";
    case "rooted": case "amber": {
      const room = populationCap(game), held = population(game);
      if (room >= held * f.wide[life.o]) return "There is room for " + fmt(room) + " ants. That is enough for now, and it grows on with them.";
      const left = Math.max(0, growthWork(game) - life.n) / (growthSpeed(game) / Math.sqrt(builderMult(game)));
      return "Room for a quarter more ants in " + fmtTime(left) + ", with " + fmt(game.ants.excavator || 0) + " excavators at it.";
    }
    case "joined": return fmt(game.ants.digger || 0) + " diggers hold the nest together, with room for " + fmt(populationCap(game)) + " ants.";
    case "unburied": return fmt(game.ants.digger || 0) + " diggers have come back. Half of them fade in " + fmtTime(f.half) + ".";
  }
  return "";
}

const ui = {};
function make(parent, tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  parent.appendChild(node);
  return node;
}

export function buildLives(redraw) {
  const box = ui.box = el("lifeBox");
  const p = make(box, "p", "way-now");
  ui.name = make(p, "b");
  p.append(" ");
  ui.says = make(p, "span");
  ui.says.plain = true;
  p.append(" ");
  ui.now = make(p, "span", "life-now");
  ui.row = make(box, "div", "way-chips");
  ui.row.setAttribute("role", "radiogroup");
  ui.row.setAttribute("aria-label", "What she is told to do");
  ui.chips = [0, 1, 2].map(o => {
    const b = make(ui.row, "button", "chip");
    b.type = "button";
    b.setAttribute("role", "radio");
    b.onclick = () => { if (giveLifeOrder(o)) redraw(); };
    return b;
  });
  ui.detail = make(box, "p", "way-detail dim");
}

export function renderLives() {
  const life = game.life;
  hide(ui.box, !life);
  if (!life) return;
  setText(ui.name, groupName(life.g) + ".");
  setText(ui.says, lifeSays(life));
  setText(ui.now, standsNow());
  const orders = ORDERED.indexOf(life.g) >= 0 ? ORDERS[life.g] : null;
  hide(ui.row, !orders);
  hide(ui.detail, !orders);
  if (!orders) return;
  orders.forEach((o, i) => {
    const on = i === life.o;
    setText(ui.chips[i], o.name);
    ui.chips[i].classList.toggle("picked", on);
    ui.chips[i].setAttribute("aria-checked", on ? "true" : "false");
  });
  setText(ui.detail, orders[life.o].text());
}
