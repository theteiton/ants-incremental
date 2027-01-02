// ROUGH COPY to measure what opens when. ORDER=A|B|C|"" SPACE=A|B|C in the environment.
const env = (globalThis.process && process.env) || Object.fromEntries(new URLSearchParams(globalThis.location ? location.search : ""));
export const ORDER = env.ORDER || "", SPACE = env.SPACE || "";
export const first = g => !!ORDER && !((g.stats && g.stats.flightsEver) > 0 || (g.prestige && g.prestige.flightsTaken) > 0) && !(g.matriline && g.matriline.resets > 0) && !g.challenge;
const peak = g => Math.max((g.run && g.run.peakPopulation) || 0, Object.values(g.ants).reduce((a, b) => a + b, 0));
const dig = (g, k) => (g.dig && g.dig[k]) || 0;
const kinds = ["gallery", "brood", "royal", "workings", "garden", "guard", "scent", "aphids", "larder", "granary", "midden", "yard", "masons"];
export const levels = g => kinds.reduce((a, k) => a + dig(g, k), 0), standing = g => kinds.filter(k => dig(g, k) > 0).length;
const N = {
  A: { "room.scent": 40, "room.guard": 280, "ant.scout": 300, "room.larder": 350 },
  B: { "tab.upgrades": 4, "tab.achievements": 10, "tab.dig": 16, "ant.excavator": 24, "ant.digger": 32, "room.workings": 32, "room.scent": 45, "ant.nurse": 64, "room.brood": 80, "room.royal": 110, "room.aphids": 150,
    "ant.soldier": 225, raids: 256, "room.guard": 285, "ant.scout": 330, "room.larder": 400, "room.granary": 620, instincts: 130 }
};
// C: a deed, and the size at which it opens in any case
const back = g => env.BACK ? 99 : g.run.scoutBack || 0, rallied = g => +(env.RALLY || 0) || g.run.rallies || 0;
const D = {
  "tab.dig": [16, () => false],
  "ant.digger": [40, g => dig(g, "gallery") > 0], "room.workings": [40, g => dig(g, "gallery") > 0],
  "ant.excavator": [50, g => levels(g) >= 3],
  "room.scent": [100, g => rallied(g) >= 3],
  "ant.nurse": [64, g => g.emerged >= 55],
  "room.brood": [100, g => (g.ants.nurse || 0) >= 3],
  "room.royal": [150, g => dig(g, "brood") > 0],
  "room.aphids": [200, g => dig(g, "garden") > 0],
  "ant.scout": [256, g => (g.ants.forager || 0) >= +(env.SCOUT || 60)],
  raids: [256, g => back(g) >= 60],
  "ant.soldier": [256, g => back(g) >= 60],
  "room.guard": [400, g => (g.raidsWon || 0) + (g.raidsLost || 0) > 0],
  "room.larder": [450, g => (g.raidsWon || 0) >= 2],
  "room.granary": [620, g => false]
};
// true, false, or undefined: as in the game
export function opens(g, id) {
  if (!first(g)) return undefined;
  if (ORDER === "C") { const d = D[id]; return d ? peak(g) >= d[0] || !!d[1](g) : undefined; }
  const at = N[ORDER][id];
  return at === undefined ? undefined : peak(g) >= at;
}
export function orderTick(g, dt) { if (g.run && (g.ants.scout || 0) > 0) g.run.scoutBack = back(g) + dt; }
// SPACE C: every building that stands houses its own workers
const HOUSE = +(env.HOUSE || 15), STEP = +(env.STEP || 1.7), UPTO = +(env.UPTO || 9);
export const housed = g => SPACE === "C" ? kinds.slice(1).filter(k => dig(g, k) > 0).length * HOUSE : 0;
// SPACE B: the first levels of the gallery climb by less
export const galleryEase = (kind, n) => SPACE === "B" && kind === "gallery" ? Math.pow(STEP / 2, Math.min(n, UPTO)) : 1;

export const instAt = g => !first(g) ? (g.achievementPoints || 0) >= 8 : ORDER === "B" ? peak(g) >= 130 : (g.achievementPoints || 0) >= 30;
export const env2 = env;

// what the guide says: the size at which a thing opens in this order, or the size it has in the game
export const at = (g, id, usual) => first(g) && ORDER !== "C" && N[ORDER][id] !== undefined ? N[ORDER][id] : usual;
export const upOpen = g => !first(g) || ORDER === "A" ? undefined : ORDER === "B" ? g.emerged >= 4 : undefined;
export const achOpen = g => !first(g) || ORDER === "A" ? undefined : ORDER === "B" ? peak(g) >= 10 : (g.achievementPoints || 0) >= 12;
const go = (have, want, text) => have >= want ? "" : text + " " + Math.ceil(want - have) + " to go.";
// C: the nearest deeds, as one line
export function nextDeed(g) {
  if (!first(g) || ORDER !== "C") return null;
  const f = g.ants.forager || 0, list = [
    !opens(g, "tab.dig") && go(peak(g), 16, "Fill half the nest, and the colony begins to dig."),
    opens(g, "tab.dig") && !opens(g, "ant.digger") && "Build a gallery, and Diggers can begin under it.",
    opens(g, "ant.digger") && !opens(g, "ant.excavator") && go(levels(g), 3, "Raise three levels of anything, and some ants become Excavators."),
    !opens(g, "ant.nurse") && opens(g, "ant.excavator") && go(g.emerged, 55, "Hatch 55 eggs, and some ants stay with the brood as Nurses."),
    opens(g, "ant.nurse") && !opens(g, "room.brood") && go(g.ants.nurse || 0, 3, "Raise three Nurses, and they ask for a brood room."),
    !opens(g, "ant.scout") && go(f, 60, "Send 60 foragers out, and one of them goes further as a Scout."),
    opens(g, "ant.scout") && !(back(g) > 0) && "Lay a Scout. She finds out what lives around the nest.",
    opens(g, "ant.scout") && back(g) > 0 && !opens(g, "raids") && "The Scout is out. What she finds opens the map.",
    opens(g, "raids") && !opens(g, "room.guard") && "Win or lose a first fight, and the nest builds a Guard chamber.",
    !opens(g, "room.scent") && go(rallied(g), 3, "Rally the foragers three times, and they paint a Scent hall."),
    opens(g, "room.brood") && !opens(g, "room.royal") && "Build a brood room, and the queen asks for a chamber of her own."
  ].filter(Boolean);
  return list.length ? list[0] : null;
}

export const orderAt = (g, caste, usual) => !first(g) ? usual : ORDER === "C" ? (D["ant." + caste] || [usual])[0] : at(g, "ant." + caste, usual);
