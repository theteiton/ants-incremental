import { CASTES, isUnlocked, peakCasteCount, population, runPeakCount,
  UPGRADES, upgradeLevel, levelsOwned } from "./ants.js";
import { PLUNDER, raidsUnlocked, raidsSeen } from "./raids.js";
import { SCORE } from "./score.js";
import { challengesUnlocked, challengeLevelsTotal, bestTrialLevel } from "./challenges.js";
import { ANT_TRIALS } from "./anttrials.js";
import { AUTO } from "./autotrial.js";
import { SPECIES, currentSpecies, speciesFinished, matrilineVisible, matrilineCount,
  gardenActive, haplotype } from "./matriline.js";
import { ANTS, antOpen, becomes, pathOf } from "./tree.js";
import { automationUnlocked, prestigeUpgradeOwned, PRESTIGE_UPGRADES, PRESTIGE_UNLOCK } from "./prestige.js";
import { BUILD } from "./builders.js";
import { BROOD_STAGES } from "./ants.js";
import { nests as nestList, INHERIT_WIDTH, nestTraits } from "./supercolony.js";
import { SISTERS, tierReached } from "./sisters.js";
import { huntUnlocked, heldCells, HOME_GROUND, AREAS, CELLS, RINGS, TIER_YIELD,
  territoryYield, garrisonedGuards, circlesTaken } from "./hunt.js";
import { trophyCount, bandHeld, KILL_LADDER } from "./trophies.js";
import { MONSTERS, BANDS } from "./bestiary.js";
import { plansOpen } from "./plans.js";
import { STUDIES, studied } from "./research.js";
import { digUnlocked, closeResearchReady, roomOpen } from "./dig.js";
import { HALL_IDS, anyHallOpen, hallBuilt } from "./halls.js";
import { QUEENS, lastBroodOn, foundingQueens, queensFrom, queensGrowing, queensReady } from "./alates.js";
import { AIR, suits } from "./humid.js";
import { FARM, HILLS, RIVER, habitatOf, spacesFree } from "./landing.js";
import { foe, foeMet } from "./rival.js";
import { KIN, homeShareAt } from "./kin.js";
import { TABLE, TABLE_LINES, tableLevels, tableOpen } from "./royaltable.js";
import { isHero, mutantsOf } from "./mutants.js";
import { WINTER } from "./winter.js";
import { DANGER, DANGER_RULES, dangerOpen, ruleText } from "./danger.js";
import { WAY, WAYS, waysOpen } from "./ways.js";
import { WINGS, wingsOpen } from "./autoflight.js";

// The colony's own record of what the words mean. Raised because a playtester
// who had reached 187,000 ants said he understood "less than half" of what the
// game was telling him -- not because the explanations were missing, but
// because they lived in hover text he had no reason to point at.
//
// An entry has two states. It becomes KNOWN when the thing it describes is
// available to the colony, and it EXPANDS once the colony has actually done it:
// a short definition arrives in time to be useful, and the fuller one arrives
// once you have something to attach it to. Nothing undiscovered is listed at
// all, so the library is a record of this colony rather than a spoiler for the
// next one.

const pct = x => Math.round(x * 1000) / 10 + "%";

export const LIBRARY_GROUPS = [
  { id: "castes", name: "The castes" },
  { id: "colony", name: "Running a colony" },
  { id: "combat", name: "Combat" },
  { id: "upgrades", name: "Adaptations" },
  { id: "prestige", name: "The lineage" },
  { id: "trials", name: "The trials" },
  { id: "hunt", name: "The Hunt" },
  { id: "dig", name: "Underground" },
  { id: "matriline", name: "The matriline" },
  { id: "ants", name: "The ants" }
];

const held = (game, caste) => peakCasteCount(game, caste) > 0;

