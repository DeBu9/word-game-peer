// Keyboard and mouse input: typing a guess, Enter to grow, H for a hint,
// U to prune, and the on-screen buttons for the same moves.
export const ACTION_GROW = 1;
export const ACTION_HINT = 2;
export const ACTION_PRUNE = 4;
export const ACTION_START = 8;
export const ACTION_NEXT = 16;

export function createInput(onAction) {
  const guess = document.getElementById('guess');
  let actions = 0;

  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && document.activeElement === guess) {
      actions |= ACTION_GROW;
      event.preventDefault();
    } else if (event.key.toLowerCase() === 'h' && document.activeElement !== guess) {
      actions |= ACTION_HINT;
    } else if (event.key.toLowerCase() === 'u' && document.activeElement !== guess) {
      actions |= ACTION_PRUNE;
    }
  });

  const bind = (id, action) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => { actions |= action; });
  };
  bind('btn-grow', ACTION_GROW);
  bind('btn-hint', ACTION_HINT);
  bind('btn-prune', ACTION_PRUNE);
  bind('btn-start', ACTION_START);
  bind('btn-again', ACTION_START);
  bind('btn-next-round', ACTION_NEXT);

  return { takeActions, guess };
}
