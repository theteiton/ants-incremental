// The two names of everything on the matriline page, and which one is large.
//
//   Everyday   Fire ant, with Solenopsis small
//   Legacy     Solenopsis, with Fire ant small
//
// The player picks in Settings. Until then every name that was in the game keeps
// its place as the large one (the last figure of a row: 0 the everyday word, 1
// the legacy one), and whatever is new begins with the everyday word.
//
// It changes names and never the texts that explain something. Saves, ids and
// comparisons keep the names they have. Made from the design's names.json.

// id: [everyday, legacy, the short form for a button, what the scientific name is]
export const ANT_WORDS = {
  primordial: ["Primordial ant", "Haidomyrmex", "Haidomyrmex", "extinct genus"],
  dawn: ["Dawn ant", "Nothomyrmecia", "Nothomyrmecia", "genus"],
  clonal: ["Clonal ant", "Ooceraea", "Ooceraea", "genus"],
  pharaoh: ["Pharaoh ant", "Monomorium", "Monomorium", "genus"],
  meadow: ["Yellow ant", "Lasius flavus", "Lasius flavus", "species"],
  f_light: ["Light ant", "Photomyrma ficta", "Photomyrma", "fable"],
  f_amber: ["Amber ant", "Dacryomyrma ficta", "Dacryomyrma", "fable"],
  bulldog: ["Bulldog ant", "Myrmecia", "Myrmecia", "genus"],
  dracula: ["Dracula ant", "Stigmatomma", "Stigmatomma", "genus"],
  razorjaw: ["Razorjaw ant", "Leptogenys", "Leptogenys", "genus"],
  harvester: ["Harvester ant", "Pogonomyrmex", "Pogonomyrmex", "genus"],
  pavement: ["Pavement ant", "Tetramorium", "Tetramorium", "genus"],
  garden: ["Black ant", "Lasius niger", "Lasius niger", "species"],
  f_scorch: ["Scorch ant", "Caumatomyrma ficta", "Caumatomyrma", "fable"],
  f_breeze: ["Breeze ant", "Anemomyrma ficta", "Anemomyrma", "fable"],
  f_marsh: ["Marsh ant", "Limnomyrma ficta", "Limnomyrma", "fable"],
  f_pebble: ["Pebble ant", "Psephomyrma ficta", "Psephomyrma", "fable"],
  f_thorn: ["Thorn ant", "Batomyrma ficta", "Batomyrma", "fable"],
  f_vigil: ["Vigil ant", "Agrypnomyrma ficta", "Agrypnomyrma", "fable"],
  f_chain: ["Chain ant", "Halysomyrma ficta", "Halysomyrma", "fable"],
  trapjaw: ["Trap-jaw ant", "Odontomachus", "Odontomachus", "genus"],
  jumping: ["Jumping ant", "Harpegnathos", "Harpegnathos", "genus"],
  marauder: ["Marauder ant", "Carebara", "Carebara", "genus"],
  acrobat: ["Acrobat ant", "Crematogaster", "Crematogaster", "genus"],
  fungus: ["Fungus ant", "Trachymyrmex", "Trachymyrmex", "genus"],
  camponotus: ["Carpenter ant", "Camponotus", "Camponotus", "genus"],
  f_ember: ["Ember ant", "Pyromyrma ficta", "Pyromyrma", "fable"],
  f_smoke: ["Smoke ant", "Capnomyrma ficta", "Capnomyrma", "fable"],
  f_kite: ["Kite ant", "Olisthomyrma ficta", "Olisthomyrma", "fable"],
  f_mist: ["Mist ant", "Achlyomyrma ficta", "Achlyomyrma", "fable"],
  f_dew: ["Dew ant", "Drosomyrma ficta", "Drosomyrma", "fable"],
  f_silt: ["Chalk ant", "Gypsomyrma ficta", "Gypsomyrma", "fable"],
  f_dust: ["Dust ant", "Chthonomyrma ficta", "Chthonomyrma", "fable"],
  f_flint: ["Flint ant", "Spintheromyrma ficta", "Spintheromyrma", "fable"],
  f_vine: ["Vine ant", "Ampelomyrma ficta", "Ampelomyrma", "fable"],
  f_skull: ["Skull ant", "Craniomyrma ficta", "Craniomyrma", "fable"],
  f_raft: ["Raft ant", "Schediomyrma ficta", "Schediomyrma", "fable"],
  queenless: ["Queenless ant", "Dinoponera", "Dinoponera", "genus"],
  eciton: ["Army ant", "Eciton", "Eciton", "genus"],
  atta: ["Leafcutter", "Atta", "Atta", "genus"],
  myrmecocystus: ["Honeypot ant", "Myrmecocystus", "Myrmecocystus", "genus"],
  sanguinea: ["Blood-red ant", "Formica sanguinea", "Formica sanguinea", "species"],
  f_blaze: ["Blaze ant", "Phlogomyrma ficta", "Phlogomyrma", "fable"],
  f_thunder: ["Thunder ant", "Ceraunomyrma ficta", "Ceraunomyrma", "fable"],
  f_gale: ["Gale ant", "Thyellomyrma ficta", "Thyellomyrma", "fable"],
  f_frost: ["Frost ant", "Cryomyrma ficta", "Cryomyrma", "fable"],
  f_tide: ["Tide ant", "Hydromyrma ficta", "Hydromyrma", "fable"],
  f_mud: ["Mud ant", "Borboromyrma ficta", "Borboromyrma", "fable"],
  f_granite: ["Granite ant", "Petromyrma ficta", "Petromyrma", "fable"],
  f_glass: ["Glass ant", "Crystallomyrma ficta", "Crystallomyrma", "fable"],
  f_orchard: ["Orchard ant", "Carpomyrma ficta", "Carpomyrma", "fable"],
  f_grave: ["Grave ant", "Taphomyrma ficta", "Taphomyrma", "fable"],
  f_bridge: ["Bridge ant", "Gephyromyrma ficta", "Gephyromyrma", "fable"],
  greenhead: ["Green-head ant", "Rhytidoponera", "Rhytidoponera", "genus"],
  legionary: ["Legionary ant", "Neivamyrmex", "Neivamyrmex", "genus"],
  solenopsis: ["Fire ant", "Solenopsis", "Solenopsis", "genus"],
  polyergus: ["Amazon ant", "Polyergus", "Polyergus", "genus"],
  weaver: ["Weaver ant", "Oecophylla", "Oecophylla", "genus"],
  f_lava: ["Lava ant", "Rhyacomyrma ficta", "Rhyacomyrma", "fable"],
  f_cloud: ["Cloud ant", "Nephelomyrma ficta", "Nephelomyrma", "fable"],
  f_snow: ["Snow ant", "Niphomyrma ficta", "Niphomyrma", "fable"],
  f_river: ["River ant", "Potamomyrma ficta", "Potamomyrma", "fable"],
  f_sand: ["Sand ant", "Amathomyrma ficta", "Amathomyrma", "fable"],
  f_mirage: ["Mirage ant", "Phantasomyrma ficta", "Phantasomyrma", "fable"],
  f_moss: ["Moss ant", "Sphagnomyrma ficta", "Sphagnomyrma", "fable"],
  f_lantern: ["Lantern ant", "Lampadomyrma ficta", "Lampadomyrma", "fable"],
  f_tower: ["Tower ant", "Tyrsomyrma ficta", "Tyrsomyrma", "fable"],
  cephalotes: ["Turtle ant", "Cephalotes", "Cephalotes", "genus"],
  meat: ["Meat ant", "Iridomyrmex", "Iridomyrmex", "genus"],
  wasmannia: ["Electric ant", "Wasmannia", "Wasmannia", "genus"],
  exploding: ["Exploding ant", "Colobopsis", "Colobopsis", "genus"],
  f_volcano: ["Volcano ant", "Hephaestomyrma ficta", "Hephaestomyrma", "fable"],
  f_glacier: ["Glacier ant", "Pagomyrma ficta", "Pagomyrma", "fable"],
  f_island: ["Island ant", "Nesiotomyrma ficta", "Nesiotomyrma", "fable"],
  f_desert: ["Desert ant", "Eremomyrma ficta", "Eremomyrma", "fable"],
  f_monsoon: ["Monsoon ant", "Ombromyrma ficta", "Ombromyrma", "fable"],
  f_blossom: ["Blossom ant", "Anthomyrma ficta", "Anthomyrma", "fable"],
  f_wraith: ["Wraith ant", "Eidolomyrma ficta", "Eidolomyrma", "fable"],
  f_wheel: ["Wheel ant", "Cyclomyrma ficta", "Cyclomyrma", "fable"],
  needle: ["Needle ant", "Brachyponera", "Brachyponera", "genus"],
  pugnacious: ["Pugnacious ant", "Anoplolepis custodiens", "A. custodiens", "species"],
  destroyer: ["Destroyer ant", "Trichomyrmex", "Trichomyrmex", "genus"],
  herdsman: ["Nomad ant", "Dolichoderus", "Dolichoderus", "genus"],
  f_aurora: ["Aurora ant", "Selasomyrma ficta", "Selasomyrma", "fable"],
  f_quake: ["Quake ant", "Seismomyrma ficta", "Seismomyrma", "fable"],
  f_oasis: ["Oasis ant", "Phreatomyrma ficta", "Phreatomyrma", "fable"],
  f_meteor: ["Meteor ant", "Bolidomyrma ficta", "Bolidomyrma", "fable"],
  f_oak: ["Oak ant", "Balanomyrma ficta", "Balanomyrma", "fable"],
  f_echo: ["Echo ant", "Echomyrma ficta", "Echomyrma", "fable"],
  f_serpent: ["Serpent ant", "Ophiomyrma ficta", "Ophiomyrma", "fable"],
  paraponera: ["Bullet ant", "Paraponera", "Paraponera", "genus"],
  crazy: ["Crazy ant", "Anoplolepis gracilipes", "A. gracilipes", "species"],
  bighead: ["Big-headed ant", "Pheidole", "Pheidole", "genus"],
  thatch: ["Thatch ant", "Formica obscuripes", "F. obscuripes", "species"],
  f_moon: ["Moon ant", "Selenomyrma ficta", "Selenomyrma", "fable"],
  f_comet: ["Comet ant", "Cometomyrma ficta", "Cometomyrma", "fable"],
  f_eclipse: ["Eclipse ant", "Ecliptomyrma ficta", "Ecliptomyrma", "fable"],
  f_root: ["Root ant", "Pythmenomyrma ficta", "Pythmenomyrma", "fable"],
  f_dream: ["Dream ant", "Oneiromyrma ficta", "Oneiromyrma", "fable"],
  f_choir: ["Choir ant", "Choromyrma ficta", "Choromyrma", "fable"],
  matabele: ["Matabele ant", "Megaponera", "Megaponera", "genus"],
  driver: ["Driver ant", "Dorylus", "Dorylus", "genus"],
  argentine: ["Argentine ant", "Linepithema", "Linepithema", "genus"],
  formica: ["Wood ant", "Formica yessensis", "Formica yessensis", "species"],
  f_sun: ["Sun ant", "Heliomyrma ficta", "Heliomyrma", "fable"],
  f_world: ["World ant", "Cosmomyrma ficta", "Cosmomyrma", "fable"],
  f_forest: ["Jungle ant", "Alsomyrma ficta", "Alsomyrma", "fable"],
  f_ancestor: ["Ancestor ant", "Genarchomyrma ficta", "Genarchomyrma", "fable"],
  f_colossus: ["Colossus ant", "Colossomyrma ficta", "Colossomyrma", "fable"]
};

