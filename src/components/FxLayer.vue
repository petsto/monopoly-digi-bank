<script setup>
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { attachCanvas } from '../composables/useEffects'

const canvasRef = useTemplateRef('canvas')

onMounted(() => attachCanvas(canvasRef.value))
onBeforeUnmount(() => attachCanvas(null))
</script>

<template>
  <Teleport to="body">
    <canvas ref="canvas" class="fx-layer" aria-hidden="true"></canvas>
  </Teleport>
</template>

<style scoped>
.fx-layer {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 60;
  pointer-events: none;
  image-rendering: pixelated;
}
</style>
