<script setup>
import { shallowRef, computed } from 'vue'
import { useGameState } from '../composables/useGameState'

const { 
  gameState, 
  addPlayer, 
  removePlayer, 
  setStartingMoney, 
  startGame,
  PLAYER_COLORS,
  DEFAULT_STARTING_MONEY,
} = useGameState()

const newPlayerName = shallowRef('')
const errorMessage = shallowRef('')

const canAddPlayer = computed(() => gameState.value.players.length < 4)
const canStartGame = computed(() => gameState.value.players.length >= 2)

function handleAddPlayer() {
  errorMessage.value = ''
  
  if (!newPlayerName.value.trim()) {
    errorMessage.value = 'Please enter a name'
    return
  }
  
  if (gameState.value.players.some(p => 
    p.name.toLowerCase() === newPlayerName.value.trim().toLowerCase()
  )) {
    errorMessage.value = 'This name is already taken'
    return
  }
  
  const success = addPlayer(newPlayerName.value)
  if (success) {
    newPlayerName.value = ''
  }
}

function handleKeypress(event) {
  if (event.key === 'Enter') {
    handleAddPlayer()
  }
}

function handleStartGame() {
  if (canStartGame.value) {
    startGame()
  }
}
</script>

<template>
  <div class="min-h-screen p-4 md:p-8 flex flex-col items-center">
    <div class="w-full max-w-lg">
      <header class="text-center mb-8">
        <h1 class="font-display text-4xl md:text-5xl font-bold text-board-brown text-shadow-lg mb-2">
          🎩 Monopoly Bank
        </h1>
        <p class="font-body text-lg text-board-brown/70">
          Set up your game!
        </p>
      </header>

      <div class="bg-white rounded-3xl shadow-playful-lg p-6 mb-6">
        <h2 class="font-display text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          🪙 Starting Coins
        </h2>
        
        <div class="flex items-center gap-3">
          <span class="text-2xl font-bold text-monopoly-green">🪙</span>
          <input
            type="number"
            :value="gameState.startingMoney"
            @input="setStartingMoney($event.target.value)"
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
          👥 Players
          <span class="text-sm font-normal text-gray-500">
            ({{ gameState.players.length }}/4)
          </span>
        </h2>

        <div 
          v-if="gameState.players.length > 0"
          class="space-y-3 mb-4"
        >
          <div
            v-for="(player, index) in gameState.players"
            :key="player.id"
            class="flex items-center gap-3 p-3 rounded-2xl animate-pop"
            :class="player.color.bg"
          >
            <div 
              class="w-10 h-10 rounded-full bg-white/30 flex items-center justify-center font-display font-bold text-lg"
              :class="player.color.text"
            >
              {{ index + 1 }}
            </div>
            
            <span class="flex-1 font-body font-bold text-lg" :class="player.color.text">
              {{ player.name }}
            </span>
            
            <button
              @click="removePlayer(player.id)"
              class="w-8 h-8 rounded-full bg-white/30 hover:bg-white/50 
                     flex items-center justify-center transition-all"
              :class="player.color.text"
            >
              ✕
            </button>
          </div>
        </div>

        <div v-if="canAddPlayer" class="space-y-3">
          <div class="flex gap-2">
            <input
              v-model="newPlayerName"
              type="text"
              placeholder="Enter player name..."
              maxlength="20"
              class="input-playful flex-1"
              @keypress="handleKeypress"
            />
            <button
              @click="handleAddPlayer"
              class="btn-primary bg-monopoly-blue hover:bg-monopoly-blue/90 px-4"
            >
              Add
            </button>
          </div>
          
          <p v-if="errorMessage" class="text-monopoly-red font-semibold text-sm">
            {{ errorMessage }}
          </p>
          
          <div class="flex items-center gap-2">
            <span class="text-sm text-gray-500">Next color:</span>
            <div 
              class="w-6 h-6 rounded-full border-2 border-white shadow"
              :style="{ backgroundColor: PLAYER_COLORS[gameState.players.length]?.hex }"
            ></div>
          </div>
        </div>
        
        <div v-else class="text-center py-4">
          <p class="font-display text-lg text-gray-600">
            🎉 Maximum players reached!
          </p>
        </div>
      </div>

      <button
        @click="handleStartGame"
        :disabled="!canStartGame"
        class="w-full btn-primary text-xl py-4"
        :class="canStartGame 
          ? 'bg-monopoly-green hover:bg-monopoly-green/90' 
          : 'bg-gray-300 cursor-not-allowed shadow-none'"
      >
        {{ canStartGame ? '🎲 Start Game!' : 'Add at least 2 players' }}
      </button>
    </div>
  </div>
</template>
