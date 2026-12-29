// The way of living: which one way of getting food a colony stands on, picked at
// the landing for that colony alone. null gathers as every colony did before.
export const WAYS = [];

export function wayOf(game) {
  return game.way || null;
}

export function cleanWay(id) {
  return WAYS.some(w => w.id === id) ? id : null;
}

// a queen has landed: `id` is what was picked for her colony
export function beginWay(game, id) {
  game.way = cleanWay(id);
}
