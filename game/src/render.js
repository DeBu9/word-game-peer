// Everything the player sees: one render pass over the game's state,
// painting the title, the round in progress, or the end of a round.
// The screens are plain DOM, so the rules and the feedback stay readable
// at a glance — and in a screenshot.
import { MAX_ROUNDS, MAX_WORD_LENGTH, BLOOM_LENGTH } from './config.js';
import { SCREEN_GAME_OVER, SCREEN_PLAY, SCREEN_ROUND_OVER, SCREEN_TITLE } from './game.js';

function show(id, visible) {
  const el = document.getElementById(id);
  if (el) el.hidden = !visible;
}

function wordTiles(word, highlightIndex) {
  return [...word].map((letter, index) => (
    `<span class="tile${index === highlightIndex ? ' tile-new' : ''}">${letter}</span>`
  )).join('');
}

/** Where the newest letter sits: first index where the word differs from its parent. */
function addedIndex(current, parent) {
  if (!parent) return -1;
  let at = 0;
  while (at < parent.length && current[at] === parent[at]) at += 1;
  return at;
}

function chainHtml(words) {
  return words.map((word, index) => (
    `<span class="chain-word${index === words.length - 1 ? ' chain-current' : ''}">${word}</span>`
  )).join('<span class="chain-arrow">→</span>');
}

export function createRenderer() {
  const guess = document.getElementById('guess');

  function render(game, best) {
    const screen = game.screen;
    show('screen-title', screen === SCREEN_TITLE);
    show('screen-play', screen === SCREEN_PLAY);
    show('screen-round-over', screen === SCREEN_ROUND_OVER);
    show('screen-game-over', screen === SCREEN_GAME_OVER);

    document.getElementById('score').textContent = String(game.score);
    document.getElementById('best').textContent = String(Math.max(best, game.score));
    document.getElementById('round-label').textContent = `Round ${Math.max(game.round, 1)} of ${MAX_ROUNDS}`;

    if (screen === SCREEN_PLAY) {
      const current = game.currentWord();
      const parent = game.chain.length > 1 ? game.chain[game.chain.length - 2].word : null;
      document.getElementById('current-word').innerHTML = wordTiles(current.toUpperCase(), addedIndex(current, parent));
      document.getElementById('chain').innerHTML = chainHtml(game.chain.map((step) => step.word.toUpperCase()));
      const options = game.growthOptions();
      const optionsEl = document.getElementById('options-count');
      optionsEl.textContent = options.length === 0
        ? 'No way left to grow.'
        : `${options.length} way${options.length === 1 ? '' : 's'} to grow`;
      document.getElementById('hints-left').textContent = `${game.hintsLeft} hint${game.hintsLeft === 1 ? '' : 's'} left`;
      document.getElementById('prunes-left').textContent = `${game.prunesLeft} prune left`;
      const feedback = document.getElementById('feedback');
      feedback.textContent = game.message;
      feedback.className = `feedback feedback-${game.messageKind}`;
      const progress = document.getElementById('growth-bar');
      progress.style.width = `${((current.length - 2) / (MAX_WORD_LENGTH - 2)) * 100}%`;
      document.getElementById('length-label').textContent = `${current.length} / ${MAX_WORD_LENGTH} letters`;
      if (document.activeElement !== guess && game.messageKind !== 'hint') {
        // Keep the player's typing where it is; only refill after a grow.
      }
    }

    if (screen === SCREEN_ROUND_OVER) {
      const round = game.rounds[game.rounds.length - 1];
      const title = document.getElementById('ro-title');
      title.textContent = round.how === 'bloom'
        ? `Full bloom! Round ${game.round} complete`
        : `Round ${game.round} over — the vine stops here`;
      document.getElementById('ro-chain').innerHTML = chainHtml(round.words.map((w) => w.toUpperCase()));
      document.getElementById('ro-score').textContent = `Round score: ${round.score} · Total: ${game.score}`;
      document.getElementById('ro-note').textContent = round.how === 'bloom'
        ? `“${round.words[round.words.length - 1].toUpperCase()}” reached ${MAX_WORD_LENGTH} letters — the longest a word can grow.`
        : `“${round.words[round.words.length - 1].toUpperCase()}” has no letter left to add. A shorter path might have grown further.`;
      document.getElementById('btn-next-round').textContent = game.round >= MAX_ROUNDS
        ? 'See final score'
        : `Start round ${game.round + 1}`;
    }

    if (screen === SCREEN_GAME_OVER) {
      document.getElementById('go-score').textContent = String(game.score);
      document.getElementById('go-best-chain').innerHTML = chainHtml(game.bestChain.map((w) => w.toUpperCase()));
      document.getElementById('go-rounds').innerHTML = game.rounds.map((round, index) => (
        `<li><strong>Round ${index + 1}</strong> — ${round.words[round.words.length - 1].toUpperCase()} `
        + `(${round.words.length - 1} grows) · ${round.score} pts</li>`
      )).join('');
      document.getElementById('go-best').textContent = String(Math.max(best, game.score));
    }
  }

  return { render };
}

/** The seed word shown on the title screen before a game starts. */
export function showTitleSeed(seed) {
  const el = document.getElementById('title-seed');
  if (el) el.textContent = seed.toUpperCase();
}
