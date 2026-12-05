// The screenshot scenes behind ?shot=start|play|end. Each one plays the
// real rules forward from a fresh game with a fixed seed, steered by a
// simple autopilot that grows toward the word with the most onward
// options, so the frame is what a real game looks like and the same seed
// always gives the same frame.
import { SCREEN_PLAY, SCREEN_ROUND_OVER } from './game.js';

const PLAY_GROWS = 5;
const MAX_GROWS = 12;

/** Of the ways to grow, the one whose best continuation keeps the vine alive longest (two steps of lookahead). */
function autopilotPick(game) {
  const options = game.growthOptions();
  if (options.length === 0) return null;
  let best = null;
  let bestScore = -1;
  for (const word of options) {
    const onward = game.dictionary.countNext(word);
    let bestNext = 0;
    for (const next of game.dictionary.nextWords(word)) {
      bestNext = Math.max(bestNext, game.dictionary.countNext(next));
    }
    const score = bestNext * 100 + onward * 10 + word.length;
    if (score > bestScore) {
      bestScore = score;
      best = word;
    }
  }
  return best;
}

function playGrows(game, count) {
  for (let step = 0; step < count; step += 1) {
    if (game.screen !== SCREEN_PLAY) return;
    const word = autopilotPick(game);
    if (word === null) return;
    game.grow(word);
  }
}

/**
 * Stage the named scene (start, play or end; any other name is start)
 * and return the game to render.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    game.startGame();
    playGrows(game, PLAY_GROWS);
    return game;
  }
  if (name === 'end') {
    game.startGame();
    playGrows(game, MAX_GROWS);
    if (game.screen === SCREEN_ROUND_OVER) return game;
    // A stubborn vine: force the round over so the end screen still shows.
    game.endRound('stuck');
    return game;
  }
  return game;
}

export { SCREEN_ROUND_OVER };
