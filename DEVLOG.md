# Devlog

Every release, newest first. Versions are `epoch.layer.feature.fix`:

- **epoch** — stays `0` until the game leaves beta. **1.0.0.0** is the release
  where every system in the game is finished, documented and balanced. It used
  to mean "the last planned prestige layer ships"; the game is open-ended now,
  with layers shipping until they stop being worth building, so that definition
  would never have fired. See `ROADMAP.md`.
- **layer** — which prestige layer the work belongs to. `0` is the founding
  game before any prestige existed, `1` is the Nuptial Flight and everything
  built on it, and the Matriline will be `2`.
- **feature** — a new system or feature inside that layer.
- **fix** — corrections, balance and interface work.

---

## 0.9.0.0 — preview, January 2027

The early game (0.7.4.0), the trials at a glance (0.7.5.0) and the sisters (0.8.0.0) were
built side by side on 0.7.3.0 and are joined here, on the branch `preview/next-joined`.

**Decided by hand.** The room a building gives its workers is added before the Joined's links
are measured, so both rules hold. The test saves of the sisters are 130 to 132, because 120 to
123 were taken. Everything else joined by itself or was a list with two new lines.

**Where the three meet.** A daughter never follows the first colony's order. A Honeypot, an
Overgrown, a Sleeper and a Joined daughter were each run for an hour: 68,000 to 154,000 ants,
none far ahead of the others. A trial always asks by the ant of the line, also in the nest of
another ant.

**Pace.** A grown line of Argentine ants has about 10% more ants after a hundred minutes than
with the sisters alone (6 maps), one of driver ants the same (4 maps). It comes from the room
in the buildings. First flights are as in 0.7.4.0.

## 0.8.0.0 — preview, January 2027

Teiton chose from five pictures (next-five/supercolony): "1 A + B (trial gives 1 extra
colony an it's first level, second level unlocks something, bonus incerase for next two,
and extra ant at lvl 5, 2 A and C. mix what's after tier 10 needs rework, so do up to that
point." So the crossing and the kin scent are as they were.

**Places** (js/sisters.js). Tiers 7 to 10 give one daughter each. The great trial of tier 7
pays by `SEVEN_PAYS`: 1 a place, 2 the order Fly, 3 and 4 a quarter more of what sisters
bring, 5 a place. The trial and the ants of tiers 7 to 10 are not in the game yet, so
nobody reaches this by playing before they are. What level 2 unlocks, and that level 5 is a
nest, is Claude's reading.

