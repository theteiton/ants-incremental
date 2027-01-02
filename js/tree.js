// The tree of ants: who can follow whom, and what each one leaves to the line.
//
// The data is made from the design's tree.json, so an ant is changed there. The
// six ants with a rule of their own stand in species.js as well, under the same
// ids; every other ant gives a trait and nothing else. Names are in words.js,
// what a trait does in traits.js.
//
//   LAST_TIER is as far as a line can go today. The ants above it are here and
//   stay out of sight until it is raised.
//
// This file imports nothing. It is data and pure functions on `game`.

export const LAST_TIER = 6;
export const FANTASY_OPEN = true;
export const FIRST_ANT = "primordial";

// levels an ant gives in her own trait, by tier; at the big tiers also one level
// of her branch's trait, and at tier 10 one of the very first
export const OWN_LEVELS = [1, 1, 1, 1, 1, 1, 2, 2, 2, 3];
export const BIG_TIERS = [4, 7, 10];
export const TOP_TIER = 10;
export const TOP_TIER_TRAIT = "scythe";
export const TRAIT_TOP = 7;

// The flight by hand that lets her become something else, in ants. Two kinds
// cannot grow that far whatever they do.
export const SIZES = [1000, 1500, 2000, 3000, 4000, 5000, 6500, 8000, 10000, 12000];
const SIZE_OF = { eciton: 1800, polyergus: 3000 };

// The six old ants, and the shortest usual way to each. A save from before the
// tree stands on it, and so does a new line that begins with one of them.
export const USUAL_WAY = {
  camponotus: ["primordial", "meadow", "garden", "camponotus"],
  eciton: ["primordial", "clonal", "razorjaw", "marauder", "eciton"],
  atta: ["primordial", "pharaoh", "harvester", "fungus", "atta"],
  myrmecocystus: ["primordial", "meadow", "garden", "camponotus", "myrmecocystus"],
  solenopsis: ["primordial", "pharaoh", "pavement", "acrobat", "atta", "solenopsis"],
  polyergus: ["primordial", "meadow", "garden", "camponotus", "sanguinea", "polyergus"]
};
// what each of them leaves for good once she is finished (species.js)
export const OLD_TRAIT = { camponotus: "endosymbiont", eciton: "column", atta: "gongylidia",
  myrmecocystus: "crop", solenopsis: "solenopsin", polyergus: "raidinstinct" };

export const BRANCHES = {
  root: { side: "root", trait: null },
  lone: { side: "development", trait: "oldhands" },
  pack: { side: "development", trait: "instep" },
  trail: { side: "development", trait: "kepttrail" },
  keeper: { side: "development", trait: "smallherd" },
  elem: { side: "fantasy", trait: "ownlight" },
  amber: { side: "fantasy", trait: null },
  rooted: { side: "fantasy", trait: "richground" },
  joined: { side: "fantasy", trait: "kepttrail" },
  unburied: { side: "fantasy", trait: "longwatch" }
};