export const GROUP_WORDS = {
  root: ["Start", "Stem Group", 0],
  lone: ["Lone hunters", "Solitary Hunters", 0],
  pack: ["Pack hunters", "Group Hunters", 0],
  trail: ["Trail makers", "Mass Recruiters", 0],
  keeper: ["Keepers", "Symbionts", 0],
  elem: ["Elementals", "Elementales", 0],
  amber: ["Sleepers", "Dormientes", 0],
  rooted: ["Overgrown", "Frondosae", 0],
  joined: ["Joined", "Coniunctae", 0],
  unburied: ["Unburied", "Insepultae", 0]
};

export const TRAIT_WORDS = {
  scythe: ["Scythe Jaws", "Scythe Mandibles", 0],
  solenopsin: ["Burning Venom", "Solenopsin", 1],
  column: ["Column Discipline", "Swarm Raid", 0],
  endosymbiont: ["Gut Helpers", "Endosymbiont", 1],
  raidinstinct: ["Raiding Instinct", "Cleptobiosis", 0],
  crop: ["Crop Reserve", "Repletism", 0],
  gongylidia: ["Fungus Bread", "Gongylidia", 1],
  kepttrail: ["Kept Trail", "Mass Recruitment", 0],
  smallherd: ["Sweet Herd", "Trophobiosis", 0],
  smallsisters: ["Small Sisters", "Miniaturisation", 0],
  instep: ["In Step", "Brood Cycle", 0],
  anydaughter: ["Any Daughter", "Totipotency", 0],
  oldhands: ["Old Hands", "Age Polyethism", 0],
  sidedoor: ["Side Door", "Polydomy", 0],
  fission: ["Parting Gift", "Colony Fission", 0],
  trigger: ["Trigger Hairs", "Sensilla", 0],
  allout: ["All Out", "Orthokinesis", 0],
  carriedhome: ["Carried Home", "Rescue Behaviour", 0],
  stolenbrood: ["Stolen Brood", "Dulosis", 0],
  softearth: ["Cracked Stone", "Bioturbation", 0],
  widehalls: ["Wide Halls", "Nest Architecture", 0],
  dryfeet: ["Dry Feet", "Hydrophobicity", 0],
  heavydoor: ["Thick Walls", "Biomineral Armour", 0],
  richground: ["Rich Ground", "Myrmecotrophy", 0],
  longwatch: ["Long Watch", "Necrophoresis", 0],
  oddeggs: ["Odd Eggs", "Polymorphism", 0],
  ownlight: ["Own Light", "Celestial Compass", 0],
  opentable: ["Warm Welcome", "Myrmecophily", 0],
  fences: ["Good Fences", "Dear Enemy", 0]
};

