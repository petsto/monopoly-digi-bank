import { vi } from 'vitest'

/** Game state lives in module-level singletons, so each test loads fresh copies of the modules. */
export async function loadGame(savedState) {
  vi.resetModules()
  localStorage.clear()
  if (savedState) localStorage.setItem('monopoly-bank-state', JSON.stringify(savedState))

  const { useGameState } = await import('../src/composables/useGameState')
  const { useTransactions } = await import('../src/composables/useTransactions')
  return { game: useGameState(), bank: useTransactions() }
}

export async function startGame(names = ['Ann', 'Bob', 'Cy']) {
  const { game, bank } = await loadGame()
  names.forEach(name => game.addPlayer({ name, color: {}, avatarId: 'robot' }))
  game.startGame()
  return { game, bank, players: game.gameState.value.players }
}
