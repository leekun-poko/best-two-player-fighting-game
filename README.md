# best-two-player-fighting-game

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/leekun-poko/best-two-player-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/leekun-poko/best-two-player-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**Shrinefall Duel** — an original two-player fighting game on one screen, set in a mountain shrine courtyard at dusk: a great vermillion torii, swaying lanterns, cherry trees and falling petals, all drawn in code on one canvas. Two deliberately uneven fighters share the stones. AKAE, the shrine blade, is quick, with a mid-range quick cut and a wide crimson arc, and a special iaido flash that dashes the length of its range. GORO, the oni of the steps, is slower and heavier, with a long club jab and a stone breaker, and a special that sends an earthsplit wave travelling along the ground. Every move has its own range, start-up and recovery; guarding blunts almost all damage, and landing or taking hits fills the blue spirit meter that specials spend. Rounds run on a 60-second clock, the first fighter to take two rounds wins the duel, and a K.O. or time-up ends each round with a clear winner. Play it two ways: two players on one keyboard, or one player against the shrine guardian AI, which approaches, guards and spends its own meter. Sound effects are synthesized live with Web Audio — no files, no network, fully offline.

Controls — Player 1: A/D move, W jump, S guard/crouch, F light, G heavy, H special. Player 2: arrow keys move/jump/guard, K light, L heavy, ; special. On the title screen, 1 starts a one-player match and 2 starts a two-player match; Enter rematches after a duel.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
# hand it in / build the dossier:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=qp6hze5p&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
