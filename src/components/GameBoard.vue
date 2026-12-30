<script setup>
import { shallowRef, computed, onBeforeUnmount, useTemplateRef, watch } from 'vue'
import { useGameState } from '../composables/useGameState'
import { useTransactions } from '../composables/useTransactions'
import { useSound } from '../composables/useSound'
import { COIN_FLIGHT_MS, centerOf, floatText, flyCoins, puff, sparkle } from '../composables/useEffects'
import PlayerCard from './PlayerCard.vue'
import TransferModal from './TransferModal.vue'
import BankActionModal from './BankActionModal.vue'
import HistoryDrawer from './HistoryDrawer.vue'
import GameOverModal from './GameOverModal.vue'
import SoundToggle from './SoundToggle.vue'

const { 
  gameState, 
  activePlayers, 
  isGameOver,
  endGameManually,
  restartGame,
  fullReset,
} = useGameState()

const { clearHistory } = useTransactions()
const { play } = useSound()

const BANKRUPT_SCENE_MS = 1700
const BIG_AMOUNT = 10

const bankRef = useTemplateRef('bank')
const cardsRef = useTemplateRef('cards')
const isGameOverShown = shallowRef(isGameOver.value)
const timers = new Set()

function later(callback, delay) {
  const timer = setTimeout(() => {
    timers.delete(timer)
    callback()
  }, delay)
  timers.add(timer)
}

onBeforeUnmount(() => timers.forEach(clearTimeout))

// Let the bankruptcy scene finish before the winner screen covers the board.
watch(isGameOver, (isOver) => {
  if (!isOver) {
    isGameOverShown.value = false
    return
  }
  const hasBankruptcyScene = activePlayers.value.length === 1
  later(() => {
    isGameOverShown.value = true
    play('win')
  }, hasBankruptcyScene ? BANKRUPT_SCENE_MS : 0)
})

function pointOf(playerId) {
  if (!playerId) return centerOf(bankRef.value)
  return centerOf(cardsRef.value?.querySelector(`[data-player-card="${playerId}"] [data-avatar]`))
}

/** Money leaves in a puff of smoke, flies over as coins and lands with a sparkle. */
function animateMoney({ fromId, toId, amount, bankruptcy }) {
  const from = pointOf(fromId)
  const to = pointOf(toId)

  puff(from, bankruptcy ? { size: 2.4, soot: true } : { size: fromId ? 1.2 : 0.7 })
  play(bankruptcy ? 'bankrupt' : 'whoosh')
  flyCoins(from, to, amount)
  if (fromId) floatText(from, `-${amount}`, '#ff6b6b')

  later(() => {
    puff(to, { size: 0.7 })
    sparkle(to, { count: amount >= BIG_AMOUNT ? 30 : 14 })
    if (toId) floatText(to, `+${amount}`, '#5cf08a')
    if (!bankruptcy) play(amount >= BIG_AMOUNT && toId ? 'jackpot' : 'coin')
  }, COIN_FLIGHT_MS)
}

const isTransferModalOpen = shallowRef(false)
const isBankModalOpen = shallowRef(false)
const isHistoryOpen = shallowRef(false)
const isMenuOpen = shallowRef(false)

const bankActionType = shallowRef('receive')
const bankActionPlayer = shallowRef(null)

const toastMessage = shallowRef('')
const toastType = shallowRef('success')

const gridCols = computed(() => {
  const count = gameState.value.players.length
  if (count <= 2) return 'grid-cols-1 sm:grid-cols-2'
  return 'grid-cols-2'
})

function openTransferModal() {
  isTransferModalOpen.value = true
}

function handleBankAction({ type, player }) {
  bankActionType.value = type
  bankActionPlayer.value = player
  isBankModalOpen.value = true
}

function showToast(message, type = 'success') {
  toastMessage.value = message
  toastType.value = type
  setTimeout(() => {
    toastMessage.value = ''
  }, 3000)
}

function handleTransferComplete(result) {
  animateMoney(result)
  if (result.bankruptcy) {
    showToast(`💸 ${result.bankruptPlayer} went bankrupt!`, 'warning')
  } else {
    showToast('✅ Transfer complete!')
  }
}

function handleBankActionComplete(result) {
  animateMoney(result)
  if (result.bankruptcy) {
    showToast(`💸 ${result.bankruptPlayer} went bankrupt!`, 'warning')
  } else {
    showToast('✅ Done!')
  }
}

