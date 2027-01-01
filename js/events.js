import { CASTES, affordableBatch, broodCapacity, casteStock, eggPrice, foodCap, foodPerSecond,
  isUnlocked, layableCastes, population, populationCap, runPeakCount, touchBrood } from "./ants.js";
import { EGG_PROTEIN_COST, attackerPower, foodPerProtein, homeDefence, monsterPower, proteinPerSecond,
  raidInterval, nestFound } from "./raids.js";
import { digBarred, digSecondsLeft, digState, digUnlocked, diggers, entranceClosed,
  queenEggs, setEntrance } from "./dig.js";
import { digTunnel, tunnelReach } from "./forks.js";
import { habitatOf, steadyLand } from "./landing.js";
import { isWinter } from "./winter.js";
import { challengeActive } from "./challenges.js";
import { nomadic } from "./matriline.js";
import { trait } from "./traits.js";
import { lifeDigs } from "./lives.js";

// Something at the entrance. Every ten minutes or so something turns up at the
// nest, or inside it, and the player picks one of two answers. Each says what
// it would do right now, in numbers read from the colony as it stands, because
// the better answer is meant to change with the colony: how much protein it
// has, how full the brood is, how much room, how the next attack looks, whether
// the entrance is closed.
//
// Rules the rest of this file keeps:
// - Nothing here runs out. An event waits until it is answered, and what an
//   answer pays is worked out when it is given, so waiting costs nothing.
// - At most MAX_WAITING wait at once. The clock stops there, so an absence
//   comes back to a few choices rather than to a pile of them.
// - Every answer can always be given. The one exception is something standing
//   outside a closed entrance, and opening the entrance is the player's own.
// - While the entrance is closed nobody comes to the door (place "door") and
//   whoever already stood there keeps waiting outside. What happens inside the
//   nest (place "nest") still happens, and one event only comes to a closed
//   door (place "shut").
// - None inside a trial: a trial is judged on its own rules.
//
// A land with its own rule adds its own with addEvents([...]): the same shape,
// with a `when` that asks about the land.

export const EVENT_POP = 64;
export const FIRST_EVENT = 480;
export const EVENT_GAP = [540, 780];
export const MAX_WAITING = 3;

// how long the food or protein an answer pays took the colony to gather
export const PAY = { crumb: 25, small: 50, most: 90, full: 100, extra: 140 };

const blank = () => ({ clock: FIRST_EVENT, waiting: [], effects: [], last: null });

export function eventState(game) {
  if (!game.events || typeof game.events !== "object") game.events = blank();
  const s = game.events;
  if (typeof s.clock !== "number" || !isFinite(s.clock)) s.clock = FIRST_EVENT;
  if (!Array.isArray(s.waiting)) s.waiting = [];
  if (s.waiting.some(w => !w || typeof w.id !== "string")) s.waiting = s.waiting.filter(w => w && typeof w.id === "string");
  if (!Array.isArray(s.effects)) s.effects = [];
  return s;
}

// what the whole line has seen, so a new colony is not told the same story first
export function eventRecord(game) {
  const r = game.stats.events;
  if (!r || typeof r !== "object" || !Array.isArray(r.seen)) {
    game.stats.events = { answered: (r && r.answered) || 0, seen: [] };
  }
  return game.stats.events;
}

// ------------------------------------------------------------ what is worth what

// The steady rate, without a rally: a rally trebles the rate for thirty seconds
// and an answer given inside one would be paid three times over. A river in
// flood or a rich bank after it is left out for the same reason.
function steadyFood(game, open) {
  const probe = Object.assign({}, steadyLand(game), { rallyTime: 0, wingStrip: 0 });
  if (open && game.dig) probe.dig = Object.assign({}, game.dig, { closed: false });
  return foodPerSecond(probe);
}

// only what the colony can hold, where it has a limit (Honeypot ants)
function foodFor(game, seconds, open) {
  const amount = steadyFood(game, open) * seconds;
  const holds = foodCap(game);
  return holds > 0 ? Math.max(0, Math.min(amount, holds - game.food)) : amount;
}

