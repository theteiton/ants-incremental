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

// ------------------------------------------- workers and buildings by her life
//
// What a worker or a building is called in the colony being played, by how it
// lives (lives.js). Same order as above: everyday, legacy, which one is large until
// the player picks. Whatever is not here keeps the name it always had, and so does
// everything in a colony of Common ants or of the six old ones.
// Elementals stand here by their element.
const CASTE_WORDS = {
  root: { forager: ["Stalker", "Ambush Hunter", 0], excavator: ["Nest Scraper", "Nidifier", 0] },
  lone: { forager: ["Huntress", "Solitary Forager", 0], excavator: ["Den Maker", "Nidifier", 0] },
  pack: { soldier: ["Prowler", "Group Predator", 0], forager: ["Captive", "Host Worker", 0],
    digger: ["Prey Carrier", "Retriever", 0], excavator: ["Camp Builder", "Bivouacker", 0] },
  trail: { forager: ["Trail Walker", "Mass Recruit", 0] },
  keeper: { forager: ["Gleaner", "Generalist", 0], digger: ["Root Cutter", "Rhizotome", 0] },
  light: { forager: ["Light Collector", "Photophore", 0], digger: ["Lamp Tender", "Photophile", 0], excavator: ["Glass Setter", "Nidifier", 0] },
  fire: { forager: ["Ember Carrier", "Pyrophore", 0], digger: ["Ash Digger", "Pyrophile", 0], excavator: ["Kiln Builder", "Nidifier", 0] },
  water: { forager: ["Drop Carrier", "Hydrophore", 0], digger: ["Well Keeper", "Hydrophile", 0], excavator: ["Clay Shaper", "Nidifier", 0] },
  stone: { forager: ["Grain Picker", "Lithophore", 0], digger: ["Stone Cutter", "Lithophile", 0], excavator: ["Wall Layer", "Nidifier", 0] },
  wind: { forager: ["Wind Catcher", "Anemophore", 0], digger: ["Draught Keeper", "Anemophile", 0], excavator: ["Tower Builder", "Nidifier", 0] },
  rooted: { forager: ["Nectar Picker", "Nectarivore", 0], digger: ["Sap Drinker", "Opophage", 0], excavator: ["Shoot Tender", "Phytophile", 0] },
  amber: { forager: ["Gum Gatherer", "Retinophore", 0], digger: ["Resin Drinker", "Retinophage", 0], excavator: ["Resin Tender", "Retinophile", 0] },
  joined: { forager: ["Long Reacher", "Tarsophore", 0], digger: ["Link", "Catenary", 0], excavator: ["Knot Maker", "Desmophore", 0] },
  unburied: { forager: ["Dusk Walker", "Nyctophore", 0], digger: ["Shade", "Skiophore", 0], excavator: ["Crypt Builder", "Taphophore", 0] }
};
const ROOM_WORDS = {
  root: { gallery: ["Burrow", "Latebra", 0], garden: ["Kill Heap", "Necrotheca", 0] },
  lone: { gallery: ["Den", "Cubile", 0], garden: ["Carving Floor", "Laniarium", 0] },
  pack: { gallery: ["Camp", "Statarium", 0], workings: ["Prey Cache", "Carnarium", 0], garden: ["Meat Store", "Macellum", 0] },
  keeper: { workings: ["Root Cutting", "Rhizotomium", 0] },
  light: { gallery: ["Lit Hall", "Solarium", 0], workings: ["Light Well", "Photarium", 0], garden: ["Glow Bed", "Photocultura", 0] },
  fire: { gallery: ["Warm Hall", "Caldarium", 0], workings: ["Heat Vents", "Fumarole", 0], garden: ["Ash Bed", "Cinerarium", 0] },
  water: { gallery: ["Damp Hall", "Nymphaeum", 0], workings: ["Spring Pool", "Crenarium", 0], garden: ["Algae Pool", "Algarium", 0] },
  stone: { gallery: ["Cut Hall", "Lithoecium", 0], workings: ["Quarry", "Latomia", 0], garden: ["Salt Lick", "Salinarium", 0] },
  wind: { gallery: ["Airy Hall", "Aulaeum", 0], workings: ["Wind Tower", "Anemarium", 0], garden: ["Seed Net", "Anemochory", 0] },
  rooted: { gallery: ["Hollow Stem", "Domatium", 0], workings: ["Sap Vein", "Phloem", 0], garden: ["Nectar Cups", "Nectarium", 0] },
  amber: { gallery: ["Resin Chamber", "Resinarium", 0], workings: ["Resin Vein", "Resinoduct", 0], garden: ["Gum Bed", "Gummarium", 0] },
  joined: { gallery: ["Living Wall", "Vinculum", 0], garden: ["Hanging Bed", "Pensile Bed", 0] },
  unburied: { gallery: ["Tomb Hall", "Hypogeum", 0], workings: ["Catacomb", "Catacumba", 0], garden: ["Grave Mould", "Mycotheca", 0] }
};
// Whose colony is on the screen. ui.js says so before it draws, as with the names
// the player picked, and no rule reads it.
let living = "", stamp = "";
export function liveAs(life) {
  const key = life ? life.e || life.g : "";
  if (key !== living) swaps = null;
  living = key;
  stamp = key + "|" + picked;
}
export const livingAs = () => stamp;
const SWAP = [["forager", "forager"], ["digger", "digger"], ["excavator", "excavator"]];
const wordOf = (table, id) => { const row = (table[living] || {})[id]; return row ? row[large(row)] : ""; };
export const casteWord = (id, usual) => wordOf(CASTE_WORDS, id) || usual;
export const roomWord = (id, usual) => wordOf(ROOM_WORDS, id) || usual;
// the same for a life that is not being played: for the card that offers it
export function casteWordOf(life, id, usual) {
  const row = life && (CASTE_WORDS[life.e || life.g] || {})[id];
  return row ? row[large(row)] : usual;
}
// a building that has grown two storeys and more
const GROWN = ["", "Wide ", "Great ", "Vast ", "Old "];
export function roomNames(id, usual) {
  const own = wordOf(ROOM_WORDS, id);
  return own ? GROWN.map(g => g + own) : usual;
}