function handleEndGame() {
  if (confirm('End the game now? The player with the highest balance wins.')) {
    endGameManually()
  }
}

function handleRestart() {
  isMenuOpen.value = false
}

function handleNewGame() {
  isMenuOpen.value = false
}

function handleQuickRestart() {
  if (confirm('Restart with same players and settings?')) {
    clearHistory()
    restartGame()
    showToast('🔄 Game restarted!')
  }
  isMenuOpen.value = false
}

function handleFullReset() {
  if (confirm('Start a completely new game? This will clear all players.')) {
    clearHistory()
    fullReset()
  }
  isMenuOpen.value = false
}
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <header class="bg-white/80 backdrop-blur-sm shadow-sm sticky top-0 z-30">
      <div class="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
        <h1 ref="bank" class="font-display text-xl font-bold text-board-brown flex items-center gap-2">
          🎩 Monopoly Bank
        </h1>
        
        <div class="flex items-center gap-1">
          <SoundToggle />
          <button
            @click="isHistoryOpen = true"
            class="p-2 rounded-xl hover:bg-gray-100 transition-all"
            title="Transaction History"
          >
            📜
          </button>
          
          <div class="relative">
            <button
              @click="isMenuOpen = !isMenuOpen"
              class="p-2 rounded-xl hover:bg-gray-100 transition-all"
              title="Menu"
            >
              ⚙️
            </button>
            
            <div 
              v-if="isMenuOpen"
              class="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-playful-lg overflow-hidden z-50"
            >
              <button
                @click="handleQuickRestart"
                class="w-full px-4 py-3 text-left font-body hover:bg-gray-50 transition-all flex items-center gap-2"
              >
                🔄 Restart Game
              </button>
              <button
                @click="handleEndGame"
                class="w-full px-4 py-3 text-left font-body hover:bg-gray-50 transition-all flex items-center gap-2"
              >
                🏁 End Game
              </button>
              <hr class="border-gray-100" />
              <button
                @click="handleFullReset"
                class="w-full px-4 py-3 text-left font-body text-monopoly-red hover:bg-red-50 transition-all flex items-center gap-2"
              >
                🗑️ New Game
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>

    <div 
      v-if="isMenuOpen"
      class="fixed inset-0 z-20"
      @click="isMenuOpen = false"
    ></div>

    <main class="flex-1 p-4 pb-24">
      <div class="max-w-2xl mx-auto">
        <div ref="cards" :class="['grid gap-4', gridCols]">
          <PlayerCard
            v-for="player in gameState.players"
            :key="player.id"
            :player="player"
            :data-player-card="player.id"
            @bank-action="handleBankAction"
          />
        </div>
      </div>
    </main>

    <div class="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-board-cream via-board-cream to-transparent">
      <div class="max-w-2xl mx-auto">
        <button
          @click="openTransferModal"
          class="w-full btn-primary bg-gradient-to-r from-monopoly-blue to-monopoly-purple 
                 hover:from-monopoly-blue/90 hover:to-monopoly-purple/90 text-xl py-4"
        >
          💸 Transfer Money
        </button>
      </div>
    </div>

    <div 
      v-if="toastMessage"
      class="fixed bottom-28 inset-x-4 z-50 flex justify-center pointer-events-none"
    >
      <div 
        class="px-6 py-3 rounded-2xl shadow-playful font-display font-bold animate-pop"
        :class="toastType === 'warning' 
          ? 'bg-monopoly-orange text-white' 
          : 'bg-white text-gray-800'"
      >
        {{ toastMessage }}
      </div>
    </div>

    <TransferModal
      :is-open="isTransferModalOpen"
      @close="isTransferModalOpen = false"
      @transfer-complete="handleTransferComplete"
    />

    <BankActionModal
      :is-open="isBankModalOpen"
      :action-type="bankActionType"
      :player="bankActionPlayer"
      @close="isBankModalOpen = false"
      @action-complete="handleBankActionComplete"
    />

    <HistoryDrawer
      :is-open="isHistoryOpen"
      @close="isHistoryOpen = false"
    />

    <GameOverModal
      :is-open="isGameOverShown"
      @restart="handleRestart"
      @new-game="handleNewGame"
    />
  </div>
</template>