**Sisters of other kinds.** A daughter is founded as an ant the line has been (`seat.kind`)
and lives like her. She brings the nest being played strength, protein, food, brood or room
by her way of life, at the full figure when she is as large, and a level of her own trait.
Measured before (DEVLOG numbers are in the project's folder): three plain daughters left the
nest being played no larger after an hour.

**Orders.** Grow, Send food, Stand by, Fly. Every one but Grow costs her something: a third
of her food, or her size when she flies. A flight by herself pays half and counts for no
evolution, or four sisters would have paid four times what the player's own nest does.

**A matriline** makes the nest being played the new ant and leaves the others what they were.
They used to become the new species too.

**Cost.** In the open page a nest beside the played one runs once a second, one of them a
frame, and no longer sixty times a second. A time away with daughters is worked through in
pieces with its progress shown, and takes the sisters in steps twice as long as the nest you
play (36 to 24 s of computing for eight hours with five sisters, one of them flying; 4 s
alone; 0.7.3.0 took 19 s for the same five nests without orders).

**Measured**, one hour beside the same nest alone, two maps, three ants: four sisters with
mixed orders food x1.3 to 2.1, strength x1.8 to 3.0, ants x1.03 to 1.21. Four who fly
pay 2,900 to 3,500 Royal Jelly an hour between them, the nest you play 1,600 to 1,900.

## 0.7.5.0 — preview, January 2027

Teiton, from pictures of three ways for each point: "1 B, is finest. 2 A, it should match
others. so fair play is closer. 3 C, maybe need more look 4. new ones look fine. maybe keep
number on green?"

**Trials** are a list with one open at a time. The cards held 1,487 words for eleven
trials; the list holds about a tenth of that and keeps the rest under "All the details".

**Honeypot ants** had 330,000 ants after an hour of a grown line, the middle of the others
77,000. Their eggs stopped getting dearer at 4,500 ants, because an egg dearer than the jars
can hold is never laid. Now they get dearer as for everyone and an egg costs at most 80% of
what the jars hold: 80,000 after an hour, 264,000 after three (others 145,000 to 295,000).
The Broken Jars asks for 10, 20, 37, 50 and 50% less, and takes as long as it did.

**Overgrown, Sleepers and Joined** say what the nest grows: food +15%, eggs 50% faster, or
twice the strength at the nest. Food wins in a grown line in peace. Room is level with it for
ten minutes, clears Barren Brood 13 to 15% sooner and is worse after that. Strength holds more
ground in a weak line (18 regions against 13) and loses fewer attacks at danger 10. Room
stops at 1.5 times ants and eggs, or at 4 under the second order; it stood at 600 times.

**The Library** opens on what is new since the last look.

## 0.7.4.0 — preview, January 2027

Teiton, choosing from six pictures: "1B looks better, but digging tab before diggers?? maybe
first diggeeeer unlocks, then dig tab, and after few buildings build, then excavators?? 3 A is
better, 2 mix c and B, cheaper gallery, rooms hold ants equal to their level or an fixed size
per building [...] early game."

**The first colony opens one thing at a time** (js/firsthour.js). Seven things came together at
16 ants and seven more at 256. Now: Diggers at 16, the Dig tab with the first of them (24 ants
at the latest, before the bare nest's 30 are full), working faces 32, scent hall 45, nurses 64,
brood room 80, Excavators once three different buildings stand (100 at the latest), royal
chamber 110, instincts 130, aphid barn 150, soldiers 225, attacks and the map 256 as before,
guard chamber 285, scouts 330, larder 400, granary 620, Plans at 1.2 m. Played calmly, at most
two things now come within half a minute. The order holds for the first colony of a new save
only; one already under way, every flight, trial and way of living keep the old gates.

**Room** (js/buildings.js, every figure in one place). Each level of a building has room for
three to five ants who work there; the first galleries cost less and the price is the old one
from level 13 on. Alone each took the first flight from 39 to 35 minutes, so both are at about
half strength and come to 36 together.

**Before the first attack** she says how many soldiers are missing and lays them, in her usual
line. The pacing table has moved with the room (test/pacing.mjs).

## 0.7.3.0 — preview, January 2027

Teiton: "now, I want all game parts to unlock by progress. if you look at ants,
achievements, most things are unlocked. in setting add hide not reached content(better
wording might be needed). which hdies what's not reached. [...] guide should mention when
progressing, like at what much ants, new ant unlocks."

**js/reveal.js** knows what the line has met, what of the rest is shown and what opens
next. It only reads the gates: no unlock, price or rate has changed. What is met stays
met (`seen.met`), through flights, trials, matrilines and crossings. A save from before
takes stock in silence, from the records it keeps anyway.

**The setting** is Settings > Colony rules > "Hide what is not reached yet", on by default.
The name, the default and the rule that the next one of each kind stays in sight are Claude's.

**The guide** has a line that always stands, "Next at 64 ants: Nurses, who make every egg
develop faster. 23 to go.", in the words of the ant being played, and says for 15 seconds
what has just opened, with a button that goes there. The milestone table of ui.js is gone:
the line is built from the gates, so it cannot fall behind them.

## 0.7.2.2 — preview, January 2027

After the full test Teiton asked for these three difficulties to be adjusted. The
figures are Claude's, measured with the simulated player on eight maps.

**The Three Tests, for packs.** The last test asked every line for five times the food
its ants could hold when it began. A pack comes out of the siege with two to three times
the ants of anybody else, so five times was out of reach in 90 minutes. Packs are asked
for three (`holdBy`). The other half of it was laying: two in three of a pack are
soldiers, and the price of the next one passes what the nest can hold, so the colony
stops growing. The card says to lay every kind, and the trial played by itself does.
Laying every kind it takes 23 to 44 minutes; with the usual shares 27 to 64 on five maps
and still more than 90 on three.

**Nanitic Line, level 1:** 350K to 490K. 4.3 to 6.5 minutes became 6.1 to 11.0. At 1.5
times two maps in eight left no room to spare, at twice the goal three in eight could not do it at all.

**The Repletes, level 1:** 150K to 350K, and the goal rises a little slower with what the
line learned (power 0.63 to 0.59), so level 2 never asks less. 5.3 to 7.8 minutes became
7.3 to 12.4, and 3.6 to 4.5 became 4.9 to 7.3 for a line that knows three other trials.

## 0.7.2.1 — preview, January 2027

Teiton asked for a full test of the game. What was played, what it measured and the
changes that wait for his word are in the project's full-test/REPORT.md. Only faults are
repaired here: no goal, price or rule is different.

**Hints that stopped.** The laying step went after the first of five eggs, the gallery
step showed once, and between 24 and 256 ants nothing was said at all. A player who did
nothing but follow the hints stood at 24 to 38 ants for good. Each step stands until it
is done now, the gallery comes back whenever the nest is full, and the assistant points
from the first gallery on: that player has 302 ants after 45 minutes and a flight ready
after about 70. The box keeps its place for a minute after its last word.

**The Three Tests played by themselves.** `autoPlay` gave no order to a colony that takes
orders, so a pack stood in the open through the siege and lost it again and again. It
closes ranks for that stage and only for it.

**Small ones.** Erasing asks for a second click that is not the same double click; another
card takes back the matriline question; the Trials header keeps the masteries when no
level is left; four wrong or odd lines of text.

## 0.7.2.0 — preview, January 2027

Teiton asked for buildings, workers and trials that match the ant a line has become:
fighting ants that do not dig, a forager called a light collector. The plan with its
sources is COLONY.md in the project folder. The ten rules, the names and every figure
are Claude's.

**A colony lives like its founder.** `js/lives.js`, one rule for each branch of the
tree, in `game.life`. The Primordial ant hunts and fights with every worker; lone
hunters get better with age; pack hunters have only their army and the carriers of what
it kills; trail makers keep a trail warm; keepers tell their herd to breed, give milk or
be eaten; elementals have an hour and say what it feeds; round the Overgrown and the
Sleepers the nest grows by itself; the Joined are the nest; the dead of the Unburied
dig. Common ants and the six old ants live as before, and so does every colony that
stands now, until its next landing.

**Nothing may be stuck.** Whatever opened with depth opens with size where nobody
digs (`reach`). An adaptation that asks for a caste she has not got asks for the one who
does the work. Captives of the Slave-Maker hold the nest together among the Joined.

**Names.** Workers and buildings in Everyday and Legacy, through words.js. The ids, the
places and the pictures stay, and each row still begins with the job.

**Measured** against 0.7.1.0, same seeds: an hour with the whole lineage gives 0.93 to
1.26 of the ants, the first flight comes within four minutes of where it was. Trials take
0.7 to 1.5 of the time they took; Sealed Nest asks four of the groups for less.

**Wrong, and repaired.** An Army ant went on laying diggers and excavators who had
nothing to do.

**After a second look.** The trial of the Joined took 88 minutes at level 1 and takes
about 11: goals of 150 to 325 chains, and the auto trial raises foragers before it
evens the shares. The Unburied choose between Stay, Dig and Guard, each best at
something else; before, two of three orders gave the same. What raises mining gives the
Joined room, where it gave nothing. Test saves 111 to 113 add water, stone and wind.
Every group was read on five pages at two widths: sentences that had a worker dig
where nobody does, "the huntress bring", "A ember carrier", names cut off in the brood
list, and a winter strip that flickered between two lengths.

---

## 0.7.1.0 — preview, January 2027

Teiton asked for trials that fit the ant a line has become, big trials at the big
tiers that reset the lower ones, and something like Synergism's auto challenge, where
a known trial plays itself in seconds. The plan and every table are TRIALS.md in the
project folder. Which trials there are, their rules, names, goals and pay are Claude's.

**Trials by ant.** `js/anttrials.js`: eight, one for each way of life in the tree, a
level more with each tier. None is offered to an ant whose own rule forbids it.

**The Three Tests**, at tier 4: Drought, Endless Siege and The Repletes with one
colony. Entering it sets back the line's levels in all other trials and the food they
paid. Masteries, achievements and automations stay. It pays what passes through a
reset: studies, the Matriline's adaptations, a trait.

**Auto trial.** `js/autotrial.js`. The trial is played in a colony of its own that is
swapped into `game` for a slice of work at a time, so the colony on the page runs on
and is the one that is saved. 5 minutes of it, and one more for every step of the
achievement Trials cleared. Measured against a food bonus on known levels and against
minutes by tier: 5 minutes clear 28 to 32 of 48 known levels, the bonus adds 2 to 3,
16 minutes clear 42 to 43.

**Every goal set again**, by simulated players: about 10 minutes for the first clear of
level 1 and about 30 for level 5 on an empty line, 12 to 40 for level 5 on the
strongest one. Before, a strong line cleared most of them in 2 to 9 minutes, and the
Nanitic Line got easier with every level. A level played again never asks for more
than it did.

**Wrong, and repaired.** Endless Siege ended with a lost column or region and counted
fights that were not at the nest. The Repletes could be cleared in a second by the food
of one won fight, which nobody could have held. Sealed Nest did not hold the Army ant:
her column kept its own size and cleared the fourth level in a minute. The egg window
changed its height with every egg that hatched. Sending a column said nothing when none
could leave.

---

## 0.7.0.0 — preview, January 2027

Teiton asked for a matriline that branches: a line starts as the Primordial ant and
each matriline is a step to one of the ants who can follow her, on the side of real
ants or of a fantasy world, with a trait at every step that later steps raise. The
plan is MATRILINE.md in the project folder. This is its steps 1 to 3: the page, the
27 real ants and the 40 fantasy ants of tiers 1 to 6. Tiers 7 to 10 wait for the
trials. Every ant, link, trait and number is Claude's.

**The tree.** `js/tree.js` holds all 109 ants; `LAST_TIER` and `FANTASY_OPEN` say what
is open. Nobody picks from a list of everything: the tab shows who she is, the two to
six ants that can follow her, and what each would give, from what to what.

**29 traits.** `js/traits.js`. Six are the passives the finished ants paid before. Each
counts for one source or one job, and no trait multiplies all food. From level 3 on a
trait does one thing more. In Step and Wide Halls did next to nothing as a number
alone, so In Step also makes a rally longer and Wide Halls makes buildings cheaper.

**The old six** keep their rule, their trials and the twenty points. A finished one
leaves a level of her trait to every later line, as her passive did, and a new line may
begin as her. A save in the middle of one gets the usual way to her.

**The step.** 120 Royal Jelly since the last matriline, 30 at most from one flight, and
from the second ant on one flight by hand at the size of her tier. It pays 10 Haplotype
more than staying.

**Two names.** Every ant, trait, adaptation and word of the layer has an everyday and a
legacy (scientific) name. Settings picks which is large. Until a player picks, all old
names stand as they were.

**Measured**, simulated players, 8 maps. An hour with the whole lineage: 62 lines of the
496 had on average 7% more ants and 5% more colony score than a colony without a line;
the best 18% and 13%. No line was best on more than 2 maps, no single trait on more
than 4. The lines of stone give next to nothing in growth, because their traits
defend. At Danger 5 Solenopsin was best on all 8 maps, so it grows less now and Scythe
Jaws and Thick Walls count one size more: 5 of 8. Six careers from an empty save, each
matriline taken at once: the first after 77 to 121 minutes, tier 6 after about 6 hours.

---

## 0.6.1.3 — 1 January 2027

Notes from a second player, passed on by Teiton. No rule, price, goal or rate
changed. Every number here is Claude's.

**The page jumped while eggs were laid.** Three things over or in the brood came
and went. The assistant's box offered to lay an egg whenever one could be paid for,
which with automatic laying is one frame before each egg: up to 33 times a minute in
the Endless Siege and 18 in the Nanitic Line, a box of about 100 px each time. The
protein switch showed only while there was protein, and larvae eat the first drops as
they come: up to 24 times a minute in the Sterile trial. The page that is scrolled
down follows the change (scroll anchoring), so there the middle column moved. Now
she does not offer what an automation does, what she says stands at least 8 s, and
the box keeps its place for a minute (`said`, ui.js). Her button does the step it
names, or nothing (`doAssistantStep(id)`). Protein once had is always shown.

**News.** A new message replaced the one that stood, and one that waited behind it
its whole time was dropped unread. They take turns now: 4 s and one more for every 15
letters when another waits, otherwise 20 s, 12 on the compact screen. Only time on
screen counts, and none with the pointer on it. `game.moments.past` keeps the last 40
for the News page of the Library.

The away report is told once: closing its window takes its line out of the corner too.
In the corner alone it leaves after 18 s on the compact screen and 30 on a PC.

**The trial's strip** has a bar. What is told of an attempt goes when the next one
begins at once.

**An open page** never looked for a new version, so the strip that 0.6.1.2 took away
stood on for whoever had the page open. It asks every 15 minutes: in the background it
saves and reloads, in front it says so with a button.

**What raised a goal** (`goalRaisedBy`, challenges.js) comes from the same parts as
the goal, and is left out where another rule sets it.

**What sets the pace of laying** (`layLimit`, game.js) is sampled where the brood is
topped up, over ten seconds. Automatic laying reaches the queen's rate: 65 eggs where
she can lay 64. At first that is one a second, and later food is the limit.

---

## 0.6.1.2 — 31 December 2026

Teiton: "combat system need through checking after, few hours afk, top strong
opppnets, matriline restart affection, closing of afk notice after some time, and
other parts neededd trrhough testing". Faults, figures and the simulations are in
the project's combat-check folder. Every number here is Claude's.

**A young nest is not in hiding.** `raidsUnlocked` is true from the first ant once a
line has flown, and soldiers open at 256, so `inHiding` halved the food of every
colony after a flight, a trial or a matriline until its first soldier. `nestFound`
(raids.js) is the new gate for attacks, hiding and visitors that bring a fight; the
map and the trophies stay open as before. From 256 ants a nest has one full wait
between attacks before it goes to ground for want of a soldier. A second colony has
256 ants after 7.6 minutes instead of 12.3. The trials are quicker too, so the first
goal of the Blight went from 350 to 400: without a cure it has to fall.

**Strays come by the weights.** `residentFor` drew every form its ring allows evenly,
while `BAND_MEAN` assumes `MODIFIER_WEIGHTS`. That stays for the creatures a circle
opens with; what wanders in later goes by the weights. Regions lost in four hours by
a second colony left alone: 50 of 133 fights, now 21 of 118.

**Honeypot.** `JARS` (ants.js): a soldier costs at most 0.7 of what the jars hold
while the army is a twelfth of the nest. The egg passed the jars at 3 soldiers in a
hundred, the army stood at 0.55 to 0.9 of the attacker, and one colony hid for 179 of
240 minutes. She grows faster for it: 58,000 to 86,000 ants after four hours against
42,000 to 71,000.

**Columns.** Each fights with its own share (`resolveRaid` got `share`; it read all
that was out), and wins and losses are counted on those who went. A lost column took
its toll of the whole nest. A column does not leave for a fight it wins only while
the creature sleeps, if the thaw comes first.

**Losses.** `ARMY_LOSS` 0.5: one defeat takes at most half of each kind of fighter.
A fifth of the nest is more than the whole army. The legion that comes to a region it
cannot save loses nobody; the guards posted there still fall.

**Time away.** The fighting outside runs in steps of `FIGHT_STEP` 10 s however long
the step is, a column spends the rest of a step on the way home, and the clocks of
columns, retaking and the Territory keep what is over. With steps of 48 s five of 53
attacks came while the army was out and up to three were lost; with the page open none.

**Shown as it is.** `attackerPower` holds what held ground adds (`holdPressure`), so
the header, Combat and the visitors at the door say what the fight is about. The
header's fighters are those at the gate. The neighbour's columns are in the last
fights. Workers posted on held ground are inside while the entrance is closed.

**The away notice** is a moment in the corner (kind `away`, three times as long as
usual), so nothing on the page moves when it goes. The window closes after 60 s
without a touch, counted in frames, so not in a tab nobody sees.

---

**After a reset.** The corner kept telling a new colony of regions, a boss and a map
that went with the last one. Moments marked `ofColony` (moments.js) end at every
reset; `forgetColonyMoments` is called where a colony is founded.

Colonies are quicker to their flight, so 14 hours away with automatic flights hold 37
of them instead of 32, and each draws a new map. `test/autoflight.mjs` allows 0.7 s a
flight now; it allowed 20 s in all.

## 0.6.1.1 — 31 December 2026

Notes from a player, passed on by Teiton.

**The details panel over the header.** It had `z-index: 8` against the header's
5. The rule was meant for the sticky panel, but the panel is a flex item, and a
flex item keeps its z-index without being positioned. So with the panel not
following the scroll, which is the default, it slid over the header on every tab
longer than the colony's column. 3 now. The placing card had the same number as
the header and comes later in the page; 4 now.

**White past the ends of the page.** A browser paints that space in the root's
background colour. Only `body` had a background, a gradient, and that has no
colour. `html` has one now.

**Names in colour on the Dig tab.** Green and "can build" for one that is not there
yet and can be paid for (as long as "not built", so no phone row grows a line); it stays until the food falls under half the
price, so it does not blink. Red and "poor spot" or "no spot yet" by the steps the
map uses while placing (`spotGrade`, humid.js). "Fair spot" is said without a
colour. `--ready` and `--poor` clear 4.5:1 in all four themes.

**Trials before a matriline.** What a level adds to the Haplotype stood only on the
Matriline tab once it was ready. Both tabs say it now, before a level is cleared.

**The menu under the mouse** had the filled buttons' hover and could not be read.

---

## 0.6.1.0 — 30 December 2026

Teiton: "on buildings on digging, do through checking of it and fixes, some ui
fixes/adjutments needed, like after flight there's top much height on
digging/building, building automation only working for few buildings, combat
seems always auto, need more details on that, or at least more organized", and
"on building automation maybe add common types like upgrade cheapest first, build
new type building first, or kind of".

**The height after a flight.** The first flight brought nine locked unique
buildings of a card each, 1,014 px on a phone, under building cards of 160 to
200 px. Locked ones fold into one line, a card is 56 to 90 px, and the shaft and
the entrance moved above the list. Right after a first flight: 2,859 px, now
1,289. Heights held for the last colony go when its clock starts over.

**What automation left out.** `autoRooms` raised the brood room, the royal
chamber and the faces only while they were the limit. A colony short of food
never fills its brood, so a second colony stood 30 minutes with a queen in a bare
hole at a price of 0 seconds of food. They follow now below 2 seconds, the faces
below 1 while there is no digger.

**Orders** (`js/builders.js`). need, cheap, fresh. The last two put 40% of all
food by in `dig.put` for one level at a time and pay out of it alone, so the
length of a tick changes nothing. "Even levels" was built and dropped: a finished
lineage scored 17 after 30 minutes against about 200 with any other. Fresh first
saved for a unique building at 160 ants and stood still, so a new building dearer
than 60 seconds of food waits. test/build-orders.mjs.

**The ground paid twice.** `boost()` counted the map's food and hatching, and
digFoodMult and digHatchMult counted them again: a garden that said +21% paid
46%. Once now, with gallery, brood room and garden at twice the points a
level, so the pace stays.

**Combat** (`js/combatui.js`, `js/fights.js`). Nothing changed in how the army
acts. It always acted by itself from the moment combat opens, and only the map
had the switch. The Overview says what it does, from `pushState` and `nextRetake`,
the functions it acts by, and keeps the last eight fights with the reason.

---

## 0.6.0.1 — 30 December 2026

**The check.** Every tab and map at eight screen sizes, and the game played by
hand at phone and PC size: 28 faults, none of them a crash or a lost save. The
worst were on a phone held sideways, where header and menu took 66% of the
height, and between 760 and 1000 px, where neither screen style applied. The
compact style now goes up to 1000 px and has two columns from 700 px on.

**A save from another game replaced the colony.** Loading a save asked only
whether it had ants in it, and a Synergism save has. Every ant must be a number
now.

**Hills cut what binds.** By itself a colony there started nothing but
galleries, because the rock was the player's to divide. With nobody looking it
stood still: an automatic flight took 152 minutes there against 13 elsewhere.
Now it cuts brood, royal and workings when it is short of them and leaves three
spaces for galleries: 10 minutes.

**Ways of living, new numbers.** Measured over four lands and three maps at 20,
30 and 45 minutes, by score. With five trials cleared Miners were best in 17 of
24 colonies; now Miners 13, Herders 9, Gatherers 7, Hunters 5, no way 2 of 36.
In a second colony Miners and Herders stood at half to nine tenths of a colony
without a way until minute 30, and no way was best in 6 of 24; now Hunters 12,
Miners 9, Gatherers 8, Herders 4, no way 3 of 36. Each land has its own best
way: hills Miners, farmland Herders and Gatherers. The species were measured
too and left alone: after an hour their scores are level.

**The lineage costs 61 jelly, not 46.** Four simulated lines bought it out in two
to four flights before and in three or four now: a small change. Standing
Orders went down from 6 to 5: a line that owned Brood Instinct without it laid
one caste only, and a third colony took 45 minutes instead of 9 where nobody
noticed.

---

## 0.6.0.0 — 30 December 2026

**A flight is scored on three things.** Size, Strength and Stores, times the
winged queens and the Danger. The old pay grew 5% for each won raid without an
end, so the longest run always paid most: whole games of four hours paid best
with a flight every two hours. Now 20 to 30 minutes do, and first flights pay
about what they did. The three results pay Brood, Battle and Store Jelly.

**Danger replaces the four raid settings.** One number for a colony's life. The
old hardest setting more than doubled the colony, because stronger enemies left
more food; now what they leave is counted as at level 0. The best level is
neither the lowest nor the highest: about 5 for a line that has just finished
its lineage, 6 to 7 after five trials, about 20 for a mastered one.

**Ways of living.** Four of them, each a rule and not a rate. Over 6 maps and
four lands no way is best on two thirds for a second colony or a finished
lineage. For a line with trials Miners are close to it.

**Automatic flights need hatched queens.** The colony raises the number it was
told and flies when they are ready. A night of eight hours brings about 450 jelly
an hour where a player at the same line makes about 550 and more with Danger.

**Tried and dropped:** new names for everything. Teiton: "keep legacy names, it's
cool looking name".

## 0.5.0.1 — 28 December 2026 (preview, not released)

**Nests that stand through a matriline are paid only for ants raised after it.**
They used to fly at once: three nests of 27,000 to 40,000 ants paid 1,600 to
2,400 jelly each and bought the lineage back in two minutes. Each now carries
`since`, the ants raised and raids won in the new line, and a flight, its winged
queens and its jelly read that. Lineage back after 12 to 13 minutes over three
seeds, against 15 to 16 for a line with no nest standing.

**Automatic laying while away.** Teiton: "auto lay eggs should work in offline
too". It does wherever Brood Instinct is owned: away and an open page nobody
touches end within the spread between seeds. What was lost was a page left in the
background: it gets no frames, but the save timer went on stamping the time, so
closing it there threw all of it away. The timer now plays what was missed first.

**Two faults in time away, found by comparing it with an open page.** Coming back
could freeze the page for good: the search for how many eggs the food pays for
never ended when a step asked for, say, 83.2 of them (since 0.4.9.0). And a
Honeypot colony, which holds only a little food, lost all but one storeful of
every step: 17% of the eggs and 41% of the ants of an open page after two hours.
What does not fit now waits for the rest of the step and pays for eggs: about 10
to 20% more ants than an open page nobody touches.

## 0.5.0.0 — 26 December 2026 (preview, not released)

**Seven branches in one game: humid rooms, trials, ant kinds, the combat map,
resets by tier, idle plans and winter.** What each does is in CLAUDE.md; this is
what the merge itself measured and changed.

**Late growth was six times the live game's.** A finished lineage had 220,000
ants after four hours against 37,000. No single feature did it: buildings that
pay a percentage (gardens, galleries in dry spots, ground, scent) multiply one
another, and each doubling of food buys another level of all of them. Taking one
away changed little (buildings at full price -35% after two hours, Big Foragers
at x3 instead of x15 -10%). What did work was the price of eggs in a large nest,
which used to stop rising at 4,500 ants.

| full lineage, no marching, 2 seeds | 1 h | 2 h | 4 h |
|---|---|---|---|
| live | 16K | 26K | 37K |
| merged, price held at 4,500 ants | 25K | 68K | 220K |
| merged, no upper end | 16K | 27K | 45K |

With five trials cleared 191K after 3 h against 155K; before, 2.3M.

**The hills were unplayable** (12K ants after 3 h against 48K elsewhere): levels
take a space for every storey and there were five. 15 now, and Builders'
Instinct raises what needs no new space: 41K.

**Winter on farmland** no longer stands out. It kept its winter ground and other
lands did not; now every colony keeps what it could hold in spring. Winter costs
or gives no land more than about 7%.

**The Nitrogen Loop starved the brood it was meant to feed**: a larva that costs
no protein was never marked as fed. Wrong in the live game as well.

**The Slave-Maker** takes a share of the whole colony home from every won fight,
and the map gives four times as many fights: 115,000 ants in two hours against
35,000 in other lines. Captures shrink with the size of the nest now, 49,000.

Known and not fixed: a first colony shrinks by about a third in a night away,
because it lays nothing by itself yet and its ground costs it its soldiers.

---

## 0.4.0.2 — 3 September 2026

**The trials ask more, and a veteran no longer walks through them.**

A trial's reward is permanent and every mastery makes the next trial easier, so
the rewards were being earned for progressively less work. Measured, a colony
holding every other mastery cleared Drought level 5 in **0.6 minutes against
46.3 on a first run — 83x faster** across the whole ladder.

**Two dials, both on what a trial ASKS. Nothing a trial pays was touched**, which
is the older rule: a mastery is earned and taking it back is the wrong lever.

**`LEVEL_STEP` is 1.666** — the ask rises by that much a level, so the fifth rung
asks 7.7x the first. The ladder was flat before, and the reason is worth
recording: the x2 food mastery a level pays almost exactly cancelled the x0.36
drought, so levels 1 to 5 measured 44.5, 42.5, 46.7, 44.6 and 46.3 minutes. It
is 40.3 / 53.4 / 70.0 / 87.3 / 92.1 now.

**`MASTERY_POWER` is 0.59**, applied to the masteries that make each kind of
target easy — cap and brood for a headcount or a bank, food for a rate or a run
total. It is exactly 1 on a line that has cleared nothing, so a first run faces
the numbers this file already records and no constant needed recalibrating.

Measured against a **fully kitted veteran** — every trial mastered, every
adaptation line bought out to its raised maximum, the whole matriline tree, the
best species of the six, achievement level 33:

| | first run | veteran |
|---|---|---|
| Drought L1 | 40.3m | 12.3m (3.3x faster) |
| Drought L3 | 70.0m | 50.7m (1.4x faster) |
| Drought L5 | 92.1m | 95.2m (parity) |
| **all five** | **343m** | **242m — 1.42x faster** |

**How the veteran is defined decides the answer.** A first attempt measured a
veteran holding masteries but no bought upgrades and no matriline tree, and read
1.0x — the veteran looked *slower*. Buying the lines is worth about 95 minutes
at level 5 on its own. Any figure quoted for a veteran has to say what they were
holding.

**Sterile declares `ramp: 1`** and opts out of the per-level rise. Its debuff is
the number of adaptation levels it will let you hold — 10, 7, 4, 2, then none —
which already ramps savagely; multiplying the ask on top made level 2
unclearable on a first run. It reads 52.9 / 38.3 / 30.3m now.

**One implementation fault worth recording.** The first build multiplied the two
new terms on top of the existing `colonyScale`, which reads the line's peak food
rate — itself a product of every mastery. Three multiplications instead of two,
and every trial went unclearable past level 3 on a first run and at every level
on a veteran. The mastery term REPLACES that older term rather than joining it.

### Known too easy, and deliberately not changed

Sealed Nest, the Nanitic Line and the Repletes are all still trivial, and the
numbers are recorded in the constants themselves so nobody has to re-measure:
a first run reaches **5.66e4 food a second** against Sealed's ask of 400,
**3.53e5 gathered** against the Nanitic Line's 28,000, and **8.37e6 banked**
against the Repletes' 4e5.

Corrected bases were tried and reverted, because one seed is not a calibration.
The Nanitic Line proved it: it has a **ceiling by construction** — the founders
fade, so there is a maximum any colony can extract — and at level 1 across four
seeds the peak run-food is 3.36e5, 3.50e5, 3.39e5 and 3.39e5. A base of 3.5e5
therefore sits exactly on that ceiling and only one seed in four can reach it at
all. Sealed at 5e4 likewise put levels 3 and 5 out of reach on a first run.

The Repletes need something else again: banked food is bounded by the replete
store rather than by any mastery this scales on, so it is flat against the dial
whatever the base. Each of the three needs its own multi-seed sweep.

## 0.4.0.1 — 3 September 2026

**Hovering an instinct card crashed the game.**

`buildInstincts()` takes no arguments and `achievements.js` does not import the
colony, so the note closure on every instinct card referenced a `game` that was
never in scope. It threw `ReferenceError: game is not defined` on the first
mouseenter — and because the cards are built at module scope, it fired whatever
tab you were on.

**The inspector is now swept by a test.** A note is a closure, so a symbol that
is not in scope there throws only when a player points at it, and nothing in the
suite had ever fired a mouseenter. `test/hover.mjs` walks every tab and sub-tab
and hovers all 263 watched elements. It caught this one and nothing else.

**The explanations are shorter.** The instincts page opened with a six-sentence
paragraph and now reads "Instincts cost achievement points and are kept for
good", followed by the count. The achievement bonus notes are a clause each —
"Multiplies every caste at once", "Incubation is 24s divided by this" — and the
instinct card note is one line rather than three headed sections. `buildBox`
accepts a plain string as a note now, since most of them are one sentence.

**Instincts moved to the Upgrades tab**, as a fourth branch filter beside All,
Colony and Combat. They are bought and they are permanent, which makes them
upgrades; achievements read as something extra rather than as part of the game,
so a tree tucked inside them was easy to miss entirely.

**The bottleneck line is gone.** "What the colony is short of" told a player
that foragers are one source of food and that the brood caps how fast ants
arrive, both of which the screen already shows. Removed from under the brood and
from the away report; `colonyBottleneck()` stays in `game.js`, where the
assistant still reads it.

## 0.4.0.0 — 3 September 2026

**The Hunt was paying nothing at all, layer 3 exists, and the brood became a
nursery.**

**The march fought with the troops that stayed home.** `resolveRaid` computed the
defending strength for both halves of the board and read `combatPower ×
(1 - marchShare)` for both — right for a breach at the gate, exactly inverted for
a column in the field. So committing the army was what lost the fight and
committing all of it fought at zero. Measured over six hours on three seeds, the
map held **0 of 30 cells and contributed ×1.0000 to the food rate**: a policy
marching at 50% made 521 attempts, took no ground, and drove the colony from
9,257 ants to 469. Playing the map was strictly worse than ignoring it.

**Garrisons.** Post a Phragmotic Guard on ground you hold and that cell fights
its own battle; leave it bare and the whole army is dragged to the frontier.
Posting roughly **quintuples the ground a colony can keep — 7–10 of 30 against
1–2 — and leaves it larger than never playing the board at all**. Training Guards
and not posting them is the worst of the three, which is the caste rule working.
Posted equals held exactly, so the Guard supply is the dial.

**A trial level cost 2.2 minutes on a mastered colony.** Only three of nine
trials were food-measured, and a headcount was assumed bounded by the cap — it is
not, because the cap mastery is ×2 a level. Targets now scale with the line's
undebuffed peak food rate, as a fractional power per kind, which is **a 9×
increase in what a trial level costs**.

**Six species trials**, one per species, each taking away the thing that species
is: the garden, the second queen, the endosymbiont, the column, the jars, the
captures.

**The brood is a nursery.** Egg, larva, pupa, and only the larva eats — protein
moved from a lump at laying to a continuous draw across the larval stage at the
same total, so a raid now feeds the larvae already in the chamber. Being fed is a
matter of degree: well fed 12.4s, half starved 13.7s, unfed 16.5s. The stage is
derived from progress rather than stored, so no save migration was needed.

**Big foragers have names**, derived from their birth time, shown on the caste
row — the eldest and the newest, which are the two that carry information. **The
colony keeps a chronicle** of what it remembers: a daughter named, the founders
spent, a first kill, a nest that did not hold.

**War Parties.** A mastered colony outguns the weakest cell on the board by
**×643 to ×3,907** and marches 97.8% of the time and still merged no circles:
power stopped being the constraint long ago, the road did not. Three protein
levels buy a second, third and fourth column.

**Every circle has residents now**, 5–10 of them, and until they are dead empty
ground cannot be occupied — which was the wall, since a cell could only ever be
claimed by killing something standing on it and nineteen sat empty and
unclaimable. Held ground went from 8–15 to 20–23 of 30. **Holding costs what it
is worth**: defence battles scale `1 + 4 × (held/30)²`, so ×1.16 at six cells and
×5.00 with the whole circle held.

**Prestige layer 3, the Supercolony.** No reset, no currency, no tree, no
completion. A daughter is founded on ground you hold and **walks out with a tenth
of the workers**, carrying exactly three of her mother's traits — what is not
sent is never hers, which is what makes a line drift rather than accumulate. Both
nests keep running: a background nest is ticked through the real `tick()`, never
an approximation. It was affordable because 286 of 342 model functions already
took a colony as their first argument.

### Measured, and what it cost

The nursery moved the **idle** pacing row by **−4.7%** (1,000 ants at 60.8m
against 63.8m); the rallying row is unchanged at +0.3%. Continuous feeding means
an idle colony, whose protein arrives in lumps between raids, feeds more of its
brood than the old all-or-nothing check at the instant of laying allowed. The
dial is `EGG_PROTEIN_COST`, not the stage model.

### Two ladders that would have taken tiers from live saves

`TRIAL_TIER_TOP` was computed from `CHALLENGES.length`, so opening six trials
moved it 45 → 75 and shifted every rung under it. `BRANCH_TOTALS` was computed
from `definedLevelsIn()`, so adding three upgrade levels moved 29/21/8 →
32/21/11 — swept, a save holding 29 or 30 upgrades lost a tier, and one holding
8, 9 or 10 combat upgrades lost a tier. Both are literals now and both ladders
are byte-identical to the shipped ones. **Do not compute a ladder top from
anything that can grow.**

### Bugs found by measuring rather than by reading

The first nursery billed a larva on `rate × dt` while it advanced at the fed
speed, so **a fed larva outran its own bill and left the stage having paid 0.72
of 1.00** — a 28% silent discount on every protein cost in the game. The first
budded nest sat at zero ants for ever, because nothing sheds a queen's wings in a
colony nobody is watching; the fix was not automation but that budding is not a
flight. And the chronicle recorded no raids at all, because `resolveRaid()` in
`game.js` is an exported wrapper with no callers — the timer raid resolves
inline.

### The harness

`test/invariants.mjs` asserted a wall-clock `ms < 45` on one render; measured ten
times on an unchanged tree it ranges 19–57ms, so the threshold sat inside its own
noise and the suite failed intermittently under load. It is a ratio now — the
same render against a queue five hundred times smaller must cost about the same —
stable at 1.94–2.26 while the absolute figures swing 30.8–50.8ms. The hunt suite
gained coverage for several columns at once, the share arithmetic, and the
migration from the old single `march`.

### Known and not fixed

**A circle still cannot be completed.** `boardClear` needs all thirty cells held
with no monster at one instant, and a column to the rim travels 60s out and 60s
back while a creature appears every 110s — the round trip is slower than the
board refills, so the window never opens and tiers remain unreachable. The
candidate fix is that spawning slows as the circle fills.

**The Supercolony ships as a skeleton.** It founds on the first available cell
with the first three traits, and choosing the cell and the three is the actual
feature. Nests are not connected — no trails — so a specialised nest cannot feed
another, which was the argument for the layer. The network yield is unmeasured.
All of it is gated behind two finished species and inert until then.

**The new panels have no CSS.** The chronicle, the network box and the garrison
controls render unstyled.

## 0.3.1.1 — 2 September 2026

**Forty-nine trophies that each do something, and combat that survives a flight.**

Every creature now gives its own trophy — the Aardvark Claw, the Termite Stick,
the Mimic Gland, the Wyrm Vertebra — and each names what the colony learns from
beating that particular thing. An antlion teaches holding ground, a chimpanzee
teaches technique, a pangolin teaches armour, a rove beetle teaches how brood
care can be fooled.

**Every grade pays a different kind.** A trophy is not a number that grows, it is
a thing that keeps opening up: the Aardvark Claw gives room at grade 1, protein
at 2, fighting strength at 3, cheaper brood at 4 — and holding it at grade 4 pays
all four at once.

**Authored character, derived magnitude.** Which kinds a creature grants is hand
written per creature; what each grade is worth comes from how deep the creature
is and how rare the grade. A Phorid Fly at grade 1 is +0.6%; a Sleeping Titan at
grade 5 is +15.4%. Nothing in between needed a constant of its own, and nothing
can drift against anything else.

The band multiplies what its members give, ramping as it fills and reaching its
full figure when complete, so progress pays the whole way rather than only on the
last card.

Eleven kinds — food, cheaper eggs, protein, hunting, fighting strength, salvage,
capture, territory, speed, cap, brood — and the suite checks that each is
reachable, each is worth more than nothing with the wall complete, and that no
kind exists which no creature grants.

**The wall lists every grade, held or not.** An untaken trophy said only "not
taken yet", which is the one card whose value a player most needs — the wall is
a catalogue of what is out there as much as a record of what has been beaten. It
lists every grade now, filled or hollow, with what each pays and the band
multiplier already applied.

**Combat stays open once she has flown.** A flight refounds the colony at zero
ants, so the run peak dropped under 256 and Combat, the Hunt and the trophy wall
all disappeared until the new colony clawed back — hiding a board being worked
and a collection being filled. A line that has flown does not forget there is
ground out there.

## 0.3.1.0 — 2 September 2026

**The ground is made of somewhere now, and the pacing test was lying.**

**Every cell is an area.** The board was thirty identical cells, so the only
decision it offered was how far out to push. Each cell rolls terrain when the
circle is built — foraging ground, aphid pasture, seed bed, carrion field,
midden, stony ridge, deep loam, warm seep — and holding it pays what that ground
is actually good for. A midden makes eggs cheaper, a ridge is worth fighting
from, carrion pays protein. Every circle rolls fresh, so the ground beyond is
never the ground behind.

**The pacing suite was reporting noise as signal.** On one unchanged build the
same policy reaches 1,000 ants anywhere between 60.1m and 68.2m depending on the
seed — a 12.7% spread against a 10% tolerance applied to a single seed. Rolling
terrain shifted the random sequence and read as a 12% slowdown that was not
there. It averages five seeds now.

That retracts part of what 0.3.0.0 said: the rallying row's move was attributed
to variance meeting a convex loss function, and while the reasoning holds, both
figures sit inside the seed spread. A number quoted from one seeded run is not a
measurement.

**Three interface faults.** A bought upgrade went blank on the card and said only
"Fully bought" in the inspector; it now states what it is doing, measured against
the same colony without it. The inspector printed `() => m.name` for a trophy,
because `watch()` takes plain values for title and body and only `note` may be a
function. And a long cost line crushed the upgrade name to one word per line and
overlapped it, because the card head was a flex that could not wrap.

## 0.3.0.2 — 2 September 2026

**A trial was starting with a quarter of your food bank.**

Living Memory keeps a share of the food standing when the colony is refounded.
It is *"a daughter leaves with a full crop"* — written for the nuptial flight —
but the effect lived inside `refoundColony()`, and the flight, entering a trial,
abandoning one and a matriline reset all call that.

Measured on a colony holding 3.97 million food: the flight kept 991,000, which
is what it is for. **A matriline reset kept 991,000**, so committing to a new
species began with a million food and no early game at all — which is what
Teiton reported. **Entering a trial kept 991,000**, which is worse: a trial
founds a colony under conditions meant to kill it, and it was starting with the
bank intact. Every trial has been easier than the figures in the canon say.
Abandoning one kept 6.3%, because the share compounded once per refound.

Only the flight asks for it now. A trial and a matriline reset start from
nothing, which is what they are for.

Living Memory's own description still said the crop survives *"every reset — a
nuptial flight, a matriline, a trial"*, which was a lie the moment the fix
landed. It says what it does now: the crop goes with her on a flight, and a
trial and a matriline both begin with nothing.

**`resets.mjs` covers all four in one table** — what goes (ants, eggs, protein,
food), what may stay (food, on a flight, through Living Memory) and what is
banked against the line and can never be taken (merged circles, trophies).

## 0.3.0.1 — 2 September 2026

**The Hunt and the Trophies pages were blank, and the tests were green.**

Both threw `fmtFactor is not defined` on every frame. `render()` died before
either panel wrote anything, which is why the headings showed and nothing under
them did.

The reason it shipped is worse than the bug. **`tabs.mjs` clicked every sub-tab
button without first opening the tab it lives in**, so `activeTab` was whatever
had been clicked last, `render()` skipped the combat branch entirely, and
`renderHunt` and `renderTrophies` had never been executed by any test. Clicking
a sub-tab proves nothing unless its tab is on screen. Fixed, and proven by
breaking the import again and watching the suite go red.

**And every save was being migrated on every load.** `SAVE_VERSION` stayed at 8
while `SAVE_KEY` went to v9, so saves were stamped 8 and the v8-to-v9 migration
fired each time the game opened — wiping the board and every trophy. The
migrations suite tested old saves loading and never tested that a *current* save
is left alone. It does now. Its own version assertion was hard-coded to 8 and had
gone stale the moment v9 landed, so it reads the constant instead.

**Coming back says what the ground did.** Held cells before and after, circles
taken, trophies picked up — and it names it plainly when the frontier has been
pushed back. An absence is exactly when territory is most likely to be lost, and
the report was silent about it.

## 0.3.0.0 — 2 September 2026

**The Hunt: the ground around the nest, and what you keep from it.**

Combat was a side system and the arithmetic said why. The colony spends 79.4% of
its food on foragers and 15.8% on soldiers, and the soldiers bought nothing it
grows on. **Held ground multiplies foraging**, so the army is leverage on the
79.4% rather than a tax on it.

**A board of thirty cells with no edge.** Six sectors, five rings, drawn on a
canvas under Combat. Clear all thirty and the circle merges into the nest for
good, a fresh thirty open outside it, and everything in them is harder. It is
the shape the achievement ladders already have: an endless climb with a
fixed-size readout.

Held ground **is** the nest, so anything walking into it is a defence battle
where it stands. That makes expansion self-balancing: a longer frontier is more
perimeter to defend. And one march at a time, with the soldiers sent unable to
defend the nest — push out to grow, or hold back to survive.

The payoff is bounded and the bound is measured: a full board is ×1.720 and
twenty-five merged circles ×3.72, both inside the ×4.85 ceiling that Amdahl puts
on the forager share. Merged tiers pay as the square root of the count, because
tiers do not stop.

**Forty-nine creatures in five bands, times five modifier words: 245
encounters**, against twenty-one bare names. And **fifty trophies, five grades
tall**. The first kill always gives one, every kill after rolls for the grade the
creature actually wore, and a kill count raises it anyway — luck can slow a
trophy but never block one. A band caps what it can drop, so the grades are
climbed by hunting further out rather than farming what is nearest.

Trophies pay into fighting strength, protein, hunting speed and territory, which
is only safe because of the Hunt: a combat reward was inert while combat bought
nothing the colony grew on.

**Two things measurement caught.** The modifier weights added a hidden 22% to
every attacker in the game, and unevenly — the early bands got easier and the
late ones harder, because a band caps which modifiers it can carry. Each band is
normalised to a mean of exactly 1.0000 now. And a colony that never marched
filled 27 of 30 cells in an hour, which is the wall of red the design refused;
spawning stops at ten.

**Pacing.** The idle row is untouched at +0.2% and +0.6%. The rallying row moved
— 47.7 → 50.0m and 66.2 → 73.0m at 1,000 and 2,000 ants — and it moved even
though the expected attacker is exactly what it was. The loss function is convex:
winning by a wider margin gains nothing, losing costs up to a fifth of the
colony, so mean-neutral variance still costs time. It shows on the rallying row
because that colony runs closer to the edge. Deliberate, and recorded.

Save v9, migrating an existing colony to an empty board at tier zero with no
trophies: nothing granted, nothing lost.

## 0.2.6.0 — 2 September 2026

**The harness moves into the repo, and five rewards that paid nothing start
paying.**

**`node test/run.mjs` is the gate.** Twenty suites, twenty-eight seconds, plain
node with no dependencies and no build step. It used to be a scratch directory
that died with the session, so every check had to be rebuilt before it could be
re-run — and between them these suites had already caught all five of layer 2's
bugs, three population-cap bypasses, the founders'-chambers trap and two buttons
painted their own background colour. `test/` never ships: it is not in the
itch.io zip and `index.html` does not load it.

**`pacing` is the suite that matters when balance moves.** It plays the ordinary
run on a fixed seed and fails when any milestone drifts more than 10%. It
reproduces the recorded idle row exactly. Nothing in this release moved it: every
milestone is inside 1.4%, most at 0.0%.

**Three matriline trials.** The Blight, the Slave-Maker and the Repletes —
layer 2's missing length. Measured at levels 1 / 3 / 5: Blight 29.7 / 26.4 /
46.9m, Slave-Maker 73.0 / 61.0 / 55.3m, Repletes 40.9 / 31.5 / 89.0m.

Two of them were broken in ways worth recording. **The Slave-Maker was
unwinnable** — 30 ants after ninety minutes at every level — because dulosis
means no excavator can ever be laid, so nothing raised the cap. That is the
Polyergus bug again: the trial borrowed her restriction without the capture that
makes it survivable. And **the Blight was not broken at all; the measurement
was.** It read LOST at levels 3 and 5 through three retunings, because the
simulated player never exiled and exiling is the Blight's only cure. A trial
whose loop is a player action cannot be measured by a policy that never takes it.

**Five rewards that paid nothing now pay.** Measured, all eight instincts and all
six species passives moved a growth run by ×0.98–×1.00. Four of the instincts are
correctly scoped to combat, protein and the offline cap, which a one-hour
measurement cannot see; the five that claimed to grow the colony and did not now
also cheapen an egg. Deep Chambers ×1.035, Quick Larvae ×1.042, Wide Brood
×1.062, Deeper Chambers ×1.069, Gongylidia ×1.086.

**Eciton can fly on her own terms.** Her nomadic cap was 1,400 purely to clear a
1,000-ant gate. The gate is half a hard cap now, so she flies at 700 — and
earns less for it, because the payout still divides by the flat figure. The
payout function returned zero below that figure and would have paid her nothing.

**Destroying takes a count**, not only a whole batch. Open since Akami's report.

## 0.2.5.1 — 31 August 2026

**Two buttons nobody could read, in any theme.**

The assistant's **Do** button set `color: var(--accent)` on top of the base
button's `background: var(--accent)`. Accent text on an accent background:
**1.00:1**, the text exactly its own colour, in dark, light and soil alike.
Dismiss was 1.02–1.51:1 beside it. The same omission had hit the Matriline
species picker, where it blanked out the species you had just chosen.

Both wrote the second half of the game's outline-button pattern and not the
first: `.caste-choice` and `.subtabs button` set `background: transparent`
before recolouring the text, and these two never did, so they kept the filled
accent background underneath. Their `border-color` did nothing either, the base
button being `border: none`.

**A third one, found while checking the first two.** Every outline button in the
game inherited `button:hover { background: var(--accent-soft) }`, and `--dim` on
that measures **1.06:1 in dark**, 1.41 in light, 1.29 in soil — so the caste
picker and every sub-tab bar went unreadable under the pointer, which is the
moment they are being read. They hover to `--hover` now.

The rule this settles: **a control's legibility must not depend on `--accent`**,
because the accent is the one palette entry whose character changes between
themes — deep red in dark, light orange in soil — and no single text colour
reads on all three. Selection is marked by the border, which needs 3:1 rather
than 4.5:1 and clears it everywhere.

Measured after, worst of the three themes: the Do button 12.01:1, Dismiss 4.77,
the chosen species 13.26, any outline button hovered 4.87. A new suite parses the
palettes straight out of `style.css` and checks twelve control-and-state pairs
against the WCAG floors, so a palette edit that breaks a control fails instead of
shipping. Seventeen suites green.

Left alone and recorded: the filled primary button is 3.87:1 in dark. That is
every button in the game, so it is a palette decision rather than a patch.

## 0.2.5.0 — 31 August 2026

**Seven findings from reading all of it, worst first.**

**A colony is food-bound sixty minutes out of sixty.** Sampled once a minute for
an hour, `colonyBottleneck()` never said anything else — the cap, the brood and
the store never bind, because the egg curve outruns the food rate by
construction. Twelve of the twenty-four species nodes paid in exactly those
things, so they paid nothing: Fire ant's branch measured ×0.97 of her own food
rate, Carpenter's ×0.96, Honeypot's ×1.04. Fifty Haplotype for no change the
colony could feel. Each of those nodes keeps the effect it had and gains a
second, a fifth off the brood, which is the one lever that reaches the binding
constraint without being the global food multiplier the design refuses. After:
×1.37, ×1.37, ×1.84, against Eciton's ×2.47 and Amazon's ×59.9. The same finding
is waiting on the four Instincts that pay in cap, brood and hatch speed.

**Leafcutter was losing 89% of her output to a default meant for a different
animal.** The caste shares ship at the generic optimum and the automation lays to
them whatever the line committed to: 5% nurses reached 1,433 ants in an hour,
15% reaches 3,551. A species may now state her own, applied when the matriline
commits. 15% rather than her raw peak of 20%, because at 20% she stops being
garden-bound and her own branch — which buys garden — falls to ×1.03.

**The founders' chambers were still a trap.** +2 brood slots for 500 food at
minute 118, worth 0.00 at minute 121. It reads the lifespan rather than the
clock, so with Long Burning cleared it never warns at all, and otherwise it names
the deadline and greys inside the last five minutes.

**Twenty of twenty-three achievement tracks grew fractional rungs** — "next:
27.899 big foragers", "679,458.586 eggs". Fixed for levels and flights two
releases ago and nowhere else. Swept across 9,623 values: nobody loses a tier.

**The Upgrades tab cost 700µs a frame, and 1,683µs sorted by price** — against
92µs for the whole of Achievements, which is the tab that had just been made
fast. Every visible card rebuilt a probe colony and recomputed four aggregates
against it, three times over, sixty times a second, to draw a line that says
"Cap 5,000 to 5,800". Now 211µs and 124µs.

**`foodPerProtein()` was read twice per comparison** in the price sort: 613µs a
frame against 8.5µs with the rate hoisted out of the comparator.

**And the stats bar** was still writing all twelve of its values and eight hidden
flags every frame, whichever tab was open — the fault fixed everywhere else last
release, left in the one place that draws on every frame.

Sixteen suites green. The ordinary run is untouched: with no species the egg
discount is exactly 1, and a generic colony measures 3,369 ants before these
changes and 3,377 after.

## 0.2.4.0 — 30 August 2026

**An assistant, dots that say how many, and the library working again.**

**Pressing a library category did nothing.** Paginating it by category left the
render dispatch still testing `libraryTab === "terms"` — and `libraryTab` holds a
group id now, so `renderLibrary()` never ran once. The panel was there and never
updated. Mine, from the release before this one.

**The guide is a standing assistant.** It used to retire once soldiers unlocked;
it now hands over from explaining the opening to pointing at the next thing worth
doing, with a small ant standing in the box. Where that thing is one safe click
it offers to make it: strip a wing, lay an egg, rally the foragers, buy the
best-value adaptation you can afford, dig out when the nest is full. It never
acts on its own, and it never offers anything irreversible — exiling, destroying,
flying and resetting a matriline stay yours, and so does shedding her wings,
which is the one deliberate first click the game opens on. There is a switch for
it in Settings.

**The assistant stands in the queen's panel**, rather than in a bar under the
header above both columns. Everything she points at — the wings, the rally, the
milestone — is in that panel already, so she was the one thing furthest from what
she was talking about. She spans its full width, under the queen and her text.

**The milestone line covers every layer.** It ended at 1,000 ants and then said
deeper milestones were being built for the beta, which two layers later was not
true. It now names the Royal Lineage, the Matriline's jelly gate, the species
being played and how far off finishing her, and how many of the six are banked.

Also: headings had no air above them anywhere, because `.panel h2` carried no top
margin at all. The Matriline tab showed it worst with three of them, but it was
the rule rather than the tab, so the fix is on `.panel h2` and every panel gets
it — seven headings across Combat, Achievements, Nuptial, Matriline and Settings.
The sixteen that are the first thing in their container still sit flush.

**The Achievements tab was writing 440 DOM nodes a frame.**

Buying an instinct felt like it stuck, and the maths was not the reason: all 23
tracks cost 3.6µs together and `checkAchievements` 7.8µs. What was slow was the
drawing. `renderAchievements` set the className of every one of the 317 pips and
about forty text nodes on every frame, changed or not — 440 unconditional writes,
26,400 a second, each a style invalidation in a browser.

`setText`, `setClass` and `setWidth` skip a write when the value has not moved.
On a still frame the tab now writes nothing at all. The same treatment went to
the Matriline, which was the next worst at roughly 212 writes a frame across six
species cards and thirty-four tree nodes, and to the Trials, Library, Upgrades,
Units, Prestige and Brood renders.

Worth being straight about: node cannot measure this. A property write is free
here and expensive in a browser. The write count is real and the fix is the
standard one, but whether it feels better is something only playing it will say.

**The number goes inside the dot.** `.badge` was a 7px circle with no font size
and nothing to centre against, so a count written into it spilled out below the
baseline. That is an argument about sizing, not about where the number belongs:
it is a 14px flex-centred circle now, growing to a pill for a second digit and
clamped at 99+, with `:empty` falling back to the plain dot. Same footprint,
and it says how many — so Upgrades, Achievements, Prestige, Library and Matriline
now show the counts they were already computing and discarding.

**The Achievements head says what there is to spend.** The spendable figure only
appeared on the Instincts page, so from any other sub-tab there was no way to
know what you were holding.

**And a fuzz run**, which is a kind of test this game did not have: 24,000 random
actions through the real click handlers, in orders nobody would choose, with the
invariants checked every 200 steps. Nothing threw, nothing went negative or NaN,
no population passed its cap, the brood tally never drifted, the instinct pool
was never overspent, and the colony still saved and reloaded at the end.

## 0.2.3.0 — 30 August 2026

**The first playtest of the Matriline, answered.**

The rest of what Gyroth, Feliza and Human of Humanity reported. The two worst
faults are in 0.2.2.1 below; these are the ones that needed building rather than
repairing.

**The queue can be reordered.** Pick a batch in the brood window and move it to
the front of the waiting queue — never ahead of a tended egg, because those have
incubation paid into them. Measured on the reported case, a thousand foragers
laid ahead of twenty nurses: the nurses move from position 1,006 to the front,
the tally stays exact and no tended egg shifts. Destroying was the only way out
before, and it refunds nothing.

**An opening guide.** One instruction at a time, state-driven so it survives a
reload and any order things are done in, and it retires itself once soldiers
unlock. Its second step is where nanitics come from, which three separate people
asked inside their first ten minutes.

**Harder raids pay for themselves.** All four difficulties stripped the same
spoils, so the hard three were a dare with nothing on the other side — which is
why the raid economy read as not worth the protein it costs. ×1, ×1.5, ×2.5, ×4.

**The library is a page per category**, and the tab now opens with its head like
every other tab does. It opened with the sub-tab bar instead, with the head
nested a level deeper, which is why it appeared to move and change colour when
clicked.

**Every instinct card was unclickable.** `buildInstincts(onBuy)` captured the
buyer as a parameter and `buildAchievements()` runs during ui.js's module scope,
before ui.js sets it — so what every card closed over was the initial no-op. The
Instincts page shipped in 0.2.1.0 and nothing on it could be bought. Found by
being asked to explain how they are bought, which is the sort of question that is
worth answering by reading the code rather than the intent.

Also: one name per species rather than a Latin and a common one; **Hide maxed**
instead of Hide owned; the inspector no longer pinned over the brood by default;
dots on Tracks and Instincts; and Long Burning no longer implies a founder that
never fades.

## 0.2.2.1 — 30 August 2026

**The first playtest of the Matriline.**

Gyroth, Feliza and Human of Humanity played 0.2.2.0. Most of what follows is
theirs; the two worst faults were things no one could have seen without playing
a veteran save into the new layer.

**A matriline reset was taking 25 achievement tiers back.** The rule that a reset
must never cost a tier existed for the nuptial flight and was not carried up a
layer: the flights track read `prestige.flightsTaken` and the royal jelly track
read `prestige.royalJellyTotal`, and a matriline reset zeroes both. Measured on a
colony with 30 flights and 160,000 jelly, that was 8 tiers from one track and 17
from the other — which also shrinks the pool the Instincts are bought from. Both
read lifetime counters now, seeded on load so no save loses anything.

**"I don't like losing 160K royal jelly."** Retained Royalty kept a share capped
at the price of the lineage, so 160,000 became 43 for a node costing ten
Haplotype. The cap existed to stop the next matriline's gate being free — but the
gate and the wallet were the same field doing two jobs. The wallet is kept
uncapped; `royalJellyTotal`, which is what the gate measures, resets to nothing.

**"The matriline doesn't record the flights I have gained before."** It did not:
`matriline.flights` duplicated `prestige.flightsTaken`, and on a save that
predates layer 2 it started at zero. Thirty flights paid 4 Haplotype where they
should have paid 43.

**"I can't look at the egg details at 208K."** Measured at 208,006 eggs in 2,080
batches: 2,078 rows and 68ms a frame. But the rows were only half of it —
`broodCount()` is O(eggs) and `casteStock()` reaches it for every layable caste
every tick, so the tick alone cost 13.4ms at that size. The tally is counted once
and invalidated explicitly by the six places that add or remove an egg, verified
against a fresh walk 3,424 times. `pendingByCaste` 4.25 → 0.003ms,
`colonyBottleneck` 2.6 → 0.004ms, one tick 13.4 → 1.19ms. The window lists the
first 40 batches and stops walking once it has them.

**"The library dot never goes away."** `markSeen("library")` sat inside
`renderLibrary()`, which only runs on the terms sub-tab, so leaving the tab on
*What changed* never cleared it.

**"There is no way to go beyond 30."** There is — clears are per species now, so
the ceiling is 210 — but the softcap was generating fractional rungs (43.77,
73.46) on a count of whole trials, which reads as broken. Whole numbers now.

**"You don't need two names, Solenopsis and Fire ant."** Agreed. The common name
is the name; the Latin moved into the flavour line. And the header clock is
*matriline age*, because the word was doing duty as both a clock and a layer.

Also: **Hide owned** is **Hide maxed**, which is what it does, and the trials card
no longer says "All for good" of a reward that is half permanent and half not —
it says which half is which.

## 0.2.2.0 — 29 August 2026

**What happened while you were away.**

The colony kept working unwatched and the one-line note could not say the thing
that matters most: **how much of the absence actually counted**. Away for thirty
hours against an eight-hour cap is twenty-two hours the colony did not work, and
the line read "while you were away — 8h" as though that were the whole story.

The report says both figures, names what the cap cost, and names Crop Reserve and
Full Crop as the two things that lengthen it. Under it: food gathered, protein
rendered, ants hatched, the nest before and after, raids won and lost, and what
the colony is short of now — or, if she went to ground while you were gone, that
instead.

**The catch-up is not animated; the reveal is.** `load()` applies the whole
absence in one pass before any of this runs, so the colony is already in its
final state and what sweeps is the display — a clock running 0s to 8h over 1.6
seconds, eased so it rushes the middle and settles at the end, with the figures
counting up to numbers that are already true. Deferring the real ticks across
frames would let the player lay an egg halfway through the catch-up and land
somewhere the instant path never would, which is a divergence with no upside.

Measured on the real animation, driven frame by frame: 0s → 6h 0m across the
sweep, landing exactly on the true figure. A Skip button jumps to the end.

Gated at five minutes, with a switch in Settings under Colony rules — a
tab-switch should not produce a modal, and under five minutes the one-line note
still says what was gathered.

The library gained an **Offline progress** entry, which it had never had: what
the cap is, that away time runs through the same tick as everything else, and
that Crop Reserve and the Full Crop instinct both lengthen it. It expands once
the colony has actually come back to a working nest, read from a new
 counter rather than guessed from playtime.

## 0.2.1.1 — 29 August 2026

**Faster, and checked end to end.**

An optimisation pass and a full error sweep. No behaviour changed: the ordinary
run still paces at 1.2 / 3.1 / 7.1 / 22.8 / 41.4 / 60.9 / 87.9 minutes, to the
tenth of a minute, which is the whole point of the exercise.

**The effect walks are cached on `game.upgrades` identity.** They are O(lines ×
levels), and `foodPerSecond` reaches `globalFoodMultiplier` once per caste, so one
food rate was doing that walk nine times for an identical answer. The upgrades
object is replaced rather than mutated when a level is bought, so its identity is
an exact key.

Measured at 60,000 ants: `colonyBottleneck` 22.8 → 4.7µs, `foodPerSecond` 14.4 →
6.6, `combatPower` 7.7 → 4.1, one tick 57.7 → 34.9ms per thousand, and the pure
part of a render frame 0.078 → 0.027ms. The upgrade panel's previews went 0.70 →
0.29ms once the probes stopped being a fresh cache key every frame — they were
briefly 2.02ms, which is worse than no cache at all and is the more useful half of
that lesson.

**The game was never near its budget.** A frame costs well under a millisecond of
sixteen. This is headroom for the layers still to come, not a fix for anything a
player could feel, and it is worth saying so rather than implying otherwise.

**Two bugs, both found by sweeping rather than by playing.** `LIBRARY` had two
entries with the id `matriline` — the lifetime clock and the layer — so the second
shadowed the first and the discovered count was permanently one short. And
`renderMatriline` hid its reset box by reaching through `el("matDesc")
.parentElement`, which breaks silently the moment the markup nests differently.

**What was checked.** `ui.js` imported against a DOM built from the real
`index.html`, so every panel's build path actually runs: no exception, and every
element id it looks up exists. Then every tab, all six sub-tab bars and every
clickable card fired — no exception anywhere. All fifteen modules' imports
resolve. Every id table is unique and well formed. All fourteen CSS variables are
defined on `:root` and redefined in both themes. Saves from **v1 through v8** all
migrate, land on v8 and keep ticking; garbage, truncated and empty codes are
refused rather than thrown. Forty-eight hours of a mastered colony and
twenty-four of each of the six species: no NaN, no negative resource, no
population above its cap.

## 0.2.1.0 — 29 August 2026

**What the line keeps.**

Three changes, all about what survives when the matriline becomes something else.

**A mastery is earned once and kept by every line.** Reading it per species meant
food mastery fell from ×32 to ×1 the moment a line committed to a new species,
which punished the player for using the layer at all. Clearing a trial unlocks
its bonus and does nothing else; the per-species record still decides what a
species is finished on, so the ladders are still worth replaying and no longer
have to be. That also settles what the colony trials are for: a menu you take
from for the mastery this line is short of, not six ladders to grind.

**Each species has its own tab of adaptations**, four each, bought with Haplotype
and held for good, paying only while that species is playing. That is what keeps
their buffs from reading as one pile — and the species check enforcing it is
load-bearing, because Eciton and Polyergus share a capture key outright and each
one's branch had been silently buying the other's.

**Achievement tiers finally buy something.** Eight permanent instincts priced at
232 against a measured tier count of 131 at one hour and 192 at forty-eight, so a
player buys about five of eight early and finishes the set over a long game.
Spending never lowers the level: the level is computed from XP, and nothing in
`instincts.js` touches XP.

That last one exists because of a measurement. The six species passives — the
entire permanent reward of layer 2 — were worth **nothing** to a growth run: level
25 alone reaches 1,000 ants in 28.2m, level 25 with three species finished takes
30.2m, and with all six, 30.2m, identical to three. Every one of them paid into
combat, protein, salvage or the offline cap, and none touched food → eggs → ants,
which is the whole game. The rule that no reward may multiply all food was right
and I over-applied it; four of the eight instincts are scoped to cap, brood and
hatch instead.

**One crash, caught by the species sweep.** `export { foodPerProtein } from
"./raids.js"` creates no local binding, so Myrmecocystus holding Overflow threw
inside `tick()`. It fires for exactly one species holding exactly one node, which
is why nothing but a sweep would have found it.

Polyergus was trimmed twice on the way: her two new adaptations compound with
each other, and at a digger cap of 4 she reached 103,476 ants against about
24,000 for the field. At 2 she lands near twice it, which is what a species that
grows only by war should be.

## 0.2.0.0 — 29 August 2026

**The Matriline.**

The second prestige layer. The first run is common ants, exactly as it always
was; a matriline reset is where the line commits to a species and plays it out.

**The gate is the finished lineage plus a Royal Jelly total, and every trial
level the line has ever mastered cuts that total down** — 120 down to a floor of
30, three per level. Clearing trials is never forced and always worth it, which
is the shape asked for: the fast road to layer 2 rather than a wall in front of
it.

**The reset clears everything layer 1 gave the line** and hands back only what the
matriline tree has bought the right to inherit. That is what the tree's first
purchases are for; without them a second matriline replays four and a half hours
of finished content.

**Six species, each with two halves that are not the same kind of thing.** The
active half rewrites a mechanic and runs only while you are playing it; the
passive half pays at full strength for ever once the species is finished,
whichever line comes next. No matriline is wasted and no choice is regretted.
Atta farms a fungus and cannot eat what she carries; Polyergus lays nothing but
soldiers and takes her workers from raids; Eciton has no nest at all; Solenopsis
lays from several queens; Camponotus recycles nitrogen and cuts her chambers from
wood; Myrmecocystus keeps her whole store in the bodies of living ants.

**Atta is the one that answers the measurement.** On an ordinary colony a day in,
foragers carry 84.6% of all food and ten of the twelve adaptation lines move the
rate by exactly nothing — the game is one resource wide. Under Atta the garden is
the constraint and nurses are what widen it, so for the first time the thing the
colony is short of is not food. `GARDEN_YIELD` 2 and `GARDEN_PER_NURSE` 4 are
measured against the generic line: at yield 3 she peaks at ×4.73, which is a buff
rather than a rewrite; at 1.6 she peaks at ×0.24 and is never worth playing; at 2
she peaks at ×1.59 with a fifth of the colony nursing and runs ×0.01 if you play
her like a common colony. The response is that sharp because it compounds, so the
bottleneck line gained a `garden` case — without the colony saying which way the
constraint runs, the cliff is a trap rather than a puzzle.

**Trial clears are recorded per species**, so an Atta mastery pays only while the
line is Atta. Save v8 folds every existing clear under the common line, which is
exactly right. It only works because 0.1.8.0 made food-measured trial targets
scale with the food mastery held: a species starting its trials from nothing now
meets the same trial a mastered one does.

**Five bugs, all found by measuring rather than by reading.**

`refoundColony()` did not keep `game.matriline`, so the reset wiped the species
it had just committed to. Every symptom looked like a different bug — the species
would not commit, the shed was not inherited, the garden never widened, all six
species measured identically — and it was one missing line in the surviving set.

Three cap bypasses, all the same shape: an ant added outside the laying path does
not meet the cap check. Eciton's captures walked her column to 859 against a cap
of 500. Clamping them then left Polyergus unable to grow at all — 30 ants in a
nest built for 30, winning every raid — because dulosis means no excavator can
ever be laid, so a quarter of every capture is now somebody else's diggers. That
made her exponential, at **107,233 ants against about 6,600 for everyone else**,
because each captured digger raised the cap that sized the next capture; the
digger count is capped flat, so the nest grows a fixed amount per raid won and
the growth is linear in raids, which is what dulosis should be.

And the species branch nodes leaked across species. Second Queen raised the cap of
whatever line you were actually playing, and Eciton and Polyergus share the
capture key outright, so each one's branch silently bought the other's.

Also: under dulosis the soldier is priced on the forager curve, because she is not
an army raised on top of a workforce — she is the workforce, and at the soldier
price the colony reached 21 ants in an hour and then spiralled. Eciton's nomadic
cap is 1,400 rather than 500, because at 500 she could never reach the flight gate
and so could never earn anything at all.

The ordinary run is untouched to the tenth of a minute: 1.2 / 3.1 / 7.1 / 22.8 /
41.4 / 60.9 / 87.9 minutes, the same as before the layer existed.

## 0.1.8.0 — 29 August 2026

**Trials you can actually reach, and a colony that says what it is short of.**

Six things, all of them from laddering every trial under a fixed policy and then
reading the result with Amdahl's Law in hand: a multiplier on a fraction *f* of
the work is worth at most 1/(1−f) overall, however large it is.

**Drought was gating three other trials and nothing said so.** Deep Cisterns is
the one mastery with *f* = 1 — it multiplies everything — so five levels of it is
×32 on every food figure in the game, and three of the six trials are measured in
food. Measured: with nothing else cleared, Sealed Nest could not clear level 1 at
any level of play (411/s against 2,500) and the Nanitic Line could not clear level
5 (a 32,798 ceiling against a 38,000 target); with Drought mastered, both cleared
in twenty to thirty *seconds* a level. There was no window in which either was a
trial. A food-measured target now scales with the food mastery held, which makes
them mastery-neutral, and the bases were recalibrated against a colony holding
nothing: 2,500 → 400 and 38,000 → 28,000. Sealed Nest now runs 2.0 / 4.0 / 12.2 /
38.0 / 36.0 minutes.

**The excavator dig-out rule was an unbounded cap bypass inside Sealed Nest.**
She is allowed past the cap because digging raises it, so everywhere else the
exemption closes behind itself. Sealed Nest sets that gain to zero and it never
closed — 1,631 ants against a cap of 30, and `managedCaste()` digging every tick
because the nest is permanently tight, so Standing Orders spent the trial laying
diggers that widened nothing. `capPerExcavator()` is the single source now and
both sites read it. The ordinary run is untouched, to the tenth of a minute.

**Sterile was decided by whether Nest Memory was switched off.** It spent an
allowance of two on the founders' food line, worth nothing two hours in, and
nothing refunds a level. It does not run inside Sterile any more. The trial is
now a genuine decision and a hard one: a player buying by gain-per-cost *right
now* still fails levels 4 and 5, because at minute two the founders' line really
is the best buy and worthless by minute sixty. Buying only the lines that keep
paying gives 26.6 / 26.2 / 32.6 / 84.1 / 277.4 minutes.

**The colony says what is binding.** A line under the brood names it — full nest,
full chambers, or no food for the next egg. This is the practical half of
Amdahl: an upgrade aimed anywhere but the binding constraint buys almost
nothing, which is why the "+150%" forager line delivers about +44%. The
saturation figure is sampled after the automation tops the brood up and *before*
the hatch loop; read afterwards the brood is always one egg short and never
reports as bound at all.

**An adaptation level that cannot pay says so.** `nanitic_food` can be pushed to
level 12, and each extended level costs millions of protein to move the rate by
×1.000003 — four founders against twenty thousand foragers. Only caste-scoped
food lines are tested; the first attempt compared every rate and greyed out
`protein_yield`, which pays in something the food rate cannot see.

**Relentless had never lost a raid.** 5.18× margin, 119W/0L over twelve hours on a
mastered colony — a label rather than a choice. The attacker now brings half
again as much of what Hardened Line taught you: 0.95× and 112W/3L. Swept at 1.25
(no change, 119W/0L) and 1.75 (collapse, 2W/3L). It scales with how mastered the
colony is, so a nest that has only just cleared the siege still enters at 1.20×.

Also: Sterile's card called its own reward "nothing else" while being the only
mastery that raises the max level of every line there is.

## 0.1.7.1 — 28 August 2026

**Saying that four trials shipped, and laddering all six to see what happens.**

The player-facing changelog for 0.1.7.0 never mentioned the four trials it
opened. It listed the library, the brood fix and the batch field, and a player
reading it had no way to learn that Sealed Nest, Barren Brood, Sterile and the
Nanitic Line existed at all — nor the twenty-one named attackers, nor the raid
difficulty setting. It names all six trials now, a line each for what the trial
takes and what clearing it gives back. The `trial` and `mastery` library entries
went the same way: both named only Drought and the Endless Siege, and `mastery`
still claimed both rewards "double per level cleared" when Sterile pays ×1.25 and
Long Burning ×1.6. The version stays 0.1.7.0, because `UPDATES` carries feature
releases and correcting what an entry says is not one.

**Sterile's card called its own reward "nothing else".** `masteryLineText()`
lists the upgrade lines carrying a trial's mastery tag, and Sterile pays into
every line rather than into one kind of them — so nothing carries the tag, the
list came back empty, and the largest mastery in the game printed as nothing.
`cap`, `brood` and `nanitic` genuinely raise no line and still read that way.

**Then every trial was laddered 1 to 5 under one fixed policy**, driven by the
game's own automation. Three things came out of it, none of them fixed here.

Drought gates the rest and the game does not say so. Deep Cisterns is ×2 food a
level, three of the six trials are measured in food, and ×32 settles all three:
with no other trial cleared, Sealed Nest cannot clear level 1 at all (411/s
against 2,500), the Nanitic Line cannot clear level 5 (a 32,798 ceiling against a
38,000 target) and Sterile cannot clear 3, 4 or 5. With Drought mastered the same
runs clear in twenty to thirty *seconds* a level. There is no window in which
either is a trial.

The excavator dig-out rule is an unbounded cap bypass inside Sealed Nest.
Excavator eggs may exceed the cap because they dig their own chamber, which
closes behind itself everywhere else because each one raises the cap; Sealed Nest
sets that gain to zero, so it never closes — 1,631 ants against a cap of 30. And
`managedCaste()` digs whenever the nest is tight, which under Sealed Nest is
always, so Standing Orders spends the trial doing it unasked.

Sterile is decided by whether Nest Memory is switched off. At an allowance of
two, the automation spends both levels on `nanitic_food` and the colony stalls at
445 ants; spent by hand on the forager line the same colony clears in 91.6
minutes. Nothing refunds a level, so the choice is permanent and unstated.

What held: forty-eight hours of a mastered colony under Unchecked with no NaN, no
negative resource and no runaway, save round-trips exact, v6 migration intact,
bad save codes refused, every achievement ladder increasing through its softcap,
and the four raid difficulties at 659× / 234× / 8.6× / 5.2× — though none of them
ever loses a raid.

## 0.1.7.0 — 27 August 2026

**Every trial playable, a library, and a brood that does not freeze the tab.**

**Sealed Nest, Barren Brood, Sterile and the Nanitic Line** join Drought and the
Endless Siege, so all six are built. Each takes one thing away and pays it back:
cap, brood, the strength of every adaptation, and what a founder is worth. Sealed
Nest asks for a food rate rather than a headcount, because a colony that cannot
grow cannot be asked to grow.

The **Nanitic Line** was listed as blocked on per-ant ageing. It was not: a decay
that rises with the count needs no such thing. Two corrections made it work —
crowding had to bite on what a founder gathers rather than only on how fast she
fades, or the ×2 mastery beat it and the last level came in easier than the
first; and it had to ask for food *gathered* rather than a rate, because a rate
is met in the first minute by a handful of ants and the optimum there is few
ants. **Long Burning** stops the founders dying of old age from its first clear,
and every level after makes a founder better at everything she does. The upgrade
line that used to sell them time now sells them brood chambers, since the trial
hands the lifespan over for nothing.

**How hard raids are is now a choice.** A mastered colony outguns the next
attacker by 348×, so rather than cut what a trial pays, the growth cap comes off
by choice: Sheltered, Unchecked, Hunted, Relentless — 348× / 198× / 7.5× / 4.6×,
unlocked by clearing the siege once.

**Twenty-one named attackers**, phorid fly to elder wyrm, drawn three-deep from
the band their strength falls in. The nest was previously attacked by a number.

**A Library tab**, because a playtester at 187,000 ants said he understood less
than half of what the game told him. 32 entries that appear as the colony meets
them and fill out once it has done them, plus a player-facing changelog beside
them.

**Laying a big batch froze the tab, and it was two bugs.** The "Lay max" label
recomputed its count every frame one egg at a time, and laying re-counted the
whole brood twice per egg. 60,000 eggs went from 5,236ms to 8ms.

Also: the shed instinct strips the wings as well, a batch lays whatever number
you type, numbers run to 10^63 with scientific notation offered in Settings, and
a ladder's top can no longer move — opening three trials shifted the trials
ladder's fifth rung and took a tier from anyone standing on it.

## 0.1.6.0 — 26 August 2026

**The achievement rework.**

Nothing about achievements was decided any more — the numbers were just typed in,
and they went stale the moment anything else moved. Three things now derive
themselves instead.

**The cap.** It is one level above what every XP in the game can buy — 36 today
against a highest reachable 35 — so it is a bound rather than a wall: there is
always one more level in front of you, it can never be sat at, and it recomputes
when a ladder changes. The hand-set 20 it replaces was reached in half an hour
and paid nothing for the rest of the run.

**The ladders.** Each track states where it starts, where it tops out and how far
apart its rungs sit, and `ladder()` fills in the rest, rounding to numbers a
player recognises. The spacing comes from how fast that resource actually grows:
measured on a finished colony, food accumulates ×2.13 an hour, protein ×1.92,
fighting strength ×1.44 and everything population-linked ×1.32. A rung every two
hours of late play makes the step that growth squared — so food rungs sit ×4.5
apart, protein ×3.4, colony size ×1.7. Hand-typed ladders could not express that;
they were all roughly decades or doublings whatever the resource did, which is
why food and protein filled up inside an hour while big foragers never moved.
Four tracks state a tighter step than their growth implies, because the old
ladder was denser there and **no rung may ever be lost** — swept across 1,452
values, nothing scores fewer tiers than it did.

**The level cost.** Compounding — `9 × (1.10ⁿ − 1) / 0.10`, so level 1 costs 9 XP
and level 33 costs 190. The old flat `n(n+1)` is barely a curve once the ladders
are long: at 314 tiers it would have run the cap past 45 and the food bonus with
it. The bonus is a stated ×1.0479 a level, ×5.14 at the highest reachable.

**No ladder ends, and there is no level cap.** 13 of 23 tracks were dead by 24
hours — a full bar paying nothing for the rest of the run. Past its stated rungs
a ladder carries on at its own step, so there is always a next one and the
readout is a tier count with no denominator. The level cap went with it: a level
costs ×1.10 more than the last, so it throttles itself — level 40 needs about ten
times today's colony, level 50 about a thousand times.

What stops one number running away is a **softcap**: past the designed top, each
rung sits 1.15× further from the last than the one before it. The growth-driven
tracks mostly police themselves, since a step of growth-squared means every one
earns half a tier an hour whatever its scale — but exiling ants and destroying
eggs are free and repeatable, and could otherwise be farmed forever. With the
softcap those extra rungs cost 10.8K exiles, then 77.6K, then 971K, then 6.2
billion.

**Six new tracks**, for the things nothing was watching: soldiers trained,
Phragmotic Guards raised, the deepest single upgrade line, matriline age, ants
exiled and eggs destroyed. The last four are player choices rather than growth,
so they state round numbers instead of measured ones — and they hold only 13% of
the XP, so a player who never exiles an ant still reaches level 34 of 36.

The result is a ladder that keeps paying. A finished colony used to have 12 of 17
tracks maxed by eight hours with its level stuck; it now has 3 of 23 maxed at
eight hours, 13 by a full day, and climbs 26 → 33 across it. The cost is pacing:
denser early rungs mean more tiers sooner, so a first run to 1,000 ants lands
around 59 minutes against the 80 it took before.

## 0.1.5.1 — 26 August 2026

**Saying what clearing a trial is actually worth.**

A trial pays in two halves — its own achievement, and another rung on every
upgrade line it pays into — and the cards only ever named the first. Clearing a
level of Drought lifts the cap on the three food lines, and Endless Siege on the
four combat ones; neither the card nor the hover mentioned it, so a large part of
the reward was invisible. The line names come from the `mastery` tags rather than
being written out, so they cannot drift.

Also: the full-size inspector had lost every line break. `paintNote` splits a
note into one span per line, and the full-size view was built by reading the
sidebar's `textContent` back out, which concatenates spans with nothing between
them. It takes the note as written now.

## 0.1.5.0 — 26 August 2026

**Soldiers get ranks, upgrades get levels, and the second trial opens.**

The 29 one-time upgrades became **12 lines with 29 levels** — most of them were
always the same upgrade at a bigger number. Every level keeps the exact cost,
gate and magnitude of the entry it replaces, so the balance did not move. A line
can be pushed past its defined levels, and that is what the trials now sell:
Drought raises the three food lines, Endless Siege the four combat ones, and
extended levels cost protein as well as food. Save v7 migrates every old id to
its rung. The three upgrade achievement tracks count **levels** rather than
lines, or merging would have dropped their tops from 29 to 12 and silently taken
tiers — and achievement levels — off every live save.

**Soldiers now have four grades**, and every grade fights harder and hunts
worse: Soldier, Major, Supermajor, and the Phragmotic Guard whose head is a
living door. Surviving a raid promotes 3% of the rank and file into Majors for
free; everything above that is bought with protein in the new **Units** menu and
kills 10–35% of the batch. A won raid now costs soldiers too, scaled by how
close it was.

**Endless Siege** is the second playable trial: attacks from 16 ants every ninety
seconds, win 15, and one defeat ends the run. It unlocks the Units menu — the
trial that demands soldiers is the one that teaches the colony to make better
ones. Measured at `SIEGE_BASE` 120: 30% soldiers clears level 1, 45% clears
levels 1–4, 60% clears all five, and 45% with ranks trained hard also clears all
five.

**Achievement tiers are now worth their own depth** — tier 1 pays 1 XP, tier 9
pays 9 — and each level costs more than the last. The cap fell out at two hours
under flat scoring; level 30 now costs 930 of the 1,187 XP that exist. A level
once reached is never taken back, which is a high-water mark on the save rather
than a property of the curve, so reshaping either is safe by construction.

**The ladders were reshaped with it**, 142 tiers becoming 181. The old tops were
set against a colony of 10,000 ants, and a finished player now clears fifteen of
the seventeen tracks inside the first hour — only flights and royal jelly were
left unfinished. Every change is an append above the old top rung: swept across
every old and new threshold, zero values score fewer tiers than before, because
shortening a ladder silently takes food and hatch bonuses off a live colony.

**Each trial asks for the thing it is about.** Asking a combat trial to raise 600
ants tested growth rather than the siege — you could clear it by outrunning the
attacks. Drought still asks for a colony; Endless Siege asks you to hold the
gate. The cards had been printing Drought's food penalty whatever trial they
described, so a siege announced a food cut it never applied.

**Interface.** The details panel can be unpinned in Settings, for players who did
not want it following the page. Its notes are no longer one flat colour: each
line is toned by the section it sits under, so what a thing costs you reads as a
cost and what it pays reads as a gain — driven by the ALL-CAPS headings the notes
already wrote, so it applies to upgrades and achievement tracks too, not only
trials. What a trial pays now leads with the change itself, before and after with
the running total, instead of listing two rewards and leaving you to multiply
them. Combat became three sub-tabs — Overview, Units, Trade.

Fixed on the way: the per-win monster growth compounded forever, so a winning
colony met a threat no army could hold (192 straight losses, 152K ants down to
41K); hiding needed the last soldier dead, so a colony losing every raid got no
reprieve; entering a trial left the raid clock at six minutes, so the first siege
attack arrived six minutes late; and the stats bar reflowed between one row and
two purely because `fmt()` changed character count. Protein finally has a sink,
and food and protein trade in the rendering pit at a rate no round trip can
exploit — and neither direction credits the lifetime *gathered* totals, because
crediting them let a player cycle food through protein to farm the Food gathered
ladder, losing food but banking tiers.

## 0.1.4.0 — 25 August 2026

**Five-level trials, and a UI that fits on a screen.**

Drought stops at five levels and is then mastered, rather than grinding on. It
runs `0.25 × 0.36^level`, measured across three seeds at 28–30m, 32–34m, 34–37m,
39–41m and 42–46m.

Clearing pays twice, in two deliberately different shapes: the trial pays
`1.1^levels cleared`, and its own achievement — **Deep Cisterns** — pays
`2^deepest level reached` from a lifetime stat no reset can take back. Both apply
inside trials as well as outside, or each level would be strictly harder with
nothing to meet it. Each trial gives back the thing it took, so the five still to
come pay in cap, brood and soldiers.

**Every achievement bonus now pays inside a trial**, including the ×25 for big
foragers. They are earned rather than bought, and the Bonuses page claiming the
colony knew how to feed an oversized forager while it silently did not was a
contradiction. It is also the single biggest lever in the feature: nine big
foragers carry 79–86% of a trial colony's food, and un-suppressing them took
level 1 from 96 minutes to 19.

Sterile's restriction became the twenty-nine bought upgrades rather than the
lineage — every trial already leaves the lineage behind, which left Sterile with
nothing of its own.

Achievement levels compound instead of adding: food `1.035^level`, hatch
`1.02^level`, jelly `1.047^level`. Level 20 pays ×1.99, ×1.49 and ×2.51 against
×1.60, ×1.20 and ×2.00. No level pays less than it did.

Interface: everything persistent moved into the left column, so a tab starts at
the top of the page instead of 551px down behind the brood — Ants went from 4.2
screens to 1.1, Settings the same. Combat became three stats-bar readouts plus a
tab carrying *who fights*. The stats bar became four ruled groups. Settings
became five sub-tabs. Formulas stack their factors in a column, name them by
kind, and expand to the individual upgrades behind each. The inspector is sticky
on a desktop, in the flow on a phone, and **E** opens it full size.

## 0.1.3.0 — 24 August 2026

**The Trials open at the end of the lineage.**

A thirteenth adaptation at 8 Royal Jelly turns the end of the Royal Lineage from
"there is nothing left here to buy" into a tab. A trial founds a colony under
conditions that should kill it; the lineage's automation comes along, its
strength does not. `hidingPenalty` left `globalFoodMultiplier`, where it was a
penalty hidden among the boosts, and joined the trial debuff in `foodPenalty()` —
the single term any future debuff plugs into.

Fixed on the way: a colony that pushed past 1,000 inside a trial could take a
nuptial flight, silently leaving the trial *and* being paid jelly for it.

## 0.1.2.0 — 24 August 2026

**The founding generation gets something to do and something to lose.**

The queen's four wings survive the shed. One strips at a time for food, and they
are the only food that exists before the first workers emerge. Nanitics stop
being feeble: fed on her dissolved flight muscle they start at 6.0 against a
forager's 1.0 and halve every twenty minutes, hatch at double speed, and each
tends a brood chamber. Living Larder and Borrowed Time buy them time rather than
output, because a multiplier on a decaying base is a trap purchase.

Measuring killed the first version of this. Wings at 80 food, wings at 400,
nanitic base 6.0 and 12.0 all produced the same run — the first ten minutes are
brood-throughput bound, so every food lever landed in the one phase that could
not use it. What moved it was nanitics tending the brood, plus the forager egg
exponent coming down from 1.75 to 1.65.

1,000 ants: 114m → 93m idle, 64m rallying.

## 0.1.1.2 — 23 August 2026

**Clicks get through the sticky header.**

The second, independent cause of "I cannot buy upgrades". The header is
`position: sticky` and 101px tall, so anything scrolled into that band was
hit-tested to the header and never received the click — 14 of the visible cards
at the bottom of the Upgrades tab. Nothing in the header is interactive, so it
now passes every pointer through. The header background also stopped being
hard-coded, which had left it a near-black bar on the light theme.

## 0.1.1.1 — 23 August 2026

**Acting on the itch.io playtest feedback.**

`renderUpgrades()` re-appended all 29 cards every frame; `appendChild` on an
attached node removes it first, and Chromium then reassigns the pending click
target to its parent, so the click fired on the list and never on the card. Only
a click with mousedown and mouseup inside one 16ms frame got through — which is
what an autoclicker does and a hand does not. The sort now writes `style.order`.

Also: gates moved in to 16 / 64 / 256, the rally button arrived, a milestone line
names the next gate including the flight, achievement ladders were reshaped to
end on numbers a colony reaches, and the brood chamber became a window you can
read and destroy ranges from.

`MONSTER_REFERENCE` was split from `RAID_UNLOCK` so moving the raid gate did not
silently make every attacker 60% stronger.

## 0.1.1.0 — 22 August 2026

**Automation, sold rather than given.**

Nest Memory, Brood Instinct, Standing Orders and Granary Instinct join the Royal
Lineage. A Formulas panel in Settings shows every layer with live numbers. Egg
destruction, save export and import out of `prompt()` and into a panel, the
upgrade sort, protein priced in food, the records page, and the Matriline as the
lifetime clock.

A beaten colony now goes to ground instead of being ground to nothing: with no
soldiers the raids stop and foraging halves, which is a trade rather than a death
spiral.

## 0.1.0.0 — 21 August 2026

**Prestige Layer 1: the Nuptial Flight.**

At 1,000 ants the queen takes flight, the colony disperses, and Royal Jelly buys
the Royal Lineage. Achievements, peaks and jelly survive; everything else does
not. Gates were scoped to the run rather than to the player's whole history — a
brand-new colony was otherwise past every gate and facing a monster scaled to the
best nest the player had ever had.

## 0.0.4.0 — 20 August 2026

**Raids, soldiers and protein.**

A monster attacks on a timer. Soldiers fight from birth and hunt between attacks;
every other caste fights at nothing until the Combat branch arms them. Protein
feeds the brood and buys its own upgrades. Feeding the brood is a choice rather
than something the game does for you.

Also: achievements rebuilt as levelling tracks, the inspector, four nanitics,
formula-driven upgrade previews, the status and action columns, and a one-tab
save lock so a forgotten background tab cannot bury real progress.

## 0.0.3.0 — 19 August 2026

**Nurses, brood slots and the Big Forager.**

Nurses stopped being dead weight: only a few eggs develop at once and nurses
widen that, so throughput rather than hatch speed is the constraint. Big Foragers
hatch by chance from ordinary forager eggs and grow stronger with age.

Also: per-caste egg costs, exiling, tabs, sprites, themes, a named queen, and
credit for time spent in a background tab.

## 0.0.2.0 — 19 August 2026

**Upgrades, achievements and the cap softlock.**

One-time purchases in two branches, achievement tracks, and the excavator dig-out
rule — a colony that filled its cap with foragers was previously dead for good.

## 0.0.1.0 — 18 August 2026

**The founding phase.**

A mated queen who has already landed. Shedding her wings frees a finite pool of
reserves, those buy the first eggs, and the first four workers emerge as
nanitics whatever caste you chose. Foragers, excavators and nurses do their jobs.