// Sentences written for foragers, diggers and galleries, told with the words of
// this colony. Names of ants and buildings only; the sentence stays as it is.
export const plural = w => /ss$/.test(w) ? w + "es" : /s$/.test(w) ? w : /y$/.test(w) ? w.slice(0, -1) + "ies" : w + "s";
let swaps = null, swapStamp = "";
// Names of an adaptation, a trait or a place keep the words they were given.
const NAMED = /\b(big|deep|deeper|vault|vaulted|master|blighted|termite) $/i;
function swapList() {
  if (swaps && swapStamp === stamp) return swaps;
  const list = {};
  const add = (from, many, to) => { if (to) { list[from] = to; list[many] = plural(to); } };
  for (const [id, w] of SWAP) add(w, w + "s", wordOf(CASTE_WORDS, id));
  if (living === "pack") add("soldier", "soldiers", wordOf(CASTE_WORDS, "soldier"));
  // what a sentence says of foragers holds for the ones who bring the food
  if (living === "pack") add("forager", "foragers", wordOf(CASTE_WORDS, "soldier"));
  // nobody in the diggers' place at all: whoever does most of the work stands in
  if (living === "root" || living === "lone") add("digger", "diggers", wordOf(CASTE_WORDS, "forager"));
  add("gallery", "galleries", wordOf(ROOM_WORDS, "gallery"));
  add("fungus garden", "fungus gardens", wordOf(ROOM_WORDS, "garden"));
  if (list["fungus garden"]) { list.garden = list["fungus garden"]; }
  const face = wordOf(ROOM_WORDS, "workings");
  if (face) { list["working faces"] = face; list["working face"] = face; }
  if (face && living !== "fire" && living !== "stone" && living !== "keeper" && living !== "unburied") { list["the mine"] = "the " + face; list["mining +"] = face + " +"; }
  if (living === "joined") list["mining +"] = "room in the links +";
  swapStamp = stamp;
  const keys = Object.keys(list).sort((a, b) => b.length - a.length);
  return swaps = { list, find: keys.length ? new RegExp("\\b(an? )?(" + keys.map(k => k.endsWith("+") ? k.replace("+", "\\+") : k + "\\b").join("|") + ")(?! wardens)", "gi") : null };
}
export function hers(text) {
  if (!living || !text) return text;
  const s = swapList();
  if (!s.find) return text;
  return text.replace(s.find, (all, article, w, at) => {
    if (!article && NAMED.test(text.slice(0, at))) return all;
    const to = s.list[w.toLowerCase()], own = to.slice(0, -w.length);
    // already said in her words: the Digger in an Ash Digger
    if (own && to.toLowerCase() === (own + w).toLowerCase() && text.slice(0, at).toLowerCase().endsWith(own.toLowerCase())) return all;
    const low = w[0] === w[0].toLowerCase();
    const said = low ? to.toLowerCase() : to.charAt(0) + to.slice(1).toLowerCase();
    return article ? (article[0] === "A" ? capital(withAn(said)) : withAn(said)) : said;
  });
}

