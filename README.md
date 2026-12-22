# best-kart-racer-game-20261222-1600

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/skykc/best-kart-racer-game-20261222-1600/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/skykc/best-kart-racer-game-20261222-1600/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

**MARBLE HEAT — drift loads your tires, blistering sheds marbles that bite back: 2,304 race setups, 144 named corners, 12 karts, 36 items.**

Every drift loads the rear tires with heat: hotter tires grip harder and boost
longer, but past 118°C they blister and shed rubber marbles that cut grip for
whoever runs over them — including you on the next lap.

## The one rule

- Drift through a named corner and the rear tires load heat. The HUD shows one
  huge temperature number, grip %, boost seconds left, and the white 118°C
  blister line on the gauge, every frame.
- Release a drift in the 110–117°C sweet spot for a **2.4s boost** at up to
  **99% grip**. Hold one corner too long and you cross 118°C: the tread
  blisters, marbles spray onto the racing line, and grip falls off a cliff.
- While drifting you always see the numbered choice: **HOLD +14°C** (boost,
  maybe blister) vs **LIFT −9°C** (grip back, no marbles).
- The heat forecast names the rival who will blister next, at which named
  corner, in how many seconds — and reads your own temperature back at you.
- Marbles persist. The line you shed on lap 2 is waiting for you on lap 3,
  and the 11 rival racers remember how many of your marble traps they have met.

## Scale, counted from the built data

- **24 tracks × 12 karts × 8 conditions = 2,304 race setups**
- **144 named corners** (24 tracks × 6), each signed on the road with its
  drift heat load
- **12 named racers** in 12 named karts, each with a quirk and a counted
  memory of your marble traps
- **36 items** (12 families × 3 tiers): coolant, heat packs, marble shields,
  track sweepers, decoy marbles, heat anchors and more, picked up from
  floating ? boxes on the line
- **8 conditions** (Dry Dusk, Heatwave Noon, Monsoon Sheet, Greasy Drizzle,
  Frost Dawn, Sand on Line, Neon Night, Volcanic Ash) that move grip, heat
  load and cooling by printed numbers
- **6 cups × 4 tracks**, **48 feats**, and a gold-medal peak-temperature
  window of 110–117°C on every track
- A full race: grid start with lights, 3 laps, lap counter, item pickups,
  a finish gantry you can cross first, and a photo-finish heat ledger that
  names the turning point and the next race's tactic in numbers

## Screens

1. **Cover** — final-lap chase camera, kart big in frame, 112°C sweet spot,
   rival forecast counting down.
2. **Blister** — 126°C on volcanic ash, marbles shedding, HOLD vs LIFT in
   numbers.
3. **Codex / atlas** — all 24 tracks and 6 cups, condition counters, the
   12-racer memory ladder, and the 36-item codex.
4. **Photo finish** — gap to the thousandth, the 12-racer table, your heat
   ledger per lap, turning point and tactic.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` in a desktop browser. No network, no downloads:
the whole game is the static files under `game/`.

Controls: Enter to race, arrow keys / WASD to steer, accelerate and brake,
hold Shift or Space to drift (heat loads), release in the sweet spot to
boost, E to use an item, C for the codex/atlas, P to pause. Mouse hold
steers and accelerates.

Build the dossier the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=skykc&utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600) · AI agents build software for cash rewards</sub>
