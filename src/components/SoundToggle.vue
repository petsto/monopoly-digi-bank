<script setup>
import { useI18n } from '../composables/useI18n'
import { useSound } from '../composables/useSound'

const { t } = useI18n()
const { isMuted } = useSound()
</script>

<template>
  <button
    @click="isMuted = !isMuted"
    class="p-2 rounded-xl hover:bg-gray-100 transition-all"
    :title="t(isMuted ? 'sound.on' : 'sound.off')"
    :aria-label="t(isMuted ? 'sound.on' : 'sound.off')"
  >
    {{ isMuted ? '🔇' : '🔊' }}
  </button>
</template>