function proteinFor(game, seconds) {
  return Math.max(4, Math.round(Math.max(population(game) * 0.05 * seconds / 60 * EGG_PROTEIN_COST,
    proteinPerSecond(game) * seconds)));
}

// what a food factor brings in over its time, at today's rate
function worth(game, mult, seconds) {
  return steadyFood(game, false) * (mult - 1) * seconds;
}

function giveFood(game, amount) {
  game.food += amount;
  game.stats.foodEarned += amount;
  if (game.run) game.run.foodEarned = (game.run.foodEarned || 0) + amount;
}

function giveProtein(game, amount) {
  game.protein += amount;
  game.stats.proteinEarned = (game.stats.proteinEarned || 0) + amount;
}

function room(game) {
  return Math.max(0, populationCap(game) - population(game) - game.eggs.length);
}

function tended(game) {
  return Math.min(game.eggs.length, broodCapacity(game));
}

// as many of a caste as that much food would have laid, if the nest has room
function antsFor(game, caste, seconds, share) {
  const limit = Math.min(room(game), Math.ceil(population(game) * share) + 2);
  return affordableBatch(caste, casteStock(game, caste), steadyFood(game, true) * seconds, limit, game);
}

function loseEggs(game, count) {
  const n = Math.min(count, game.eggs.length);
  if (n > 0) {
    // from the back: the newest, so nothing about to hatch is taken
    game.eggs.splice(game.eggs.length - n, n);
    touchBrood();
  }
  return n;
}

function clutchCaste(game) {
  const layable = layableCastes(game);
  return layable.indexOf(game.nextCaste) >= 0 && isUnlocked(game, game.nextCaste) &&
    game.nextCaste !== "excavator" ? game.nextCaste : layable[0] || "forager";
}

const casteWord = (id, n) => ((CASTES[id] || {}).name || id).toLowerCase() + (n === 1 ? "" : "s");
const minutes = n => n + " minutes";
const count = (n, one, many) => n + " " + (n === 1 ? one : many || one + "s");

// ---------------------------------------------------------------- lasting effects

function addEffect(game, effect) {
  const s = eventState(game);
  const same = s.effects.find(e => e.id === effect.id);
  if (same) Object.assign(same, effect);
  else s.effects.push(effect);
}

function effectMult(game, key) {
  const s = game.events;
  if (!s || !Array.isArray(s.effects)) return 1;
  let m = 1;
  for (const e of s.effects) if (e && e.left > 0 && e[key] > 0) m *= e[key];
  return m;
}

export const eventFoodMult = game => effectMult(game, "food");
export const eventHatchMult = game => effectMult(game, "hatch");
// what is left of an attack on the nest; the ground outside is not covered
export const eventAttackMult = game => effectMult(game, "attack");
// how fast the queen lays (dig.js layRate)
export const eventLayMult = game => effectMult(game, "lay");

const EFFECT_NAMES = {
  guest: "Beetle in the midden",
  followed: "Something on the trail",
  aphid: "Root aphids",
  bread: "Ant bread",
  blue: "The blue caterpillar",
  lining: "Resin in the queen's chamber",
  gate: "Resin at the gate",
  compost: "Midden on the gardens",
  warmth: "Warm midden"
};

export function eventEffects(game) {
  const s = eventState(game);
  return s.effects.filter(e => e && e.left > 0).map(e => {
    const does = [];
    if (e.food > 0 && e.food !== 1) does.push("food ×" + e.food.toFixed(2));
    if (e.lay > 0 && e.lay !== 1) does.push("laying ×" + e.lay.toFixed(2));
    if (e.hatch > 0 && e.hatch !== 1) does.push("brood speed ×" + e.hatch.toFixed(2));
    if (e.attack > 0 && e.attack !== 1) does.push("attackers ×" + e.attack.toFixed(2));
    return { id: e.id, name: e.name || EFFECT_NAMES[e.id] || "", does: does.join(", "), left: e.left };
  });
}

