<script setup>
import { computed } from 'vue'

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

const formattedBalance = computed(() => 
  `${props.player.balance} 🪙`
)

const isLowBalance = computed(() => props.player.balance <= 3)

function handleClick() {
  if (props.selectable && !props.player.isBankrupt) {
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
    <div v-if="player.isBankrupt" class="absolute inset-0 flex items-center justify-center">
      <span class="font-display text-2xl font-bold text-white bg-black/50 px-4 py-2 rounded-xl -rotate-12">
        BANKRUPT
      </span>
    </div>

    <div class="flex items-center gap-3 mb-3">
      <div 
        class="w-12 h-12 rounded-full bg-white/30 flex items-center justify-center 
               font-display font-bold text-xl shadow-inner"
        :class="player.color.text"
      >
        {{ player.name.charAt(0).toUpperCase() }}
      </div>
      
      <h3 
        class="font-display text-xl font-bold truncate flex-1"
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
      
      <p v-if="isLowBalance && !player.isBankrupt" class="text-xs mt-1 text-white/80">
        ⚠️ Low balance!
      </p>
    </div>

    <div 
      v-if="!player.isBankrupt && !selectable" 
      class="flex gap-2 mt-3"
    >
      <button
        @click.stop="emit('bank-action', { type: 'receive', player })"
        class="flex-1 py-2 rounded-xl bg-white/30 hover:bg-white/50 
               font-display font-semibold text-sm transition-all"
        :class="player.color.text"
      >
        + Bank
      </button>
      <button
        @click.stop="emit('bank-action', { type: 'pay', player })"
        class="flex-1 py-2 rounded-xl bg-white/30 hover:bg-white/50 
               font-display font-semibold text-sm transition-all"
        :class="player.color.text"
      >
        − Bank
      </button>
    </div>
  </div>
</template>

<style scoped>
.hover\:scale-102:hover {
  transform: scale(1.02);
}
</style>
