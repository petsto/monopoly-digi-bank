<script setup>
import { useSound } from '../composables/useSound'

const { isMuted } = useSound()
</script>

<template>
  <button
    @click="isMuted = !isMuted"
    class="p-2 rounded-xl hover:bg-gray-100 transition-all"
    :title="isMuted ? 'Turn sound on' : 'Turn sound off'"
    :aria-label="isMuted ? 'Turn sound on' : 'Turn sound off'"
  >
    {{ isMuted ? '🔇' : '🔊' }}
  </button>
</template>
