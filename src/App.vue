<script setup>
import { useGameState } from './composables/useGameState'
import GameSetup from './components/GameSetup.vue'
import GameBoard from './components/GameBoard.vue'

const { isSetupPhase } = useGameState()
</script>

<template>
  <GameSetup v-if="isSetupPhase" />
  <GameBoard v-else />
</template>
