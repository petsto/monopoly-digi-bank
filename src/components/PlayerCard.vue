<script setup>
import { computed, onBeforeUnmount, shallowRef, watch } from 'vue'
import { useTransition } from '@vueuse/core'
import { COIN_FLIGHT_MS } from '../composables/useEffects'
import { useI18n } from '../composables/useI18n'
import { useSound } from '../composables/useSound'
import PixelAvatar from './PixelAvatar.vue'

const props = defineProps({
  player: {
    type: Object,
    required: true,
  },
  isSelected: {
    type: Boolean,
    default: false,
  },
  selectable: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['select', 'bank-action'])

const { t } = useI18n()
const { chirp } = useSound()

const mood = shallowRef('idle')
const targetBalance = shallowRef(props.player.balance)
const rollingBalance = useTransition(targetBalance, { duration: 500 })
let timers = []

// Roll the number when money moves; incoming money waits for the coins to land.
watch(() => props.player.balance, (balance, previous) => {
  timers.forEach(clearTimeout)
  const delay = balance > previous ? COIN_FLIGHT_MS : 0
  timers = [
    setTimeout(() => {
      targetBalance.value = balance
      mood.value = balance > previous ? 'happy' : 'sad'
    }, delay),
    setTimeout(() => { mood.value = 'idle' }, delay + 1400),
  ]
})

onBeforeUnmount(() => timers.forEach(clearTimeout))

const formattedBalance = computed(() => {
  const isRolling = rollingBalance.value !== targetBalance.value
  return `${isRolling ? Math.round(rollingBalance.value) : targetBalance.value} 🪙`
})

const isLowBalance = computed(() => props.player.balance <= 3)

function handleClick() {
  if (props.selectable && !props.player.isBankrupt) {
    chirp(props.player.avatarId)
    emit('select', props.player)
  }
}
</script>

<template>
  <div
    class="card-player relative overflow-hidden"
    :class="[
      player.color.bg,
      {
        'opacity-50 grayscale': player.isBankrupt,
        'ring-4 ring-bank-gold ring-offset-2 scale-105': isSelected,
        'cursor-pointer hover:scale-102 hover:-translate-y-1': selectable && !player.isBankrupt,
      }
    ]"
    @click="handleClick"
  >
    <div v-if="player.isBankrupt" class="absolute inset-0 z-10 flex items-center justify-center">
      <span class="font-display text-2xl font-bold text-white bg-black/50 px-4 py-2 rounded-xl -rotate-12">
        {{ t('card.bankrupt') }}
      </span>
    </div>

    <div 
      class="flex items-center gap-3 mb-3"
      :class="{ 'flex-col sm:flex-row': !selectable }"
    >
      <div class="avatar-tile w-20 shrink-0 p-1.5" data-avatar>
        <PixelAvatar
          :avatar-id="player.avatarId"
          :mood="player.isBankrupt ? 'still' : mood"
        />
      </div>
      
      <h3 
        class="font-display text-xl font-bold truncate max-w-full"
        :class="player.color.text"
      >
        {{ player.name }}
      </h3>
    </div>

    <div 
      class="text-center py-3 rounded-2xl bg-white/20 backdrop-blur-sm"
      :class="{ 'animate-wiggle': isLowBalance && !player.isBankrupt }"
    >
      <span 
        class="font-display text-3xl font-bold"
        :class="player.color.text"
      >
        {{ formattedBalance }}
      </span>
      
      <p v-if="isLowBalance && !player.isBankrupt" class="text-xs mt-1 opacity-80" :class="player.color.text">
        ⚠️ {{ t('card.lowBalance') }}
      </p>
    </div>

    <div 
      v-if="!player.isBankrupt && !selectable" 
      class="flex gap-2 mt-3"
    >
      <button
        @click.stop="emit('bank-action', { type: 'receive', player })"
        class="flex-1 py-2 rounded-xl bg-white/30 hover:bg-white/50 
               font-display font-semibold text-xs sm:text-sm whitespace-nowrap transition-all"
        :class="player.color.text"
      >
        + {{ t('card.bank') }}
      </button>
      <button
        @click.stop="emit('bank-action', { type: 'pay', player })"
        class="flex-1 py-2 rounded-xl bg-white/30 hover:bg-white/50 
               font-display font-semibold text-xs sm:text-sm whitespace-nowrap transition-all"
        :class="player.color.text"
      >
        − {{ t('card.bank') }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.hover\:scale-102:hover {
  transform: scale(1.02);
}
</style>