export const UPGRADE_WORDS = {
  mat_shed: ["Inherited Instinct", "Dealation", 0],
  mat_buy: ["Inherited Memory", "Stigmergy", 0],
  mat_lay: ["Inherited Brood", "Oviposition", 0],
  mat_ratio: ["Inherited Orders", "Caste Ratio", 0],
  mat_reserve: ["Inherited Granary", "Larder Hoarding", 0],
  mat_trials: ["Inherited Hardship", "Hormesis", 0],
  mat_jelly: ["Retained Royalty", "Maternal Effect", 0],
  mat_express_1: ["Family Likeness", "Expression", 1],
  mat_express_2: ["Strong Likeness", "Deeper Expression", 1],
  mat_express_3: ["Perfect Likeness", "Full Expression", 1],
  mat_atta_1: ["Wider Beds", "Fungiculture", 0],
  mat_atta_2: ["Garden Medicine", "Pseudonocardia", 1],
  mat_atta_3: ["Fungus Grapes", "Staphylae", 1],
  mat_atta_4: ["Tiny Chewers", "Minim Chewers", 1],
  mat_sol_1: ["Second Queen", "Oligogyny", 0],
  mat_sol_2: ["Spare Venom", "Alkaloid Reserve", 1],
  mat_sol_3: ["Third Queen", "Polygyny", 0],
  mat_sol_4: ["Brood Piles", "Brood Sorting", 0],
  mat_cam_1: ["Deeper Galleries", "Lignicolous Nest", 0],
  mat_cam_2: ["Nothing Wasted", "Nitrogen Loop", 1],
  mat_cam_3: ["Heartwood", "Duramen", 0],
  mat_cam_4: ["Hard Shell", "Sclerotised", 1],
  mat_eci_1: ["Longer Column", "Emigration Column", 0],
  mat_eci_2: ["Brood Carriers", "Brood Transport", 0],
  mat_eci_3: ["Living Nest", "Bivouac", 1],
  mat_eci_4: ["Swarm Front", "Epigaeic Raid", 0],
  mat_myr_1: ["Fuller Jars", "Fuller Repletes", 1],
  mat_myr_2: ["Deep Cellar", "Replete Chamber", 0],
  mat_myr_3: ["Living Granary", "Plerergates", 0],
  mat_myr_4: ["Overflow", "Bioconversion", 0],
  mat_pol_1: ["Sabre Jaws", "Sabre Mandibles", 1],
  mat_pol_2: ["False Alarm", "Propaganda Pheromone", 1],
  mat_pol_3: ["Scouts", "Reconnaissance", 0],
  mat_pol_4: ["Digger Raid", "Callow Raid", 1]
};