// ------------------------------------------------------------------- the events
//
// place   "door", "nest" or "shut" (see the top)
// when    whether it can turn up now (optional)
// fact    the figure the choice hangs on
// a, b    the answers: what the button says, what it would do now (`says`), what
//         it does (`act`), and how the chronicle tells it; `fight` if it
//         brings an attack at once, so the card can say how that went
// `f` formats a number and `t` a span of time: the page's own (panels.js)

function attackFact(game, f) {
  const comes = attackerPower(game);
  const holds = homeDefence(game);
  return "The next attacker is worth " + f(comes) + " and the nest can meet it with " + f(holds) + ".";
}

function proteinFact(game, f) {
  const larvae = tended(game);
  return "In store: " + f(game.protein) + " protein, for " + count(larvae, "egg or larva", "eggs and larvae") +
    " being tended.";
}

// whether food or the queen is what holds the laying back
function layFact(game, f) {
  const caste = clutchCaste(game);
  const pays = affordableBatch(caste, casteStock(game, caste), game.food, 10000, game);
  const ready = queenEggs(game);
  return "The food in store pays for " + (pays >= 10000 ? "thousands of" : f(pays)) + " more eggs" +
    (isFinite(ready) ? ", and the queen has " + f(Math.floor(ready)) + " ready to lay." : ".");
}

const nurseCover = game => (game.ants.nurse || 0) * 2;

function mites(game) {
  const open = tended(game) - nurseCover(game);
  return open > 0 ? Math.max(1, Math.ceil(open * 0.6)) : 0;
}

function thiefPower(game) {
  return monsterPower(game) * 1.5;
}

function woundedBack(game, n) {
  const price = Math.max(0.5, 0.35 * eggPrice("soldier", casteStock(game, "soldier") + 1, game) /
    Math.max(1, foodPerProtein(game) || 1));
  const want = Math.min(room(game), Math.ceil(n * 0.75));
  const back = Math.max(0, Math.min(want, Math.floor(game.protein / price)));
  return { back, cost: back * price };
}

const FOLLOWED = 2.5;

// The attack comes in the very next tick. A few seconds' warning would let the
// entrance be shut in its face, and the food would have cost nothing.
function attackNow(game) {
  if (!nestFound(game)) return;
  addEffect(game, { id: "followed", left: 1, attack: FOLLOWED, once: true });
  game.raidTimer = 0;
}

const floodOutside = game => habitatOf(game) === "river" && game.landing.phase === "flood";

const lastWounded = game => (game.lastRaid && game.lastRaid.dead && game.lastRaid.dead.soldier) || 0;

