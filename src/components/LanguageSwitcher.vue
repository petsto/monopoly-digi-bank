<script setup>
import { useI18n } from '../composables/useI18n'
import { useSound } from '../composables/useSound'

defineProps({
  // Show only the language code, for tight spots like the game header
  compact: {
    type: Boolean,
    default: false,
  },
})

const { LOCALES, localeId, locale, t } = useI18n()
const { play } = useSound()
</script>

<template>
  <!-- An invisible native select on top gives us the phone's own picker and keyboard support. -->
  <div
    class="relative rounded-xl flex items-center gap-1.5 font-display font-semibold text-board-brown
           transition-all focus-within:ring-2 focus-within:ring-monopoly-blue"
    :class="compact ? 'p-2 text-sm hover:bg-gray-100' : 'px-3 py-2 bg-white shadow-playful hover:bg-gray-50'"
    :title="t('language.label')"
  >
    <span v-if="!compact" aria-hidden="true">🌐</span>
    <span aria-hidden="true">{{ compact ? locale.id.toUpperCase() : locale.name }}</span>
    <span v-if="!compact" aria-hidden="true" class="text-xs opacity-60">▾</span>
    <select
      v-model="localeId"
      :aria-label="t('language.label')"
      class="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-base text-gray-800"
      @change="play('tap')"
    >
      <option v-for="option in LOCALES" :key="option.id" :value="option.id" :lang="option.lang">
        {{ option.name }}
      </option>
    </select>
  </div>
</template>
