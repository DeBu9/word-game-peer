// The numbers behind SPROUT: rounds, growth limits and scoring.
// One file, one job: every tunable rule lives here so the rest of the
// game can name it instead of hiding a magic number.
export const MAX_ROUNDS = 3;
export const MAX_WORD_LENGTH = 10;
export const START_LENGTH = 2;
export const GROW_POINTS = 10;
export const LENGTH_BONUS_PER_LETTER = 2;
export const LENGTH_BONUS_START = 4;
export const BLOOM_LENGTH = 7;
export const BLOOM_BONUS = 25;
export const FULL_BLOOM_BONUS = 50;
export const HINT_COST = 10;
export const HINTS_PER_ROUND = 3;
export const PRUNES_PER_ROUND = 1;

/** Extra points for growing with a rare letter (the letter just added). */
export const RARE_LETTER_POINTS = {
  J: 8, Q: 8, X: 8, Z: 8,
  K: 4, V: 4, F: 4, W: 4, Y: 4,
};

/** Seeds a round can start from: short, familiar, and full of branches. */
export const SEEDS = [
  'at', 'go', 'be', 'he', 'me', 'in', 'on', 'up', 'so', 'ox',
  'pi', 'za', 'as', 'an', 'do', 'it', 'no', 'we', 'us', 'my',
  'if', 'or', 'by', 'ad', 'lo', 'ma', 'pa', 'id', 'em', 'to', 'is',
];

export const BEST_KEY = 'sprout-best-score';
