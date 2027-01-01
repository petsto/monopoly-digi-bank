# Monopoly Bank

A digital bank for family Monopoly night: 2 to 4 players share one phone or tablet, and the app tracks who has how much money. It does not model the board, dice or properties.

Vue 3 + Vite + Tailwind 4, plain JavaScript. Client-only: no backend, router or store library. Live at https://monopoly-digibank.vercel.app.

Use npm. `npm run dev` serves on port 5173. There is no linter or CI, so run `npm test` and `npm run build` before calling a change done. `bun.lock` is also committed: after changing dependencies, sync it with `bun install --lockfile-only`.

## Where things are

- `src/composables/useGameState.js`: players, balances, game phase, winner.
- `src/composables/useTransactions.js`: every money movement, bankruptcy and the history log. Start here for game rules.
- `src/components/GameSetup.vue` and `GameBoard.vue`: the two screens. `App.vue` picks one from `phase`. `GameBoard` also runs the payment animations, toasts and modals.
- `src/composables/useEffects.js` and `useSound.js`: canvas particles and synthesised sounds.
- `src/avatars/`: pixel art as text grids. The format is documented in `sprite.js`.
- `src/i18n/`: six languages. `locales/en.js` is the reference.
- `src/style.css`: Tailwind theme (colors, fonts, shadows, animations) and shared classes. There is no `tailwind.config.js`.
- `tests/`: Vitest tests.

## How it works

- Composables hold **module-level singleton state**: every `useGameState()` call shares the same refs.
- Phases go `setup` → `playing` → `gameover`.
- State persists in `localStorage` under `monopoly-bank-state`, `-history`, `-locale` and `-muted`. Saved games outlive deploys, so a new field needs a fallback for old saves (see `avatarId ??=` in `useGameState.js`), and avatar and locale ids must stay stable.
- Transactions return `{ success, error }` or `{ success, fromId, toId, amount, bankruptcy, gameEnded }`. `GameBoard` animates from that result. Errors are i18n keys, not text. Amounts must be positive, finite numbers.

## Game rules in code

- Reaching exactly 0 is bankruptcy, not just going below it.
- A player who can't cover a payment pays what they have left, and the recipient gets only that amount.
- The game ends when one player is left. Ending it early makes the richest player the winner; on a tie, the earliest-added player wins.

## Conventions

- UI text goes through `t('key')`. Add each key to all six locale files with the same `{placeholders}`; emojis stay in the components.
- Write Tailwind class names out in full (see `playerColors.js`), or they get purged from the build.
- Every `<button>` click plays a tap sound. Add `data-own-sound` to a button that plays its own.

## Testing

- `npm test` runs everything in about a second. `npm run test:watch` reruns on save, and `npx vitest run tests/transactions.test.js` runs one file.
- `transactions.test.js` covers the money rules, `game-state.test.js` setup, restarts and saves, `game-board.test.js` the winner screen timing, and `content.test.js` checks every translation and avatar.
- Because state is module-level, start each test with `loadGame()` or `startGame()` from `tests/helpers.js`. They reload the modules, so import components inside the test, after calling them.

For UI changes, play a short game in the browser: add two players, transfer, pay the bank, bankrupt someone, play again. To start fresh, run `localStorage.clear()` in the console and reload.
