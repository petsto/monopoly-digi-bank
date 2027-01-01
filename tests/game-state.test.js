import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { loadGame, startGame } from './helpers'

const player = name => ({ name, color: {}, avatarId: 'robot' })

describe('setup', () => {
  it('needs at least 2 players to start', async () => {
    const { game } = await loadGame()
    game.addPlayer(player('Ann'))
    expect(game.startGame()).toBe(false)

    game.addPlayer(player('Bob'))
    expect(game.startGame()).toBe(true)
    expect(game.isPlayPhase.value).toBe(true)
  })

  it('allows at most 4 players and no blank names', async () => {
    const { game } = await loadGame()
    expect(game.addPlayer(player('  '))).toBe(false)

    const added = ['A', 'B', 'C', 'D', 'E'].map(name => game.addPlayer(player(name)))
    expect(added).toEqual([true, true, true, true, false])
  })

  it('applies the final starting coins to players added earlier', async () => {
    const { game } = await loadGame()
    game.addPlayer(player('Ann'))
    game.setStartingMoney(50)
    game.addPlayer(player('Bob'))
    game.startGame()

    expect(game.gameState.value.players.map(p => p.balance)).toEqual([50, 50])
  })
})

describe('ending and restarting', () => {
  it('makes the richest player win when ended early', async () => {
    const { game, bank, players } = await startGame()
    bank.receiveFromBank(players[1].id, 1)
    game.endGameManually()

    expect(game.gameState.value.winner.name).toBe('Bob')
  })

  it('makes the earliest-added player win a tie', async () => {
    const { game } = await startGame()
    game.endGameManually()

    expect(game.gameState.value.winner.name).toBe('Ann')
  })

  it('restarts with the same players and fresh balances', async () => {
    const { game, bank, players } = await startGame(['Ann', 'Bob'])
    bank.payToBank(players[0].id, 20)
    game.restartGame()

    const { phase, winner, bankruptPlayers } = game.gameState.value
    expect({ phase, winner, bankruptPlayers }).toEqual({ phase: 'playing', winner: null, bankruptPlayers: [] })
    expect(players.map(p => [p.name, p.balance, p.isBankrupt])).toEqual([['Ann', 20, false], ['Bob', 20, false]])
  })
})

describe('saved games', () => {
  it('saves to localStorage', async () => {
    const { bank, players } = await startGame()
    bank.receiveFromBank(players[0].id, 5)
    await nextTick()

    expect(JSON.parse(localStorage.getItem('monopoly-bank-state')).players[0].balance).toBe(25)
  })

  it('gives players from before avatars existed a random one', async () => {
    const { game } = await loadGame({
      phase: 'playing',
      startingMoney: 20,
      players: [{ id: 'a', name: 'Ann', balance: 7, isBankrupt: false }],
      bankruptPlayers: [],
      winner: null,
    })

    expect(game.gameState.value.players[0]).toMatchObject({ name: 'Ann', balance: 7, avatarId: expect.any(String) })
  })
})