export const ANTS = [
  { id: "primordial", tier: 1, branch: "root", trait: "scythe",
    line: "Before her, nobody lived like this.",
    behind: "The oldest ants anyone has found, with jaws that closed upwards",
    to: { dawn: "hunts alone, at night", clonal: "does all in one beat", pharaoh: "follows one trail", meadow: "keeps a herd below ground", f_light: "turns to the light", f_amber: "the tree closes over her" } },
  { id: "dawn", tier: 2, branch: "lone", trait: "oldhands",
    line: "She still does it the way it was done first.",
    behind: "Hunts alone, at night, from a nest of 50 to 100",
    to: { bulldog: "bigger prey", dracula: "a nest that feeds itself", razorjaw: "hunting in a group" } },
  { id: "clonal", tier: 2, branch: "pack", trait: "instep",
    line: "All of them, at once, or not at all.",
    behind: "Lays and raises brood in step, with no queen",
    to: { razorjaw: "the group goes out", dracula: "brood that gives back", f_chain: "one body from many" } },
  { id: "pharaoh", tier: 2, branch: "trail", trait: "kepttrail",
    line: "One ant finds it. Six hundred keep it.",
    behind: "Below about 600 ants her trail fades, above it holds",
    to: { harvester: "seeds for the winter", pavement: "war at the border", garden: "a yearly swarm" } },
  { id: "meadow", tier: 2, branch: "keeper", trait: "smallherd",
    line: "She never hunts. She has cattle.",
    behind: "Keeps root aphids in chambers under the grass",
    to: { garden: "up into the open", harvester: "seeds instead of cattle", f_thorn: "the plant takes her in" } },
  { id: "f_light", tier: 2, branch: "elem", trait: "ownlight",
    line: "She looked up once and has known the way since.",
    behind: "Saharan ants steer home by the pattern of the sky's light",
    to: { f_scorch: "light that burns", f_breeze: "light moves the air", f_marsh: "light on the water", f_pebble: "what the light falls on" } },
  { id: "f_amber", tier: 2, branch: "amber", trait: "crop",
    line: "Ninety-nine million years, and she is only resting.",
    behind: "Ants of that time lie in the resin of trees, some of them in groups",
    to: { f_thorn: "she wakes as part of the tree", f_vigil: "she wakes and is not alive", f_chain: "twenty-one wake holding on" } },
  { id: "bulldog", tier: 3, branch: "lone", trait: "scythe",
    line: "She sees you first. She has already decided.",
    behind: "Hunts alone by eye. No trail, no call for help",
    to: { trapjaw: "faster jaws", jumping: "the leap", marauder: "strength in numbers" } },
  { id: "dracula", tier: 3, branch: "lone", trait: "smallsisters",
    line: "In a bad year the children feed the mother.",
    behind: "The queen drinks from her own larvae and does not kill them",
    to: { trapjaw: "back to the hunt", jumping: "every daughter may rule", f_skull: "a taste for the dead" } },
  { id: "razorjaw", tier: 3, branch: "pack", trait: "column",
    line: "Thin jaws, long legs, no warning.",
    behind: "Raids the nests of smaller ants and carries off their brood",
    to: { marauder: "raids with giants", trapjaw: "one jaw at a time", f_raft: "the pack holds hands" } },
  { id: "harvester", tier: 3, branch: "trail", trait: "sidedoor",
    line: "Winter is only another room.",
    behind: "Stores seeds in chambers for the time when nothing grows",
    to: { fungus: "a store that grows", camponotus: "rooms cut in wood", f_dust: "the desert covers her" } },
  { id: "pavement", tier: 3, branch: "trail", trait: "fences",
    line: "Every spring the same war over the same crack.",
    behind: "Thousands wrestle at the border, and few of them die",
    to: { acrobat: "up the wall", marauder: "war in earnest", f_flint: "sparks from the stone" } },
  { id: "garden", tier: 3, branch: "keeper", trait: "anydaughter",
    line: "One afternoon a year, everybody's daughter flies.",
    behind: "Thousands of winged ants leave on the same summer days",
    to: { camponotus: "into the wood", acrobat: "up to the sweet leaves", f_kite: "she does not land", fungus: "from sweet drops to a real garden" } },
  { id: "f_scorch", tier: 3, branch: "elem", trait: "solenopsin",
    line: "Others sting and it feels like fire. She stings and it is.",
    behind: "Fire ant, Solenopsis invicta. Her sting can cause intense burning",
    to: { f_ember: "she keeps the heat", f_smoke: "fire meets wind", f_flint: "fire meets stone" } },
  { id: "f_breeze", tier: 3, branch: "elem", trait: "allout",
    line: "Her nest breathes, and she decides when.",
    behind: "Grass-cutting ant, Atta vollenweideri. Wind over the mound draws the stale air out of her nest",
    to: { f_kite: "she rides it", f_smoke: "wind meets fire", f_mist: "wind meets water" } },
  { id: "f_marsh", tier: 3, branch: "elem", trait: "dryfeet",
    line: "Twice a day the sea comes in. She does not get up.",
    behind: "Mangrove ant, Polyrhachis sokolova. Nests in mud that the tide floods, breathes trapped air, and swims",
    to: { f_dew: "she carries water", f_mist: "water meets wind", f_silt: "water meets stone" } },
  { id: "f_pebble", tier: 3, branch: "elem", trait: "heavydoor",
    line: "Every stone in her wall was asked first.",
    behind: "Rock ant, Temnothorax albipennis. Lives in cracks in rock behind a wall of pebbles and sand",
    to: { f_dust: "she wears the ground", f_silt: "stone meets water", f_flint: "stone meets fire" } },
  { id: "f_thorn", tier: 3, branch: "rooted", trait: "richground",
    line: "The tree has teeth. She is the one who bites.",
    behind: "Acacia ant, Pseudomyrmex ferrugineus. Lives in the tree's hollow thorns and guards it. Its nectar spoils her for any other sugar",
    to: { f_vine: "the plant grows with her", f_skull: "trophies on the thorns", f_dew: "sap in every leaf" } },
  { id: "f_vigil", tier: 3, branch: "unburied", trait: "longwatch",
    line: "Someone has to close the door from outside.",
    behind: "Forelius pusillus. At dusk a few workers close the nest from outside and stay out. Most are dead by morning",
    to: { f_skull: "she counts the fallen", f_raft: "she sees them off by water", f_ember: "a fire by the door" } },
  { id: "f_chain", tier: 3, branch: "joined", trait: "kepttrail",
    line: "Pull one and you are pulling all of them.",
    behind: "Weaver ant, Oecophylla smaragdina. Holds the sister in front and pulls leaves together. In a bigger team each ant pulls harder",
    to: { f_raft: "the chain closes to a ring", f_vine: "the chain begins to climb" } },
  { id: "trapjaw", tier: 4, branch: "lone", trait: "trigger",
    line: "You hear the click afterwards.",
    behind: "Jaws that shut at 35 to 64 metres a second",
    to: { queenless: "a nest without a queen", eciton: "the whole nest strikes", f_thunder: "faster than sound" } },
  { id: "jumping", tier: 4, branch: "lone", trait: "smallsisters",
    line: "The best of them may stop working and start a dynasty.",
    behind: "Workers duel for the right to lay, and winners live five times as long",
    to: { queenless: "the duel never ends", sanguinea: "she takes what she needs", f_gale: "she jumps and stays up" } },
  { id: "marauder", tier: 4, branch: "pack", trait: "oddeggs",
    line: "Same mother, same nest. One of them carries the other fifty.",
    behind: "Workers of one nest run from tiny to giant",
    to: { eciton: "a nest that marches", atta: "a job for every size", sanguinea: "raids for brood" } },
  { id: "acrobat", tier: 4, branch: "trail", trait: "scythe",
    line: "She fights over her own shoulder.",
    behind: "Lays her trail with the tip of a raised abdomen",
    to: { myrmecocystus: "sweet stores", atta: "the trail becomes a road", f_bridge: "acrobats in a row" } },
  { id: "fungus", tier: 4, branch: "trail", trait: "gongylidia",
    line: "She does not eat what she finds. She plants it.",
    behind: "Farms a fungus in small gardens",
    to: { atta: "the garden goes underground", myrmecocystus: "a living store", f_orchard: "the garden grows on her" } },
  { id: "camponotus", tier: 4, branch: "keeper", trait: "endosymbiont",
    line: "She carries a bacterium in her gut that makes protein out of waste.",
    behind: "A bacterium in her gut makes protein out of waste",
    to: { myrmecocystus: "a store inside the body", sanguinea: "she takes what she needs", f_orchard: "the wood comes back to life" } },
  { id: "f_ember", tier: 4, branch: "elem", trait: "instep",
    line: "She carries the summer down into the nest, and it does not go out.",
    behind: "Red wood ant, Formica polyctena. In spring she basks on the nest and walks back in warm. That this heats the nest is likely, not proven",
    to: { f_blaze: "she becomes the fire", f_thunder: "heat climbs into cloud", f_glass: "heat meets sand" } },
  { id: "f_smoke", tier: 4, branch: "elem", trait: "heavydoor",
    line: "Come in. You will not find the way out.",
    behind: "Element: what fire gives to the wind",
    to: { f_thunder: "the cloud charges", f_blaze: "back to the fire", f_gale: "the wind takes all" } },
  { id: "f_kite", tier: 4, branch: "elem", trait: "allout",
    line: "She lets go of the tree. The rest is steering.",
    behind: "Gliding ant, Cephalotes atratus. Falls from the treetops without wings and steers back to the trunk, nine times in ten",
    to: { f_gale: "she becomes the wind", f_thunder: "into the storm cloud", f_frost: "up where it is cold" } },
  { id: "f_mist", tier: 4, branch: "elem", trait: "anydaughter",
    line: "She leaves in the morning, and nobody sees how many she was.",
    behind: "Element: water that the wind can lift",
    to: { f_frost: "she freezes in the air", f_gale: "she blows away", f_tide: "she falls as water" } },
  { id: "f_dew", tier: 4, branch: "elem", trait: "dryfeet",
    line: "A drop with six legs. Touch it and it runs.",
    behind: "Diacamma. Carries a round drop between her jaws, held only by its own skin",
    to: { f_tide: "she becomes the water", f_frost: "the drop goes hard", f_mud: "the drop sinks in" } },
  { id: "f_silt", tier: 4, branch: "elem", trait: "widehalls",
    line: "She settles, and by evening there is a floor.",
    behind: "Element: stone so fine that water carries it",
    to: { f_mud: "she becomes the ground", f_tide: "the water takes her along", f_granite: "pressed until she is rock" } },
  { id: "f_dust", tier: 4, branch: "elem", trait: "fences",
    line: "You have already walked past her.",
    behind: "Dirt ant, Basiceros. Two layers of hair hold soil on her until she looks like the ground",
    to: { f_granite: "she becomes the rock", f_mud: "one rain is enough", f_glass: "one fire is enough" } },
  { id: "f_flint", tier: 4, branch: "elem", trait: "softearth",
    line: "Strike her. That is what she is for.",
    behind: "Element: stone with fire asleep in it",
    to: { f_glass: "the edge turns clear", f_granite: "the stone wins", f_blaze: "the spark wins" } },
  { id: "f_vine", tier: 4, branch: "rooted", trait: "column",
    line: "It was a branch when you sat down.",
    behind: "Allomerus builds a trap on her plant from its own hairs and a mould",
    to: { f_orchard: "the vine bears fruit", f_bridge: "the vine crosses over", f_grave: "ivy over the graves" } },
  { id: "f_skull", tier: 4, branch: "unburied", trait: "raidinstinct",
    line: "She lost that fight. She kept the head.",
    behind: "Formica archboldi keeps the heads of trap-jaw ants in her nest",
    to: { f_grave: "she brings the rest home", f_bridge: "a bridge of bones", f_granite: "bone turns to stone" } },
  { id: "f_raft", tier: 4, branch: "joined", trait: "carriedhome",
    line: "The water came. They floated the nest.",
    behind: "Formica selysi links bodies into a raft when the river rises",
    to: { f_bridge: "the raft ties up", f_tide: "the raft lets go", f_mud: "the raft runs aground" } },
  { id: "queenless", tier: 5, branch: "lone", trait: "fission",
    line: "There is no crown to steal. There is only the next fight.",
    behind: "No queen. One worker leads, and new nests come from splitting",
    to: { greenhead: "many may lay", legionary: "the nest leaves home", f_river: "she divides into arms" } },
  { id: "eciton", tier: 5, branch: "pack", trait: "column",
    line: "No nest at all. The colony is the nest, and it moves.",
    behind: "Weeks in one camp, then a new camp every night",
    to: { legionary: "she hunts other ants", solenopsis: "she settles and multiplies", f_tower: "the camp of bodies stands up" } },
  { id: "atta", tier: 5, branch: "trail", trait: "gongylidia",
    line: "She does not eat what she carries.",
    behind: "Millions of ants, hundreds of fungus chambers",
    to: { solenopsis: "more queens, more stings", weaver: "leaves for walls", f_moss: "the garden walks off" } },
  { id: "myrmecocystus", tier: 5, branch: "keeper", trait: "crop",
    line: "The store is not a room. It is a row of living ants.",
    behind: "Living jars the size of a pea hang from the ceiling",
    to: { weaver: "from jars to houses", polyergus: "others do the work", f_lantern: "the jars begin to glow" } },
  { id: "sanguinea", tier: 5, branch: "keeper", trait: "stolenbrood",
    line: "She could raise her own. This is quicker.",
    behind: "Raids other nests for brood, and can also live without it",
    to: { polyergus: "she forgets how to work", legionary: "raids without a home", greenhead: "back to her own daughters" } },
  { id: "f_blaze", tier: 5, branch: "elem", trait: "solenopsin",
    line: "Do not look for her body. She is what is moving in the fire.",
    behind: "Red honey ant, Melophorus bagoti. Still out for food on ground above 70 °C",
    to: { f_lava: "fire goes into the rock", f_mirage: "only the heat is left", f_lantern: "a fire kept small" } },
  { id: "f_thunder", tier: 5, branch: "elem", trait: "trigger",
    line: "You hear her after you see her.",
    behind: "Tawny crazy ant, Nylanderia fulva. Fills electrical boxes until they short out. Why she goes there is not known",
    to: { f_cloud: "back into the cloud", f_lava: "the strike melts stone", f_mirage: "a flash and nothing there" } },
  { id: "f_gale", tier: 5, branch: "elem", trait: "anydaughter",
    line: "The forecast says wind. It has six legs.",
    behind: "Black garden ant, Lasius niger. Her flying swarms showed up on weather radar as rain",
    to: { f_cloud: "she gathers", f_snow: "she carries the cold", f_sand: "she carries the desert" } },
  { id: "f_frost", tier: 5, branch: "elem", trait: "sidedoor",
    line: "She is up when everyone else has closed the door.",
    behind: "Winter ant, Prenolepis imparis. Goes out near freezing and sleeps through the summer",
    to: { f_snow: "she falls softly", f_river: "she melts", f_moss: "she sleeps on something green" } },
  { id: "f_tide", tier: 5, branch: "elem", trait: "dryfeet",
    line: "She does not march. She rises.",
    behind: "Fire ants in a mass. Thousands together flow \"almost like a fluid\"",
    to: { f_river: "inland", f_cloud: "upwards", f_sand: "she leaves a beach" } },
  { id: "f_mud", tier: 5, branch: "elem", trait: "carriedhome",
    line: "Any shape you like, until it rains.",
    behind: "Aphaenogaster subterranea. Drops grains of soil into liquid food and carries the soaked grains home",
    to: { f_river: "she washes away", f_moss: "something grows on her", f_tower: "she dries and stands" } },
  { id: "f_granite", tier: 5, branch: "elem", trait: "heavydoor",
    line: "She takes one step a year. Nobody has ever moved her back.",
    behind: "Leafcutter, Acromyrmex echinatior. A crust of stone crystals, calcite, grows on her armour",
    to: { f_sand: "ground down", f_lava: "melted down", f_tower: "piled up" } },
  { id: "f_glass", tier: 5, branch: "elem", trait: "ownlight",
    line: "You see the sun, then a shadow. Never her.",
    behind: "Saharan silver ant, Cataglyphis bombycina. Three-sided hairs throw back the sun, on sand up to 70 °C",
    to: { f_mirage: "nothing left to see", f_sand: "broken small", f_lantern: "a light behind her" } },
  { id: "f_orchard", tier: 5, branch: "rooted", trait: "richground",
    line: "Where she sleeps for a night, something is growing in the morning.",
    behind: "Philidris nagasau of Fiji. Plants seeds in bark, feeds the seedlings and lives in the grown plants",
    to: { f_moss: "she lies still longer", f_lantern: "ripe fruit that shines", f_river: "seeds go by water" } },
  { id: "f_grave", tier: 5, branch: "unburied", trait: "longwatch",
    line: "She carries them out in the evening and leads them back in.",
    behind: "Argentine ant, Linepithema humile. A living ant wears a scent of life. It fades within an hour of death, and then she is carried out",
    to: { f_lantern: "a light for the dead", f_moss: "green over all of them", f_tower: "a tomb above ground" } },
  { id: "f_bridge", tier: 5, branch: "joined", trait: "allout",
    line: "There is no gap. There are only sisters.",
    behind: "Army ant, Eciton hamatum. Many lock together into a bridge, and the others walk over them",
    to: { f_tower: "upwards instead of across", f_river: "the bridge begins to flow" } },
  { id: "greenhead", tier: 6, branch: "lone", trait: "smallsisters",
    line: "Ask who the queen is. Everybody looks away.",
    behind: "Workers mate and lay. Queens are rarely seen",
    to: { cephalotes: "up into the trees", meat: "she claims her ground", wasmannia: "daughters that are copies" } },
  { id: "legionary", tier: 6, branch: "pack", trait: "stolenbrood",
    line: "Your nursery is on her route.",
    behind: "Raids the brood of other ants and camps in a new place",
    to: { meat: "she stops and holds", wasmannia: "small, everywhere, at once", f_wheel: "the column meets its own tail" } },
  { id: "solenopsis", tier: 6, branch: "trail", trait: "solenopsin",
    line: "Many queens, one nest, and a sting that ends the argument.",
    behind: "Many queens in one nest, and a sting that burns",
    to: { wasmannia: "smaller and meaner", meat: "she keeps her borders", f_volcano: "the mound smokes" } },
  { id: "polyergus", tier: 6, branch: "keeper", trait: "raidinstinct",
    line: "Her mandibles are sabres. They are very good for fighting and no good at all for work.",
    behind: "Cannot feed herself. Others were stolen to do it",
    to: { meat: "her own people again", exploding: "a life for the nest", f_wraith: "nobody saw who took them" } },
  { id: "weaver", tier: 6, branch: "keeper", trait: "widehalls",
    line: "The roof is alive. So is the thread.",
    behind: "Sews living leaves into houses with silk from her larvae",
    to: { exploding: "guards who burst", cephalotes: "deeper into the wood", f_blossom: "the house begins to flower" } },
  { id: "f_lava", tier: 6, branch: "elem", trait: "scythe",
    line: "She is slow. You will still be too late.",
    behind: "Element: rock that remembers being fire",
    to: { f_volcano: "she builds upwards", f_island: "she meets the sea" } },
  { id: "f_cloud", tier: 6, branch: "elem", trait: "allout",
    line: "From below one shape. From inside, a million ants.",
    behind: "Element: water held up by wind",
    to: { f_monsoon: "she lets go", f_glacier: "she falls as snow, for years", f_blossom: "rain, and then flowers" } },
  { id: "f_snow", tier: 6, branch: "elem", trait: "crop",
    line: "Everything can wait under her.",
    behind: "Element: water that has time",
    to: { f_glacier: "she never melts", f_monsoon: "she melts all at once", f_wraith: "white on white" } },
  { id: "f_river", tier: 6, branch: "elem", trait: "kepttrail",
    line: "She has never asked the way.",
    behind: "Element: water with a direction",
    to: { f_monsoon: "over the banks", f_island: "round both sides", f_glacier: "slower, and then still" } },
  { id: "f_sand", tier: 6, branch: "elem", trait: "softearth",
    line: "Dig as long as you like. She fills it in.",
    behind: "Element: stone that the wind has counted",
    to: { f_desert: "nothing but her", f_island: "a bar in the water" } },
  { id: "f_mirage", tier: 6, branch: "elem", trait: "oddeggs",
    line: "That was not an ant. That one was.",
    behind: "Element: light bent by heat",
    to: { f_desert: "the place she comes from", f_wraith: "she stays when the heat goes" } },
  { id: "f_moss", tier: 6, branch: "rooted", trait: "sidedoor",
    line: "She closed the door, and the door went green.",
    behind: "A plant with no root that drinks from the air",
    to: { f_blossom: "she tries colour", f_glacier: "under the ice, still green", f_island: "first on the bare rock" } },
  { id: "f_lantern", tier: 6, branch: "unburied", trait: "opentable",
    line: "Follow her. Everyone who did is still there.",
    behind: "Element: the light people swear they saw over graves",
    to: { f_wraith: "the light goes out", f_desert: "she leads travellers", f_blossom: "moths, then flowers" } },
  { id: "f_tower", tier: 6, branch: "joined", trait: "heavydoor",
    line: "She has stood for a hundred years. No ant in her is older than a week.",
    behind: "Fire ants build towers of their own bodies, always sinking and always rebuilt",
    to: { f_wheel: "the tower lies down and rolls", f_volcano: "the tower is hollow and warm" } },
  { id: "cephalotes", tier: 7, branch: "lone", trait: "endosymbiont",
    line: "Knock. That was her face.",
    behind: "Gut bacteria turn her waste back into food, and her head is the door",
    to: { needle: "out on the ground", herdsman: "sweet life in the trees", f_oak: "she never leaves the tree" } },
  { id: "meat", tier: 7, branch: "pack", trait: "fences",
    line: "They dance at the border. One side goes home.",
    behind: "Settles borders by ritual fights that rarely kill",
    to: { pugnacious: "no more dancing", destroyer: "past the border", herdsman: "pasture inside it" } },
  { id: "wasmannia", tier: 7, branch: "trail", trait: "smallsisters",
    line: "You have met one of her. You have met her.",
    behind: "Queens are copies of their mother, males copies of their father",
    to: { destroyer: "along every wall", needle: "one sting is enough", f_aurora: "a current in the sky" } },
  { id: "exploding", tier: 7, branch: "keeper", trait: "heavydoor",
    line: "She has one shot. She is it.",
    behind: "Bursts over an attacker and dies",
    to: { pugnacious: "she fights and lives", herdsman: "something worth guarding", f_meteor: "one bright end" } },
  { id: "f_volcano", tier: 7, branch: "elem", trait: "instep",
    line: "The brood chamber has never been cold.",
    behind: "Element: fire that built itself a mountain",
    to: { f_quake: "the ground lets go", f_meteor: "she throws herself up", f_oak: "the richest soil there is" } },
  { id: "f_glacier", tier: 7, branch: "elem", trait: "sidedoor",
    line: "The valley is hers. She is still making it.",
    behind: "Element: ice that walks",
    to: { f_aurora: "the lights above her", f_echo: "every sound comes back", f_quake: "the ice breaks" } },
  { id: "f_island", tier: 7, branch: "elem", trait: "fission",
    line: "Some of them stayed on the boat.",
    behind: "Element: stone the water could not take",
    to: { f_oasis: "the sea draws back", f_quake: "she came up in one night", f_echo: "no other voice for miles" } },
  { id: "f_desert", tier: 7, branch: "elem", trait: "crop",
    line: "Nothing to hide behind. She sees all of it.",
    behind: "Element: a sea that dried and went on moving",
    to: { f_oasis: "there is one well", f_meteor: "the only place they are found", f_serpent: "something moves under the sand" } },
  { id: "f_monsoon", tier: 7, branch: "elem", trait: "richground",
    line: "The land has been waiting. So has she.",
    behind: "Element: half a year of rain in one afternoon",
    to: { f_oasis: "some of it stays", f_oak: "roots go deep", f_aurora: "the sky clears" } },
  { id: "f_blossom", tier: 7, branch: "rooted", trait: "anydaughter",
    line: "She climbs to the light once, and then she opens.",
    behind: "Carpenter ant with the zombie fungus. A stalk grows out of her head and spreads its spores",
    to: { f_oak: "from one summer to a thousand", f_oasis: "the desert in flower", f_serpent: "there is always one in the garden" } },
  { id: "f_wraith", tier: 7, branch: "unburied", trait: "raidinstinct",
    line: "You will not see her. Count the food.",
    behind: "Ghost ant, Tapinoma melanocephalum. So small and pale that she is hard to see",
    to: { f_echo: "only the sound is left", f_aurora: "the dead dance in the sky", f_serpent: "she sheds a skin" } },
  { id: "f_wheel", tier: 7, branch: "joined", trait: "carriedhome",
    line: "The circle kills other ants. This one turns.",
    behind: "Lost army ants follow each other in a circle until they drop",
    to: { f_serpent: "the wheel is cut open", f_meteor: "the wheel leaves the ground" } },
  { id: "needle", tier: 8, branch: "lone", trait: "scythe",
    line: "She moved in next door to her dinner.",
    behind: "Hunts termites and nests beside them",
    to: { paraponera: "the worst sting there is", crazy: "she stops being careful", thatch: "she builds a hill of her own" } },
  { id: "pugnacious", tier: 8, branch: "pack", trait: "allout",
    line: "She was not provoked. She is like this.",
    behind: "Aggressive to every other ant, at peace with her own kind",
    to: { crazy: "one nest without end", bighead: "soldiers with a purpose", paraponera: "few, and feared", f_choir: "her own kind sings along" } },
  { id: "destroyer", tier: 8, branch: "trail", trait: "kepttrail",
    line: "The light went out. She was in the wall.",
    behind: "Narrow trails through houses, and chewed cables",
    to: { bighead: "she takes the garden too", crazy: "she takes the island", f_comet: "she travels on anything" } },
  { id: "herdsman", tier: 8, branch: "keeper", trait: "smallherd",
    line: "The herd is hungry, so the city moves.",
    behind: "Carries her mealybugs to fresh leaves and moves house with them",
    to: { thatch: "she settles by the forest", crazy: "herds on every tree", f_root: "the herd goes underground" } },
  { id: "f_aurora", tier: 8, branch: "elem", trait: "oddeggs",
    line: "She is a different colour every night.",
    behind: "Element: wind from the sun, seen",
    to: { f_eclipse: "the light is taken", f_moon: "the light is borrowed", f_comet: "the light has a tail" } },
  { id: "f_quake", tier: 8, branch: "elem", trait: "softearth",
    line: "She only turned over.",
    behind: "Element: stone that has lost its patience. Wood ants may feel it coming, which is not proven",
    to: { f_root: "into the cracks", f_choir: "many steps, one beat" } },
  { id: "f_oasis", tier: 8, branch: "elem", trait: "opentable",
    line: "Nobody fights at the well.",
    behind: "Element: water that stayed",
    to: { f_comet: "strangers bring news", f_moon: "the moon in the water", f_dream: "shade, and sleep" } },
  { id: "f_meteor", tier: 8, branch: "elem", trait: "trigger",
    line: "She has been falling longer than there have been ants.",
    behind: "Element: stone that arrives as fire",
    to: { f_comet: "she misses, and comes back", f_eclipse: "dust before the sun" } },
  { id: "f_oak", tier: 8, branch: "rooted", trait: "widehalls",
    line: "The nest was in the acorn. Now it is around it.",
    behind: "Acorn ants live inside a hollow acorn",
    to: { f_root: "what holds her up", f_moon: "leaves at night", f_dream: "a hundred winters asleep" } },
  { id: "f_echo", tier: 8, branch: "unburied", trait: "fission",
    line: "The nest is gone. It still answers.",
    behind: "Buried leafcutters call through the soil, and sisters dig for them",
    to: { f_choir: "many echoes, one song", f_dream: "she hears what is not there yet", f_eclipse: "silence at noon" } },
  { id: "f_serpent", tier: 8, branch: "joined", trait: "stolenbrood",
    line: "Count the legs, if it lets you.",
    behind: "Leptogenys pulls a millipede in chains, each ant holding the next",
    to: { f_eclipse: "she swallows the sun", f_choir: "each scale has a voice", f_root: "she goes to ground" } },
  { id: "paraponera", tier: 9, branch: "lone", trait: "solenopsin",
    line: "Once is enough for a lifetime of manners.",
    behind: "A sting that hurts for up to 24 hours, the worst of any insect",
    to: { matabele: "nobody is left behind", driver: "she joins the column", f_ancestor: "the story outlives her" } },
  { id: "crazy", tier: 9, branch: "pack", trait: "endosymbiont",
    line: "The crabs were there first. They were.",
    behind: "Supercolonies on Christmas Island killed millions of red crabs",
    to: { driver: "the last great column", argentine: "no borders at all", matabele: "every sister counts", formica: "a herd on every tree" } },
  { id: "bighead", tier: 9, branch: "trail", trait: "oddeggs",
    line: "Most are small. You will remember the others.",
    behind: "Few big heads, many small ones, and old plans for supersoldiers",
    to: { argentine: "she drops the soldiers", driver: "she gives them a road", f_colossus: "the head grows a body" } },
  { id: "thatch", tier: 9, branch: "keeper", trait: "instep",
    line: "She built the hill so the morning would find it.",
    behind: "Builds domes that the sun warms from outside",
    to: { formica: "a thousand hills, one people", argentine: "hills without walls", f_forest: "the hill grows trees" } },
  { id: "f_moon", tier: 9, branch: "elem", trait: "dryfeet",
    line: "She pulls, and the sea stands up.",
    behind: "Bull ants steer by moonlight",
    to: { f_sun: "she wants light of her own", f_world: "she wants something to circle", f_ancestor: "she has watched all of them" } },
  { id: "f_comet", tier: 9, branch: "elem", trait: "opentable",
    line: "Everyone comes out to look. She counts them.",
    behind: "Element: ice on a long road round the sun",
    to: { f_sun: "she flies into it", f_world: "she brings the water", f_colossus: "she lands, all of her" } },
  { id: "f_eclipse", tier: 9, branch: "elem", trait: "raidinstinct",
    line: "It got dark. Afterwards there was less of everything.",
    behind: "Element: the minute when day stops",
    to: { f_sun: "the light returns", f_ancestor: "the dead use the dark" } },
  { id: "f_root", tier: 9, branch: "rooted", trait: "gongylidia",
    line: "Pull one up and the hill moves.",
    behind: "Element: what every tree in a wood holds hands with",
    to: { f_forest: "every tree is hers", f_world: "down to the middle", f_ancestor: "she reaches the buried" } },
  { id: "f_dream", tier: 9, branch: "unburied", trait: "crop",
    line: "She has already lived tomorrow. It went well.",
    behind: "Fire ant queens sleep nine hours a day, in ninety short naps",
    to: { f_ancestor: "she dreams of those before", f_forest: "she dreams in leaves", f_world: "she dreams all of it" } },
  { id: "f_choir", tier: 9, branch: "joined", trait: "oldhands",
    line: "One learned it. All of them know it.",
    behind: "Rock ants choose a home when enough of them agree",
    to: { f_colossus: "one voice, one body", f_ancestor: "the old voices join in", f_forest: "every leaf sings" } },
  { id: "matabele", tier: 10, branch: "lone", trait: "carriedhome",
    line: "She counted them going out. She counts them coming in.",
    behind: "Carries her wounded home from the raid and treats them",
    to: {  } },
  { id: "driver", tier: 10, branch: "pack", trait: "column",
    line: "Move the bed. She is coming through.",
    behind: "Columns from nests of up to 20 million",
    to: {  } },
  { id: "argentine", tier: 10, branch: "trail", trait: "fences",
    line: "She has no neighbours. She has family.",
    behind: "Nests on several continents still know each other as sisters",
    to: {  } },
  { id: "formica", tier: 10, branch: "keeper", trait: "fission",
    line: "Every tree is a pasture. Every hill is home.",
    behind: "One people of 45,000 nests on the coast of Hokkaido",
    to: {  } },
  { id: "f_sun", tier: 10, branch: "elem", trait: "instep",
    line: "She looked up once. Now they look at her.",
    behind: "Element: where light, fire and warmth come from",
    to: {  } },
  { id: "f_world", tier: 10, branch: "elem", trait: "oddeggs",
    line: "Everything alive is walking on her. She does not mind.",
    behind: "Element: stone, water, wind and fire, all of them",
    to: {  } },
  { id: "f_forest", tier: 10, branch: "rooted", trait: "widehalls",
    line: "You cannot see her for the trees.",
    behind: "Lemon ants kill every tree but their own. One of their gardens is about 800 years old",
    to: {  } },
  { id: "f_ancestor", tier: 10, branch: "unburied", trait: "oldhands",
    line: "All of them are here. They have been waiting to meet you.",
    behind: "Element: every queen this line has had",
    to: {  } },
  { id: "f_colossus", tier: 10, branch: "joined", trait: "solenopsin",
    line: "One step. Four million feet.",
    behind: "Army ant, Eciton burchellii. The nest itself is made of up to 700,000 hanging bodies, with the queen inside",
    to: {  } }
];