// the trials by ant and the great ones, and what each of them teaches
const TRIAL_WORDS = {
  k_lone: ["Every Ant Counts", "Solitary Foraging", 0],
  k_pack: ["All at Once", "Phasic Raid", 0],
  k_trail: ["One Road", "Trunk Trail", 0],
  k_herd: ["Only the Herd", "Trophobiosis", 0],
  k_skies: ["Four Skies", "Caeli Quattuor", 0],
  k_root: ["Room to Grow", "Myrmecophyte", 0],
  k_chain: ["One of Each", "Self-Assemblage", 0],
  k_watch: ["The Watch Outside", "Necrophoresis", 0],
  great4: ["The Three Tests", "Tria Pericula", 0]
};
const LESSON_WORDS = {
  k_lone: ["Long Reach", "Central-Place Foraging", 0],
  k_pack: ["One Beat", "Synchrony", 0],
  k_trail: ["Worn Ground", "Trail Pheromone", 0],
  k_herd: ["Fat Cattle", "Honeydew", 0],
  k_skies: ["Weather Eye", "Thermotaxis", 0],
  k_root: ["Deep Hold", "Domatia", 0],
  k_chain: ["Firm Grip", "Interlocking Tarsi", 0],
  k_watch: ["Those Outside", "Nest Closure", 0]
};
export const WORDS = {
  matriline: ["Queen Line", "Matriline", 1],
  haplotype: ["Family Mark", "Haplotype", 1],
  species: ["Kind", "Species", 1],
  development: ["Development", "Phylogeny", 0],
  fantasy: ["Fantasy", "Mythology", 0],
  evolution: ["Evolution", "Speciation", 0],
  generic: ["Common ants", "Formicidae", 0]
};

