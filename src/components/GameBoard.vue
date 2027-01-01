<script setup>
import { shallowRef, computed, onBeforeUnmount, useTemplateRef, watch } from 'vue'
import { useGameState } from '../composables/useGameState'
import { useTransactions } from '../composables/useTransactions'
import { useI18n } from '../composables/useI18n'
import { useSound } from '../composables/useSound'
import { COIN_FLIGHT_MS, centerOf, floatText, flyCoins, puff, sparkle } from '../composables/useEffects'
import PlayerCard from './PlayerCard.vue'
import TransferModal from './TransferModal.vue'
import BankActionModal from './BankActionModal.vue'
import HistoryDrawer from './HistoryDrawer.vue'
import GameOverModal from './GameOverModal.vue'
import LanguageSwitcher from './LanguageSwitcher.vue'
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
const { t } = useI18n()
const { play } = useSound()

const BANKRUPT_SCENE_MS = 1700
const BIG_AMOUNT = 10

const bankRef = useTemplateRef('bank')
const cardsRef = useTemplateRef('cards')
const isGameOverShown = shallowRef(isGameOver.value)
const timers = new Set()
let gameOverTimer = null

function later(callback, delay) {
  const timer = setTimeout(() => {
    timers.delete(timer)
    callback()
  }, delay)
  timers.add(timer)
  return timer
}

onBeforeUnmount(() => timers.forEach(clearTimeout))

// Let the bankruptcy scene finish before the winner screen covers the board.
watch(isGameOver, (isOver) => {
  if (!isOver) {
    clearTimeout(gameOverTimer)
    isGameOverShown.value = false
    return
  }
  const hasBankruptcyScene = activePlayers.value.length === 1
  gameOverTimer = later(() => {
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

// { icon, key, params, type }, translated when shown so it follows a language switch
const toast = shallowRef(null)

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

function showToast(icon, key, { params, type = 'success' } = {}) {
  toast.value = { icon, key, params, type }
  setTimeout(() => {
    toast.value = null
  }, 3000)
}

function handleTransferComplete(result) {
  animateMoney(result)
  if (result.bankruptcy) {
    showToast('💸', 'toast.bankrupt', { params: { name: result.bankruptPlayer }, type: 'warning' })
  } else {
    showToast('✅', 'toast.transferDone')
  }
}

function handleBankActionComplete(result) {
  animateMoney(result)
  if (result.bankruptcy) {
    showToast('💸', 'toast.bankrupt', { params: { name: result.bankruptPlayer }, type: 'warning' })
  } else {
    showToast('✅', 'toast.done')
  }
}

function handleEndGame() {
  if (confirm(t('confirm.endGame'))) {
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
  if (confirm(t('confirm.restart'))) {
    clearHistory()
    restartGame()
    showToast('🔄', 'toast.restarted')
  }
  isMenuOpen.value = false
}

function handleFullReset() {
  if (confirm(t('confirm.newGame'))) {
    clearHistory()
    fullReset()
  }
  isMenuOpen.value = false
}
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <header class="bg-white/80 backdrop-blur-xs shadow-xs sticky top-0 z-30">
      <div class="max-w-2xl mx-auto px-3 sm:px-4 py-3 flex items-center justify-between">
        <h1 ref="bank" class="font-display text-base sm:text-xl font-bold text-board-brown whitespace-nowrap">
          🎩 {{ t('app.title') }}
        </h1>
        
        <div class="flex items-center sm:gap-1">
          <LanguageSwitcher compact />
          <SoundToggle />
          <button
            @click="isHistoryOpen = true"
            class="p-2 rounded-xl hover:bg-gray-100 transition-all"
            :title="t('menu.history')"
          >
            📜
          </button>
          
          <div class="relative">
            <button
              @click="isMenuOpen = !isMenuOpen"
              class="p-2 rounded-xl hover:bg-gray-100 transition-all"
              :title="t('menu.menu')"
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
                🔄 {{ t('menu.restart') }}
              </button>
              <button
                @click="handleEndGame"
                class="w-full px-4 py-3 text-left font-body hover:bg-gray-50 transition-all flex items-center gap-2"
              >
                🏁 {{ t('menu.endGame') }}
              </button>
              <hr class="border-gray-100" />
              <button
                @click="handleFullReset"
                class="w-full px-4 py-3 text-left font-body text-monopoly-red hover:bg-red-50 transition-all flex items-center gap-2"
              >
                🗑️ {{ t('menu.newGame') }}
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

    <div class="fixed bottom-0 left-0 right-0 p-4 bg-linear-to-t from-board-cream via-board-cream to-transparent">
      <div class="max-w-2xl mx-auto">
        <button
          @click="openTransferModal"
          class="w-full btn-primary bg-linear-to-r from-monopoly-blue to-monopoly-purple 
                 hover:from-monopoly-blue/90 hover:to-monopoly-purple/90 text-xl py-4"
        >
          💸 {{ t('board.transfer') }}
        </button>
      </div>
    </div>

    <div 
      v-if="toast"
      class="fixed bottom-28 inset-x-4 z-50 flex justify-center pointer-events-none"
    >
      <div 
        class="px-6 py-3 rounded-2xl shadow-playful font-display font-bold animate-pop"
        :class="toast.type === 'warning' 
          ? 'bg-monopoly-orange text-white' 
          : 'bg-white text-gray-800'"
      >
        {{ toast.icon }} {{ t(toast.key, toast.params) }}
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
