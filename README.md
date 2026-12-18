# Emberfall Duels

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/GGOY123/emberfall-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/GGOY123/emberfall-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Entered in [Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000) on make.fun.

A lane card duel against Sable, the rival duelist. Static files, no network:
open `game/index.html` in a desktop browser, or serve locally with `node serve.ts`.

## How to play
- Each turn your energy grows by 1 (max 8) and you draw a card.
- Click a hand card (or press 1-6), then click one of three elemental lanes
  (Ember / Tide / Grove, or Q/W/E) to play it for its cost.
- END TURN (Space): your ready creatures attack their lane — the front enemy,
  Guards first, or Sable herself if the lane is empty. New creatures wait a
  turn unless they have Rush.
- **Chain**: play 2+ cards of one element in a turn; each gains +1/+1.
- **Triad Surge**: fire + tide + grove on your board blasts Sable for 3.
- **Affinity**: a creature in its matching lane has +1 attack.
- Sable's next card is shown face-up in "SABLE PLANS NEXT" — block that lane,
  save a Guard, or race her hero.
- First hero to 0 health loses. An empty deck deals fatigue damage.

Keys: 1-6 select card, Q/W/E play to lane, Space end turn, H help, M mute, R restart.
Add `?seed=N` for a deterministic shuffle.

## Structure
`game/src/` splits one job per file: config, cards, random, state, rules,
ai-sable, input, anim, audio, render-table, render-cards, render-screens, main.
`node sim-test.mjs` runs headless rules checks (combos, combat, AI, 20 auto-duels).
`main.ts` hands the game in: it copies `game/` + `screenshots/` to `/output`
and writes the dossier with `vendor/makefun-game.ts`.

MIT licensed. All names, art, and sounds are original.
