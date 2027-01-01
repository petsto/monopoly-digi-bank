<script setup>
import { computed } from 'vue'
import { useI18n } from '../composables/useI18n'
import { useTransactions } from '../composables/useTransactions'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close'])

const { t } = useI18n()
const { history, formatTransaction, getTransactionIcon, clearHistory } = useTransactions()

const hasHistory = computed(() => history.value.length > 0)

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false,
  })
}

function handleClearHistory() {
  if (confirm(t('confirm.clearHistory'))) {
    clearHistory()
  }
}
</script>

<template>
  <Teleport to="body">
    <div 
      v-if="isOpen"
      class="fixed inset-0 bg-black/30 z-40"
      @click="emit('close')"
    ></div>
    
    <div 
      class="drawer overflow-hidden flex flex-col"
      :class="isOpen ? 'drawer-open' : 'drawer-closed'"
    >
      <div class="p-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-monopoly-blue to-monopoly-purple">
        <h2 class="font-display text-xl font-bold text-white flex items-center gap-2">
          📜 {{ t('history.title') }}
        </h2>
        <button
          @click="emit('close')"
          class="p-2 rounded-full hover:bg-white/20 text-white transition-all"
        >
          ✕
        </button>
      </div>

      <div class="flex-1 overflow-y-auto p-4">
        <div v-if="hasHistory" class="space-y-3">
          <div
            v-for="transaction in history"
            :key="transaction.id"
            class="p-3 rounded-xl bg-gray-50 border border-gray-100"
          >
            <div class="flex items-start gap-3">
              <span class="text-xl">
                {{ getTransactionIcon(transaction.type) }}
              </span>
              <div class="flex-1 min-w-0">
                <p class="font-body font-semibold text-gray-800 text-sm">
                  {{ formatTransaction(transaction) }}
                </p>
                <p class="text-xs text-gray-500 mt-1">
                  {{ formatTime(transaction.timestamp) }}
                </p>
              </div>
              <span 
                class="font-display font-bold text-sm whitespace-nowrap"
                :class="transaction.type === 'bank-give' 
                  ? 'text-monopoly-green' 
                  : transaction.type.includes('bankruptcy') 
                    ? 'text-monopoly-red'
                    : 'text-gray-700'"
              >
                {{ transaction.amount }} 🪙
              </span>
            </div>
          </div>
        </div>

        <div v-else class="flex flex-col items-center justify-center h-full text-center py-12">
          <span class="text-6xl mb-4">📭</span>
          <p class="font-display text-lg text-gray-500">
            {{ t('history.empty') }}
          </p>
          <p class="text-sm text-gray-400 mt-1">
            {{ t('history.emptyHint') }}
          </p>
        </div>
      </div>

      <div v-if="hasHistory" class="p-4 border-t border-gray-100">
        <button
          @click="handleClearHistory"
          class="w-full py-2 rounded-xl border-2 border-gray-200 
                 text-gray-500 font-display font-semibold text-sm
                 hover:border-monopoly-red hover:text-monopoly-red transition-all"
        >
          🗑️ {{ t('history.clear') }}
        </button>
      </div>
    </div>
  </Teleport>
</template>
