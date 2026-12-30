<script setup>
import { useEventListener } from '@vueuse/core'
import { useGameState } from './composables/useGameState'
import { useSound } from './composables/useSound'
import GameSetup from './components/GameSetup.vue'
import GameBoard from './components/GameBoard.vue'
import FxLayer from './components/FxLayer.vue'

const { isSetupPhase } = useGameState()
const { play } = useSound()

// Every button gets a tap sound, unless it opts out because it plays its own.
useEventListener(document, 'click', (event) => {
  const button = event.target.closest('button')
  if (button && !('ownSound' in button.dataset)) play('tap')
})
</script>

<template>
  <GameSetup v-if="isSetupPhase" />
  <GameBoard v-else />
  <FxLayer />
</template>
