# The Last Light of Gull Rock

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/toirant/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/toirant/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete, original point-and-click game, built for the
[best point and click game](https://make.fun/c/best-point-and-click-game-20261206-2000)
bounty on make.fun. It plays offline in a desktop browser from its own files —
no network requests, no libraries, every brush stroke and every sound drawn
and synthesized in code.

## The story

Pip, the lighthouse keeper's apprentice on Gull Rock, wakes to a storm and a
cold, dark lamp — while the ship *Gull* fights the waves outside, drifting
toward the rocks. Oil first, spark second, panic never.

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and open
http://localhost:8080). Click to explore; Tab cycles the hotspots, Enter uses
the focused one, keys 1–4 pick up inventory items, M mutes, R restarts.

- **The puzzle:** take the oil can from the shelf, pour it into the great
  lamp, unlock the old sea chest with the brass key, take the flint striker,
  and strike the lamp alight before the Gull reaches the rocks.
- **The gull:** Sable, a one-eyed gull on the window sill, remembers what you
  have done and comments on it — try showing him the pocket watch.
- **The scene:** a painted lamp room with six hotspots, a dialogue band, an
  inventory strip, a sweeping beam once the lamp burns, and a win screen with
  your time and click count.

## Layout

- `game/` — the playable game: `index.html` plus `src/` modules, one job each
  (`config`, `state`, `dialogue`, `audio`, `render`, `input`, `puzzle`, `main`).
- `screenshots/` — three real renders of the game: title, mid-game, the win.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's library, unchanged.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