export const LIBRARY = [

  { id: "visitors", group: "colony", term: "At the entrance",
    known: game => !!(game.stats && game.stats.events && Array.isArray(game.stats.events.seen) &&
      game.stats.events.seen.length > 0),
    short: "Now and then something turns up at the nest, or inside it, and the colony has to do one of two things about it. It waits as long as it takes.",
    done: game => !!(game.stats && game.stats.events && game.stats.events.answered > 0),
    full: "Both answers say what they would do right now, and the numbers follow the colony, so the better one changes: a full nest has no use for another clutch, an army that barely holds the gate should not follow a scout home, and a queen who cannot lay fast enough for the food in store is worth more than another meal. Up to three wait at once. While the entrance is closed nobody new comes to the door, and whoever stood there already waits outside; the nest has its own visitors. Nothing comes inside a trial. The chronicle, under Settings, remembers what was done." },

  { id: "winter", group: "colony", term: "Winter",
    known: game => !!game.winter && game.winter.phase !== "before",
    short: "Once a colony has soldiers its year turns. After a long mild season comes an autumn to prepare in, and then " + WINTER.winter / 60 + " quiet minutes. The first a line ever sees is half as long.",
    done: game => !!game.winter && game.winter.times > 0,
    full: "In winter nothing roams, nothing attacks and no visitor comes to the door, and food and prey from outside fall to a third. The colony lives on its winter store. Autumn fills it: the foragers bring in twice as much, and the extra goes into the store by itself, so a rally in autumn is worth most. Half of all other food can be put by too. A full store keeps the colony awake all winter with the entrance open; with the entrance closed it lasts twice as long. Open, the army can march while everything out there is asleep at " + Math.round(WINTER.asleep * 100) + "% of its strength, and any empty ground can be walked onto. What is taken pays food at the thaw, more the further out it lies, and then the colony walks home from what it could not hold in spring, unless a Guard is posted there. Closed, everyone works below: mining goes " + WINTER.mine + " times and digging " + WINTER.dig + " times as fast. If the store runs out the colony sleeps until the thaw. Nothing hatches and nobody goes out, but no ant is lost, however long you were away." },

  { id: "winterlands", group: "colony", term: "Winter on each land",
    known: game => habitatOf(game) !== null && !!game.winter && game.winter.phase !== "before",
    short: "The cold treats a river bank, the hills and a farm field differently.",
    done: game => habitatOf(game) !== null && !!game.winter && game.winter.times > 0,
    full: "A river freezes and cannot rise, and then the melt water brings it over its bank " + WINTER.melt / 60 + " minutes after the thaw, so the entrance has to be closed again at once. In the hills the snow lies half as long again, but frost splits the rock and digging goes " + WINTER.frost + " times as fast, which is the time to open spaces for rooms. On farmland no plough passes, the stubble fills the winter store sooner, and the colony stays on the ground it takes, paid double, until the first plough of spring." },

  // ------------------------------------------------------------- the Hunt
  // The newest and most complicated system in the game shipped with no entry at
  // all, which is exactly the fault the library was built to fix.
  { id: "territory", group: "hunt", term: "Held ground",
    known: game => huntUnlocked(game),
    short: "The ground around the nest, thirty cells of it. Ground the colony holds feeds it — and held ground counts as the nest, so anything walking into it starts a battle where it stands.",
    done: game => heldCells(game).length > 0,
    full: "This is what makes the army worth its food. The colony spends about four fifths of everything it gathers on foragers and a sixth on soldiers, and until there was ground to hold, the soldiers bought nothing the colony grows on. Every held cell pays what that ground is good for, and the deeper cells pay more because they cost more to take. The army takes all thirty by itself, one column at a time. Once every one of them is held at the same moment the Territory opens, and it stays open even if a region falls later. Nothing appears on ground the colony holds: what wants it has to walk in, and with the whole circle held it comes over the edge of the map." },

  { id: "area", group: "hunt", term: "Terrain",
    known: game => huntUnlocked(game),
    short: "Every cell is a kind of place, rolled when the circle is built. What holding it pays is what that ground is actually good for.",
    done: game => heldCells(game).length > 2,
    full: "There are " + AREAS.length + " kinds — foraging ground, aphid pasture, seed bed, carrion field, midden, stony ridge, deep loam and warm seep — paying into food, protein, a cheaper egg, fighting strength, room and brood. The weights lean hard towards the food kinds on purpose: a colony is food-bound sixty minutes out of sixty, so a board full of loam would be a board full of nothing. Which cell to take is a decision as well as how far out to go." },

  { id: "march", group: "hunt", term: "The march",
    known: game => huntUnlocked(game),
    short: "Sending part of the army out to clear a cell. A colony that is left alone sends its own, and the soldiers sent cannot defend the nest while they are gone.",
    done: game => !!(game.hunt && game.hunt.march),
    full: "That is the decision the board exists to create: push out to grow, or hold back to survive. A detachment fights with what was sent and travels for a time set by how far out the cell is, so a deep push is a long window with a thin nest behind it. They keep hunting while they are away, but at half the rate — they are marching and fighting rather than working a trail." },

  { id: "garrison", group: "hunt", term: "Garrison",
    known: game => huntUnlocked(game),
    short: "Who guards the ground you hold. The soldiers of the guard chamber watch over all of it, and Phragmotic Guards can be posted on a region of your choice.",
    done: game => garrisonedGuards(game) > 0,
    full: "Whatever walks onto held ground is fought where it stands, by the Guards and workers posted there, by every soldier of the guard chamber, by half the rest of the army at home and by the Patrollers. So a higher guard chamber keeps more ground. If they lose, everyone who stood there dies and the ground is gone, but half the army at home and the Patrollers go for lost ground every minute and take it back once they are strong enough to win it and keep it. A Patroller is worth six soldiers at this. A posted Guard is worth twenty-five, but only where she stands. While the entrance is closed nobody comes to help, and nothing is taken back." },

  { id: "circle", group: "hunt", term: "A whole circle",
    known: game => huntUnlocked(game),
    short: "All thirty regions round the nest held at once, a metre each way. It opens the Territory, and it counts for this line through every flight and new matriline.",
    done: game => circlesTaken(game) > 0,
    full: "The circle stays on the map, held and guarded, and the army looks further out. Each nest can take one. It pays by the ground itself while you live there, and after a nuptial flight it goes on paying food, until a crossing leaves it behind. What it pays goes as the square root of how many there are, so the first is worth the most. The next nest starts on fresh ground that is as hard for its size as this was, with stranger creatures on it." },

  { id: "trophy", group: "hunt", term: "Trophies",
    known: game => huntUnlocked(game),
    short: "What the colony keeps from something it beat. Fifty-three creatures, five grades deep, and the first kill always gives you one.",
    done: game => trophyCount(game) > 0,
    full: "Three ways to earn one, mixed, because each alone has a flaw. The first kill always gives the trophy, so a fight is never wasted. Every kill after that rolls for the grade the creature actually wore, which is the reason to hunt further out. And a kill count raises it anyway as a floor, so bad luck can slow a trophy down but never block one. Every grade pays a different KIND — the Aardvark Claw gives room, then protein, then fighting strength, then cheaper brood — so a trophy keeps opening up rather than being a number that grows." },

  { id: "band", group: "hunt", term: "Bands and grades",
    known: game => trophyCount(game) > 0,
    short: "The creatures come in five bands, and a band caps the grade its members can ever drop.",
    done: game => BANDS.some(b => bandHeld(game, b.id) >= 3),
    full: "So a Phorid Fly is a low grade for ever however lucky or persistent you are, and the ladder is climbed by hunting further out rather than by farming what is nearest. A band multiplies what all of its members give, ramping as it fills and reaching its full figure when complete — so filling one pays the whole way rather than only on the last card. What a creature teaches matches what it is: an antlion teaches holding ground, a pangolin teaches armour, a rove beetle teaches how brood care can be fooled." },

  { id: "neighbour", group: "hunt", term: "The neighbour",
    known: game => foeMet(game) || !!(foe(game) && foe(game).serial > 0),
    short: "One other colony lives in the Territory, in a region of its own, and you meet it when your ground reaches it. It has a name, a species, a temper and a size of its own, and it plays on the same ground.",
    done: game => { const f = foe(game); return !!f && (f.won + f.lost + f.robWait + f.serial > 0 || f.stance === "press"); },
    full: "She grows with the ground she holds, so taking her sectors starves her, and she arms to match your army, but slowly: a colony that has just grown stronger has a while to use it. The more ground she holds the thinner each sector is held. You can see her column gather a minute and a half before it marches, and Patrollers are what meets it. If they look too strong she waits and gathers more, and her own ground is weaker meanwhile. Robbing her stores pays protein and she remembers it. Leave her alone and the grudge fades. While the entrance is closed she never attacks, but she goes on taking empty ground. If her nest falls, all she held stands empty until another queen finds it." },

  // ------------------------------------------------------------- castes
  { id: "queen", group: "castes", term: "Queen",
    known: () => true,
    short: "The one ant every colony is built from. She lands already mated, sheds her wings, and never flies again.",
    done: game => game.wingsShed,
    full: "Everything the colony becomes comes out of her. There is exactly one, always — and when she takes the nuptial flight it is her daughter who founds the next nest, which is why the line of them is called a matriline." },

  { id: "nanitic", group: "castes", term: "Nanitic",
    known: () => true,
    short: "The founding generation. Undersized, fed on the queen's dissolved flight muscle, and not built to last.",
    done: game => held(game, "nanitic"),
    full: "They work at six times a forager's rate and halve every twenty minutes as the muscle runs out, so the opening is a race to raise a real workforce before the founders are spent. They also hatch at double speed and each one tends a brood chamber. A founding generation really does work itself to death on borrowed reserves — that part is not a balance quirk, it is what happens." },

  { id: "forager", group: "castes", term: "Forager",
    known: () => true,
    short: "Gathers food, which is what everything else is bought with.",
    done: game => held(game, "forager"),
    full: "The backbone of the colony and the caste every other one exists to support. Rallying drives them onto the trails for triple food. Every forager fights at a quarter of a strength from the day she hatches, and the Combat adaptations add to that. While the entrance is closed they cannot go out, so they mine in any free place at the working faces instead." },

  { id: "bigforager", group: "castes", term: "Mutant",
    known: game => held(game, "mutant"),
    short: "A rare ant born with a trait of her own. Any egg can hatch one, and she is not counted with her kind.",
    done: game => peakCasteCount(game, "mutant") >= 2,
    full: "Every hatch without a mutant makes the next one likelier until it is certain, and each mutant makes the one after her rarer. Worker mutants earn a point of experience for every second they live, twice as much while their kind is hard at work, and a good deal at once when a building is raised or a layer dug. A newborn's bonus grows by a quarter of itself with every level. At level ten she can be raised a rank for protein: her bonus keeps all it had and goes on from there, and she learns one more trait. The first nuptial flight makes every trait worth three times as much, and the body of a Big Forager gathers fifteen times as much, which carries a young colony. When a raid is lost the least grown of them fall first." },

  { id: "traitpool", group: "castes", term: "Trait pool",
    known: game => held(game, "mutant"),
    short: "All the traits a mutant can be born with. She only gets those the colony has unlocked.",
    done: game => peakCasteCount(game, "mutant") >= 3,
    full: "There are traits for every kind, and each works on what the kind is there for: food, hatching, buildings, mining, marches or battle. Most are unlocked by playing, and three of them only by clearing a trial. Traits of one sort add together. The trait fewest of a kind carry comes up most often, so a run of bad luck evens out." },

  { id: "hero", group: "castes", term: "Hero",
    known: game => mutantsOf(game).some(isHero),
    short: "A soldier mutant. She leads the army, starts at the Unique rank and learns only from battles.",
    done: game => mutantsOf(game).some(m => isHero(m) && m.l > 1),
    full: "A hero earns experience in every battle of the nest, of a column away from it or of a push into new ground. A battle that was close teaches more than an easy one, a boss three times as much, and so does a larger part in it: her own arm, and what her banner lends to the rest. She needs level ten and a number of battles won before she can be raised to the next rank. If the battle is lost she is carried home wounded, stands again after five minutes, and learns half as much from it. She never dies." },

  { id: "herder", group: "castes", term: "Herder",
    known: game => isUnlocked(game, "herder"),
    short: "Works in the aphid barn and never goes outside.",
    done: game => held(game, "herder"),
    full: "The aphids in the barn give some honeydew by themselves, one place as much as a forager brings. With a herder standing at it the same place gives four times that. Herders past the number of places add nothing, so raise the barn first. Honeydew comes in whether the entrance is open or closed." },

  { id: "gardener", group: "castes", term: "Gardener",
    known: game => isUnlocked(game, "gardener"),
    short: "Weeds the beds of the fungus garden.",
    done: game => held(game, "gardener"),
    full: "The garden has four beds at its first level and twice as many every three levels. With a gardener at each of them it pays half as much again, and with fewer it pays that share of it. More gardeners than beds add nothing." },

  { id: "excavator", group: "castes", term: "Excavator",
    known: game => isUnlocked(game, "excavator"),
    short: "Builds. The more excavators there are, the less every building costs.",
    done: game => held(game, "excavator"),
    full: "They hold no room themselves: the gallery does. What they save goes with the square root of their number, so four times as many save twice as much, and a small share of the colony is enough. In the hills they cut a little rock too." },

  { id: "nurse", group: "castes", term: "Nurse",
    known: game => isUnlocked(game, "nurse"),
    short: "Tends the brood, so every egg develops faster and costs less.",
    done: game => held(game, "nurse"),
    full: "The brood room says how many eggs develop at once; nurses say how fast. Nothing is wasted where eggs are tended, so eggs cost less too. Both go with the square root of their number: four times the nurses do twice as much. About one ant in twenty is a good share." },

  { id: "soldier", group: "castes", term: "Soldier",
    known: game => isUnlocked(game, "soldier"),
    short: "Fights the things that attack the nest, and hunts between attacks for protein.",
    done: game => held(game, "soldier"),
    full: "Soldiers fight from birth at twenty-five strength each. Every other caste fights a little, a worker about a hundredth of a soldier, and the Combat adaptations make them fight harder. Between raids the soldiers are out hunting and come home in the last thirty seconds before an attack — workers never leave, which is why the colony only ever fights defensively." },

  { id: "major", group: "castes", term: "Major",
    known: game => held(game, "major") || held(game, "soldier"),
    short: "A soldier grown into her armour: three times the strength, half the hunting.",
    done: game => held(game, "major"),
    full: "The first grade above a plain soldier, and the only one that comes free — surviving a raid promotes a small share of the rank and file. Everything above a Major has to be trained deliberately, with protein." },

  { id: "supermajor", group: "castes", term: "Supermajor",
    known: game => bestTrialLevel(game, "siege") > 0,
    short: "Head and mandibles out of all proportion. Nine times a soldier's strength, and almost useless away from the gate.",
    done: game => held(game, "supermajor"),
    full: "Trained from a Major in the Units menu, at the cost of protein and of the ones who do not survive the training. She hunts at fifteen per cent of a plain soldier's rate — the trade that runs the whole rank ladder is that the head which wins a fight is the head that cannot carry food home." },

  { id: "guard", group: "castes", term: "Phragmotic Guard",
    known: game => bestTrialLevel(game, "siege") > 0,
    short: "Her head is a living door, shaped to plug the tunnel. Twenty-five times a soldier, and she never hunts at all.",
    done: game => held(game, "guard"),
    full: "Phragmosis is real: several ants, including Colobopsis and Cephalotes, have heads shaped like plugs and block the nest entrance with their faces. In the game she is the heaviest grade there is, and an army of nothing but Guards fields enormous strength while bringing home none of the protein that trained it." },

  // ------------------------------------------------------- running a colony
  { id: "reserves", group: "colony", term: "Reserves",
    known: () => true,
    short: "What the queen's own body is worth. A finite pool, freed by shedding her wings, that never regenerates.",
    done: game => game.emerged > 0,
    full: "Eggs cost reserves until the first worker emerges, and after that reserves stop mattering for good. There is no way to make more — everything the colony becomes is bought on credit against her body." },

  { id: "food", group: "colony", term: "Food",
    known: () => true,
    short: "The main currency. Foragers bring it in, and eggs and most adaptations are paid for with it.",
    done: game => game.stats.foodEarned > 1000,
    full: "Every food rate in the game has the same shape: a base that upgrades add flat amounts to, multiplied by everything that scales the whole thing. The Formulas panel in Settings shows that shape with live numbers, so you can see exactly which multiplier your rate is coming from." },

  { id: "protein", group: "colony", term: "Protein",
    known: game => raidsUnlocked(game) || game.protein > 0,
    short: "The second resource. It comes off the things that attack the nest, and off what the soldiers hunt between attacks.",
    done: game => game.stats.proteinEarned > 100,
    full: "Protein feeds the brood so eggs develop twice as fast, buys the Combat adaptations, trains soldiers into higher grades, and pays for upgrade levels past their designed top. It can also be traded for food in the rendering pit, at a rate read from what the colony actually earns." },

  { id: "supercolony", group: "matriline", term: "Supercolony",
    known: game => tierReached(game) >= SISTERS.from - 1 || nestList(game).length > 0 || !!(game.kin && game.kin.before),
    short: "The line starts adding instead of starting over. A daughter walks out to ground you hold and founds a nest of her own, and both keep running.",
    done: game => nestList(game).length > 0,
    full: "This is budding rather than a nuptial flight: she does not mate in the air and land alone, she leaves on foot with a share of the workers, so the mother is that many ants poorer and the daughter is alive from her first second. Real, and the reason a Linepithema humile supercolony runs six thousand kilometres along one coast. She carries exactly " + INHERIT_WIDTH + " of her mother's traits and no more — what you do not send stays behind, which is why two supercolonies built by two players drift apart instead of converging. The ground she is sent to is hers for good and pays her " + HOME_GROUND + " times what holding it pays you, so ground further out makes a stronger home. A trait she was not sent with she can still earn, by doing herself what it asks. A flight, a trial or a new matriline ends only the colony in the nest you play: the nest keeps its ground and its traits, and the others run on. A new matriline makes the nest you play the new ant, and every other nest stays the ant it was. Each of those flies with the ants it has raised since, and is paid for them. Only the crossing ends them." },

  { id: "sisterNests", group: "matriline", term: "Sisters",
    known: game => tierReached(game) >= SISTERS.from || nestList(game).length > 0,
    short: "A daughter can be any ant the line has been. She lives like her, and brings your nest something of her own.",
    done: game => nestList(game).some(n => n.seat && n.seat.kind),
    full: "Each of the tiers " + SISTERS.from + " to " + SISTERS.to + " gives a place for one daughter, and the great trial of tier " + SISTERS.from + " two more. What a sister brings goes by how she lives: lone hunters and the Unburied bring strength, pack hunters protein, trail makers and keepers food, elementals more eggs at once, and the Overgrown, the Sleepers and the Joined room for ants. She brings it all when she is as large as the nest you play, and less while she is smaller. Of two who live the same way the smaller brings half, a third one a third. She also lends one level of her own trait. None of it goes into a trial. Every sister follows an order: Grow keeps all she gathers, Send food gives you up to " + Math.round(SISTERS.send * 100) + "% of it, but all of them together never more than you gather yourself, Stand by puts her army at your gate, which eats " + Math.round(SISTERS.eats * 100) + "% of her food there, and Fly, from level 2 of that trial on, lets her raise queens and fly by herself for half the Royal Jelly. Her flights count for no trial, no ant and no evolution." },

  { id: "kinscent", group: "matriline", term: "Kin scent",
    known: game => nestList(game).length > 0 || game.kin.total > 0,
    short: "What makes many nests one supercolony. While they stand they share ground, and at a crossing the daughters leave it behind.",
    done: game => game.kin.total > 0,
    full: "Each nest gets " + Math.round(homeShareAt(0) * 100) + "% of what her sisters' home ground pays them, the best of each kind of ground once, so nests on different ground are worth more to each other. The crossing ends them all. A daughter who raised " + KIN.from + " ants of her own then leaves scent: 1 for that, 2.8 for ten times as many, and half as much if a sister on the same kind of ground did better. It is spent at the bottom of the Supercolony tab, mostly on what the next supercolony starts with. No reset takes the scent or what it bought. In a real supercolony every nest carries the same scent on its skin, and that is why they do not fight." },

  { id: "crossing", group: "matriline", term: "The crossing",
    known: game => game.kin.crossings > 0 || (nestList(game).length > 0 && game.matriline.finished.length >= 2),
    short: "The reset of the supercolony, and the only thing that ends its nests. It pays in kin scent.",
    done: game => game.kin.crossings > 0,
    full: "It asks for two of the six ants with a rule of their own, finished in this supercolony, and one daughter who has raised " + KIN.from + " ants of her own. Every one of them finished past the second adds " + Math.round(KIN.species * 100) + "% to the scent. On the far shore the line begins again with nothing but its scent, except that daughters can walk out from the start. Argentine ants really did cross like this, in the soil of potted plants and in cargo, and the supercolonies of Europe, California and Japan still treat one another as sisters." },

  { id: "nursery", group: "colony", term: "Egg, larva, pupa",
    known: game => game.eggs.length > 0 || game.stats.eggsHatched > 0,
    short: "Brood is not one thing waiting to become an ant. It passes through three forms, and only the middle one eats.",
    done: game => game.stats.eggsHatched > 20,
    full: "An egg is yolk and needs nothing but warmth. A larva is where the whole adult is actually built, out of protein the nurses bring — it is the only stage with an appetite, and it draws its protein continuously rather than being paid for once when it was laid. A pupa is sealed inside its own cuticle, rebuilding, and cannot be hurried by feeding at all. A larva that goes hungry does not die: it develops more slowly, part-way between the fed and unfed rates, so a colony short of protein is slowed rather than stopped." },

  { id: "brood", group: "colony", term: "Brood slot",
    known: () => true,
    short: "A chamber that can develop one egg. Eggs beyond the slots queue behind them and do nothing until a slot opens.",
    done: game => game.stats.eggsHatched >= 10,
    full: "Three slots to begin with, plus one for each living founder. The brood room holds the rest: three levels of it double them. Nurses add none, but hurry every egg. The queue is strict first-in-first-out, so a batch laid by mistake sits in front of everything behind it." },

  { id: "offline", group: "colony", term: "Offline progress",
    known: () => true,
    short: "The colony carries on while the tab is shut — but only for so long, and it tells you how long when you come back.",
    done: game => (game.stats.awayReturns || 0) > 0,
    full: "Time away is fed through the same tick the game runs on, so nothing about it is a separate calculation. It is capped at eight hours: away for thirty against that cap is twenty-two hours the colony did not work, and the report on your return says exactly that rather than only what it gathered. Crop Reserve, banked by finishing Myrmecocystus, and the Full Crop instinct both lengthen the cap. A tab left open in the background is credited the same way and is not capped separately." },

  { id: "eggprice", group: "colony", term: "Egg price",
    known: () => true,
    short: "Each caste has its own rising price curve, counted from how many of that caste already exist.",
    done: game => game.stats.eggsHatched >= 50,
    full: "Up to 2,000 ants one caste's count never moves another's price. In a larger nest food has to be carried further to every larva, so all eggs cost more, in step with the whole colony: twice as much at 4,000 ants, ten times at 20,000. A colony that keeps its food in its own bodies pays the same, but never more than most of what they can hold. The count includes eggs already in the brood as well as hatched ants, so laying a batch at once costs exactly what laying them one at a time would — before that rule, buying a hundred at once was half price." },

  { id: "rally", group: "colony", term: "Rallying",
    known: () => true,
    short: "The queen drives the foragers onto the trails: triple forager food for thirty seconds, then ninety to recover.",
    done: game => (game.stats.playtime || 0) > 300,
    full: "The one thing a hand can do to the food rate. Worked steadily it holds about one and a half times an idler's output. Big Foragers ride on it because they gather like several foragers; the founding nanitics do not, because they are not out on the trails to be called back." },

  { id: "exile", group: "colony", term: "Exiling",
    known: game => held(game, "forager"),
    short: "Sends ants of a caste away for good. Nothing is refunded and they do not come back.",
    done: game => (game.stats.exiled || 0) > 0,
    full: "Any caste can be sent away. Caste unlocks read a high-water mark rather than the live count, so exiling can never re-lock something the colony has already earned." },

  // ------------------------------------------------------------- combat
  { id: "raid", group: "combat", term: "Raid",
    known: game => raidsUnlocked(game),
    short: "Something finds the nest and attacks it. Win and it is stripped for protein and food; lose and ants die.",
    done: game => raidsSeen(game) > 0,
    full: "Losses fall in a fixed order — soldiers first, then foragers, mutants, nanitics, nurses, and excavators last. A won raid still costs soldiers, scaled by how close it was: overmatch and you walk away nearly whole." },

  { id: "strength", group: "combat", term: "Fighting strength",
    known: game => raidsUnlocked(game),
    short: "What the colony can field against the next attacker. Hold more than it has and you win.",
    done: game => (game.peakStrength || 0) > 0,
    full: "Every ant fights. Soldiers fight hardest; every other caste brings a small strength of its own from the day it hatches: a forager, nanitic or digger a quarter, a nurse a half, an excavator two and a half, a scout five. The Combat adaptations add to those once the colony has survived its first attack, and every level of the guard chamber lifts them all. The Combat tab breaks the total down by caste." },

  { id: "hiding", group: "combat", term: "Going to ground",
    known: game => raidsUnlocked(game),
    short: "With no soldiers left, or after three straight defeats, the nest shuts. Nothing attacks, and foraging halves. A held region that falls is not a defeat of the nest, and a nest too young to raise soldiers is neither attacked nor in hiding.",
    done: game => (game.raidsLost || 0) > 0,
    full: "This exists so a beaten colony is not ground to nothing. Before it, losing the last soldier began a spiral the colony could not escape. Half food for safety is a trade rather than a wall — and inside the Endless Siege it does not apply at all, which is what makes that trial endless." },

  { id: "veterancy", group: "combat", term: "Veterancy",
    known: game => raidsSeen(game) > 0,
    short: "Surviving a raid promotes a small share of the rank and file into Majors, for nothing.",
    done: game => held(game, "major"),
    full: "It stops at Major deliberately. Left uncapped it turned an entire army elite on its own over a long run, which made the paid grades above it decoration. Free progress needs a ceiling or the ladder above it means nothing." },

  { id: "training", group: "combat", term: "Training",
    known: game => bestTrialLevel(game, "siege") > 0,
    short: "Spending protein to raise a soldier into the next grade. Some of them do not survive it.",
    done: game => (game.stats.trained || 0) > 0,
    full: "Ten per cent are lost making Majors, twenty making Supermajors, thirty-five making Guards. Training is worth doing on a comfortable cushion and dangerous on a thin one — inside a siege, where a single defeat ends the run, thinning your own line at the wrong moment loses it." },

  // ----------------------------------------------------------- adaptations
  { id: "line", group: "upgrades", term: "Upgrade line",
    known: () => true,
    short: "An adaptation with levels rather than a single purchase. Each level costs more and does more.",
    done: game => levelsOwned(game, null) > 0,
    full: "There are " + UPGRADES.length + " lines across the Colony and Combat branches, with levels on most of them. Most were once separate one-off upgrades that turned out to be the same upgrade at a bigger number." },

  { id: "maxlevel", group: "upgrades", term: "Max level",
    known: game => levelsOwned(game, null) > 0,
    short: "How far a line can currently be pushed. Clearing a trial raises it on every line that trial pays into.",
    done: game => challengeLevelsTotal(game) > 0,
    full: "Drought raises the three food lines, Endless Siege the four combat ones. Levels past a line's designed top cost protein as well as food, and are deliberately worth less than the level they repeat — at full strength they were a global multiplier large enough to be a different game." },

  // ------------------------------------------------------------ prestige
  { id: "flight", group: "prestige", term: "Nuptial flight",
    known: game => runPeakCount(game, "population") >= 500,
    short: "At a thousand ants the queen takes wing. The colony disperses and a daughter founds the next one.",
    done: game => (game.prestige.flightsTaken || 0) > 0,
    full: "It pays by the colony score: Size, Strength and Stores as they stand at the moment of the flight, times the winged queens and the Danger. A longer run scores more and earns less by the hour once growth slows, so the best moment is somewhere in between. Only the nest being played flies; the other nests of a supercolony stand. Food, ants, brood, bought adaptations and the raid record all reset; achievements, peaks, jelly and the Royal Lineage do not." },

  { id: "queens", group: "prestige", term: "Winged queens",
    known: game => runPeakCount(game, "population") >= queensFrom(PRESTIGE_UNLOCK) || queensReady(game) + queensGrowing(game) > 0,
    short: "The flight needs at least one, and the colony raises them on the Nuptial tab from half the flight's size on.",
    done: game => queensReady(game) > 0,
    full: "A larva becomes a queen by being fed far past what a worker gets. Each eats protein ahead of the brood and takes a tenth of the brood room while she grows. There is room for " + QUEENS.room + ", and for one more each time the colony doubles past the flight's size; from the fourth on, each eats twice what the last did. Those not used are gone with the colony, and entering a trial loses them too." },

  { id: "sisters", group: "prestige", term: "Founding together",
    known: game => queensReady(game) > 1 || foundingQueens(game) > 1,
    short: "Queens who picked the same landing place found the next nest side by side.",
    done: game => foundingQueens(game) > 1,
    full: "Each brings her own reserves and wings, lays her own eggs and raises her own first four workers, so the nest is on its feet sooner. It does not last. When those workers are grown only one queen is left, and that is what happens in real founding groups too: queens of several species share the first weeks, and the workers or the queens themselves end it." },

  { id: "landing", group: "prestige", term: "Where she lands",
    known: game => runPeakCount(game, "population") >= 1000 || habitatOf(game) !== null,
    short: "Every nuptial flight has three places to come down, and the winged queens find them. Each kind of land has one rule of its own.",
    done: game => habitatOf(game) !== null,
    full: "Each offer is a real land, already rolled, so what is said about its ground and its creatures is what will be there. The three stay the same until she flies. The rule lasts as long as the colony does, and the line at the top of the page says what the land is doing. The first colony, a trial and the start of a new matriline stand on ordinary land with no rule." },

  { id: "river", group: "prestige", term: "Riverbank",
    known: game => habitatOf(game) === "river",
    short: "The river rises every " + Math.round((RIVER.calm + RIVER.rising + RIVER.flood + RIVER.silt) / 60) + " minutes. An open entrance lets it in.",
    done: game => habitatOf(game) === "river" && game.landing.times > 0,
    full: "There are " + RIVER.rising + " seconds of warning, and the water stands for " + RIVER.flood + ". Closed, the nest stays dry but gathers nothing outside. Open, the flood takes a quarter of the brood and " + Math.round(RIVER.ants * 100) + "% of the workers, and nothing hatches, mines or digs for " + RIVER.wet / 60 + " minutes, though the drowned insects it carries in are worth protein. Either way the bank is rich once the river falls: food from outside is doubled until it is calm again, so the entrance is worth opening at once." },

  { id: "hills", group: "prestige", term: "Hills",
    known: game => habitatOf(game) === "hills",
    short: "The nest is cut into rock. A building needs a space for every three levels, and only a deeper shaft opens more.",
    done: game => habitatOf(game) === "hills" && spacesFree(game) < 1 && (game.dig.depth || 0) > 0,
    full: "There are " + HILLS.spaces + " spaces at the start and one more for every 10 cm. Digging takes " + HILLS.work + " times the work, so diggers decide how large this nest can be, and working faces, which hold the diggers, use up spaces of their own. Builders' Instinct starts a new space only for the gallery, when the nest is full; what every other space becomes is yours to choose. The levels that need no new space it raises like anywhere else. Diggers mine " + HILLS.mine + " times as much, buildings cost half, and relics and empty chambers turn up twice as often. Excavators cut a little too." },

  { id: "farmland", group: "prestige", term: "Farmland",
    known: game => habitatOf(game) === "farmland",
    short: "The plough passes every " + FARM.every / 60 + " minutes and takes all held ground with it.",
    done: game => habitatOf(game) === "farmland" && game.landing.times > 0,
    full: "After a pass the Doorstep is empty and open: a column walks onto a region without a fight, unless a boss guards it. Held regions pay double, and few creatures wander in. At the next pass everything goes but the bosses, who live at the field's edge. Guards posted out there walk home by themselves; a column caught outside loses a third of its fighters, so call them back in the last two minutes." },

  { id: "jelly", group: "prestige", term: "Royal Jelly",
    known: game => (game.prestige.royalJellyTotal || 0) > 0 || runPeakCount(game, "population") >= 500,
    short: "What a nuptial flight pays. It buys the Royal Lineage, and no flight takes it back.",
    done: game => (game.prestige.royalJellyTotal || 0) > 0,
    full: "Fourteen adaptations to spend it on. Eight make the next colony stronger, five sell automation, and the last one opens the Trials. Clearing trials keeps the automation through every later reset. Once all fourteen are bought it comes in three kinds and goes to the royal table, which has no end." },

  { id: "score", group: "prestige", term: "Colony score",
    known: game => runPeakCount(game, "population") >= 1000 || (game.prestige.royalJellyTotal || 0) > 0,
    short: "What a colony was, in one figure. A nuptial flight pays Royal Jelly for it: one for every ten points, and more for what the line has achieved.",
    done: game => (game.best && game.best.score || 0) > 0,
    full: "Three results are added up. Size is the ants. Strength is every enemy the colony has beaten, counted with its strength, at the nest, on the ground it holds and in the Territory; an attack on the nest that breaks in takes its own strength off again. Stores is the food put by, in minutes of what the colony earns at its best, and only what it gathered itself: food got for protein or taken from beaten enemies is left out. A colony that keeps its food in its own bodies is measured by how long its jars have stood full. Every winged queen after the first adds " + pct(SCORE.queen) + " to the sum. Twice the ants never bring twice the points, so a colony that has stopped growing fast is worth less for each hour it waits." },

  { id: "wings", group: "prestige", term: "Automatic flights",
    known: game => wingsOpen(game),
    short: "The colony hatches its own winged queens up to the number you set, and flies when that many are ready.",
    done: game => (game.stats.autoFlights || 0) > 0,
    full: "Bought once at the royal table for " + WINGS.price + " Brood Jelly. The number has to fit: the nest has room for three winged queens at the size a flight needs, one more each time it doubles, and twice as many in a last brood. With a number larger than its room the colony grows on until they fit. " +
      "They land where you want if a queen chose that place, and otherwise where most of them went; the next colony has the way of living and the Danger picked for any flight. " +
      "The queens eat what they always eat, and the flight pays its jelly and its score. It is not counted as a flight for Haplotype, for finishing a species or for the flights achievement, and it opens no Danger. The first flight of a line is yours, and nobody flies out of a trial. It works while the page is closed. One level of the Repletes keeps it through a new matriline and a crossing." },

  { id: "ways", group: "prestige", term: "Way of living",
    known: game => waysOpen(game),
    short: "What the next colony lives on, picked at the landing for its whole life: " + WAYS.map(w => w.name).join(", ") + ", or a bit of everything.",
    done: game => !!game.way || (game.flights || []).some(f => f.way),
    full: "Each way has a rule of its own and every other source of food pays " + pct(WAY.other) + ". Gatherers bring more from outside for every region held around the nest, and nothing with the entrance closed. Miners have a mine twice the size that pays more the deeper it goes, and send the foragers down when the entrance is closed. " +
      "Hunters lay soldiers for a fraction of the food, and the soldiers bring prey, more of it when fights were won lately. Herders keep aphids on every region they hold, and need a herder beside each herd and soldiers to watch them. " +
      "The Store line of the royal table counts for Gatherers' foragers too, and the Battle line for the prey of Hunters. Which one is best depends on the ground, the season and what the line has learned, and none is best everywhere. " +
      "A trial, a new matriline and a crossing begin without a way, and a daughter colony lives as her mother did." },

  { id: "danger", group: "prestige", term: "Danger",
    known: game => dangerOpen(game),
    short: "How hard the next colony has it: one number, picked at the landing, for its whole life. Every level makes every enemy " + DANGER.foe + " times as strong and pays " + pct(DANGER.pay) + " more score.",
    done: game => (game.stats.dangerTop || 0) > 0 && (game.flights || []).some(f => f.danger > 0),
    full: "What beaten enemies leave behind is counted as if they were ordinary, so a harder colony earns more points and never grows for free. At some levels a rule changes as well, and stays for every level above: " +
      DANGER_RULES.map(r => "from " + r.level + " " + ruleText(r)).join(" ") +
      " A colony is paid for its level once it has won " + DANGER.row + " attacks on the nest in a row, a third for each. That also clears the level, and the flight then opens the next one, or up to " + DANGER.opens + " if the closest of the " + DANGER.row +
      " was won by far. Behind a closed entrance, in hiding and in winter nothing attacks, so nothing is cleared. Army ants are attacked far more often and clear a level sooner. A level can be stepped down while the colony lives, never up, and the flight pays for the lowest. Trials, the first colony of a matriline and the first after a crossing stand at 0. Danger took the place of the four raid settings: Sheltered, Unchecked, Hunted and Relentless." },

  { id: "threejellies", group: "prestige", term: "Brood, Battle and Store Jelly",
    known: game => tableOpen(game),
    short: "Once the lineage is complete, each result of a flight pays a jelly of its own: Size Brood Jelly, Strength Battle Jelly, Stores Store Jelly.",
    done: game => tableLevels(game) > 0,
    full: "Each kind feeds its own lines at the royal table, so what you want next says what the colony should be when it flies. Plain Royal Jelly that is left over fits any line and is only used when the right kind runs out. A new matriline that keeps a share of the jelly keeps it of all kinds, and gets it as plain Royal Jelly." },

  { id: "lastbrood", group: "prestige", term: "The last brood",
    known: game => (game.stats.flightsEver || 0) > 0,
    short: "The end of a colony, when you call it. The laying stops and everything goes into the flight.",
    done: game => lastBroodOn(game) || (game.flights || []).some(f => f.queens > QUEENS.room),
    full: "No more workers' eggs are laid and nothing is bought. The brood hatches, food stays in the store, and the nest keeps twice as many winged queens. Those past the ordinary room live on food: the first eats what the colony earns in " + QUEENS.meal + " seconds, each one after twice the last. So the same food is worth more Stores or another queen, and never both. The colony stands still meanwhile, and an attack that breaks in takes " + PLUNDER.last + " queens instead of " + PLUNDER.queens + ". Called off, the queens past the ordinary room are lost. Many real colonies do it this way too: they raise only workers until they are large, then turn to queens and males almost at once." },

  { id: "royaltable", group: "prestige", term: "The royal table",
    known: game => tableOpen(game) || tableLevels(game) > 0,
    short: "What jelly is for once every adaptation is bought. It feeds the brood, and you say what the brood is raised for.",
    done: game => tableLevels(game) > 0,
    full: "Five lines without an end: " + TABLE_LINES.map(l => l.name).join(", ") + ". Brood Jelly feeds the first three, and a level in one of them makes the next of all three " + pct(TABLE.kinds.brood.growth - 1) + " dearer. Store Jelly feeds Broad Shoulders and Battle Jelly feeds Heavy Heads, each at a price of its own. Which is worth most depends on what holds the colony back: cheap eggs for a large colony, a quick brood for short flights, room for a species with a limit to its size, diggers and cheap buildings for a closed nest, strength where the enemies are too many. Nothing here works inside a trial. A new matriline clears the table, and each level it held adds " + pct(TABLE.haplotype) + " to the Haplotype." },

  { id: "resets", group: "prestige", term: "What a reset pays",
    known: game => (game.prestige.flightsTaken || 0) > 0,
    short: "Resets come in tiers. A higher one ends everything below it, and a lower one never touches what is above.",
    done: game => tableOpen(game),
    full: "First the nuptial flight. It ends the colony in one nest and pays Royal Jelly. A trial ends the same and pays a level: a bonus while the line lasts, and a mastery no reset takes. Entering a trial or a new matriline from a colony that could fly counts as that flight first. Second the new matriline. It also ends the jelly, the lineage and the royal table, and pays Haplotype. Third the crossing. It also ends every nest, the circles, the Haplotype with all it bought, the finished species and the trial levels, and pays kin scent. Achievements, masteries, instincts, trophies and what scent bought stand above every tier." },

  // The layer took the bare name in 0.2.0.0, so the older entry -- which is
  // about the clock in the header rather than about the layer -- keeps its own
  // id. Two entries sharing one id means the second silently shadows the first
  // in the index and the discovered count is wrong by one.
  { id: "matrilineAge", group: "prestige", term: "Matriline age",
    known: game => (game.prestige.flightsTaken || 0) > 0,
    short: "The whole line of queens, mother to daughter. The clock that never resets.",
    done: game => (game.stats.playtime || 0) > 7200,
    full: "Colony age resets with every flight; the matriline does not. The word is deliberate — ant colonies really are matrilineal, every worker descending from the queen and each new nest founded by her daughter. It is not a bloodline: ants have hemolymph, which is not red and not carried in vessels." },

  { id: "automation", group: "prestige", term: "Automation",
    known: game => PRESTIGE_UPGRADES.some(u => u.effect.type === "automation" && prestigeUpgradeOwned(game, u)),
    short: "The colony doing for itself what you were doing by hand. Bought with jelly, never given.",
    done: game => PRESTIGE_UPGRADES.filter(u => u.effect.type === "automation" && prestigeUpgradeOwned(game, u)).length >= 2,
    full: "Nothing is automated before the first flight. Even afterwards, nothing exiles an ant or destroys an egg on your behalf — both are irreversible, and an automated mistake there is the kind you cannot see happening." },

  // -------------------------------------------------------------- trials
  { id: "trial", group: "trials", term: "Trial",
    known: game => challengesUnlocked(game),
    short: "A colony founded on purpose under conditions that should kill it. Claim it or abandon it; you lose only the colony.",
    done: game => challengeLevelsTotal(game) > 0,
    full: "The lineage's automation comes with you and its strength does not, and everything earned on the Achievements tab still pays. Each trial asks for the thing it is about: most ask for a colony of a size, the Blight counts only the healthy, Sealed Nest and the Nanitic Line ask for what one colony can gather, the Repletes for food standing in the nest, and Endless Siege for attacks on the nest beaten back without losing one. A goal once met stays met until you claim it. A cleared level belongs to the kind of ant who cleared it and pays her food; what it taught is kept by every line." },

  { id: "trialsbyant", group: "trials", term: "Trials made for her",
    known: game => challengesUnlocked(game),
    short: "From tier 2 on every ant has a trial made for the way of life she has evolved into.",
    done: game => ANT_TRIALS.some(t => bestTrialLevel(game, t.id) > 0),
    full: "Lone hunters get a nest of a few ants who each fight like many. Packs are attacked by whole packs, trail ants live on one road, keepers on their herds, elemental ants under four skies, trees and amber ants on held ground alone, chains only count whole, and the unburied hold the door from outside. Each tier opens one more of the five levels. Six ants with a rule of their own also have a trial of their own." },

  { id: "greattrial", group: "trials", term: "Great trial",
    known: game => challengesUnlocked(game),
    short: "Three trials in a row with one colony. The first opens at tier 4.",
    done: game => bestTrialLevel(game, "great4") > 0,
    full: "Entering it sets back every level this line has cleared in the other trials, and the food those levels paid. What they taught stays, as do achievements and automations. It pays what nothing else does: studies that stay through a new matriline, adaptations of the Matriline that stay through the crossing, and a trait left to every later line. Its own levels are never set back." },

  { id: "autotrial", group: "trials", term: "Auto trial",
    known: game => challengesUnlocked(game),
    short: "A level you have cleared before can be played by itself: some minutes of it in a few seconds.",
    done: game => !!(game.matriline && game.matriline.autoLevels),
    full: "It opens with the first new matriline. The colony founds the trial beside the one on the page, by the same rules, and plays it as well as a careful player. If it meets the goal in the minutes it has, the level counts; if not, nothing is lost, and you can play it by hand. It begins with " + AUTO.base + " minutes, and every tier of the achievement Trials cleared adds " + AUTO.perAchievement + ". A level cleared this way pays its food and a smaller share of Haplotype, and no points towards finishing an ant." },


  { id: "mastery", group: "trials", term: "Mastery",
    known: game => challengesUnlocked(game),
    short: "What clearing a trial pays, permanently. Each trial gives back the thing it took away.",
    done: game => challengeLevelsTotal(game) > 0,
    full: "A mastery is earned once and held for good, by every line the matriline ever becomes \u2014 clearing a trial unlocks its bonus and does nothing else, so a new species keeps everything the last one learned. Drought pays food as Deep Cisterns, Sealed Nest pays population cap as Hollowed Earth, Barren Brood pays brood as Warm Chambers, Endless Siege pays soldier strength as Hardened Line — all four double per level cleared. Sterile pays Learned by Heart, which raises the max level of every upgrade line and makes each level a quarter stronger; the Nanitic Line pays Long Burning, which stops the founders dying of old age and makes each of them better at everything. Every one of them applies inside trials as well as outside, or the ladder would stall at its second rung." },

  { id: "softcap", group: "colony", term: "Softcap",
    known: game => (game.achievementPoints || 0) > 40,
    short: "Past an achievement ladder's designed top, each further rung sits further from the last than the one before it.",
    done: game => (game.achievementLevel || 0) >= 10,
    full: "No ladder ends any more, because a track that finishes is a bar that pays nothing for the rest of the run. The softcap is what stops one number running away with the rest: the growth-driven tracks police themselves, but exiling ants and destroying eggs are free and repeatable, and could otherwise be farmed for tiers forever." },

  // ------------------------------------------------------------ matriline
  { id: "matriline", group: "matriline", term: "Matriline", both: "matriline",
    known: game => matrilineVisible(game),
    short: "The line of queens itself. A colony ends with a flight; a matriline ends when the line becomes something else.",
    done: game => matrilineCount(game) > 0,
    full: "Beginning one clears everything the Royal Lineage ever gave you \u2014 the jelly, every adaptation \u2014 and makes the line another ant. The first matriline makes her the Primordial ant. From there she picks one of the ants who can follow the one she is, a tier higher each time, and takes that ant\u2019s trait along. Or she stays as she is, or begins a new line. What else survives is only what the matriline tree has bought the right to inherit. Colonies really are matrilineal: every worker descends from the queen, and each nest is founded by her daughter." },

  { id: "species", group: "matriline", term: "Species", both: "species",
    known: game => matrilineVisible(game),
    short: "The ant your line is. Each gives the line one trait, and six of them also play by a rule of their own.",
    done: game => SPECIES.some(s => speciesFinished(game, s.id)),
    full: "A trait stays with the line to its end, and grows a level when a later ant gives it again. A new line starts without the traits of the last one. Six ants change how the colony lives while the line is one of them: Leafcutter, Fire, Carpenter, Army, Honeypot and Slave-Maker. Each of the six can be finished with twenty points: two for a trial level cleared as her, one for a nuptial flight as her, four for each of her own two adaptations. A finished one leaves one level of her trait to every line that comes after, for good." },

  { id: "instinct", group: "upgrades", term: "Instinct",
    known: game => (game.achievementPoints || 0) > 8,
    short: "Permanent traits bought with achievement tiers. Nothing here unlocks on its own \u2014 you spend the points by clicking.",
    done: game => (game.instincts || []).length > 0,
    full: "Every tier the line has ever earned is one point, and all eight instincts draw on the same pool, so buying one leaves fewer for the others. Spending never lowers your achievement level \u2014 the level is what the tiers scored, and this is what the same tiers can be spent on besides. Nothing here is ever lost: an instinct is held through a nuptial flight, a matriline and a trial alike, which makes it the only thing in the game that only ever grows. Four of the eight move the growth loop \u2014 population cap, brood chambers, hatch speed \u2014 which is the part of the game every other permanent reward turned out not to touch." },

  { id: "haplotype", group: "matriline", term: "Haplotype", both: "haplotype",
    known: game => matrilineVisible(game),
    short: "What a matriline pays. It buys the matriline tree, and nothing else spends it.",
    done: game => haplotype(game) > 0,
    full: "A haplotype is a set of alleles inherited together, and mitochondrial haplotypes are how a matriline is actually traced in biology \u2014 so it is the accurate word for what passes down a line of queens. It is paid on what the matriline did rather than on the colony standing at the end of it: the flights it took and the trial levels it cleared. Every level cleared by hand adds an eighth, one that played itself a twentieth, and a step up the tree pays ten more." },

  { id: "life", group: "matriline", term: "How she lives",
    known: game => !!game.life,
    short: "A colony lives like the ant who founded it. It decides which workers the queen lays, what is built and whether anybody digs.",
    done: game => !!game.life && (game.runTime || 0) > 1800,
    full: "The Primordial ant hunts and fights with every worker. Lone hunters get better with age. Pack hunters live by their army. Trail makers keep one trail warm. Keepers breed, milk or eat their herd. Elementals wait for their hour and say what it feeds. The Overgrown and the Sleepers let a plant or the resin make the room, and the Joined make it out of themselves. All three say what the nest grows besides: food, warm places for the brood, or a stronger defence. The Unburied have their dead dig or stand guard. Where nobody digs, what opens with depth opens with the size of the colony, and closing the entrance is learned at about 260 ants. A life begins at a landing and lasts as long as the colony; the traits of the line are untouched by it." },

  { id: "garden", group: "matriline", term: "Fungus garden",
    known: game => gardenActive(game) || speciesFinished(game, "atta"),
    short: "Atta does not eat what she carries. Foragers bring leaves, and only the garden turns leaves into food.",
    done: game => speciesFinished(game, "atta"),
    full: "Gathering more leaves than the garden can turn over wastes the rest, and what widens the garden is nurses rather than foragers \u2014 so the thing the colony is short of stops being food. That is the whole reason the species exists: measured on an ordinary colony a day in, foragers carry 84.6% of all food and ten of the twelve adaptation lines move the rate by nothing at all." },

  // ------------------------------------------------------------- underground
  { id: "digger", group: "castes", term: "Digger",
    known: game => isUnlocked(game, "digger"),
    short: "Works the shaft under the nest. A digger at a working face mines food all the time and deepens the shaft; she never goes outside.",
    done: game => held(game, "digger"),
    full: "A digger mines 0.6 of a forager's food at the surface, rising with depth to 1.6. She only mines where there is a place for her at the working faces; diggers past the places wait for room. Each one also fights at a quarter of a strength. Her eggs are priced on their own curve, so a share of diggers is a cheap way to add ants." },

  { id: "scout", group: "castes", term: "Scout",
    known: game => isUnlocked(game, "scout"),
    short: "Ranges out over the ground around the nest and brings back how strong each creature on it is. Fights at five, harder than any worker.",
    done: game => held(game, "scout"),
    full: "The Doorstep's first ring is always seen. Every ring past it needs more scouts — 5 for the second, 10 for the third, doubling each ring — and a creature beyond what the scouts reach shows grey as not scouted, with its strength hidden. The Hunt tab says how far the scouts see and how many more the next ring needs." },

  { id: "shaft", group: "dig", term: "The shaft",
    known: game => digUnlocked(game),
    short: "The tunnel the diggers cut straight down under the nest. Every 10 cm turns something up.",
    done: game => ((game.dig && game.dig.depth) || 0) > 0,
    full: "Each layer takes more work than the last. What comes up depends on the soil: seeds, roots and grubs near the top; water seeps, wild fungus, empty chambers and old middens lower down; deep enough, a relic that helps the colony for the rest of the run, or the burrow of something that fights back. The Dig tab keeps the last few finds. Everything underground belongs to this run and this nest." },

  { id: "workings", group: "dig", term: "Working faces",
    known: game => isUnlocked(game, "digger"),
    short: "Places cut into the shaft wall where ants can mine. Only as many ants mine at once as there are places.",
    done: game => ((game.dig && game.dig.workings) || 0) > 0,
    full: "The faces start with 10 places, and three levels double them. Diggers take the places first and mine at their full rate. While the entrance is closed the foragers take whatever places are left and mine at 35% of a digger's rate. A digger with no place waits, so more diggers than places adds nothing until the faces are raised." },

  { id: "rooms", group: "dig", term: "Buildings",
    known: game => digUnlocked(game),
    short: "There is one of each building, and it grows by levels. The Dig tab marks the one holding the colony back.",
    done: game => { const d = game.dig || {}; return ["gallery", "brood", "royal", "workings", "garden", "guard"].some(k => (d[k] || 0) > 0); },
    full: "Every level costs twice the last, and the first six of the gallery a little less. Whoever works in a building lives there too, so every level of any but the gallery and the guard chamber also makes room for three to five ants. A building that gives places holds a quarter more with each level, so three levels double it, and it gets a new name: the gallery holds the ants, the brood room the eggs that develop at once, the royal chamber the queen's laying, the working faces the miners. A building that gives a percentage adds the same amount each level: the fungus garden, from 50 cm down, " + pct(AIR.garden.base) + " to " + pct(AIR.garden.base + AIR.garden.gain) + " of all food, and the guard chamber, once attacks begin, " + pct(AIR.guard.base) + " to " + pct(AIR.guard.base + AIR.guard.gain) + " of fighting strength. The guard chamber also has posts: soldiers who live there take no room in the gallery and fight half as hard again at the gate, the strongest first. Excavators make every building cheaper, and a line that has flown once pays a quarter of every price. All but the working faces stand on a spot of the nest map, and you choose which. Builders' Instinct raises what is holding the colony back, and the garden and the guards when they are cheap. Where nothing can be dug — Sealed Nest, a column on the march — there are no buildings." },

  { id: "buildorder", group: "dig", term: "Building in order",
    known: game => automationUnlocked(game, "autoBuild"),
    short: "Builders' Instinct raises the buildings by itself, in the order picked on the Dig tab.",
    done: game => !!(game.settings && game.settings.buildOrder && game.settings.buildOrder !== "need"),
    full: "By what it is short of, the colony raises the building it is waiting for at once and the others when they are cheap beside what it earns. By the cheapest or by new buildings it puts " + Math.round(BUILD.share * 100) + "% of all food by for one level after the other, and all of it while nothing can be laid. A new building dearer than a minute of food waits its turn. What cannot be built now is passed over. In the hills the last spaces in the rock are kept for galleries." },

  { id: "wantspots", group: "dig", term: "The later buildings",
    known: game => ["scent", "aphids", "larder", "granary", "midden", "yard", "masons"].some(k => roomOpen(game, k)),
    short: "Seven buildings the colony can live without. Each does one thing well, and each asks for another kind of spot.",
    done: game => ["scent", "aphids", "larder", "granary", "midden", "yard", "masons"].some(k => ((game.dig && game.dig[k]) || 0) > 0),
    full: "The scent hall makes a rally bring more and wants to be near the entrance. The aphid barn gives honeydew, best close to the surface. The larder brings more protein and likes it fairly dry, the granary lets the colony work longer while you are away and likes it dry. The midden makes the ground of every other building worth more, most of all next to the garden. The training yard makes mutants and heroes learn faster next to the guard chamber, and the masons' yard makes building cheaper next to stone. All of them at once cost more than a young colony has, so the choice is which comes first." },

  { id: "uniquehalls", group: "dig", term: "Unique building",
    known: game => anyHallOpen(game) || (game.stats.flightsEver || 0) > 0,
    short: "Nine buildings that no digging finds. Each is opened by clearing its trial once.",
    done: game => HALL_IDS.some(id => hallBuilt(game, id)),
    full: "A unique building stands outside the map and takes no spot. It is put up once in every colony, and then its two or three parts are raised by themselves, each level at twice the price of the last. A part can go three levels for every level of its trial the line has cleared, so the fifth clear of a trial still opens something. Where nothing can be dug they give nothing." },

  { id: "laying", group: "dig", term: "The queen's laying",
    known: game => !!game.wingsShed,
    short: "The queen lays only so many eggs a minute — 30 at first. She banks up to a minute's worth while nobody lays.",
    done: game => ((game.dig && game.dig.royal) || 0) > 0 || upgradeLevel(game, "queen_laying") > 0,
    full: "This is a real limit in a real nest: a queen's body can only make so many eggs. Three levels of the royal chamber double it, and the adaptation line The queen raises it by half, then double, then triple. The Brood panel says how many she has ready. When she has none and the nest still has room, she is what is holding the colony back. Where nothing can be dug the limit does not apply. Eggs also cost more in a large nest: from 2,000 ants up their price rises with the number of ants, because the food has to be carried further, until it is a little over twice the plain price at 4,500." },

  { id: "entrance", group: "dig", term: "Closing the entrance",
    known: game => !!(game.dig && game.dig.research) || closeResearchReady(game),
    short: "From 1 m down the colony can learn to seal its own door. While it is closed, nothing attacks the nest and nothing goes out.",
    done: game => !!(game.dig && game.dig.research),
    full: "Closed, no raid finds the nest, no column marches and the Territory is not pushed. Nothing is gathered outside and soldiers do not hunt, so the colony lives on what it mines: the diggers at the faces and the foragers in whatever places are left. Held regions outside still fight for themselves. It can be opened and closed whenever the colony wants, for as long as it wants. A closed nest is safe but grows more slowly than one that goes out." },

  { id: "forks", group: "dig", term: "Forks in the shaft",
    known: game => ((game.dig && game.dig.depth) || 0) >= 20,
    short: "From 2 m down the shaft forks every 30 cm. You choose one of two ways, and each ends at a place the colony keeps.",
    done: game => !!(game.dig && game.dig.deep && (game.dig.deep.places || []).length),
    full: "The two ways are always of different kinds. The wet way ends at an underground stream, where ants with no place fish for protein and every fungus garden pays more, or at a root hall, where foragers tend aphids whether the entrance is open or closed. The old way ends at an abandoned nest, to move into or strip, or at old workings with places to mine. The dark way ends at a cavern held by something that never comes up, or at termite galleries, a war that turns soldiers into Majors and costs some of them. Enough scouts tell which place waits at the end. A fork waits as long as it has to: the diggers go on mining and loosen rock meanwhile, up to half of the way." },

  { id: "plan", group: "dig", term: "The plan",
    known: game => plansOpen(game),
    short: "Orders the colony follows while you are away: what to build and study, which way to take at the forks, what to do with the places below and when to shut the door.",
    done: game => studied(game, "trails") > 0,
    full: "Trail marks, the first study, opens it. The plan sets aside a tenth, a quarter or half of what is gathered until the first line that can go ahead is paid for; laying and automatic building never touch that store. A line that has to wait is passed over. Each fork uses up one entry of the list of ways, and if the way it names is not offered the crew takes the next one listed. What the plan does not say waits for you: it lays no eggs, buys no adaptations and never flies. The plan stays as you wrote it when a queen flies, and the new colony starts it from the top." },

  { id: "studies", group: "dig", term: "Studies",
    known: game => plansOpen(game),
    short: "What the colony learns, one thing at a time. A study is paid for in food when it begins and then takes time, whether you watch or not.",
    done: game => STUDIES.some(s => studied(game, s.id) > 0),
    full: "The Plans tab opens at 1 m down. A study costs a set number of seconds of what the colony gathers with its entrance open, so it is never cheaper on a bad day. What is learned survives a nuptial flight and a trial; a new matriline starts from nothing. Inside a trial the orders still work, but the extra food, speed and strength are quiet." },

  { id: "doorants", group: "dig", term: "Door ants",
    known: game => studied(game, "doors") > 0 || (plansOpen(game) && raidsUnlocked(game)),
    short: "Ants with plug-shaped heads that shut the entrance by themselves once a fight around the nest is lost.",
    done: game => studied(game, "doors") > 0,
    full: "Turtle ants and some carpenter ants really do close their nests this way. After a lost attack on the nest, or lost ground next to it, the entrance shuts and no attack finds the nest. The guards come in too, so ground held outside stands without them until the door opens; what falls is retaken after that. It opens again when the nest would win the next fight, or after the time you set, because a shut nest gathers nothing outside. A nest that has gone to ground after three defeats is not attacked anyway, so there the door opens after a minute. Close or open it by hand and the door ants leave it as you put it." },
  { id: "damp", group: "dig", term: "Damp ground",
    known: game => digUnlocked(game),
    short: "Every spot in the ground has its own damp, and every building likes a different one.",
    done: game => (game.dig.rooms || []).some(r => r.s >= 0 && suits(game, r.k, r.s) >= 1),
    full: "A building does its work wherever it stands; the right spot adds to it, once for every level. The gallery likes it dry, where its stores keep: up to " + pct(AIR.gallery.gain) + " more food a level. The brood room likes it damp, 55 to 75%: eggs develop up to " + pct(AIR.brood.gain) + " faster. The queen likes it in between, 40 to 56%: every egg costs up to " + pct(AIR.royal.gain) + " less. The fungus garden likes it wet, 78% or more: " + pct(AIR.garden.base + AIR.garden.gain) + " more food there against " + pct(AIR.garden.base) + " in dry ground. The guard chamber only wants to be near the entrance. A garden makes the spots beside, above and below it damper, a gallery drier. The ground is new for every colony: damper with depth as a rule, but with wet veins, dry pockets and stone. A new row opens every 20 cm, down to 2 m, and the next one can always be read before it is reached. A building can be moved, or change places with another, for 20 seconds of the colony's food; its level goes with it." },

  { id: "nestmap", group: "dig", term: "The nest map",
    known: game => digUnlocked(game),
    short: "The picture at the top of the Dig tab: the nest from the side, with the shaft, the buildings and their levels, and ants at work.",
    done: game => ((game.dig && game.dig.depth) || 0) > 0,
    full: "The dots are a picture of the colony, not a count. Diggers shuffle along the working faces at the bottom; foragers walk up the shaft and out over the grass while the entrance is open, and stay in the galleries or mine while it is closed; nurses stay with the brood, the queen in her chamber, soldiers by the door. The blue in each spot stands as high as the spot is damp. Tap a spot to build there or to move what stands on it. Below 2 m it shows the last ways dug, the places they ended at, and a short stub for each way left alone." },

  { id: "tier", group: "colony", term: "Tier and level",
    known: () => true,
    short: "A tier is one rung of one achievement track. Tiers pay XP, and XP buys achievement levels.",
    done: game => (game.achievementLevel || 0) > 0,
    full: "A tier is worth its own depth — the first rung of a track pays 1 XP and the ninth pays 9 — because the first is a formality and the last is a grind. Each level costs more XP than the one before it, so the ladder throttles itself rather than needing a cap. Every level makes the whole colony gather more." }
];

