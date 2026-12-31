// What the last fights came to, kept so the Combat tab can say why.
//
// Every fight ends in raids.js or in territory.js and leaves one line here, the
// newest first. The list is the nest's own and ends with it.
//
// k      gate    an attack on the nest
//        ground  something walked onto held ground
//        column  a column at a creature, sent by the player or, `auto`, by itself
//        retake  the legion and the Patrollers after ground that fell
//        push    a push into the Territory
//        rival   a neighbour pushing back at it, or the named one's column
// p, d   what it was worth and what stood against it; away: the share of the army
//        that was out with columns
//
// A leaf: it knows no rules.

export const FIGHTS_KEPT = 8;
const KINDS = ["gate", "ground", "column", "retake", "push", "rival"];

export function noteFight(game, f) {
  if (!Array.isArray(game.fights)) game.fights = [];
  let dead = 0;
  for (const id in f.dead || {}) dead += f.dead[id];
  const entry = { k: f.k, won: !!f.won, p: f.p, d: f.d, m: f.m || null, mod: f.mod || null, name: f.name || null, dead,
    got: f.got || 0, away: f.away || 0, t: game.runTime || 0 };
  game.fights = [entry].concat(game.fights).slice(0, FIGHTS_KEPT);
  return entry;
}

const num = x => Number.isFinite(x) && x > 0 ? x : 0;
export function cleanFights(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(f => f && KINDS.indexOf(f.k) >= 0).slice(0, FIGHTS_KEPT).map(f => ({ k: f.k, won: !!f.won, p: num(f.p), d: num(f.d),
    m: typeof f.m === "string" ? f.m : null, mod: typeof f.mod === "string" ? f.mod : null, name: typeof f.name === "string" ? f.name : null,
    dead: num(f.dead), got: num(f.got), away: Math.min(1, num(f.away)), t: num(f.t), auto: !!f.auto }));
}