const INDEX = {};
for (const a of ANTS) INDEX[a.id] = a;

export function antById(id) { return INDEX[id] || null; }
export function tierOf(id) { return INDEX[id] ? INDEX[id].tier : 0; }
export function sideOf(id) { return INDEX[id] ? BRANCHES[INDEX[id].branch].side : "root"; }

// in the game today: not above the last tier, and not on a side still shut
export function antOpen(id) {
  const a = INDEX[id];
  return !!a && a.tier <= LAST_TIER && (FANTASY_OPEN || sideOf(id) !== "fantasy");
}

// what she can become, in the order the tree has them
export function becomes(id) {
  const a = INDEX[id];
  return a ? Object.keys(a.to).filter(antOpen) : [];
}

// what she gives the line: [[trait, levels], ...], her own first
export function givesOf(id) {
  const a = INDEX[id];
  if (!a) return [];
  const out = [[a.trait, OWN_LEVELS[a.tier - 1]]];
  const branch = BRANCHES[a.branch].trait;
  if (branch && BIG_TIERS.includes(a.tier)) out.push([branch, 1]);
  if (a.tier === TOP_TIER) out.push([TOP_TIER_TRAIT, 1]);
  return out;
}

export function sizeOf(id) {
  return SIZE_OF[id] || SIZES[tierOf(id) - 1] || SIZES[0];
}

