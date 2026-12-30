<script setup>
import { shallowRef, computed, watch } from 'vue'
import { onClickOutside } from '@vueuse/core'
import { useI18n } from '../composables/useI18n'
import { useTransactions } from '../composables/useTransactions'
import PixelAvatar from './PixelAvatar.vue'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
  actionType: {
    type: String,
    default: 'receive',
  },
  player: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['close', 'action-complete'])

const { t } = useI18n()
const { receiveFromBank, payToBank } = useTransactions()

const modalRef = shallowRef(null)
const amount = shallowRef('')
const error = shallowRef(null)

const isReceiving = computed(() => props.actionType === 'receive')
const canSubmit = computed(() => Number(amount.value) > 0)

const QUICK_AMOUNTS_RECEIVE = [1, 2, 3, 4, 5, 10]
const QUICK_AMOUNTS_PAY = [1, 2, 3, 4, 5, 10]

const quickAmounts = computed(() => 
  isReceiving.value ? QUICK_AMOUNTS_RECEIVE : QUICK_AMOUNTS_PAY
)

onClickOutside(modalRef, () => {
  if (props.isOpen) {
    handleClose()
  }
})

watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    amount.value = ''
    error.value = null
  }
})

function handleClose() {
  emit('close')
}

function setQuickAmount(value) {
  amount.value = value.toString()
}

function handleSubmit() {
  error.value = null
  
  const action = isReceiving.value ? receiveFromBank : payToBank
  const result = action(props.player.id, Number(amount.value))
  
  if (!result.success) {
    error.value = result.error
    return
  }
  
  emit('action-complete', result)
  handleClose()
}
</script>

<template>
  <Teleport to="body">
    <div v-if="isOpen && player" class="modal-overlay">
      <div ref="modalRef" class="modal-content">
        <div class="flex items-center justify-between mb-4">
          <h2 class="font-display text-2xl font-bold text-gray-800">
            {{ isReceiving ? `🏦 ${t('bank.receiveTitle')}` : `💳 ${t('bank.payTitle')}` }}
          </h2>
          <button
            @click="handleClose"
            class="p-2 rounded-full hover:bg-gray-100 transition-all"
          >
            ✕
          </button>
        </div>

        <div 
          class="flex items-center gap-3 p-4 rounded-2xl mb-4"
          :class="player.color.bg"
        >
          <div class="avatar-tile w-14 shrink-0 p-1">
            <PixelAvatar :avatar-id="player.avatarId" />
          </div>
          <div class="flex-1">
            <span class="font-display font-bold" :class="player.color.text">
              {{ player.name }}
            </span>
            <p class="text-sm opacity-80" :class="player.color.text">
              {{ t('bank.balance') }}: {{ player.balance }} 🪙
            </p>
          </div>
        </div>

        <div 
          class="text-center p-4 rounded-2xl mb-4"
          :class="isReceiving ? 'bg-monopoly-green/10' : 'bg-monopoly-red/10'"
        >
          <span class="text-4xl mb-2 block">
            {{ isReceiving ? '🏦 → 👤' : '👤 → 🏦' }}
          </span>
          <p class="font-body text-gray-600">
            {{ t(isReceiving ? 'bank.receiveInfo' : 'bank.payInfo', { name: player.name }) }}
          </p>
        </div>

        <div class="relative mb-4">
          <span 
            class="absolute left-4 top-1/2 -translate-y-1/2 text-2xl"
          >
            {{ isReceiving ? '➕' : '➖' }}
          </span>
          <input
            v-model="amount"
            type="number"
            placeholder="0"
            min="1"
            class="input-playful text-center text-3xl font-bold pl-14"
            autofocus
          />
        </div>

        <div class="flex flex-wrap gap-2 justify-center mb-4">
          <button
            v-for="quickAmount in quickAmounts"
            :key="quickAmount"
            @click="setQuickAmount(quickAmount)"
            class="px-4 py-2 rounded-xl font-display font-semibold transition-all"
            :class="Number(amount) === quickAmount 
              ? (isReceiving ? 'bg-monopoly-green text-white' : 'bg-monopoly-red text-white')
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'"
          >
            {{ quickAmount }}
          </button>
        </div>

        <div v-if="isReceiving" class="text-xs text-gray-500 text-center mb-4 space-y-1">
          <p>💡 {{ t('bank.receiveHint') }}</p>
        </div>
        
        <div v-else class="text-xs text-gray-500 text-center mb-4 space-y-1">
          <p>💡 {{ t('bank.payHint') }}</p>
        </div>

        <p v-if="error" class="text-monopoly-red font-semibold text-center mb-4">
          {{ t(error.key, error.params) }}
        </p>

        <button
          @click="handleSubmit"
          data-own-sound
          :disabled="!canSubmit"
          class="w-full btn-primary text-lg"
          :class="canSubmit 
            ? (isReceiving ? 'bg-monopoly-green hover:bg-monopoly-green/90' : 'bg-monopoly-red hover:bg-monopoly-red/90')
            : 'bg-gray-300 cursor-not-allowed shadow-none'"
        >
          {{ t(isReceiving ? 'bank.receive' : 'bank.pay') }} {{ Number(amount || 0) }} 🪙
        </button>
      </div>
    </div>
  </Teleport>
</template>
