import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { startGame } from './helpers'

const BANKRUPT_SCENE_MS = 1700

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

async function bankruptAnn() {
  const { game, bank, players } = await startGame(['Ann', 'Bob'])
  const { default: GameBoard } = await import('../src/components/GameBoard.vue')
  const wrapper = mount(GameBoard, { shallow: true })
  const isWinnerShown = () => wrapper.findComponent({ name: 'GameOverModal' }).props('isOpen')

  bank.payToBank(players[0].id, 20)
  await nextTick()
  return { game, wrapper, isWinnerShown }
}

it('shows the winner after the bankruptcy scene', async () => {
  const { wrapper, isWinnerShown } = await bankruptAnn()
  expect(isWinnerShown()).toBe(false)

  await vi.advanceTimersByTimeAsync(BANKRUPT_SCENE_MS)
  expect(isWinnerShown()).toBe(true)
  wrapper.unmount()
})

it('does not show the winner when the game restarts during the bankruptcy scene', async () => {
  const { game, wrapper, isWinnerShown } = await bankruptAnn()
  game.restartGame()

  await vi.advanceTimersByTimeAsync(BANKRUPT_SCENE_MS)
  expect(isWinnerShown()).toBe(false)
  wrapper.unmount()
})