// ------------------------------------------------------------- the line

export function pathOf(game) {
  return (game.matriline && game.matriline.path) || [];
}

// A way to her: the usual one for the six, otherwise the first the tree offers.
export function wayTo(id) {
  if (USUAL_WAY[id]) return USUAL_WAY[id].slice();
  if (!INDEX[id]) return [];
  const way = [id];
  while (way[0] !== FIRST_ANT) {
    const tier = tierOf(way[0]) - 1;
    way.unshift(ANTS.find(a => a.tier === tier && way[0] in a.to).id);
  }
  return way;
}

// What a save holds, made safe. The line always ends at the ant being played:
// a save from before the tree has none and gets the usual way to her.
export function cleanPath(path, now) {
  if (!INDEX[now]) return [];
  const good = Array.isArray(path) && path[0] === FIRST_ANT && path[path.length - 1] === now &&
    path.every((id, i) => INDEX[id] && (i === 0 || id in INDEX[path[i - 1]].to));
  return good ? path.slice() : wayTo(now);
}

// -------------------------------------------------------- the line's traits

export function traitsOfPath(path) {
  const out = {};
  for (const id of path) for (const [trait, n] of givesOf(id)) out[trait] = (out[trait] || 0) + n;
  return out;
}

// Every trait the line has, with its level: what the ants behind her gave, one
// more for each of the six that is finished and for each trait an old line left.
// Counted again only when one of these lists has changed, because it is asked
// many times a tick.
const kept = new WeakMap();
const NONE = {};
export function traitLevels(game) {
  const m = game.matriline;
  if (!m) return NONE;
  const path = m.path || NONE, done = m.finished || NONE, left = m.heirlooms || NONE;
  const had = kept.get(m);
  if (had && had.path === path && had.done === done && had.n === done.length && had.left === left) return had.levels;
  const levels = traitsOfPath(m.path || []);
  for (const id of m.finished || []) if (OLD_TRAIT[id]) levels[OLD_TRAIT[id]] = (levels[OLD_TRAIT[id]] || 0) + 1;
  for (const id of m.heirlooms || []) levels[id] = (levels[id] || 0) + 1;
  for (const id in levels) levels[id] = Math.min(TRAIT_TOP, levels[id]);
  kept.set(m, { path, done, n: done.length, left, levels });
  return levels;
}

