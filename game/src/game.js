// The game itself, with no DOM in it: a round starts from a two-letter
// seed, and every move grows the word by exactly one letter, anywhere,
// into a new real word. The round ends when the word cannot grow any
// further, or when it reaches full bloom at ten letters.
import {
  BLOOM_BONUS, BLOOM_LENGTH, FULL_BLOOM_BONUS, GROW_POINTS, HINTS_PER_ROUND,
  HINT_COST, LENGTH_BONUS_PER_LETTER, LENGTH_BONUS_START, MAX_ROUNDS,
  MAX_WORD_LENGTH, PRUNES_PER_ROUND, RARE_LETTER_POINTS, SEEDS, START_LENGTH,
} from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND_OVER = 'round-over';
export const SCREEN_GAME_OVER = 'game-over';

export function createGame(dictionary, random) {
  const game = {
    dictionary,
    screen: SCREEN_TITLE,
    round: 0,
    seeds: [],
    /** [{ word, points }] — points is what that grow earned (0 for the seed). */
    chain: [],
    score: 0,
    roundScore: 0,
    hintsLeft: HINTS_PER_ROUND,
    prunesLeft: PRUNES_PER_ROUND,
    bloomed: false,
    message: '',
    messageKind: 'info',
    lastGrow: null,
    bestChain: [],
    rounds: [],
  };

  function currentWord() {
    return game.chain[game.chain.length - 1].word;
  }

  function pointsFor(word, added) {
    let points = GROW_POINTS;
    if (word.length > LENGTH_BONUS_START) {
      points += (word.length - LENGTH_BONUS_START) * LENGTH_BONUS_PER_LETTER;
    }
    points += RARE_LETTER_POINTS[added.toUpperCase()] ?? 0;
    if (word.length === BLOOM_LENGTH && !game.bloomed) points += BLOOM_BONUS;
    if (word.length === MAX_WORD_LENGTH) points += FULL_BLOOM_BONUS;
    return points;
  }

  function startRound(seed) {
    game.chain = [{ word: seed, points: 0 }];
    game.roundScore = 0;
    game.hintsLeft = HINTS_PER_ROUND;
    game.prunesLeft = PRUNES_PER_ROUND;
    game.bloomed = false;
    game.lastGrow = null;
    game.message = `Round ${game.round}: grow “${seed.toUpperCase()}” — add one letter, make a real word.`;
    game.messageKind = 'info';
    game.screen = SCREEN_PLAY;
  }

  game.startGame = function startGame() {
    game.seeds = random.shuffled(SEEDS).slice(0, MAX_ROUNDS);
    game.score = 0;
    game.round = 1;
    game.rounds = [];
    game.bestChain = [];
    startRound(game.seeds[0]);
  };

  game.currentWord = currentWord;

  /** How many ways the current word can still grow. */
  game.growthOptions = function growthOptions() {
    return dictionary.nextWords(currentWord());
  };

  /**
   * Try to grow the word to `raw`. Returns { ok, points, note } on success
   * or { ok: false, reason } on a rejected move, with the reason written
   * for the player to read.
   */
  game.grow = function grow(raw) {
    const word = String(raw ?? '').trim().toLowerCase().replace(/[^a-z]/g, '');
    const current = currentWord();
    if (game.screen !== SCREEN_PLAY) return { ok: false, reason: 'Press “New game” to play again.' };
    if (word.length === 0) return { ok: false, reason: 'Type a word first, then press Grow.' };
    if (word.length !== current.length + 1) {
      return { ok: false, reason: `Add exactly one letter to “${current.toUpperCase()}” — “${word.toUpperCase()}” is ${word.length - current.length > 0 ? 'too long' : 'too short'}.` };
    }
    const added = dictionary.addedLetter(current, word);
    if (added === null) {
      return { ok: false, reason: `“${word.toUpperCase()}” is not “${current.toUpperCase()}” plus one letter — keep every letter, in order, and add one.` };
    }
    if (!dictionary.isWord(word)) {
      return { ok: false, reason: `“${word.toUpperCase()}” is not in the word list. Try another letter.` };
    }
    const points = pointsFor(word, added);
    if (word.length === BLOOM_LENGTH) game.bloomed = true;
    game.chain.push({ word, points });
    game.roundScore += points;
    game.score += points;
    game.lastGrow = { word, points, added };
    const options = dictionary.countNext(word);
    if (word.length >= MAX_WORD_LENGTH) {
      game.message = `FULL BLOOM! “${word.toUpperCase()}” reached ${MAX_WORD_LENGTH} letters.`;
      game.messageKind = 'bloom';
      game.endRound('bloom');
    } else if (options === 0) {
      game.message = `The vine stops here — “${word.toUpperCase()}” cannot grow any further.`;
      game.messageKind = 'info';
      game.endRound('stuck');
    } else {
      game.message = `+${points} — “${word.toUpperCase()}” grew from “${current.toUpperCase()}” with “${added.toUpperCase()}”. ${options} way${options === 1 ? '' : 's'} to grow.`;
      game.messageKind = 'good';
    }
    return { ok: true, points, options };
  };

  /** Reveal the most promising next word (the one that keeps the most ways to grow). Costs points; three hints per round. */
  game.hint = function hint() {
    if (game.screen !== SCREEN_PLAY) return { ok: false, reason: 'Hints are for a round in progress.' };
    if (game.hintsLeft <= 0) return { ok: false, reason: 'No hints left this round.' };
    const options = game.growthOptions();
    if (options.length === 0) return { ok: false, reason: 'There is nowhere left to grow.' };
    game.hintsLeft -= 1;
    game.score = Math.max(0, game.score - HINT_COST);
    game.roundScore = Math.max(0, game.roundScore - HINT_COST);
    let word = options[0];
    let bestOnward = -1;
    for (const option of options) {
      const onward = dictionary.countNext(option);
      if (onward > bestOnward) {
        bestOnward = onward;
        word = option;
      }
    }
    game.message = `Hint (−${HINT_COST}): try “${word.toUpperCase()}” — it leaves ${bestOnward} way${bestOnward === 1 ? '' : 's'} to grow. ${game.hintsLeft} hint${game.hintsLeft === 1 ? '' : 's'} left.`;
    game.messageKind = 'hint';
    return { ok: true, word };
  };

  /** Undo the last grow (one prune per round): the points come back off. */
  game.prune = function prune() {
    if (game.screen !== SCREEN_PLAY) return { ok: false, reason: 'Nothing to prune right now.' };
    if (game.prunesLeft <= 0) return { ok: false, reason: 'Already pruned once this round.' };
    if (game.chain.length <= 1) return { ok: false, reason: 'Nothing to prune yet — grow the seed first.' };
    const removed = game.chain.pop();
    game.prunesLeft -= 1;
    game.score -= removed.points;
    game.roundScore -= removed.points;
    game.bloomed = game.chain.some((step) => step.word.length === BLOOM_LENGTH);
    game.lastGrow = null;
    game.message = `Pruned “${removed.word.toUpperCase()}” (−${removed.points}). Back to “${currentWord().toUpperCase()}”.`;
    game.messageKind = 'info';
    return { ok: true };
  };

  game.endRound = function endRound(how) {
    const words = game.chain.map((step) => step.word);
    if (words.length > game.bestChain.length) game.bestChain = words;
    game.rounds.push({
      seed: game.seeds[game.round - 1],
      words,
      score: game.roundScore,
      how,
    });
    game.screen = SCREEN_ROUND_OVER;
  };

  game.nextRound = function nextRound() {
    if (game.round >= MAX_ROUNDS) {
      game.screen = SCREEN_GAME_OVER;
      return;
    }
    game.round += 1;
    startRound(game.seeds[game.round - 1]);
  };

  game.totalGrows = function totalGrows() {
    return game.rounds.reduce((sum, round) => sum + round.words.length - 1, 0)
      + (game.screen === SCREEN_PLAY ? game.chain.length - 1 : 0);
  };

  return game;
}

/** The word a fresh game would start from, for the title screen. */
export function firstSeed(random) {
  return random.shuffled(SEEDS)[0];
}

export { START_LENGTH };
