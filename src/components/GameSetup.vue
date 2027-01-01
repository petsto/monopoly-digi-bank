<script setup>
import { shallowRef, computed, nextTick, useTemplateRef } from 'vue'
import { useGameState } from '../composables/useGameState'
import { useI18n } from '../composables/useI18n'
import { useSound } from '../composables/useSound'
import { centerOf, puff, sparkle } from '../composables/useEffects'
import { AVATAR_SETS } from '../avatars'
import LanguageSwitcher from './LanguageSwitcher.vue'
import PixelAvatar from './PixelAvatar.vue'
import PlayerEditor from './PlayerEditor.vue'
import SoundToggle from './SoundToggle.vue'

const { 
  gameState, 
  addPlayer, 
  updatePlayer,
  removePlayer, 
  setStartingMoney, 
  startGame,
} = useGameState()

const { t } = useI18n()
const { play } = useSound()

const listRef = useTemplateRef('list')
const editingId = shallowRef(null)

const canAddPlayer = computed(() => gameState.value.players.length < 4)
const canStartGame = computed(() => gameState.value.players.length >= 2)
const editingPlayer = computed(() => gameState.value.players.find(p => p.id === editingId.value) ?? null)
const otherPlayers = computed(() => gameState.value.players.filter(p => p.id !== editingId.value))

// A fresh editor per new player / edited player
const editorKey = computed(() => editingId.value ?? `new-${gameState.value.players.length}`)

const parade = AVATAR_SETS.flatMap(set =>
  [...set.avatars].sort(() => Math.random() - 0.5).slice(0, 3)
)

function handleStartingMoneyChange(event) {
  setStartingMoney(event.target.value)
  // Clearing the field when the amount is already 20 changes no state, so Vue would leave it empty.
  event.target.value = gameState.value.startingMoney
}

async function handleSubmit(details) {
  let playerId = editingId.value
  if (playerId) {
    updatePlayer(playerId, details)
    editingId.value = null
  } else {
    if (!addPlayer(details)) return
    playerId = gameState.value.players.at(-1).id
  }
  play('join')

  await nextTick()
  const row = listRef.value?.querySelector(`[data-player-row="${playerId}"]`)
  row?.scrollIntoView({ block: 'center', behavior: 'instant' })
  const point = centerOf(row?.querySelector('[data-avatar]'))
  puff(point, { size: 1.3 })
  sparkle(point)
}

function handleRemove(player, event) {
  puff(centerOf(event.currentTarget))
  play('remove')
  if (editingId.value === player.id) editingId.value = null
  removePlayer(player.id)
}

function handleStartGame() {
  if (canStartGame.value) {
    startGame()
    play('start')
  }
}
</script>

<template>
  <div class="min-h-screen p-4 md:p-8 flex flex-col items-center relative">
    <div class="absolute top-2 left-2 md:top-4 md:left-4">
      <LanguageSwitcher />
    </div>
    <SoundToggle class="absolute top-2 right-2 md:top-4 md:right-4 text-xl" />
    <div class="w-full max-w-lg">
      <header class="text-center mt-12 md:mt-0 mb-8">
        <h1 class="font-display text-4xl md:text-5xl font-bold text-board-brown text-shadow-lg mb-2">
          🎩 {{ t('app.title') }}
        </h1>
        <p class="font-body text-lg text-board-brown/70">
          {{ t('setup.subtitle') }}
        </p>
        <div class="flex justify-center gap-2 mt-4" aria-hidden="true">
          <PixelAvatar v-for="avatar in parade" :key="avatar.id" :avatar-id="avatar.id" class="max-w-10" />
        </div>
      </header>

      <div class="bg-white rounded-3xl shadow-playful-lg p-6 mb-6">
        <h2 class="font-display text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          🪙 {{ t('setup.startingCoins') }}
        </h2>
        
        <div class="flex items-center gap-3">
          <span class="text-2xl font-bold text-monopoly-green">🪙</span>
          <input
            type="number"
            :value="gameState.startingMoney"
            @change="handleStartingMoneyChange"
            min="1"
            step="1"
            class="input-playful text-center text-xl font-bold"
          />
        </div>
        
        <div class="flex gap-2 mt-3 flex-wrap">
          <button
            v-for="amount in [15, 20, 25, 50]"
            :key="amount"
            @click="setStartingMoney(amount)"
            class="px-3 py-1 rounded-full text-sm font-semibold transition-all"
            :class="gameState.startingMoney === amount 
              ? 'bg-monopoly-green text-white' 
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
          >
            {{ amount }}
          </button>
        </div>
      </div>

      <div class="bg-white rounded-3xl shadow-playful-lg p-6 mb-6">
        <h2 class="font-display text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          👥 {{ t('setup.players') }}
          <span class="text-sm font-normal text-gray-500">
            ({{ gameState.players.length }}/4)
          </span>
        </h2>

        <div 
          v-if="gameState.players.length > 0"
          ref="list"
          class="space-y-3 mb-6"
        >
          <div
            v-for="player in gameState.players"
            :key="player.id"
            :data-player-row="player.id"
            class="flex items-center gap-3 p-3 rounded-2xl animate-pop"
            :class="[player.color.bg, { 'ring-4 ring-gray-800': player.id === editingId }]"
          >
            <div class="avatar-tile w-14 shrink-0 p-1" data-avatar>
              <PixelAvatar :avatar-id="player.avatarId" />
            </div>
            
            <span class="flex-1 min-w-0 truncate font-body font-bold text-lg" :class="player.color.text">
              {{ player.name }}
            </span>
            
            <button
              @click="editingId = player.id"
              class="w-9 h-9 rounded-full bg-white/30 hover:bg-white/50 
                     flex items-center justify-center transition-all"
              :aria-label="t('setup.editPlayer', { name: player.name })"
            >
              ✏️
            </button>
            <button
              @click="handleRemove(player, $event)"
              data-own-sound
              :aria-label="t('setup.removePlayer', { name: player.name })"
              class="w-9 h-9 rounded-full bg-white/30 hover:bg-white/50 
                     flex items-center justify-center transition-all"
              :class="player.color.text"
            >
              ✕
            </button>
          </div>
        </div>

        <PlayerEditor
          v-if="canAddPlayer || editingPlayer"
          :key="editorKey"
          :player="editingPlayer"
          :other-players="otherPlayers"
          @submit="handleSubmit"
          @cancel="editingId = null"
        />
        
        <div v-else class="text-center py-4">
          <p class="font-display text-lg text-gray-600">
            🎉 {{ t('setup.maxPlayers') }}
          </p>
        </div>
      </div>

      <button
        @click="handleStartGame"
        data-own-sound
        :disabled="!canStartGame"
        class="w-full btn-primary text-xl py-4"
        :class="canStartGame 
          ? 'bg-monopoly-green hover:bg-monopoly-green/90' 
          : 'bg-gray-300 cursor-not-allowed shadow-none'"
      >
        {{ canStartGame ? `🎲 ${t('setup.start')}` : t('setup.needPlayers') }}
      </button>
    </div>
  </div>
</template>
