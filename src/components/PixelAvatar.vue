<script setup>
import { computed } from 'vue'
import { useI18n } from '../composables/useI18n'
import { getAvatar } from '../avatars'
import { compileSprite, SPRITE_SIZE } from '../avatars/sprite'

const props = defineProps({
  avatarId: {
    type: String,
    default: undefined,
  },
  // 'idle' | 'happy' | 'sad' | 'still'
  mood: {
    type: String,
    default: 'idle',
  },
})

const { t } = useI18n()

const avatar = computed(() => getAvatar(props.avatarId))
const sprite = computed(() => compileSprite(avatar.value))

// Start each avatar at a different moment so they don't move in lockstep.
const offset = `-${(Math.random() * 4).toFixed(2)}s`
</script>

<template>
  <div
    class="pixel-avatar"
    :class="[`mood-${mood}`, `motion-${sprite.motion}`]"
    :style="{ '--offset': offset }"
    role="img"
    :aria-label="t(`avatar.${avatar.id}`)"
  >
    <svg :viewBox="`0 0 ${SPRITE_SIZE} ${SPRITE_SIZE}`" shape-rendering="crispEdges" aria-hidden="true">
      <g v-for="(frame, i) in sprite.frames" :key="i" :class="`frame-${i}`">
        <path v-for="path in frame.paths" :key="path.fill" :fill="path.fill" :d="path.d" />
        <g class="lids">
          <path v-for="path in frame.blink" :key="path.fill" :fill="path.fill" :d="path.d" />
        </g>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.pixel-avatar {
  aspect-ratio: 1;
  width: 100%;
  animation: var(--motion, none) var(--motion-time, 1.2s) steps(4) var(--offset) infinite;
}

.pixel-avatar svg {
  display: block;
  width: 100%;
  height: 100%;
}

.frame-0 { animation: frame-a 0.9s steps(1) var(--offset) infinite; }
.frame-1 { animation: frame-b 0.9s steps(1) var(--offset) infinite; }
.lids { opacity: 0; animation: blink 3.6s steps(1) var(--offset) infinite; }

.motion-bob { --motion: bob; }
.motion-hop { --motion: hop; --motion-time: 1.6s; }
.motion-float { --motion: float; --motion-time: 2s; }
.motion-sway { --motion: sway; --motion-time: 1.8s; }
.motion-zoom { --motion: zoom; --motion-time: 0.9s; }

.mood-happy { animation: cheer 0.35s ease-out 0s infinite; }
.mood-happy .frame-0, .mood-happy .frame-1 { animation-duration: 0.3s; }
.mood-sad { animation: shiver 0.15s steps(2) 0s infinite; }

.mood-still, .mood-still .frame-0 { animation: none; }
.mood-still .frame-1 { animation: none; opacity: 0; }
.mood-still .lids { animation: none; opacity: 1; }

@keyframes frame-a { 0% { opacity: 1; } 50%, 100% { opacity: 0; } }
@keyframes frame-b { 0% { opacity: 0; } 50%, 100% { opacity: 1; } }
@keyframes blink { 0% { opacity: 0; } 94%, 100% { opacity: 1; } }

@keyframes bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6%); } }
@keyframes hop { 0%, 60%, 100% { transform: translateY(0); } 80% { transform: translateY(-14%); } }
@keyframes float { 0%, 100% { transform: translateY(3%); } 50% { transform: translateY(-9%); } }
@keyframes sway { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
@keyframes zoom { 0%, 100% { transform: translateX(-4%); } 50% { transform: translateX(4%); } }
@keyframes cheer { 0%, 100% { transform: translateY(0) scale(1.05, 0.95); } 50% { transform: translateY(-20%) scale(0.95, 1.05); } }
@keyframes shiver { 0%, 100% { transform: translateX(-5%); } 50% { transform: translateX(5%); } }

@media (prefers-reduced-motion: reduce) {
  .pixel-avatar, .pixel-avatar * { animation: none !important; }
  .frame-1 { opacity: 0; }
}
</style>