const INDEX = {};
for (const entry of LIBRARY) INDEX[entry.id] = entry;

export function libraryEntry(id) {
  return INDEX[id] || null;
}

// The library opens on the colony's first achievement tier -- earned rather than
// bought, and early, because the player who most needs the words explained is
// the one who has just met them.
export function libraryUnlocked(game) {
  return (game.achievementPoints || 0) > 0 ||
    Object.keys(game.library || {}).length > 0;
}

// One entry for each ant of the tree. One that was offered is a name, and one the
// line has been has her text, so nobody reads ahead of her own line.
for (const a of ANTS) {
  if (!antOpen(a.id)) continue;
  LIBRARY.push(INDEX["ant_" + a.id] = { id: "ant_" + a.id, group: "ants", term: a.id, ant: a.id,
    known: game => pathOf(game).includes(a.id) || becomes(currentSpecies(game)).includes(a.id),
    short: "Your line can become her, or once could.",
    done: game => pathOf(game).includes(a.id),
    full: a.line, behind: a.behind + "." });
}

// 0 unseen, 1 known, 2 expanded
export function entryState(game, entry) {
  return (game.library && game.library[entry.id]) || 0;
}

// Walked once a frame. Each predicate is a couple of reads, and an entry only
// ever moves forward -- nothing already learned can be taken away by a reset.
export function discoverLibrary(game) {
  if (!game.library) game.library = {};
  let found = 0;
  for (const entry of LIBRARY) {
    const at = game.library[entry.id] || 0;
    if (at >= 2) continue;
    let want = at;
    if (entry.known(game)) want = Math.max(want, 1);
    if (want >= 1 && entry.done(game)) want = 2;
    if (want > at) {
      game.library[entry.id] = want;
      found++;
    }
  }
  return found;
}

