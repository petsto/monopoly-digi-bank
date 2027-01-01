<script setup>
import { shallowRef, computed, watch } from 'vue'
import { onClickOutside } from '@vueuse/core'
import { useGameState } from '../composables/useGameState'
import { useI18n } from '../composables/useI18n'
import { useTransactions } from '../composables/useTransactions'
import PlayerCard from './PlayerCard.vue'
import PixelAvatar from './PixelAvatar.vue'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close', 'transfer-complete'])

const { t } = useI18n()
const { activePlayers } = useGameState()
const { transferBetweenPlayers } = useTransactions()

const modalRef = shallowRef(null)
const fromPlayer = shallowRef(null)
const toPlayer = shallowRef(null)
const amount = shallowRef('')
const error = shallowRef(null)
const step = shallowRef(1)

const QUICK_AMOUNTS = [1, 2, 3, 4, 5, 10]

const availableRecipients = computed(() => 
  activePlayers.value.filter(p => p.id !== fromPlayer.value?.id)
)

const canTransfer = computed(() => 
  fromPlayer.value && toPlayer.value && Number(amount.value) > 0
)

onClickOutside(modalRef, () => {
  if (props.isOpen) {
    handleClose()
  }
})

watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    resetForm()
  }
})

function resetForm() {
  fromPlayer.value = null
  toPlayer.value = null
  amount.value = ''
  error.value = null
  step.value = 1
}

function handleClose() {
  emit('close')
}

function selectFromPlayer(player) {
  fromPlayer.value = player
  step.value = 2
}

function selectToPlayer(player) {
  toPlayer.value = player
  step.value = 3
}

function setQuickAmount(value) {
  amount.value = value.toString()
}

function handleTransfer() {
  error.value = null
  
  const result = transferBetweenPlayers(
    fromPlayer.value.id,
    toPlayer.value.id,
    Number(amount.value)
  )
  
  if (!result.success) {
    error.value = result.error
    return
  }
  
  emit('transfer-complete', result)
  handleClose()
}

function goBack() {
  if (step.value === 2) {
    fromPlayer.value = null
    step.value = 1
  } else if (step.value === 3) {
    toPlayer.value = null
    amount.value = ''
    step.value = 2
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="isOpen" class="modal-overlay">
      <div ref="modalRef" class="modal-content max-w-lg max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-4">
          <button
            v-if="step > 1"
            @click="goBack"
            class="p-2 rounded-full hover:bg-gray-100 transition-all"
          >
            ← {{ t('transfer.back') }}
          </button>
          <h2 class="font-display text-2xl font-bold text-gray-800 flex-1 text-center">
            {{ step === 1 ? `💸 ${t('transfer.from')}` : step === 2 ? `🎯 ${t('transfer.to')}` : `🪙 ${t('transfer.amount')}` }}
          </h2>
          <button
            @click="handleClose"
            class="p-2 rounded-full hover:bg-gray-100 transition-all"
          >
            ✕
          </button>
        </div>

        <div v-if="step === 1" class="space-y-3">
          <PlayerCard
            v-for="player in activePlayers"
            :key="player.id"
            :player="player"
            :selectable="true"
            :is-selected="fromPlayer?.id === player.id"
            @select="selectFromPlayer"
          />
        </div>

        <div v-else-if="step === 2" class="space-y-3">
          <div class="flex items-center gap-2 p-3 rounded-2xl" :class="fromPlayer.color.bg">
            <div class="avatar-tile w-10 shrink-0 p-0.5">
              <PixelAvatar :avatar-id="fromPlayer.avatarId" />
            </div>
            <span class="font-display font-bold" :class="fromPlayer.color.text">
              {{ t('transfer.pays', { name: fromPlayer.name }) }} →
            </span>
          </div>
          
          <PlayerCard
            v-for="player in availableRecipients"
            :key="player.id"
            :player="player"
            :selectable="true"
            :is-selected="toPlayer?.id === player.id"
            @select="selectToPlayer"
          />
        </div>

        <div v-else-if="step === 3" class="space-y-4">
          <div class="flex items-center justify-center gap-3 p-4 bg-gray-50 rounded-2xl">
            <div 
              class="px-3 py-2 rounded-xl font-display font-bold min-w-0 flex flex-col items-center gap-1"
              :class="[fromPlayer.color.bg, fromPlayer.color.text]"
            >
              <div class="avatar-tile w-16 p-1">
                <PixelAvatar :avatar-id="fromPlayer.avatarId" />
              </div>
              <span class="truncate max-w-full">{{ fromPlayer.name }}</span>
            </div>
            <span class="text-2xl">→</span>
            <div 
              class="px-3 py-2 rounded-xl font-display font-bold min-w-0 flex flex-col items-center gap-1"
              :class="[toPlayer.color.bg, toPlayer.color.text]"
            >
              <div class="avatar-tile w-16 p-1">
                <PixelAvatar :avatar-id="toPlayer.avatarId" />
              </div>
              <span class="truncate max-w-full">{{ toPlayer.name }}</span>
            </div>
          </div>

          <div class="relative">
            <span class="absolute left-4 top-1/2 -translate-y-1/2 text-2xl">
              🪙
            </span>
            <input
              v-model="amount"
              type="number"
              placeholder="0"
              min="1"
              class="input-playful text-center text-3xl font-bold pl-12"
              autofocus
            />
          </div>

          <div class="flex flex-wrap gap-2 justify-center">
            <button
              v-for="quickAmount in QUICK_AMOUNTS"
              :key="quickAmount"
              @click="setQuickAmount(quickAmount)"
              class="px-4 py-2 rounded-xl font-display font-semibold transition-all"
              :class="Number(amount) === quickAmount 
                ? 'bg-monopoly-yellow text-gray-800' 
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'"
            >
              {{ quickAmount }}
            </button>
          </div>

          <p class="text-sm text-gray-500 text-center">
            {{ t('transfer.has', { name: fromPlayer.name, amount: fromPlayer.balance }) }} 🪙
          </p>

          <p v-if="error" class="text-monopoly-red font-semibold text-center">
            {{ t(error.key, error.params) }}
          </p>

          <button
            @click="handleTransfer"
            data-own-sound
            :disabled="!canTransfer"
            class="w-full btn-primary text-lg"
            :class="canTransfer 
              ? 'bg-monopoly-green hover:bg-monopoly-green/90' 
              : 'bg-gray-300 cursor-not-allowed shadow-none'"
          >
            {{ t('transfer.submit') }} {{ Number(amount || 0) }} 🪙
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
