// The dictionary: the game's word list and the one-letter growth rules.
// The list itself lives in data/words.txt (one word per line, loaded with
// fetch from inside game/), so the code here stays small and readable.

/** Load the word list and build the lookup structures a game needs. */
export async function loadDictionary() {
  const response = await fetch('data/words.txt');
  if (!response.ok) throw new Error(`word list failed to load (${response.status})`);
  const text = await response.text();
  return createDictionary(text.split('\n').map((word) => word.trim()).filter(Boolean));
}

/** Build the same structures from a word list already in memory (tests). */
export function createDictionary(words) {
  const set = new Set(words);
  return {
    size: set.size,
    isWord(word) {
      return set.has(word);
    },
    /**
     * Every word made by adding exactly one letter anywhere in `word`,
     * in alphabetical order. A growth move is valid exactly when its word
     * is in this list.
     */
    nextWords(word) {
      const out = [];
      const seen = new Set();
      for (let at = 0; at <= word.length; at += 1) {
        for (let code = 97; code <= 122; code += 1) {
          const grown = word.slice(0, at) + String.fromCharCode(code) + word.slice(at);
          if (set.has(grown) && !seen.has(grown)) { seen.add(grown); out.push(grown); }
        }
      }
      return out;
    },
    /** How many ways the word can still grow. */
    countNext(word) {
      return this.nextWords(word).length;
    },
    /**
     * The letter that was added to turn `from` into `to`, or null when the
     * two words are not one letter apart.
     */
    addedLetter(from, to) {
      if (to.length !== from.length + 1) return null;
      let at = 0;
      while (at < from.length && from[at] === to[at]) at += 1;
      if (to.slice(at + 1) === from.slice(at)) return to[at];
      return null;
    },
  };
}
