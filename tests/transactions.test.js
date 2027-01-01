import { beforeEach, describe, expect, it } from 'vitest'
import { startGame } from './helpers'

let game, bank, ann, bob, cy

beforeEach(async () => {
  let players
  ;({ game, bank, players } = await startGame())
  ;[ann, bob, cy] = players
})

const balances = () => [ann.balance, bob.balance, cy.balance]

describe('payments', () => {
  it('moves money between players', () => {
    const result = bank.transferBetweenPlayers(ann.id, bob.id, 5)

    expect(result).toEqual({ success: true, fromId: ann.id, toId: bob.id, amount: 5 })
    expect(balances()).toEqual([15, 25, 20])
  })

  it('receives from and pays to the bank', () => {
    bank.receiveFromBank(ann.id, 10)
    bank.payToBank(bob.id, 3)

    expect(balances()).toEqual([30, 17, 20])
  })
})

describe('bankruptcy', () => {
  it('gives the recipient only what the payer had left', () => {
    const result = bank.transferBetweenPlayers(ann.id, bob.id, 99)

    expect(result).toMatchObject({ success: true, bankruptcy: true, bankruptPlayer: 'Ann', amount: 20, gameEnded: false })
    expect(ann.isBankrupt).toBe(true)
    expect(balances()).toEqual([0, 40, 20])
    expect(bank.history.value[0]).toMatchObject({ type: 'bankruptcy-transfer', amount: 20, attemptedAmount: 99 })
  })

  it('happens when paying the exact balance', () => {
    expect(bank.payToBank(ann.id, 20)).toMatchObject({ bankruptcy: true, amount: 20 })
    expect(ann.isBankrupt).toBe(true)
  })

  it('ends the game when one player is left', () => {
    bank.payToBank(ann.id, 20)
    expect(game.isPlayPhase.value).toBe(true)

    expect(bank.transferBetweenPlayers(bob.id, cy.id, 20).gameEnded).toBe(true)
    expect(game.isGameOver.value).toBe(true)
    expect(game.gameState.value.winner).toMatchObject({ name: 'Cy', balance: 40 })
  })
})

describe('rejected payments', () => {
  const actions = {
    transfer: amount => bank.transferBetweenPlayers(ann.id, bob.id, amount),
    receive: amount => bank.receiveFromBank(ann.id, amount),
    pay: amount => bank.payToBank(ann.id, amount),
  }

  describe.each(Object.keys(actions))('%s', (name) => {
    it.each([0, -5, '', 'abc', NaN, Infinity, undefined])('rejects the amount %s', (amount) => {
      expect(actions[name](amount)).toEqual({ success: false, error: { key: 'error.invalidAmount' } })
      expect(balances()).toEqual([20, 20, 20])
      expect(bank.history.value).toEqual([])
    })
  })

  it('rejects anything involving a bankrupt player', () => {
    bank.payToBank(ann.id, 20)
    const error = { key: 'error.isBankrupt', params: { name: 'Ann' } }

    expect(bank.transferBetweenPlayers(ann.id, bob.id, 5)).toEqual({ success: false, error })
    expect(bank.transferBetweenPlayers(bob.id, ann.id, 5)).toEqual({ success: false, error })
    expect(bank.receiveFromBank(ann.id, 5)).toEqual({ success: false, error })
    expect(bank.payToBank(ann.id, 5)).toEqual({ success: false, error })
    expect(balances()).toEqual([0, 20, 20])
  })

  it('rejects unknown players', () => {
    const rejected = { success: false, error: { key: 'error.playerNotFound' } }

    expect(bank.transferBetweenPlayers(ann.id, 'nobody', 5)).toEqual(rejected)
    expect(bank.receiveFromBank('nobody', 5)).toEqual(rejected)
    expect(bank.payToBank('nobody', 5)).toEqual(rejected)
  })
})

describe('history', () => {
  it('keeps the 50 newest entries, newest first', () => {
    for (let amount = 1; amount <= 55; amount++) bank.receiveFromBank(ann.id, amount)

    expect(bank.history.value).toHaveLength(50)
    expect(bank.history.value[0].amount).toBe(55)
    expect(bank.history.value.at(-1).amount).toBe(6)
  })
})