// What such a worker does. Each begins with the job everybody knows, so the row can
// be told at a glance whatever she is called.
const COLLECTS = "Forager. Brings in the most at the height of her hour.";
const CASTE_SAYS = {
  root: { forager: "Forager, hunter and guard in one. Fights eight times as hard as any other worker, and brings more when fights were won lately." },
  lone: { forager: "Forager. Hunts alone, and twice as well once she is old and practised." },
  pack: { soldier: "Forager and soldier in one. There are no others: the pack brings home what it kills.",
    forager: "Forager, taken from another nest. Gathers food outside for her captors.",
    digger: "Brings in what the pack has killed from the prey cache. More fights won, more to carry. Never goes outside." },
  trail: { forager: "Forager. Walks the one trail, which pays more the longer it stays open." },
  keeper: { forager: "Forager. Picks up what the herd does not give.", digger: "Digger. Cuts through to fresh roots for the herd, and mines a little on the way." },
  light: { forager: COLLECTS, digger: "Stands at the light well, in the diggers' place. Brings the most while the light outside is low. Never goes outside." },
  fire: { forager: COLLECTS, digger: "Digger. Opens heat vents under the nest and mines them, best when the embers outside are cold." },
  water: { forager: COLLECTS, digger: "Stands at the spring pool, in the diggers' place. Brings the most while it is dry outside. Never goes outside." },
  stone: { forager: COLLECTS, digger: "Digger. Cuts the quarry under the nest, best while little is found outside." },
  wind: { forager: COLLECTS, digger: "Stands in the wind tower, in the diggers' place. Brings the most in still air. Never goes outside." },
  rooted: { forager: "Forager. Picks nectar on the plant and around it.", digger: "Drinks sap at the sap vein, in the diggers' place. Never goes outside.",
    excavator: "Excavator. Tends the shoots: the more there are, the faster the plant makes room and the cheaper every building." },
  amber: { forager: "Forager. Brings little home: most food is in the resin.", digger: "Drinks at the resin vein, in the diggers' place. Never goes outside.",
    excavator: "Excavator. Opens new resin chambers: the more there are, the faster the nest grows and the cheaper every building." },
  joined: { forager: "Forager. Feeds the whole chain.", digger: "Part of the nest itself. Holds on to the next one and makes room for thirteen others or more. Brings no food." },
  unburied: { forager: "Forager. When she dies, she may come back to dig.", digger: "Digger. One of the dead. Digs and mines, takes no room, and fades with time. She cannot be laid." }
};
export const casteSays = (id, usual) => (CASTE_SAYS[living] || {})[id] || usual;
const ROOM_SAYS = {
  workings: { pack: ["More carriers can work.", "Where the kills are laid down. Three levels double how many carriers can work here at once."],
    light: ["More tenders can work.", "A hole lined with wax that leads light down. Three levels double the places at it."],
    water: ["More keepers can work.", "Where the water under the nest comes up. Three levels double the places at it."],
    wind: ["More keepers can work.", "A tower that catches every draught. Three levels double the places in it."],
    rooted: ["More ants can drink.", "Where the sap runs close under the bark. Three levels double the places at it."],
    amber: ["More ants can drink.", "Where the resin is still soft. Three levels double the places at it."] }
};
const FOODROOM = ["More of all food, best where it is wet.", "Where food is made ready, so nothing of it is lost. Each level adds 2.4% to all food, and up to 7% where it is wet."];
const roomSays = id => (ROOM_SAYS[id] || {})[living] || (id === "garden" && wordOf(ROOM_WORDS, "garden") ? FOODROOM : null);
export const roomShort = (id, usual) => (roomSays(id) || [usual])[0];
export const roomText = (id, usual) => (roomSays(id) || [0, usual])[1];

// A life in one line, for the card that offers the ant and for the day she begins.
const LIFE_SAYS = {
  root: "Nobody digs. Every worker hunts and fights, and eats by the fights won lately.",
  lone: "Nobody digs. A hunter gets better with age, so a nest that grows fast hunts worse.",
  pack: "No foragers and no diggers. The army brings the food, and eats by the fights won lately.",
  trail: "One trail feeds her. It pays more the longer it stays open and fades when it is shut.",
  keeper: "She lives on aphids from the first days. You say whether the herd breeds, is milked or is eaten.",
  rooted: "Nobody digs. The plant round her makes the room. You say what else it grows: nectar, wide stems or thorns.",
  amber: "Nobody digs. The resin round her makes the room and feeds her. You say whether it runs, widens or hardens.",
  joined: "Nobody digs. The ants are the nest. You say whether the links reach out, hold the brood or close up.",
  unburied: "No diggers are laid. The dead come back and take no room. You say whether the living stay, and whether the dead dig or stand guard."
};
const ELEMENTS = { light: "light", fire: "fire", water: "water", stone: "stone", wind: "wind" };
export function lifeSays(life) {
  if (!life) return "";
  return life.e ? (life.e === "fire" || life.e === "stone" ? "" : "Nobody digs. ") + capital(ELEMENTS[life.e]) +
    " outside comes and goes, eight minutes a turn. You say what its best hour feeds: the store, the brood or the army." : LIFE_SAYS[life.g];
}
