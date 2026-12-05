# SPROUT — Grow a Word

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/DeBu9/word-game-peer/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/DeBu9/word-game-peer/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete word game for the make.fun bounty
“Build a Word Game People Want to Play”.

## The game

You start with a tiny two-letter seed, like **AT**. Every move, add
**exactly one letter** — at the front, in the middle, or at the end —
to make a new real word. Every letter you placed stays, so a greedy
grow can dead-end your vine: AT → CAT → CART → CHART → … how far can
it grow before it runs out of words?

- **Score:** +10 per grow, +2 per letter past 4, rare letters (J Q X Z) +8.
  Reach 7 letters for a Bloom +25; reach 10 for Full Bloom +50.
- **Hint (H):** reveals the most promising next word, −10 points, 3 per round.
- **Prune (U):** undo your last grow, once per round.
- **A round ends** when the word cannot grow any further, or at 10 letters.
  Three rounds, three seeds — the highest total wins.

## Play it

Serve `game/` with any static server and open `index.html` — no build
step, no network, no setup:

```sh
node serve.ts   # http://localhost:8080
```

Keyboard: type your word, Enter to grow, H for a hint, U to prune.
Mouse works too. `?seed=N` fixes the dealt seeds;
`?shot=start|play|end&seed=N` stages a screenshot scene.

The word list (`game/data/words.txt`, 32,850 words) is the set of English
words reachable by one-letter growth from the game's seeds, drawn from a
public-domain-style word list; the game itself is original.

## Entry layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `game/` — the game: `index.html`, `styles.css`, `src/` (one job per
  file: `config`, `random`, `words`, `game`, `render`, `input`, `shots`,
  `main`) and `data/words.txt`.
- `screenshots/` — three real renders of the game (title, play, round over).
- `vendor/makefun-game.ts` — the dossier house's library, unchanged from the kit.
- `LICENSE` — MIT.

## License

MIT — see `LICENSE`.
