<script setup>
import { shallowRef, watch } from 'vue'
import { useGameState } from '../composables/useGameState'
import { useI18n } from '../composables/useI18n'
import { useTransactions } from '../composables/useTransactions'
import PixelAvatar from './PixelAvatar.vue'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close', 'restart', 'new-game'])

const { t } = useI18n()
const { gameState, restartGame, fullReset } = useGameState()
const { clearHistory } = useTransactions()

const confettiPieces = shallowRef([])

watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    generateConfetti()
  }
}, { immediate: true })

function generateConfetti() {
  const colors = ['#E74C3C', '#3498DB', '#2ECC71', '#F1C40F', '#9B59B6', '#E67E22']
  confettiPieces.value = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    color: colors[Math.floor(Math.random() * colors.length)],
    left: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 2 + Math.random() * 2,
  }))
}

function handleRestart() {
  clearHistory()
  restartGame()
  emit('restart')
}

function handleNewGame() {
  clearHistory()
  fullReset()
  emit('new-game')
}
</script>

<template>
  <Teleport to="body">
    <div v-if="isOpen" class="modal-overlay">
      <div class="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          v-for="piece in confettiPieces"
          :key="piece.id"
          class="absolute w-3 h-3 rounded-xs"
          :style="{
            backgroundColor: piece.color,
            left: piece.left + '%',
            top: '-20px',
            animation: `confetti ${piece.duration}s ease-out ${piece.delay}s infinite`,
          }"
        ></div>
      </div>

      <div class="modal-content text-center relative z-10 max-w-md max-h-[95vh] overflow-y-auto">
        <div class="text-5xl mb-2">
          🏆
        </div>
        
        <h2 class="font-display text-3xl font-bold text-gray-800 mb-2">
          {{ t('gameOver.title') }}
        </h2>
        
        <div 
          v-if="gameState.winner"
          class="p-6 rounded-2xl my-6"
          :class="gameState.winner.color?.bg || 'bg-bank-gold'"
        >
          <p class="opacity-80 font-body text-sm mb-2" :class="gameState.winner.color?.text || 'text-white'">
            🎉 {{ t('gameOver.winner') }} 🎉
          </p>
          <div class="avatar-tile w-28 mx-auto mb-3 p-2 pt-5">
            <PixelAvatar :avatar-id="gameState.winner.avatarId" mood="happy" />
          </div>
          <h3 
            class="font-display text-4xl font-bold mb-2"
            :class="gameState.winner.color?.text || 'text-white'"
          >
            {{ gameState.winner.name }}
          </h3>
          <p 
            class="font-display text-2xl font-bold"
            :class="gameState.winner.color?.text || 'text-white'"
          >
            {{ gameState.winner.balance }} 🪙
          </p>
        </div>

        <div v-if="gameState.bankruptPlayers.length > 0" class="mb-6">
          <p class="text-sm text-gray-500 mb-2">{{ t('gameOver.bankruptPlayers') }}:</p>
          <div class="flex flex-wrap justify-center gap-2">
            <span
              v-for="player in gameState.bankruptPlayers"
              :key="player.id"
              class="pl-2 pr-3 py-1 rounded-full text-sm font-semibold bg-gray-100 text-gray-500 flex items-center gap-1"
            >
              <PixelAvatar :avatar-id="player.avatarId" mood="still" class="max-w-6 grayscale" />
              {{ player.name }}
            </span>
          </div>
        </div>

        <div class="space-y-3">
          <button
            @click="handleRestart"
            class="w-full btn-primary bg-monopoly-green hover:bg-monopoly-green/90 text-lg"
          >
            🔄 {{ t('gameOver.playAgain') }}
          </button>
          
          <button
            @click="handleNewGame"
            class="w-full btn-secondary text-monopoly-blue hover:bg-monopoly-blue/10"
          >
            👥 {{ t('gameOver.newGame') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style>
@keyframes confetti {
  0% {
    transform: translateY(0) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translateY(100vh) rotate(720deg);
    opacity: 0;
  }
}
</style>