// ...and with the level a sister lends the nest being played (sisters.js)
export function traitLevel(game, id) {
  const own = traitLevels(game)[id] || 0, lent = game.kin && game.kin.lent;
  return lent && lent.levels[id] && game.seat && game.seat.no === lent.no && !game.challenge ? Math.min(TRAIT_TOP, own + lent.levels[id]) : own;
}

// ------------------------------------------------------------ the next step

// Everything the next matriline may begin as:
//
//   up     one of the ants she leads to
//   start  the first ant of all, for a line that has none yet or has come to its
//          end, and with her any of the six that was finished
//   stay   who she is now, once more
export function choicesOf(game) {
  const m = game.matriline || {};
  const now = INDEX[m.species] ? m.species : null;
  const out = now ? becomes(now).map(id => ({ id, how: "up" })) : [];
  if (!out.length) {
    for (const id of [FIRST_ANT].concat((m.finished || []).filter(x => USUAL_WAY[x]))) {
      if (id !== now) out.push({ id, how: "start" });
    }
  }
  if (now) out.push({ id: now, how: "stay" });
  return out;
}

// the line as it would stand after that choice
export function pathAfter(game, choice) {
  return choice.how === "up" ? pathOf(game).concat([choice.id]) : choice.how === "stay" ? pathOf(game) : wayTo(choice.id);
}
