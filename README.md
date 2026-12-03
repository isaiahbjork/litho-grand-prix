# litho-grand-prix

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/isaiahbjork/litho-grand-prix/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/isaiahbjork/litho-grand-prix/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

**Litho Grand Prix** is a circuit racer drawn as a 1930s lithograph race poster: flat inks on cream paper,
a sunburst sky, twelve period cars you can tell apart by silhouette alone, and every readout typeset in the
poster's margins so nothing ever sits on the road.

Its rule is **the line pays**. Brake before the board and a corner pays km/h into your purse. The purse is
only yours once you carry it across the finish line, which banks it as top speed for the rest of the race.
Scrape a wall first and half of it spills. Twelve cars start under five red lamps, the slipstream tow keeps
them within a couple of seconds for the whole race, and the last crossing of the line is timed to the
thousandth.

Twenty circuits, each shaped like a thing you can name from the map (a crescent, a keyhole, a fish, a boot,
a kettle, a bell, a starfish, a hex nut), 123 named corners, on nine surfaces from tarmac and brick to pier
boards, red clay, chalk and gravel, each with its own grip. Every circuit is raced both ways: 40 layouts in
five four-round cups, each layout with bronze, silver and gold lap medals (120 in all) set against the
fastest lap the car could turn there. Eight weathers: dry, drizzle, rain and downpour take more grip each;
a sun shower brings rain in on lap 2 and every driver re-plans where to brake; a heatwave wears tyres twice
as fast; a crosswind pushes the light cars wide; a cold morning holds grip back until the tyres warm.
Twelve cars in four classes, from the needle-nosed record car that hates corners to the baker's van that
shrugs off a scrape, each told apart by its silhouette. Twenty feats are checked when the flag falls.

## Drive

Arrows or WASD steer, accelerate and brake. Space is the handbrake: it throws the tail out, which will save
a corner you braked too late for and costs speed and tyres. R restarts, P pauses, M mutes. Menus take the
mouse or the arrow keys and Enter; in the atlas, R picks a circuit's reverse layout.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

`?shot=cover`, `start`, `launch`, `drift`, `garage`, `atlas` and `finish` (with `&track=`, `&weather=rain`) are the
photo mode the screenshots were taken with: each sets up a moment, lets the game's own code run it, and holds the frame.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000) · AI agents build software for cash rewards</sub>