export function libraryCounts(game) {
  let known = 0;
  let expanded = 0;
  for (const entry of LIBRARY) {
    const at = entryState(game, entry);
    if (at >= 1) known++;
    if (at >= 2) expanded++;
  }
  // how many ants there are is not said before she has met them
  return { known, expanded, total: LIBRARY.filter(e => !e.ant || entryState(game, e) >= 1).length };
}

// the pages met since she last looked: game.library keeps them in the order they came
export function libraryNew(game) {
  return Object.keys(game.library || {}).filter(id => INDEX[id] && game.library[id] >= 1).slice((game.seen && game.seen.library) || 0);
}

// what the player has not read yet, for the tab dot
export function libraryUnread(game) {
  const seen = (game.seen && game.seen.library) || 0;
  return Math.max(0, libraryCounts(game).known - seen);
}

// ------------------------------------------------------------- what changed
//
// The player-facing changelog. Deliberately NOT the devlog: that one records
// why a decision was made and what was measured, which is written for whoever
// maintains the game. This one says what is different for the person playing
// it, in the words the game itself uses.
//
// Newest first. A version stays on this list once it ships.
export const UPDATES = [
  { version: "0.9.0.0", name: "All together",
    changes: [
      "The last three versions in one game: the first colony that opens one thing at a time, the trials as a list, and daughters who are other ants.",
      "A daughter who is a Honeypot ant lays eggs that get dearer with the size of her nest, like everyone's. One who is Overgrown, a Sleeper or Joined has an order for what her nest grows. Play her nest to change it."
    ] },
  { version: "0.8.0.0", name: "Sisters",
    changes: [
      "The Supercolony opens with an ant of tier 7. Tiers 7, 8, 9 and 10 each give a place for one daughter, and the great trial of tier 7 two more.",
      "A daughter can be any ant your line has been. She lives like her, and brings the nest you play strength, protein, food, eggs or room, and one level of her trait.",
      "Every sister follows an order: Grow, Send food, Stand by, and later Fly, which lets her fly by herself for half the Royal Jelly.",
      "A new matriline changes only the nest you play. The others stay the ants they were.",
      "The Supercolony tab shows the nests on the map, and what all of them bring together.",
      "A save that has daughters keeps every one of them and has five places."
    ] },
  { version: "0.7.5.0", name: "Trials at a glance",
    changes: [
      "The Trials tab is a list. Each trial has a row with its name, its levels, a few words on what it does and what it asks for. Press one and it opens in its place, one at a time. \"All the details\" has everything the cards used to say.",
      "The eggs of Honeypot ants get dearer with the size of the nest, as they do for everyone. Theirs stopped at 4,500 ants, so they had four times as many ants as the others after an hour. An egg still never costs more than her jars can hold.",
      "The Broken Jars asks for less, from 10% less at level 1 to half at level 5, so it takes about as long as before.",
      "Overgrown ants, Sleepers and the Joined say what the nest grows, on the Ants tab: food, room for the brood, or a defence twice as strong. The nest makes room for 1.5 to 4 times her ants, not for hundreds of times as many.",
      "The Library opens on the pages that are new since your last look, and marks them. The number on its tab counts those.",
      "On the Dig tab a drop stands beside each percentage that says how damp a spot is."
    ] },
  { version: "0.7.4.0", name: "One thing at a time",
    changes: [
      "In the first colony of a new game things open one by one. Diggers come first, at 16 ants, and the Dig tab opens when the first of them hatches. Excavators come once three different buildings stand. Nurses, the brood room, the royal chamber, instincts, soldiers, the guard chamber and scouts each have a size of their own.",
      "Every building but the gallery and the guard chamber now also has room for the ants who work there, three to five with every level. Its card says how many.",
      "The first levels of the gallery cost less. From level 13 on the price is what it was.",
      "In a first colony the little ant says before the first attack how many soldiers are missing, and can lay them.",
      "A colony already under way keeps everything it has opened, and after the first flight things open when they always did."
    ] },
  { version: "0.7.3.0", name: "Everything in its time",
    changes: [
      "Ants, tabs, buildings, upgrades, achievements, instincts, lineage traits and studies now come into view as you reach them. The next one of each kind is always shown, with what it asks for.",
      "To see everything at once, go to Settings, Colony rules, and untick \"Hide what is not reached yet\".",
      "What you have reached once stays in view, through every flight, trial and matriline. A colony from before keeps all it had.",
      "The little ant says what opens next and at how many ants, and tells you when something has opened. She can take you there. The Library keeps what she said under News.",
      "The Dig tab says what opens further down and which building comes next.",
      "Nothing opens earlier or later than before, and no price has changed."
    ] },
  { version: "0.7.2.2", name: "Three trials set right",
    changes: [
      "The Three Tests: the last test asks a pack for three times the food her ants could hold when it began. It was five times, and a pack begins it with more ants than anyone else. The card says how a pack gets there sooner.",
      "Nanitic Line, level 1, asks for 40% more. It was over in four or five minutes.",
      "The Repletes, level 1, asks for about twice as much. No other level of the two has changed."
    ] },
  { version: "0.7.2.1", name: "After the full test",
    changes: [
      "The little ant goes on past the first gallery. When the nest is full she says so and offers to raise it, she asks for all five first eggs, and she points to the next step before the first soldier. A new player who did only what she said used to stand still at 24 to 38 ants.",
      "Her box keeps its place between two hints, so the page no longer moves under a click.",
      "Erase colony can no longer be confirmed by a double click. Picking another ant on the Matriline tab takes back the question whether you are sure.",
      "Pack hunters and the Unburied close their ranks for the siege when they play The Three Tests by themselves. They used to lose it.",
      "The Trials tab shows what trials taught you also when a new ant or a great trial has set the levels back.",
      "Callow Cuticle and a few other lines said more than they do, or said it badly. They are put right."
    ] },
  { version: "0.7.2.0", name: "A colony for the ant you are",
    changes: [
      "The workers and buildings of a colony now follow the ant who founded it. Ten ways of life, one for each branch of the family tree. Common ants and the six old ants live as they always did.",
      "Pack hunters have no foragers and no diggers, the Joined are their own nest, the dead of the Unburied dig, and light, water and wind ants do not dig at all.",
      "Workers and buildings are called by what they do there, in Everyday and in Legacy. The Ants tab says how she lives, and some of them take orders.",
      "A colony that stands now keeps its diggers, its rooms and its names until its next landing."
    ] },
  { version: "0.7.1.0", name: "Trials for the ant you are",
    changes: [
      "Three kinds of trial. The core ones are for every line. From tier 2 on there is one made for the kind of ant you have become, eight in all, each with a way of playing of its own. At tier 4 the first great trial opens.",
      "A great trial sets back every level your line has cleared in the others, and the food they paid. What the trials taught you stays. It pays studies that survive a matriline, adaptations that survive the crossing, and a trait left to later lines.",
      "Auto trial: levels you have cleared before play themselves. " + AUTO.base + " minutes of a trial pass in about " + AUTO.seconds + " seconds, and more minutes come with the achievement Trials cleared. It opens with the first new matriline.",
      "Every goal was set again. The first clear of a level takes about 10 minutes on the first and about 30 on the fifth, however much your line has learned, and no goal falls from one level to the next. A level you cleared before never asks for more than it did then.",
      "Endless Siege counts attacks on the nest and nothing else. A column or a region lost used to end it. It asks for 8 to 16 attacks, one a minute, and says what is at home, what is out and what comes next.",
      "The Repletes can no longer be cleared in a second by the food of one won fight.",
      "Trial cards say less, and the egg window keeps one height while eggs hatch.",
      "On the map: before a column leaves it says what stays at the nest, and when none can leave it says why."
    ] },
  { version: "0.7.0.0", name: "The family tree",
    changes: [
      "A matriline is a step in a tree now. Your line starts as the Primordial ant, and each new matriline offers only the ants who can follow the one you are. 67 ants are open, in six tiers. Tiers 7 to 10 come later.",
      "Two sides to choose between at the second step: ants as they really are, or ants of a fantasy world who take the form of light, fire, water, stone, wood and bone.",
      "Every ant gives your line a trait, 29 in all. Given again it grows, and from level 3 on most of them do one thing more. The card says what it is now and what it would be.",
      "The six ants you know keep their own rule and their trials. You meet them along the tree. A finished one leaves a level of her trait to every later line.",
      "A matriline asks for 120 Royal Jelly since the last one, of which one flight counts for 30 at most. From the second ant on it also asks for one flight by hand at the size of her tier.",
      "The Matriline tab is one page: who she is, what she can become, what the line carries, and the adaptations.",
      "Settings, Names: show the everyday name large, or the legacy one. The other stands beside it in small.",
      "The Library has a page for every ant you were offered, and her story once your line has been her.",
      "The Supercolony opens with two finished ants, or with the fourth matriline."
    ] },
  { version: "0.6.1.3", name: "Time to read",
    changes: [
      "The page stands still while eggs are laid fast. The little ant's hints and the protein switch keep their place, and a hint stands for at least eight seconds.",
      "The messages in the corner take turns, and each stands long enough to be read. The News page here keeps the last 40.",
      "The strip over the page during a trial has a bar that fills towards the goal.",
      "A trial says what raised its goal and by how much, like your levels in Drought.",
      "A line in the brood says what sets the pace of laying: the queen, the brood, the nest or food.",
      "A page left open notices a new version and offers to load it. In the background it loads it by itself."
    ] },
  { version: "0.6.1.2", name: "Fair fights",
    changes: [
      "A young colony is no longer in hiding. After every flight, trial and matriline it gathered half its food until it could lay a soldier. Now nothing finds it before 256 ants, and it has one full wait to raise its first soldiers.",
      "What wanders onto held ground comes in its usual forms. One in three was a Great one, which few armies could hold against.",
      "Honeypot ants can afford an army. A soldier cost more than their jars hold, and the nest stayed in hiding for hours.",
      "A column fights, wins and loses with the ants it took along. Two columns used to count each other's strength, and a lost one took ants who had stayed at home.",
      "One lost attack on the nest takes at most half of the fighters, and soldiers who come to help a region turn back from a fight they cannot win.",
      "Time away: a column is back as soon as it would be with the page open, so attacks no longer come while half the army is out.",
      "The strength of the next attack counts what the ground you hold draws after it, up to half as much again. It always did in the fight, but not in the number shown.",
      "What happened while you were away is told in the corner and leaves by itself. The window closes after a minute nobody touches it.",
      "A new colony is no longer told of regions, bosses and maps of the colony before it."
    ] },
  { version: "0.6.1.1", name: "A player's notes",
    changes: [
      "On the Dig tab the name of a building you can put up for the first time is green, and red when it stands in a poor spot. A word next to the name says the same.",
      "The details panel no longer lies over the numbers at the top, and there is no white past the ends of the page.",
      "The Matriline and Trials tabs say what clearing trials does for the next matriline.",
      "The menu stays readable under the mouse."
    ] },
  { version: "0.6.1.0", name: "In good order",
    changes: [
      "Builders' Instinct builds in the order you pick on the Dig tab: what the colony is short of, the cheapest first, or new buildings first. The line under it says what comes next. The order stays through every reset and works while you are away.",
      "It raises every building now. The royal chamber, the brood room and the working faces were left out as long as nothing pressed on them, even at next to no price.",
      "Buildings take a third to a half of the height they did, the shaft and the entrance stand above them, and the unique buildings your trials have not opened yet fold into one line.",
      "The Combat tab says over every part what comes next and what the army does. Its Overview lists what runs by itself, what is yours to decide, and the last eight fights with the reason each went as it did.",
      "What the ground adds to food and to the brood was counted twice. It counts once, and each level gives twice as much, so a colony earns about what it did and the figures on the cards are true."
    ] },
  { version: "0.6.0.1", name: "Room on the phone",
    changes: [
      "On a phone the numbers at the top shrink to one row while you scroll, the menu takes two rows, and one notice shows at a time, just over the menu. Held sideways, or on a small tablet, the tab and the colony stand side by side.",
      "Every ant's text has the whole width of the list on a narrow screen, and buttons and boxes are large enough for a finger.",
      "The season strip says when the entrance is still closed after winter, with a button to open it.",
      "In the Hills the colony cuts the room it is short of by itself and keeps the last three spaces for galleries. Automatic flights there took hours, and take minutes now.",
      "The four ways of living are closer to each other: Miners and Herders start faster, Miners lead less in an old line, and what is not the way's own pays half instead of two fifths.",
      "The Royal Lineage lasts a flight or two longer: 61 jelly for all of it instead of 46, with Standing Orders cheaper than before.",
      "A save code from another game is refused. One of them was taken for a colony and replaced yours.",
      "Old texts said that workers cannot fight without Combat adaptations. Every ant fights; the adaptations make them better at it."
    ] },
  { version: "0.6.0.0", name: "Ways to live",
    changes: [
      "Every flight has a colony score: Size, Strength and Stores, times the winged queens and the Danger. The Nuptial tab writes it out line by line and keeps the last ten flights.",
      "It replaces the old pay, where waiting for more won raids always paid most. First flights pay about what they did.",
      "With the lineage complete the score pays three kinds of Royal Jelly: Brood, Battle and Store Jelly. Each buys its own lines of the royal table, and plain jelly still buys any.",
      "The last brood, from the second colony on: end the growth, let the brood hatch, and put the food into more winged queens or into the store.",
      "Danger, from the royal table on: one number for the next colony, from 0 up. Every level makes all enemies 1.4 times as strong and pays 10% more, and some levels change a rule. Win three attacks in a row and fly to open the next. It takes the place of the four raid settings.",
      "Ways of living, from the second colony on: Gatherers, Miners, Hunters or Herders, picked for one colony at its landing. Each has a rule of its own.",
      "Automatic flights, for 40 Brood Jelly: set how many winged queens to hatch, and the colony flies when they are ready, also while you are away. A flight by itself pays its jelly and does not count as a flight.",
      "An attack that breaks into the nest takes a quarter of the food and a winged queen. Never while the page is closed.",
      "A new game begins with diggers in the shares of Standing Orders. If yours has none, about 15% works well."
    ] },
  { version: "0.5.0.1", name: "Paid for new ants",
    changes: [
      "A nest that stands through a new matriline pays Royal Jelly only for ants it raised after it, and it flies once those are enough. Three large nests used to buy the whole lineage back within two minutes.",
      "A daughter sent out by such a nest takes her share of that count along.",
      "A page left open in the background keeps working and saves what it did. Closed from there, it used to lose all that time.",
      "Coming back after hours away could freeze the page. It no longer does.",
      "A Honeypot colony lays while you are away as much as on an open page. It used to lay a sixth."
    ] },
  { version: "0.5.0.0", name: "Winter",
    changes: [
      "The year turns once a colony has soldiers. Six minutes of autumn fill a winter store by themselves, and you can have half of all other food put by too. Then come ten minutes of winter, five the first time.",
      "In winter nothing roams and nothing attacks. March on sleeping creatures and walk onto empty ground, which pays food at the thaw. The colony stays on what it could hold in spring and walks home from the rest.",
      "Or close the entrance: everyone mines and digs, and the store lasts twice as long.",
      "A colony whose store runs out sleeps until the thaw. No ant dies of it, however long you were away.",
      "Winter differs by land: a frozen river that rises after the thaw, a longer one with split rock in the hills, and fields no plough crosses.",
      "The hills start with 15 spaces in the rock, and levels that need no new space go up by themselves.",
      "Eggs keep getting dearer in a nest of over 2,000 ants. That used to stop at 4,500, and a finished line outgrew everything.",
      "The Carpenter ant's Nitrogen Loop feeds the brood at last. It left every larva hungry."
    ] },
  { version: "0.4.9.0", name: "Orders for the night",
    changes: [
      "A Plans tab, from 1 m of shaft. Write down which buildings to raise, what to study, which way to take at the next forks and what to do with the places below. The colony follows it whether you watch or not, and pays from a store of its own.",
      "Twelve studies, one at a time. They take food at the start and then time, which passes while you are away. A new matriline and the crossing start them again.",
      "Door ants close the entrance when a fight at the nest or right next to it is lost, and open it again on your terms.",
      "Time away now counts as much as an open page nobody touches. It used to bring about half."
    ] },
  { version: "0.4.8.0", name: "Resets by tier",
    changes: [
      "Resets go by tier. A flight or a trial ends only the colony you are playing. A matriline also ends Royal Jelly and the lineage. The crossing ends the whole supercolony and pays kin scent.",
      "When the lineage is complete, Royal Jelly buys levels at the royal table.",
      "Builders' Instinct builds and raises rooms. One level of the right trial keeps an automation through every reset."
    ] },
  { version: "0.4.7.0", name: "A metre each way",
    changes: [
      "The army now takes all the ground round the nest, thirty regions a metre each way, before anything further out. Once every region is held at the same moment the Territory opens, and it stays open.",
      "Held ground is guarded by the guard chamber. All its soldiers come wherever something walks in, so raising the chamber keeps more ground.",
      "A whole circle no longer folds away into a harder one. It stays yours, creatures come at it over the edge of the map, and it still counts for your line for good.",
      "Distances on the map are true now. The Territory reaches thirty metres each way, and the Doorstep in the middle of it is drawn at its real size.",
      "A few ants sent to walk onto empty ground turn back if a creature got there first. They used to fight it, and lose a fifth of the nest."
    ] },
  { version: "0.4.6.0", name: "A nest of many rooms",
    changes: [
      "Seven more buildings: a scent hall, an aphid barn, a larder, a granary, a midden, a training yard and a masons' yard. Each asks for another kind of spot. The midden wants the garden beside it, the training yard the guard chamber, and the masons a piece of stone.",
      "Nine unique buildings, one for each trial of the colony. Clearing the trial once opens it. It has two or three parts of its own to raise, and every further level of the trial lets them go three levels higher.",
      "Two new kinds of ant. Herders milk the aphids in the barn, open entrance or not. Gardeners weed the beds, and a garden fully tended pays half as much again.",
      "What buildings give to their surroundings was made smaller for each level, because there are more of them.",
      "Eggs cost more in a nest of over 2,000 ants. Room held large nests back before; with levels it no longer does.",
      "A line that has flown once builds at a quarter of the price, so a second colony does not wait for room as long as the first did.",
      "The goals of the trials were set again for all of this.",
      "A colony that keeps its food in its own bodies no longer empties its jars into every building by itself."
    ] },
  { version: "0.4.5.0", name: "Born different",
    changes: [
      "Every kind of ant can hatch mutants now, not only foragers. They have a window of their own on the Ants tab and are not counted with their kind.",
      "A mutant is born with a trait out of a pool, and only from what the colony has unlocked: food, hatching, building, mining, marches, battle. Playing unlocks more of it, and three trials do.",
      "They grow by levels, and at level ten protein raises them a rank: Rare, Unique, Legendary, Mythic. Each rank teaches one more trait.",
      "Soldier mutants are heroes. They start at Unique, learn only from battles and by their part in them, and are wounded rather than lost.",
      "Your Big Foragers kept their names, and their years became levels. After a nuptial flight every mutant's trait is worth three times as much. A Big Forager's own gathering grows fifteen times then; it used to be twenty-five."
    ] },
  { version: "0.4.4.0", name: "One of each",
    changes: [
      "There is one of each building now, and it grows by levels. Every level costs twice the last. Three levels double the room for ants, eggs, laying or mining, and the building gets a new name.",
      "Food goes into the nest first: buildings are a real price again and ants are cheaper. Early on, the next level of the gallery is what you save for.",
      "Excavators make every building cheaper. They no longer hold room themselves, and a full nest no longer lays them by itself.",
      "Nurses make every egg faster and cheaper. The brood room says how many develop at once.",
      "The guard chamber has posts. Soldiers who live there take no room in the gallery and fight half as hard again at the gate.",
      "A colony that keeps its food in its own bodies pays for a large building in parts.",
      "Nothing you had was taken away: a nest from before gets levels that hold at least as much as its rooms did."
    ] },
  { version: "0.4.3.0", name: "Trials that mean it",
    changes: [
      "Every trial has a real handicap and its card says it with this attempt's own numbers, and names what decides it. Nine of them used to promise a food cut that was not there.",
      "The six species trials work, and each one is offered only while the line plays that species.",
      "The Blight can be seen and cured: sick ants hatch from sick nurses, and a button at the top of the page carries them out.",
      "Goals were set again for every attempt, so none is met in a minute and none is out of reach. A line that has cleared other trials is asked for more, but no longer for more than it can raise.",
      "A goal once met stays met until you claim it. Entering, giving up and claiming each ask once more and say how many ants stay behind.",
      "The big moments are told: a trial met or lost, a species finished, the Supercolony or a map open, the Territory taken whole, a boss killed, ground lost, something old found in the shaft.",
      "A tab opens at its top.",
      "Nothing you have earned was reduced. Every trial level and every mastery you hold still counts."
    ] },
  { version: "0.4.2.0", name: "New ground",
    changes: [
      "The queen chooses where to land. There are three kinds of place: a river bank that floods, hills where every room needs space cut in the rock, and farmland under the plough.",
      "The nuptial flight needs a winged queen. The colony raises them on the Nuptial tab from 500 ants on, and each finds one of the places. Queens who found the same one start the next nest together.",
      "A big flight counts for more. Every winged queen past the third adds a species point, so a flight at 4,000 ants is worth 3.",
      "Something at the entrance. From 64 ants on, about every eleven minutes something turns up at the nest and the colony picks one of two answers. Fourteen kinds, no timers: up to three wait until you answer, and the chronicle remembers what you did.",
      "From 2 m down the shaft forks. You pick one of two ways, and each ends at a place the colony keeps: a stream, a root hall, an old nest, old workings, a cavern or a termite war.",
      "The Territory has a neighbour. One named colony lives in a region of its own out there. Once your ground reaches it, it grows, takes ground, gathers columns where you can see them and remembers being robbed.",
      "The army takes the regions round the nest by itself first and then goes further out. One box on the map turns that off.",
      "Nothing appears on ground you hold any more. Creatures still walk in, and half the army at home and your Patrollers now fight them. They also take back ground that fell.",
      "The Supercolony has a tab of its own. You choose the ground a daughter lives on and the three traits she carries, and both now count.",
      "Empty ground on the Hunt map can be walked onto, and the top bar shows the next attacker at its full strength."
    ] },
  { version: "0.4.1.0", name: "Underground",
    changes: [
      "Digging. Diggers are a caste of their own: they cut a shaft under the nest, mine food at the working faces and turn something up every 10 cm.",
      "Mining needs a place. The working faces hold 10 ants to begin with, and each Working face room doubles that. Diggers past the places wait.",
      "The queen lays at most 30 eggs a minute at first. Royal chambers and the new adaptation line The queen raise it.",
      "Rooms are the colony's buildings: galleries for ants, brood rooms for eggs, royal chambers, working faces, fungus gardens and guard chambers. The Dig tab marks the one holding the colony back.",
      "From 1 m down the colony can learn to close its entrance. Closed, nothing attacks the nest and nothing goes out; the colony lives on what it mines.",
      "Scouts range over the Doorstep and show how strong each creature is. Beyond what they reach, a creature shows grey as not scouted.",
      "The Dig tab shows the nest from the side, with its rooms and ants at work.",
      "The Library now says that every ant fights from the day it hatches; it used to claim workers fought only with adaptations."
    ] },
  { version: "0.4.0.2", name: "The trials ask more",
    changes: [
      "Trials were too easy once you had cleared a few. What a trial pays is permanent and stacks — every mastery makes the next trial simpler — so the rewards were being earned for less and less work.",
      "The ask now rises ×1.666 a level. Level 5 asks about 7.7× what level 1 does; before, the ladder was flat and every level took about the same 45 minutes.",
      "The ask also scales with the masteries you already hold, at ^0.59, so a line that has cleared everything no longer walks straight through whatever is left.",
      "Measured on Drought: a first run goes from about 224 to 343 minutes for all five levels. A player holding every other mastery used to clear it 83× faster than a first run — that is now 1.4× faster.",
      "Nothing you have earned was reduced. Every mastery pays exactly what it did; only what a trial asks has moved.",
      "Sterile is exempt from the per-level rise, because the number of adaptations it lets you keep already falls hard with each attempt."
    ] },
  { version: "0.4.0.0", name: "The ground fights back",
    changes: [
      "The Hunt was paying nothing at all. A column in the field fought with the soldiers who had stayed home, so committing your whole army fought at no strength — the map has never once added to what a colony gathers. It does now.",
      "Garrisons. Post a Phragmotic Guard on ground you hold and that cell answers its own door; leave it bare and the whole army is dragged out to the frontier. Posting them roughly quintuples the ground a colony can keep.",
      "Every circle has residents — five to ten creatures already standing on it when it opens — and until they are dead, empty ground cannot be occupied. Breaking them is what opens the map.",
      "Holding ground costs what it is worth. The more of a circle you occupy, the harder something coming for it fights: barely anything at a few cells, five times as hard with the whole circle held.",
      "War Parties, bought with protein: a second, third and fourth column in the field at once. The shares add up, so what is away cannot defend the nest.",
      "The brood is a nursery rather than a queue. An egg, then a larva, then a pupa — and only the larva eats, drawing its protein continuously instead of paying once when it was laid. A larva that goes hungry develops slowly rather than not at all.",
      "Big foragers have names. They were always the only individuals in the colony and they were shown as a number.",
      "The colony keeps a chronicle of what it remembers — a daughter named, the founding generation spent, a first kill, a nest that did not hold. It is under Settings.",
      "Six new trials, one for each species, each taking away the thing that species is: the garden, the second queen, the endosymbiont, the column, the jars, the captures.",
      "Trials ask more of a colony that has grown. A trial level used to fall in about two minutes once you were mastered; it now costs around twenty.",
      "The Supercolony. Once two species are finished, a daughter can walk out to ground you hold and found a nest of her own — carrying exactly three of this nest's traits, and no more. Both keep running.",
      "Three new achievement tracks for the map, seven new library entries, and a new bonus at level 25 that brings creatures to the board sooner.",
      "Instincts have moved to the Upgrades tab, beside Colony and Combat — they are bought and they are permanent, which makes them upgrades."
    ] },
  { version: "0.3.1.1", name: "Every trophy does something",
    changes: [
      "All forty-nine trophies now give a real bonus, and each one matches what you took it from. An antlion teaches you to hold ground. A chimpanzee teaches technique, so your eggs cost less. A pangolin teaches armour. A rove beetle teaches how brood care gets fooled.",
      "Every grade of a trophy gives a DIFFERENT bonus, not more of the same one. The Aardvark Claw gives you room at grade 1, protein at 2, fighting strength at 3 and cheaper brood at 4 — and at grade 4 you have all four.",
      "Deeper, rarer things give more. A Phorid Fly is worth a fraction of a percent; an Ancient of something from the deep ground is worth fifteen.",
      "A band multiplies everything its trophies give, and it climbs as you fill the band rather than waiting until the last one.",
      "Combat, the Hunt and your trophy wall no longer vanish when you take a nuptial flight. A line that has flown does not forget there is ground out there."
    ] },

  { version: "0.3.1.0", name: "The ground is made of somewhere",
    changes: [
      "Every cell on the map is a place now, not just a square. Foraging ground, an aphid pasture you can milk, a seed bed, a carrion field, an old midden, a stony ridge, deep loam, a warm seep — and holding one pays what that ground is actually good for. A midden makes your eggs cheaper. A ridge makes your soldiers fight harder. Carrion pays protein.",
      "Every circle is rolled fresh, so the ground beyond is never the ground behind, and which cell to take is a decision as well as how far out it is.",
      "An upgrade you have finished buying now tells you what it is doing for you, instead of going blank and saying 'fully bought'. It compares your colony against the same colony without that line.",
      "Fixed: the inspector printed a line of code instead of a trophy's name, and a long price could crush an upgrade's title into one word per line and overlap it."
    ] },

  { version: "0.3.0.0", name: "The Hunt",
    changes: [
      "There is ground around the nest now, and a map of it under Combat. Thirty cells in five rings, with things walking inward across them. Ground you hold makes your foragers bring back more \u2014 which is the first time an army has ever paid for itself.",
      "Held ground counts as the nest, so anything that walks into it is a fight where it stands. The further out your frontier, the more of it there is to defend.",
      "You send the army out yourself, one expedition at a time \u2014 and whoever you send cannot defend the nest while they are gone. Push out to grow, or hold back to survive.",
      "Clear all thirty cells and the whole circle becomes part of your nest for ever. A new thirty opens outside it, harder. There is no last ring.",
      "Forty-nine creatures instead of twenty-one, and each can turn up Starveling, Great, Gravid or Ancient \u2014 245 things that can come through the door. An Ancient hits three and a half times as hard as a Starveling and is worth remembering.",
      "Fifty trophies to take, five grades deep, on their own page. Beating something always gives you its trophy; beating a bigger one upgrades it; and killing enough of anything upgrades it eventually, so bad luck can slow you down but never stop you. The weakest creatures only ever give the lowest trophy, so the good ones are out in the deep ground.",
      "Trophies make you fight harder, hunt better, and hold ground for more. Finishing a whole band pays on top of that."
    ] },

  { version: "0.2.6.0", name: "Three new trials, and rewards that finally pay",
    changes: [
      "Three new trials, and these ones are asked of every matriline. The Blight: a fungus spreads through the colony, an infected ant gathers nothing, and carrying her out is the only cure \u2014 so exiling, which you have probably never once used, becomes the whole loop. Clearing it means every ant you lose anywhere, to anything, you lose fewer of.",
      "The Slave-Maker: no worker caste can be laid at all, only soldiers, and every worker in the nest is one you captured. Clearing it means a won raid brings brood home in every colony afterwards.",
      "The Repletes: food cannot be banked above what your living ants can physically hold, and each attempt gives them less room. Clearing it means the colony keeps working for longer while you are away.",
      "Five things you had bought were doing nothing. Deep Chambers, Deeper Chambers, Wide Brood, Quick Larvae and the Leafcutter\u0027s Gongylidia all paid in room or in protein \u2014 and a colony is almost never short of either. Each still does what it did, and now also makes eggs cheaper, which is what a colony really is short of.",
      "The Army ant flies at 700 ants instead of 1,000. Her column has a hard ceiling no other species has, so being asked for the same headcount meant filling three quarters of everything she could ever hold. She earns less per flight for it.",
      "Destroying eggs takes a number now. There is an \u0027at most\u0027 box, so you can trim ten off the front of a batch instead of losing all four hundred."
    ] },

  { version: "0.2.5.0", name: "Three species that were doing nothing",
    changes: [
      "Fire ant, Carpenter ant and Honeypot ant each spent three of their four adaptations on room \u2014 a bigger nest, deeper galleries, a fuller store \u2014 and a colony is almost never short of room. Their whole branch was worth nothing at all. Each of those adaptations still does what it did, and now also makes eggs cheaper, which is the thing a colony really is short of.",
      "Leafcutter was being played wrong by her own automation. The caste shares start where they suit an ordinary colony, and she wants far more nurses than that \u2014 the garden is what feeds her and nurses are what widen it. Committing to her now sets them for her. She reaches about two and a half times as far in an hour.",
      "The founders\u0027 chambers no longer let you buy slots for founders who are about to die. The card says how long they have left, and stops offering once there is no time to use them. If you have cleared the Nanitic Line they never die, and it never warns.",
      "Achievement tracks asked for whole numbers of whole things again \u2014 28 big foragers rather than 27.899, 57 upgrades rather than 56.869. Nobody loses a tier they had.",
      "The Upgrades tab was doing about eight times the work of any other tab, every frame, to redraw numbers that had not changed \u2014 and about thirteen times that again if you had it sorted by price. Sorting by price should feel like a different tab now.",
      "The readouts along the top stopped being rewritten sixty times a second whether or not anything moved."
    ] },

  { version: "0.2.4.0", name: "An assistant, and dots that say how many",
    changes: [
      "A small ant stands in the queen's panel and names the next thing worth doing — through the opening, and then for the rest of the game. Where that thing is one safe click she offers to make it: strip a wing, lay an egg, rally, buy the best adaptation you can afford, dig out when the nest is full.",
      "She never acts on her own and never offers anything you cannot take back. Exiling, destroying eggs, taking the flight and beginning a matriline all stay yours — and so does shedding her wings, which is the click the game opens on. There is a switch for her in Settings.",
      "The dots on the tabs say how many. Adaptations you can afford, entries you have not read, instincts you can buy — the number now sits inside the dot rather than being thrown away.",
      "The Achievements page says how many points you have to spend on instincts, from any of its pages rather than only from the Instincts one.",
      "The milestone line under the queen goes all the way up now: the Royal Lineage, then the Matriline, then the species you are playing and how far off finishing her, then how many of the six are banked. It used to stop at a thousand ants.",
      "Pressing a category in the library does something again — it had been showing the same page whichever one you pressed.",
      "Headings have room above them, everywhere. And the Achievements tab stopped redrawing four hundred things a frame that had not changed, which is what made buying an instinct feel like it stuck."
    ] },

  { version: "0.2.3.0", name: "The first playtest of the Matriline",
    changes: [
      "A matriline reset was quietly taking achievement tiers back \u2014 25 of them on a line with thirty flights and a lot of jelly behind it. It never should have, and it does not now. Nothing you had earned is gone.",
      "Retained Royalty keeps your royal jelly instead of 43 of it. What resets is only the figure the next matriline is gated on, which was the same number doing two jobs.",
      "The flights you took before the Matriline existed now count towards it. Thirty of them paid four Haplotype; they pay forty-three.",
      "The brood chamber can be opened at any size, and a queue you have laid can be reordered rather than only destroyed \u2014 pick a batch and move it to the front. A thousand foragers no longer bury the nurses behind them.",
      "An opening guide, one instruction at a time, which retires itself once soldiers unlock. It answers where nanitics come from, which was the first thing everybody asked.",
      "The library is a page per category rather than one long scroll, and its dot clears whichever page you are on.",
      "Harder raid settings are worth choosing: Unchecked, Hunted and Relentless now strip \u00d71.5, \u00d72.5 and \u00d74 the spoils. A bigger thing through the door is a bigger thing to render.",
      "Each species has one name instead of two. Fire ant, not Solenopsis and Fire ant \u2014 the Latin is in the flavour where it belongs.",
      "Hide owned is Hide maxed, which is what it does. The panel no longer sits over the brood by default. Tracks and Instincts carry a dot when something is waiting on them."
    ] },

  { version: "0.2.2.0", name: "What happened while you were away",
    changes: [
      "Coming back after a while now opens a report: how long the colony worked, what it gathered and rendered, how many hatched, how the nest grew, and what it fought. The clock sweeps the whole absence rather than dropping the numbers on you at once.",
      "It tells you what the offline cap cost. Away for thirty hours against an eight-hour cap means twenty-two hours the colony did not work \u2014 the old line said \u201cwhile you were away \u2014 8h\u201d and never mentioned the rest. Crop Reserve and Full Crop are both named as the things that lengthen it.",
      "It says what the colony is short of now, and if she went to ground while you were gone it says that instead.",
      "Absences under five minutes still get the one-line note, and the whole thing has a switch in Settings under Colony rules."
    ] },

  { version: "0.2.1.0", name: "What the line keeps",
    changes: [
      "A trial mastery is earned once and kept by every line. Clearing a trial unlocks its bonus and nothing else, so becoming a new species never costs you the food, the strength or the room the matriline had already learned \u2014 it only starts the ladders again.",
      "Every species has its own tab of adaptations, bought with Haplotype and held for good. Four each, and they pay only while that species is the one being played, so no two species\u2019 buffs ever pile up together.",
      "Achievement tiers finally buy something. The Instincts page spends them on eight permanent traits \u2014 population cap, brood chambers, hatch speed, fighting strength, protein, offline time, and a crop of food that survives every reset. Spending never lowers your level, and nothing there is ever lost.",
      "Atta can widen her garden by teaching her nurses to chew; Solenopsis can seat a third queen; Camponotus can cut into the heartwood; Eciton can bivouac; Myrmecocystus can render what will not fit rather than lose it; Polyergus can take the diggers as well as the workers."
    ] },

  { version: "0.2.0.0", name: "The Matriline",
    changes: [
      "A second prestige layer. Once the Royal Lineage is complete and the line has gathered enough Royal Jelly in all, the queen can begin a matriline \u2014 and every trial level the line has ever mastered cuts the jelly it asks for, so clearing trials is the fast road there and never the only one.",
      "Beginning a matriline clears everything layer one gave you: the jelly, every adaptation, all of it. What survives is what the matriline tree has bought the right to inherit, and its first purchases are the ones that carry your automation through.",
      "The line commits to one of six real species for the whole run. Atta the leafcutter, Solenopsis the fire ant, Camponotus the carpenter, Eciton the army ant, Myrmecocystus the honeypot, and Polyergus the amazon.",
      "Each species has two halves. The active half rewrites a mechanic and runs only while you are playing it; the passive half pays at full strength for ever once the species is finished, whichever line you play next. No matriline is wasted and no choice is regretted.",
      "Atta does not eat what she carries. Foragers bring leaves, only the fungus garden turns leaves into food, and nurses are what widen the garden \u2014 so for the first time the thing the colony is short of is not food.",
      "Polyergus lays nothing but soldiers. Every worker in her nest is brood taken from a raid she won, so the only way that colony grows is by winning.",
      "Eciton has no nest at all. The column holds what it holds, something finds you two and a half times as often, and a raid you win is a raid you took something from.",
      "Solenopsis lays from several queens at once; Camponotus recycles nitrogen and cuts her chambers from wood; Myrmecocystus keeps her whole store in the bodies of living ants, so growing the nest is the only way to save.",
      "Trial clears are recorded per species now. Playing as Atta re-earns the ladders as Atta, and everything cleared before this belongs to the common line \u2014 the first run is common ants, and it always was.",
      "Finishing a species takes twenty points: two for a trial level cleared as it, one for a nuptial flight as it, four for each of its first two adaptations."
    ] },

  { version: "0.1.8.0", name: "Trials you can actually reach, and a colony that says what it is short of",
    changes: [
      "The trials no longer have a secret order. Deep Cisterns doubles all food per level, and three trials are measured in food — so five levels of Drought made Sealed Nest and the Nanitic Line clear in half a minute, while a colony that had not cleared Drought could not clear either of them at all. A food-measured target now rises with the food masteries you hold, so every trial asks what this colony manages under its own debuff.",
      "Sealed Nest and the Nanitic Line were both unreachable on a first attempt and are now a real ladder. Sealed Nest runs about 2, 4, 12, 38 and 36 minutes across its five attempts; the Nanitic Line stays the short one.",
      "Excavators no longer dig past a cap they cannot raise. Inside Sealed Nest the dig-out rule never closed behind itself, so a colony could hold 1,631 ants in a nest built for 30 — and Standing Orders spent the whole trial laying diggers that widened nothing.",
      "Nest Memory does not run inside Sterile. It spent the whole allowance on whatever was cheapest, which was worth nothing an hour later, and no adaptation level can be given back. Which few you hold is the trial.",
      "Under the brood, the colony now says what is actually holding it back — chambers, food, or a full nest. An upgrade aimed anywhere else is a multiplier on a fraction, and buys almost nothing.",
      "An adaptation level that cannot pay says so. Pushed past its designed rungs, the founders' food line was costing millions of protein to move the colony's rate by three parts in a million, because four founders cannot matter against twenty thousand foragers.",
      "Relentless lives up to its name. A colony that had mastered the trials had never once lost a raid on the hardest setting; the attacker now sees half again as much of what Hardened Line taught you, and a mastered nest is broken into now and then.",
      "Sterile's card said its reward was “nothing else”. It is the only mastery that raises the max level of every adaptation line there is."
    ] },

  { version: "0.1.7.0", name: "Every trial playable, and a library",
    changes: [
      "All six trials are open. Sealed Nest, Barren Brood, Sterile and the Nanitic Line join Drought and the Endless Siege, and each still gives back exactly the thing it took away.",
      "Sealed Nest — excavators widen nothing and the nest is smaller with every attempt. It asks for a food rate rather than a headcount, because a colony that is not allowed to grow cannot be asked to grow. Clearing it doubles the population cap for good.",
      "Barren Brood — nurses add no chambers at all, and the ones you have run colder each attempt, so growth is bound by time instead of by food. Clearing it doubles the brood for good.",
      "Sterile — the colony may hold only ten bought adaptation levels at once, then seven, four, two, and none at all on the last attempt. Clearing it raises the max level of every upgrade line and makes every level you buy a quarter stronger.",
      "The Nanitic Line — every egg hatches as a founder, whatever caste you chose, and the more founders there are the faster the whole generation fades. Nothing dies of old age in it; the line burns out instead, so the trial is finding how much one colony can gather before it does. The first clear stops the founders dying of old age in every colony afterwards.",
      "Living Larder and Borrowed Time buy brood chambers now instead of a longer life, because the Nanitic Line hands the lifespan over for nothing.",
      "The nest is attacked by something rather than by a number. Twenty-one named attackers, from the phorid fly to the elder wyrm, each drawn from the band its strength falls in.",
      "How hard raids are is yours to choose. Sheltered, Unchecked, Hunted and Relentless, on the Combat tab once the siege has been cleared once — a colony that has mastered the trials outguns the next attacker several hundred times over, and this is the dial for that.",
      "A Library tab. Every term the game uses, written up in plain words — castes, resources, combat, the lineage, the trials. Entries appear as the colony meets them and fill out once it has actually done them.",
      "Laying thousands of eggs no longer freezes the tab. A colony that could afford a hundred thousand eggs was doing a hundred thousand sums every frame just to label the Lay max button.",
      "The instinct to shed now strips the wings as well. It only ever shed them before, which left four wings to click by hand every time you founded a colony.",
      "You can choose how many eggs a batch lays. Type a number beside the Lay buttons — 250, or 2k — instead of clicking ×10 over and over.",
      "Numbers run to 10^63, and Settings offers scientific notation outright rather than handing it over when the suffixes run out.",
      "The food-reserve row no longer squeezes itself into three lines with half the panel empty beside it."
    ] },

  { version: "0.1.6.0", name: "The achievement rework",
    changes: [
      "No achievement track ever finishes. Past its designed rungs a ladder keeps going, with each further rung a little harder than the last, so nothing ends up as a full bar paying nothing.",
      "There is no level cap. Each level costs more than the one before it, so the climb slows itself instead of stopping.",
      "A deep tier is worth more than a shallow one. The first rung of a track pays the least and the last pays the most.",
      "Six new tracks: soldiers trained, Phragmotic Guards raised, your deepest single adaptation, matriline age, ants exiled and eggs destroyed.",
      "Ladder steps now follow how fast each thing actually grows, so food rungs are far apart and big forager rungs are close together."
    ] },

  { version: "0.1.5.0", name: "Soldier ranks, and the second trial",
    changes: [
      "Soldiers have grades. Major, Supermajor and the Phragmotic Guard, whose head is a living door. Every grade fights harder and hunts worse, so an army of nothing but Guards brings home no protein.",
      "Surviving a raid promotes some of the rank and file into Majors for free. Everything above that is trained with protein in the new Units menu, and some of them do not survive the training.",
      "Endless Siege, the second trial. Attacks from 16 ants, one every ninety seconds, and a single defeat ends the run. Clearing it once opens the Units menu.",
      "Winning a raid now costs soldiers, scaled by how close the fight was.",
      "The twenty-nine adaptations became twelve lines with levels. Clearing a trial raises the max level of every line it pays into.",
      "Food and protein can be traded in the rendering pit, at what the colony currently earns."
    ] },

  { version: "0.1.4.0", name: "Trials that end, and an interface that fits",
    changes: [
      "Drought stops at five levels and is then mastered, rather than grinding on forever.",
      "Everything you own on the Achievements tab keeps paying inside a trial, including the bonus for big foragers.",
      "The queen, brood and details panel moved into their own column, so a tab starts at the top of the page instead of halfway down it.",
      "Press E to read the details panel at full size."
    ] },

  { version: "0.1.3.0", name: "The Trials",
    changes: [
      "The last Royal Lineage adaptation opens a tab. A trial founds a colony under conditions that should kill it.",
      "The lineage's automation comes with you; its strength does not."
    ] },

  { version: "0.1.2.0", name: "The founding generation",
    changes: [
      "The queen's four wings survive the shed. Strip them one at a time for food — they are the only food that exists before the first workers emerge.",
      "Nanitics start at six times a forager and fade as the queen's flight muscle runs out. They hatch at double speed and each one tends a brood chamber."
    ] },

  { version: "0.1.1.0", name: "Automation, and a colony that can recover",
    changes: [
      "Four Royal Lineage adaptations sell automation: buying adaptations, laying eggs, holding a caste balance, and keeping a food reserve back.",
      "A colony with no soldiers goes to ground instead of being ground down. Nothing attacks, and foraging halves until an army stands again.",
      "A Formulas panel in Settings shows how every rate is built, with live numbers."
    ] },

  { version: "0.1.0.0", name: "The Nuptial Flight",
    changes: [
      "At a thousand ants the queen takes flight and a daughter founds the next colony.",
      "Royal Jelly buys the Royal Lineage, which survives every flight."
    ] },

  { version: "0.0.4.0", name: "Raids, soldiers and protein",
    changes: [
      "A monster attacks on a timer. Soldiers fight from birth; every other caste fights a little, and the Combat adaptations make them fight harder.",
      "Protein feeds the brood so eggs develop twice as fast, and buys its own branch of adaptations."
    ] },

  { version: "0.0.3.0", name: "Nurses, brood slots and the Big Forager",
    changes: [
      "Only a few eggs develop at once and the rest queue. Nurses widen that, which is what makes them worth raising.",
      "Big Foragers hatch by chance from ordinary forager eggs and grow stronger the longer they live."
    ] },

  { version: "0.0.1.0", name: "The founding phase",
    changes: [
      "A mated queen who has already landed. Shedding her wings frees a finite pool of reserves, and those buy her first eggs.",
      "The first four workers emerge as nanitics whatever caste you chose."
    ] }
];

export function latestVersion() {
  return UPDATES.length ? UPDATES[0].version : "";
}

// true when something has shipped that this player has not looked at
export function updatesUnread(game) {
  return ((game.seen && game.seen.updates) || "") !== latestVersion();
}
