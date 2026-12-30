<script setup>
import { computed, reactive, shallowRef } from 'vue'
import { AVATAR_SETS, getAvatar, getAvatarSetId, randomAvatarId } from '../avatars'
import { PLAYER_COLORS } from '../composables/playerColors'
import { useSound } from '../composables/useSound'
import PixelAvatar from './PixelAvatar.vue'

const props = defineProps({
  // Player being edited, or null when adding a new one
  player: {
    type: Object,
    default: null,
  },
  otherPlayers: {
    type: Array,
    required: true,
  },
})

const emit = defineEmits(['submit', 'cancel'])

const { play, chirp } = useSound()

const takenColors = computed(() => props.otherPlayers.map(p => p.color.hex))
const takenAvatars = computed(() => props.otherPlayers.map(p => p.avatarId))
const freeColors = computed(() => PLAYER_COLORS.filter(c => !takenColors.value.includes(c.hex)))

const randomColor = () => freeColors.value[Math.floor(Math.random() * freeColors.value.length)]

const draft = reactive({
  name: props.player?.name ?? '',
  color: props.player?.color ?? randomColor(),
  avatarId: props.player?.avatarId ?? randomAvatarId(takenAvatars.value),
})

const activeSetId = shallowRef(getAvatarSetId(draft.avatarId))
const activeSet = computed(() => AVATAR_SETS.find(set => set.id === activeSetId.value))
const errorMessage = shallowRef('')

function selectAvatar(avatarId) {
  draft.avatarId = avatarId
  chirp(avatarId)
}

function surpriseMe() {
  draft.color = randomColor()
  selectAvatar(randomAvatarId([...takenAvatars.value, draft.avatarId]))
  activeSetId.value = getAvatarSetId(draft.avatarId)
}

function handleSubmit() {
  const name = draft.name.trim()
  const isTaken = props.otherPlayers.some(p => p.name.toLowerCase() === name.toLowerCase())
  errorMessage.value = !name ? 'Please enter a name' : isTaken ? 'This name is already taken' : ''
  if (errorMessage.value) {
    play('error')
    return
  }
  emit('submit', { ...draft, name })
}
</script>

<template>
  <form class="space-y-4" @submit.prevent="handleSubmit">
    <div class="flex items-center gap-4 p-4 rounded-2xl transition-colors" :class="draft.color.bg">
      <div class="avatar-tile w-24 shrink-0 p-2">
        <PixelAvatar :key="draft.avatarId" :avatar-id="draft.avatarId" />
      </div>
      <div class="flex-1 min-w-0">
        <p class="font-display font-bold text-xl truncate" :class="draft.color.text">
          {{ draft.name.trim() || 'Your name' }}
        </p>
        <p class="text-sm opacity-80 truncate" :class="draft.color.text">
          {{ getAvatar(draft.avatarId).name }}
        </p>
        <button
          type="button"
          data-own-sound
          class="mt-2 px-3 py-1.5 rounded-xl bg-white/30 hover:bg-white/50 text-sm font-display font-semibold transition-all"
          :class="draft.color.text"
          @click="surpriseMe"
        >
          🎲 Surprise me
        </button>
      </div>
    </div>

    <div>
      <input
        v-model="draft.name"
        type="text"
        placeholder="Enter player name..."
        aria-label="Player name"
        maxlength="20"
        class="input-playful"
      />
      <p v-if="errorMessage" role="alert" class="text-monopoly-red font-semibold text-sm mt-2">
        {{ errorMessage }}
      </p>
    </div>

    <div>
      <h3 class="font-display font-semibold text-gray-700 mb-2">🎨 Pick a color</h3>
      <div class="grid grid-cols-6 gap-2 justify-items-center">
        <button
          v-for="color in PLAYER_COLORS"
          :key="color.hex"
          type="button"
          class="w-10 h-10 rounded-xl border-4 transition-all disabled:opacity-20 disabled:cursor-not-allowed"
          :class="[
            color.bg,
            draft.color.hex === color.hex
              ? 'border-gray-800 scale-110'
              : 'border-white shadow enabled:hover:scale-110',
          ]"
          :disabled="takenColors.includes(color.hex)"
          :aria-label="color.name"
          :aria-pressed="draft.color.hex === color.hex"
          :title="takenColors.includes(color.hex) ? `${color.name} is taken` : color.name"
          @click="draft.color = color"
        ></button>
      </div>
    </div>

    <div>
      <h3 class="font-display font-semibold text-gray-700 mb-2">👾 Pick a buddy</h3>
      <div class="flex gap-2 mb-2">
        <button
          v-for="set in AVATAR_SETS"
          :key="set.id"
          type="button"
          class="flex-1 py-2 rounded-xl font-display font-semibold transition-all"
          :class="activeSetId === set.id ? 'bg-monopoly-purple text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
          :aria-pressed="activeSetId === set.id"
          @click="activeSetId = set.id"
        >
          {{ set.label }}
        </button>
      </div>
      <div class="grid grid-cols-5 gap-2">
        <button
          v-for="avatar in activeSet.avatars"
          :key="avatar.id"
          type="button"
          data-own-sound
          class="avatar-tile p-1 transition-all disabled:opacity-20 disabled:cursor-not-allowed"
          :class="draft.avatarId === avatar.id ? 'ring-4 ring-monopoly-purple' : 'enabled:hover:-translate-y-0.5'"
          :disabled="takenAvatars.includes(avatar.id)"
          :aria-pressed="draft.avatarId === avatar.id"
          :title="avatar.name"
          @click="selectAvatar(avatar.id)"
        >
          <PixelAvatar :avatar-id="avatar.id" />
        </button>
      </div>
    </div>

    <div class="flex gap-2">
      <button
        v-if="player"
        type="button"
        class="px-4 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-600 font-display font-semibold transition-all"
        @click="emit('cancel')"
      >
        Cancel
      </button>
      <button type="submit" data-own-sound class="btn-primary flex-1 bg-monopoly-blue hover:bg-monopoly-blue/90 text-lg">
        {{ player ? 'Save changes' : '➕ Add player' }}
      </button>
    </div>
  </form>
</template>