export const EVENTS = [
  { id: "beetle", place: "door", title: "A dying beetle",
    story: "A beetle bigger than the entrance lies on its back outside, still moving. It is a great deal of meat, and small things are crawling on it.",
    fact: (g, f) => proteinFact(g, f) + " " + count(g.ants.nurse || 0, "nurse") + " can keep " +
      f(nurseCover(g)) + " of them clean.",
    a: { label: "Drag it in whole",
      says: (g, f) => "+" + f(proteinFor(g, PAY.extra)) + " protein. " + (mites(g)
        ? "Mites come in with it: " + count(mites(g), "egg or larva is", "eggs and larvae are") + " lost."
        : "The nurses clean off the mites."),
      act: g => { const lost = mites(g); giveProtein(g, proteinFor(g, PAY.extra)); loseEggs(g, lost); },
      told: "The colony dragged a dying beetle inside whole, mites and all." },
    b: { label: "Cut it up outside",
      says: (g, f) => "+" + f(proteinFor(g, PAY.small)) + " protein and +" + f(foodFor(g, PAY.small)) + " food. No mites.",
      act: g => { giveProtein(g, proteinFor(g, PAY.small)); giveFood(g, foodFor(g, PAY.small)); },
      told: "The colony cut up a dying beetle where it lay." } },

  { id: "queen", place: "door", title: "A strange queen",
    when: g => g.ants.nurse > 0,
    story: "A young queen of your own kind has lost her way after her flight and stands at the entrance. Colonies do let such a queen lay, and kill her once she has.",
    fact: (g, f) => "The nest has room for " + f(room(g)) + " more, and " + f(Math.max(0, broodCapacity(g) - g.eggs.length)) +
      " free places in the brood.",
    a: { label: "Let her lay, once",
      says: (g, f) => {
        const caste = clutchCaste(g);
        const n = antsFor(g, caste, PAY.full, 0.05);
        return n > 0 ? "+" + count(n, casteWord(caste, 1) + " egg") + ", free. There is one queen again by evening."
          : "There is no room for a single egg, so she lays nothing.";
      },
      act: g => {
        const caste = clutchCaste(g);
        const n = antsFor(g, caste, PAY.full, 0.05);
        for (let i = 0; i < n; i++) g.eggs.push({ caste, progress: 0, fed: false, free: false, paid: 0 });
        if (n > 0) touchBrood();
      },
      told: "A strange queen was let in to lay one clutch. The workers killed her afterwards." },
    b: { label: "Kill her at the door",
      says: (g, f) => "+" + f(proteinFor(g, PAY.full)) + " protein.",
      act: g => giveProtein(g, proteinFor(g, PAY.full)),
      told: "A strange queen asked to come in. The workers killed her at the door." } },

  { id: "guest", place: "nest", needsNest: true, title: "A guest in the midden",
    when: g => nestFound(g),
    story: "A rove beetle has been living on the refuse heap. It begs food from the workers, and it smells of something that makes angry insects forget why they came.",
    fact: (g, f) => entranceClosed(g) ? "The entrance is closed, so nothing is coming to attack." : attackFact(g, f),
    a: { label: "Let it stay",
      says: (g, f, t) => "For " + minutes(18) + ", whatever attacks the nest is 40% weaker, and so is what it leaves behind.",
      act: g => addEffect(g, { id: "guest", left: 1080, attack: 0.6 }),
      told: "A rove beetle was allowed to stay in the midden." },
    b: { label: "Throw it out",
      says: (g, f) => "+" + f(proteinFor(g, PAY.crumb)) + " protein: not all of it leaves.",
      act: g => giveProtein(g, proteinFor(g, PAY.crumb)),
      told: "A rove beetle was found in the midden and pulled apart." } },

  { id: "scout", place: "door", title: "A scout from another nest",
    when: g => nestFound(g) && !g.hiding,
    story: "A single ant that is not yours is walking up and down the trail, laying a scent as it goes. It knows the way here. It also knows the way home.",
    fact: (g, f, t) => attackFact(g, f) + " It is due in " + t(Math.max(0, g.raidTimer)) + ".",
    a: { label: "Follow it home",
      says: (g, f, t) => "+" + f(foodFor(g, PAY.most)) + " food out of their stores. " + (g.hiding ? "The nest is in hiding, so nothing follows you in."
        : "Something follows you back and attacks at once, worth " + f(attackerPower(g) * FOLLOWED) + "."),
      act: g => { giveFood(g, foodFor(g, PAY.most)); attackNow(g); },
      fight: true,
      told: "The colony followed a strange scout home and robbed its nest. Something followed them back." },
    b: { label: "Kill it and scrub the trail",
      says: (g, f, t) => "+" + f(proteinFor(g, PAY.small)) + " protein. The next attack has to find the way again: it comes in " +
        t(raidInterval(g)) + ".",
      act: g => { giveProtein(g, proteinFor(g, PAY.small)); g.raidTimer = raidInterval(g); },
      told: "A strange scout was killed on the trail before it could report." } },

  { id: "aphid", place: "door", title: "A lost aphid",
    story: "A forager has carried an aphid home without a scratch on it. It is fat, it is about to give birth, and there are roots down here to put it on.",
    fact: proteinFact,
    a: { label: "Put it on the roots",
      says: (g, f, t) => "Food ×1.10 for " + minutes(20) + ": about +" + f(worth(g, 1.1, 1200)) + " food at today's rate.",
      act: g => addEffect(g, { id: "aphid", left: 1200, food: 1.1 }),
      told: "A lost aphid was put out to graze on the roots." },
    b: { label: "Eat it",
      says: (g, f) => "+" + f(proteinFor(g, PAY.full)) + " protein.",
      act: g => giveProtein(g, proteinFor(g, PAY.full)),
      told: "A lost aphid was carried home and eaten." } },

  { id: "cricket", place: "nest", needsNest: true, title: "A tunnel that is not yours",
    when: g => digUnlocked(g) && !digBarred(g) && lifeDigs(g) && diggers(g) > 0,
    story: "The diggers have broken into a mole cricket's tunnel. It runs steeply down, and the cricket is at the end of it.",
    fact: (g, f, t) => {
      const left = digSecondsLeft(g);
      return isFinite(left) ? "At this pace the next 10 cm take " + t(left) + "." : "Nobody is digging right now.";
    },
    a: { label: "Use the tunnel",
      says: g => tunnelReach(g) > 0
        ? "The next " + tunnelReach(g) * 10 + " cm are through as soon as a digger is at the face, with whatever lies in them."
        : "The crew stands at a fork, so the tunnel can only loosen the way you pick: half of it is done when you choose.",
      act: digTunnel,
      told: "The diggers took over a mole cricket's tunnel." },
    b: { label: "Eat the cricket",
      says: (g, f) => "+" + f(proteinFor(g, PAY.small)) + " protein, and +" + f(foodFor(g, PAY.small)) + " food out of its larder. The tunnel falls in behind it.",
      act: g => { giveProtein(g, proteinFor(g, PAY.small)); giveFood(g, foodFor(g, PAY.small)); },
      told: "The diggers found a mole cricket in its tunnel and ate it." } },

  { id: "thieves", place: "nest", needsNest: true, title: "Thieves in the wall",
    when: g => nestFound(g) && digUnlocked(g) && !digBarred(g),
    story: "Thief ants, each a tenth of the size of yours, have cut a tunnel into the brood rooms. They come out, take an egg, and go back where nobody can follow.",
    fact: (g, f) => "They are worth " + f(thiefPower(g)) + " in a fight. The nest has " + f(homeDefence(g)) + " at home.",
    a: { label: "Dig them out and fight",
      says: (g, f) => homeDefence(g) >= thiefPower(g)
        ? "You are strong enough: +" + f(proteinFor(g, PAY.full)) + " protein."
        : "You are too weak: they empty " + count(Math.ceil(g.eggs.length * 0.25), "place", "places") + " in the brood before they go.",
      act: g => {
        if (homeDefence(g) >= thiefPower(g)) giveProtein(g, proteinFor(g, PAY.full));
        else loseEggs(g, Math.ceil(g.eggs.length * 0.25));
      },
      told: "Thief ants cut into the brood rooms, and the colony dug them out." },
    b: { label: "Bring the wall down",
      says: (g, f, t) => "+" + f(proteinFor(g, PAY.small)) + " protein. " + (lifeDigs(g) && diggers(g) > 0
        ? "The shaft goes no deeper for " + minutes(4) + "; mining goes on."
        : "Nobody is digging, so nothing is held up."),
      act: g => { giveProtein(g, proteinFor(g, PAY.small)); const d = digState(g); d.blocked = Math.max(d.blocked, 240); },
      told: "Thief ants cut into the brood rooms, and the colony brought the wall down on them." } },

  { id: "seeds", place: "nest", title: "The seeds are sprouting",
    story: "Water got into a store, and the seeds in it have started to grow. They are no good as a store any more. Chewed for long enough they turn into a soft bread, the best thing a laying queen can be given.",
    fact: layFact,
    a: { label: "Eat them now",
      says: (g, f) => "+" + f(foodFor(g, PAY.full)) + " food.",
      act: g => giveFood(g, foodFor(g, PAY.full)),
      told: "A seed store sprouted, and the colony ate it in a day." },
    b: { label: "Chew them into bread for the queen",
      says: (g, f, t) => "The queen lays twice as fast for " + minutes(3) + ".",
      act: g => addEffect(g, { id: "bread", left: 180, lay: 2 }),
      told: "A seed store sprouted, and the colony chewed it into bread for the queen." } },

  { id: "caterpillar", place: "door", title: "A blue butterfly's caterpillar",
    story: "It has dropped off its flower and curled up on the trail. It smells like one of your larvae, it sounds like a queen, and it sweats honey. Everything about it is a lie.",
    fact: (g, f) => "The brood holds " + count(g.eggs.length, "egg or larva", "eggs and larvae") + ". In store: " +
      f(g.protein) + " protein and " + f(g.food) + " food.",
    a: { label: "Carry it to the larvae",
      says: (g, f, t) => "Food ×1.15 for " + minutes(15) + ": about +" + f(worth(g, 1.15, 900)) + " food at today's rate. It eats " +
        count(Math.min(g.eggs.length, Math.ceil(g.eggs.length * 0.3)), "egg") + " first.",
      act: g => { loseEggs(g, Math.ceil(g.eggs.length * 0.3)); addEffect(g, { id: "blue", left: 900, food: 1.15 }); },
      told: "A blue butterfly's caterpillar was carried in and raised among the larvae." },
    b: { label: "Cut it up",
      says: (g, f) => "+" + f(proteinFor(g, PAY.small)) + " protein and +" + f(foodFor(g, PAY.small)) + " food.",
      act: g => { giveProtein(g, proteinFor(g, PAY.small)); giveFood(g, foodFor(g, PAY.small)); },
      told: "A blue butterfly's caterpillar tried to pass for a larva. Nobody was fooled." } },

  { id: "company", place: "door", title: "Ants without a nest",
    when: g => nestFound(g) && room(g) >= 4,
    story: "What is left of a colony has come up the trail with no queen and nowhere to be. They keep their heads low and wait to be smelled.",
    fact: (g, f) => "Room in the nest: " + f(room(g)) + ". " + attackFact(g, f),
    a: { label: "Send them out to forage",
      says: g => { const n = antsFor(g, "forager", PAY.full, 0.05); return n > 0 ? "+" + count(n, "forager") + "." : "There is no room, so they move on."; },
      act: g => { g.ants.forager += antsFor(g, "forager", PAY.full, 0.05); },
      told: "The last ants of a dead colony were taken in as foragers." },
    b: { label: "Stand them at the gate",
      says: g => { const n = antsFor(g, "soldier", PAY.full, 0.05); return n > 0 ? "+" + count(n, "soldier") + "." : "There is no room, so they move on."; },
      act: g => { g.ants.soldier += antsFor(g, "soldier", PAY.full, 0.05); },
      told: "The last ants of a dead colony were taken in as soldiers." } },

  { id: "wounded", place: "nest", title: "The wounded",
    when: g => lastWounded(g) >= 4,
    keep: g => lastWounded(g),
    story: "Some of the soldiers lost in the last fight are not dead. Their sisters have carried them back to the gate, and are licking the wounds shut.",
    fact: (g, f, t, n) => f(n) + " were carried in. In store: " + f(g.protein) + " protein. Room in the nest: " + f(room(g)) + ".",
    a: { label: "Feed them until they stand",
      says: (g, f, t, n) => { const w = woundedBack(g, n); return w.back > 0
        ? "+" + count(w.back, "soldier") + " for " + f(Math.ceil(w.cost)) + " protein."
        : room(g) > 0 ? "There is not enough protein to feed even one of them." : "There is no room for them in the nest."; },
      act: (g, n) => { const w = woundedBack(g, n); g.protein -= Math.min(g.protein, w.cost); g.ants.soldier += w.back; },
      told: "The wounded were carried home and nursed until they could stand." },
    b: { label: "Keep only the strong",
      says: (g, f, t, n) => "+" + count(Math.min(room(g), Math.floor(n / 4)), "soldier") + ", for nothing.",
      act: (g, n) => { g.ants.soldier += Math.min(room(g), Math.floor(n / 4)); },
      told: "The wounded were carried home. Only the strong ones were kept." } },

  { id: "resin", place: "nest", needsNest: true, title: "A lump of resin",
    when: g => nestFound(g),
    story: "A digger has brought up old pine resin. It keeps rot out of the queen's chamber, and it glues the feet of anything that tries to squeeze through a gate.",
    fact: (g, f) => layFact(g, f) + " " + (entranceClosed(g) ? "The entrance is closed, so nothing is coming to the gate." : attackFact(g, f)),
    a: { label: "Line the queen's chamber",
      says: (g, f, t) => "The queen lays 25% faster for " + minutes(10) + ".",
      act: g => addEffect(g, { id: "lining", left: 600, lay: 1.25 }),
      told: "Old resin was dug up and used to line the queen's chamber." },
    b: { label: "Smear it on the gate",
      says: (g, f, t) => "For " + minutes(18) + ", whatever attacks the nest is 35% weaker, and so is what it leaves behind.",
      act: g => addEffect(g, { id: "gate", left: 1080, attack: 0.65 }),
      told: "Old resin was dug up and smeared on the gate." } },

  { id: "midden", place: "nest", needsNest: true, title: "The midden is steaming",
    story: "The refuse heap has grown until the middle of it is rotting, and it is warm to stand near. Somebody will have to move it.",
    fact: (g, f) => {
      const n = (g.dig && g.dig.garden) || 0;
      return "The colony has " + (n ? count(n, "fungus garden") : "no fungus gardens") + ". " + layFact(g, f);
    },
    a: { label: "Spread it on the gardens",
      says: (g, f, t) => "Food ×" + compost(g).toFixed(2) + " for " + minutes(15) + ": about +" + f(worth(g, compost(g), 900)) + " food at today's rate. Every fungus garden adds to it.",
      act: g => addEffect(g, { id: "compost", left: 900, food: compost(g) }),
      told: "The midden was spread on the gardens." },
    b: { label: "Heap it under the queen",
      says: (g, f, t) => "In the warmth the queen lays 50% faster and the brood develops 30% faster, for " + minutes(4) + ".",
      act: g => addEffect(g, { id: "warmth", left: 240, lay: 1.5, hatch: 1.3 }),
      told: "The midden was heaped under the queen's chamber to keep it warm." } },

  { id: "knock", place: "shut", title: "Scratching at the entrance",
    when: g => nestFound(g),
    story: "Something is scratching at the plug from outside. It could be foragers who were on the trail when it closed. They would be carrying a lot by now. It could be something that wants you to think so.",
    fact: (g, f) => attackFact(g, f) + " Nothing gets in while the entrance stays closed.",
    a: { label: "Open up",
      says: (g, f, t) => "+" + f(foodFor(g, PAY.extra, true)) + " food. The entrance opens, and what was scratching attacks at once, worth " +
        f(attackerPower(g) * FOLLOWED) + "." + (floodOutside(g) ? " The river is over its bank, so the water comes in too." : ""),
      act: g => { giveFood(g, foodFor(g, PAY.extra, true)); setEntrance(g, false); attackNow(g); },
      fight: true,
      told: "Something scratched at the closed entrance, and the colony opened it." },
    b: { label: "Keep it shut",
      says: (g, f) => "+" + f(foodFor(g, PAY.small)) + " food, passed in through a crack. The entrance stays closed.",
      act: g => giveFood(g, foodFor(g, PAY.small)),
      told: "Something scratched at the closed entrance. Nobody opened." } }
];

