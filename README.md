[![make.fun bounty](https://make.fun/badge/best-survival-game-20261130-2200)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/rank/Desember17-cpu/frosthollow)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/reward/Desember17-cpu/frosthollow)](https://make.fun/bounty/best-survival-game-20261130-2200)

# DUSKPINE — Endless Dusk Survival

A top-down survival game set in a dense pine forest trapped in an endless
sunset. The bright dusk is your gathering window; when true night falls the
temperature crashes and black bears hunt between the trunks. Survive
**6 endless dusks**.

## Play

Open `game/index.html` in a desktop browser (fully offline, no network).

- **WASD / arrows** — move
- **E** — gather (chop pines, pick resin, blackberries, flint)
- **C** — craft menu (keys 1–6 to build)
- **F** — eat (blackberries, or smoked food if you have it)
- **G** — feed a nearby campfire one pine log

## Systems

- **Gather:** pine logs, pine resin, blackberries, flint.
- **Craft chain:** log + flint → Stone Axe; resin + log → Resin Torch;
  then Campfire, spiked Bear Fence, Log Cabin and a Smokehouse that turns
  blackberries into long-lasting smoked food.
- **The sacrifice:** every pine log is either cabin wall or campfire fuel.
  Spend them on shelter or on warmth — the night punishes the wrong call.
- **Active threats:** three black bears stalk by day and hunt by night;
  bitter cold drains health away from firelight, cabin walls or a torch.
- **Day/night matters:** dusk is for gathering, night is for surviving.
  Resin fireflies and torch pools are your only light after dark.
- Deterministic seeded world, fixed 60 Hz timestep, original WebAudio
  synth sound (wood cracks, bear snorts, dusk birdsong) — no assets,
  no network, system fonts only.

## Entry layout

- `game/` — the playable game (HTML + hand-written JS modules)
- `screenshots/` — four 1280×720 renders taken from the game itself
- `main.ts` — hand-in entrypoint: copies `game/` + `screenshots/` into
  `MAKEFUN_OUTPUT_DIR` and writes `dossier.json`
