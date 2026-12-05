// Boot and the one loop: the dictionary loads, then the game runs on
// title, play, round-over and game-over screens, driven by keyboard and
// mouse. ?seed=N fixes the dealt seeds. ?shot=start|play|end (with
// &seed=N) stages that scene instead of running the loop, paints it and
// sets window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createDictionary, loadDictionary } from './words.js';
import { createGame, firstSeed, SCREEN_GAME_OVER, SCREEN_PLAY, SCREEN_ROUND_OVER, SCREEN_TITLE } from './game.js';
import { createRenderer, showTitleSeed } from './render.js';
import { ACTION_GROW, ACTION_HINT, ACTION_NEXT, ACTION_PRUNE, ACTION_START, createInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const status = document.getElementById('status');

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

async function boot() {
  const dictionary = await loadDictionary();
  const game = createGame(dictionary, createRandom(seed));
  const renderer = createRenderer();
  const input = createInput();
  let best = readBest();

  function announce(message) {
    status.textContent = message;
  }

  function draw() {
    renderer.render(game, best);
  }

  function saveBestIfBeaten() {
    if (game.score > best) {
      best = game.score;
      saveBest(best);
    }
  }

  if (shot) {
    showTitleSeed(firstSeed(createRandom(seed)));
    if (shot === 'start') {
      game.screen = SCREEN_TITLE;
    } else {
      stageShot(shot, game);
    }
    draw();
    requestAnimationFrame(() => {
      draw();
      window.__shotReady = true;
    });
    return;
  }

  showTitleSeed(firstSeed(createRandom(seed + 1)));
  announce('Sprout. Grow a word one letter at a time. Press Start to play.');
  draw();

  function handleActions() {
    const actions = input.takeActions();
    if (actions === 0) return;
    if (actions & ACTION_START && (game.screen === SCREEN_TITLE || game.screen === SCREEN_GAME_OVER)) {
      game.startGame();
      input.guess.value = '';
      input.guess.focus();
      announce(`Round 1. Grow ${game.currentWord().toUpperCase()}.`);
    } else if (actions & ACTION_NEXT && game.screen === SCREEN_ROUND_OVER) {
      saveBestIfBeaten();
      game.nextRound();
      input.guess.value = '';
      if (game.screen === SCREEN_PLAY) {
        input.guess.focus();
        announce(`Round ${game.round}. Grow ${game.currentWord().toUpperCase()}.`);
      } else if (game.screen === SCREEN_GAME_OVER) {
        announce(`Game over. Final score ${game.score}.`);
      }
    } else if (game.screen === SCREEN_PLAY) {
      if (actions & ACTION_GROW) {
        const result = game.grow(input.guess.value);
        if (result.ok) {
          input.guess.value = '';
          input.guess.focus();
          announce(game.message);
          if (game.screen === SCREEN_ROUND_OVER) saveBestIfBeaten();
        } else {
          game.message = result.reason;
          game.messageKind = 'bad';
          input.guess.select();
          announce(result.reason);
        }
      }
      if (actions & ACTION_HINT) {
        const result = game.hint();
        if (result.ok) {
          input.guess.value = result.word.toUpperCase();
          input.guess.focus();
          input.guess.select();
          announce(game.message);
        } else {
          game.message = result.reason;
          game.messageKind = 'bad';
          announce(result.reason);
        }
      }
      if (actions & ACTION_PRUNE) {
        const result = game.prune();
        if (result.ok) {
          input.guess.value = '';
          announce(game.message);
        } else {
          game.message = result.reason;
          game.messageKind = 'bad';
          announce(result.reason);
        }
      }
    }
    draw();
  }

  function frame() {
    requestAnimationFrame(frame);
    handleActions();
  }

  // Leaving the tab keeps the (untimed) game exactly where it is.
  requestAnimationFrame(frame);
}

boot().catch((error) => {
  status.textContent = `The word list failed to load: ${error.message}`;
  document.getElementById('feedback').textContent = `The word list failed to load: ${error.message}`;
});