function compost(game) {
  return 1.05 + 0.03 * Math.min(5, (game.dig && game.dig.garden) || 0);
}

// The way in for a land's own events. An id already taken is left alone.
export function addEvents(list) {
  for (const e of list) if (e && e.id && !eventById(e.id)) EVENTS.push(e);
}

export function eventById(id) {
  return EVENTS.find(e => e.id === id) || null;
}

export function eventTold(id, key) {
  const e = eventById(id);
  return e && e[key] ? e[key].told : "Something came to the entrance.";
}

// ------------------------------------------------------------------- the waiting

export function eventsOpen(game) {
  return game.wingsShed && !challengeActive(game) && runPeakCount(game, "population") >= EVENT_POP;
}

// out of reach for now: it stands outside and the entrance is closed
export function eventShutOut(game, event) {
  return !!event && event.place === "door" && entranceClosed(game);
}

// what waits for an answer, the ones that can be answered first
export function waitingEvents(game) {
  const list = eventState(game).waiting.filter(w => w && eventById(w.id))
    .map(w => ({ id: w.id, n: w.n || 0, event: eventById(w.id) }));
  return list.filter(w => !eventShutOut(game, w.event))
    .concat(list.filter(w => eventShutOut(game, w.event)));
}

function canArrive(game, event) {
  const closed = entranceClosed(game);
  // nobody is about on the surface in winter
  if (event.place !== "nest" && isWinter(game)) return false;
  if (event.place === "door" && closed) return false;
  if (event.place === "shut" && !closed) return false;
  if (event.needsNest && nomadic(game)) return false;
  return !event.when || !!event.when(game);
}