// What the player picked, handed in by ui.js from game.settings.names before it
// draws. Only for the screen, which is why no rule may read it.
let picked = "";
export function pickNames(mode) { picked = mode === "everyday" || mode === "legacy" ? mode : ""; }

const large = row => picked ? (picked === "legacy" ? 1 : 0) : row[2];
const pair = (table, id) => {
  const row = table[id];
  return row ? { name: row[large(row)], other: row[1 - large(row)] } : { name: id, other: "" };
};

export const traitName = id => pair(TRAIT_WORDS, id).name;
export const traitOther = id => pair(TRAIT_WORDS, id).other;
export const groupName = id => pair(GROUP_WORDS, id).name;
export const upgradeName = id => pair(UPGRADE_WORDS, id).name;
export const upgradeOther = id => pair(UPGRADE_WORDS, id).other;
export const trialWord = id => pair(TRIAL_WORDS, id).name;
export const trialOther = id => TRIAL_WORDS[id] ? pair(TRIAL_WORDS, id).other : "";
export const lessonWord = id => pair(LESSON_WORDS, id).name;
export const word = id => pair(WORDS, id).name;
export const wordOther = id => pair(WORDS, id).other;

const latin = () => picked === "legacy";

export function antName(id) {
  const a = ANT_WORDS[id];
  return a ? a[latin() ? 1 : 0] : id === "generic" ? word("generic") : id;
}
// for a button and inside a sentence, where the long ones would not fit
export function antShort(id) {
  const a = ANT_WORDS[id];
  return a ? a[latin() ? 2 : 0] : antName(id);
}
// The small line under her name: what it says, and whether it is the scientific
// one, which stands in italics.
export function antOther(id) {
  const a = ANT_WORDS[id];
  if (!a) return { tag: "", name: "", latin: false };
  return latin() ? { tag: a[3], name: a[0], latin: false } : { tag: a[3], name: a[1], latin: true };
}
// "Fire ant (aka Solenopsis)", for the Library and for the moment she becomes one
export function antBoth(id) { return ANT_WORDS[id] ? antName(id) + " (aka " + antOther(id).name + ")" : antName(id); }
export function bothWords(id) { return word(id) + " (aka " + wordOther(id) + ")"; }

// An ant somebody else is, kept in a save by the name she had there.
const BY_NAME = {};
for (const id in ANT_WORDS) BY_NAME[ANT_WORDS[id][0]] = id;
export function shownAnt(name) { return BY_NAME[name] ? antShort(BY_NAME[name]) : name; }

// "a Fire ant", "an Army ant"; a scientific name has no article
export function anAnt(id) { return latin() ? antShort(id) : withAn(antShort(id)); }
export function withAn(name) { return (/^[aeiou]/i.test(name) ? "an " : "a ") + name; }
export function theAnt(id) { return latin() || id === "generic" ? antShort(id) : "the " + antShort(id); }
export const capital = text => text.charAt(0).toUpperCase() + text.slice(1);

// Short lines that were written with today's words. Haplotype has no plural and
// a Family Mark has one, so the count decides.
export function haplo(n, fmt) {
  const w = word("haplotype");
  return fmt(n) + " " + (w === "Haplotype" || n === 1 ? w : w + "s");
}
export function inWords(text) {
  return picked !== "everyday" ? text
    : text.replace(/\bHaplotype\b/g, "Family Marks").replace(/\bMatriline\b/g, "Queen Line").replace(/\bmatriline\b/g, "queen line");
}