function arrive(game) {
  const s = eventState(game);
  const record = eventRecord(game);
  const open = EVENTS.filter(e => !s.waiting.some(w => w.id === e.id) && canArrive(game, e));
  if (!open.length) return false;
  // every kind once before any of them twice; and when they have all been,
  // not the last two again
  let pool = open.filter(e => record.seen.indexOf(e.id) < 0);
  if (!pool.length) {
    const recent = record.seen.slice(-2);
    record.seen = recent;
    pool = open.filter(e => recent.indexOf(e.id) < 0);
    if (!pool.length) pool = open;
  }
  const event = pool[Math.floor(Math.random() * pool.length)];
  const entry = { id: event.id };
  if (event.keep) entry.n = event.keep(game);
  s.waiting.push(entry);
  record.seen = record.seen.filter(id => id !== event.id).concat(event.id);
  return true;
}

// `background` is a nest of the network nobody is looking at. What was begun
// there runs on, but nothing new comes to a door with nobody behind it.
export function eventTick(game, dt, background) {
  const s = eventState(game);
  if (s.effects.length) {
    for (const e of s.effects) {
      if (!e) continue;
      // `once` is for the attack about to come, and ends with it
      if (e.once) e.left = game.raidTimer <= 0 ? 1 : 0;
      else e.left -= dt;
    }
    s.effects = s.effects.filter(e => e && e.left > 0);
  }
  if (background || !eventsOpen(game)) {
    if (s.clock > 60) s.clock = Math.max(60, s.clock - dt);
    return;
  }
  // what stands outside a closed entrance does not count against the rest
  const waiting = waitingEvents(game).filter(w => !eventShutOut(game, w.event)).length;
  if (waiting >= MAX_WAITING) return;
  s.clock -= dt * (1 + trait(game, "opentable"));
  if (s.clock > 0) return;
  s.clock = arrive(game) ? EVENT_GAP[0] + Math.random() * (EVENT_GAP[1] - EVENT_GAP[0]) : 60;
}

// What one waiting event shows: its text, and what each answer would do now.
export function describeEvent(game, entry, f, t) {
  const e = entry.event || eventById(entry.id);
  const side = key => ({ label: e[key].label, says: e[key].says(game, f, t, entry.n || 0),
    told: e[key].told, fight: !!e[key].fight });
  return { id: e.id, title: e.title, story: e.story, fact: e.fact ? e.fact(game, f, t, entry.n || 0) : "",
    shut: eventShutOut(game, e), a: side("a"), b: side("b") };
}

export function answerEvent(game, id, key) {
  const s = eventState(game);
  const at = s.waiting.findIndex(w => w && w.id === id);
  const e = eventById(id);
  if (at < 0 || !e || (key !== "a" && key !== "b") || eventShutOut(game, e)) return false;
  const entry = s.waiting[at];
  s.waiting.splice(at, 1);
  e[key].act(game, entry.n || 0);
  s.last = { id, key };
  const record = eventRecord(game);
  record.answered = (record.answered || 0) + 1;
  return true;
}
