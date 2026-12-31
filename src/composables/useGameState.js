import { computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { randomAvatarId } from '../avatars'

const DEFAULT_STARTING_MONEY = 20

function createDefaultGameState() {
  return {
    phase: 'setup',
    startingMoney: DEFAULT_STARTING_MONEY,
    players: [],
    bankruptPlayers: [],
    winner: null,
  }
}

const gameState = useLocalStorage('monopoly-bank-state', createDefaultGameState())

// Games saved before avatars existed get a random one per player.
gameState.value.players.forEach(player => {
  player.avatarId ??= randomAvatarId(gameState.value.players.map(p => p.avatarId))
})
if (gameState.value.winner) {
  gameState.value.winner.avatarId ??= gameState.value.players.find(p => p.id === gameState.value.winner.id)?.avatarId
}

export function useGameState() {
  const isSetupPhase = computed(() => gameState.value.phase === 'setup')
  const isPlayPhase = computed(() => gameState.value.phase === 'playing')
  const isGameOver = computed(() => gameState.value.phase === 'gameover')
  
  const activePlayers = computed(() => 
    gameState.value.players.filter(p => !p.isBankrupt)
  )
  
  const playerCount = computed(() => gameState.value.players.length)
  const activePlayerCount = computed(() => activePlayers.value.length)

  function setStartingMoney(amount) {
    gameState.value.startingMoney = Math.max(1, Number(amount) || DEFAULT_STARTING_MONEY)
  }

  function addPlayer({ name, color, avatarId }) {
    if (gameState.value.players.length >= 4) return false
    if (!name.trim()) return false
    
    gameState.value.players.push({
      id: crypto.randomUUID(),
      name: name.trim(),
      balance: gameState.value.startingMoney,
      color,
      avatarId,
      isBankrupt: false,
      createdAt: Date.now(),
    })
    return true
  }

  function removePlayer(playerId) {
    const index = gameState.value.players.findIndex(p => p.id === playerId)
    if (index > -1) {
      gameState.value.players.splice(index, 1)
    }
  }

  function updatePlayer(playerId, { name, color, avatarId }) {
    const player = getPlayerById(playerId)
    if (!player || !name.trim()) return false
    Object.assign(player, { name: name.trim(), color, avatarId })
    return true
  }

  function startGame() {
    if (gameState.value.players.length < 2) return false
    // Starting coins may have changed after some players were added.
    gameState.value.players.forEach(player => {
      player.balance = gameState.value.startingMoney
    })
    gameState.value.phase = 'playing'
    return true
  }

  function getPlayerById(playerId) {
    return gameState.value.players.find(p => p.id === playerId)
  }

  function updatePlayerBalance(playerId, newBalance) {
    const player = getPlayerById(playerId)
    if (player) {
      player.balance = newBalance
    }
  }

  function markPlayerBankrupt(playerId) {
    const player = getPlayerById(playerId)
    if (player) {
      player.isBankrupt = true
      player.balance = 0
      gameState.value.bankruptPlayers.push({
        ...player,
        bankruptAt: Date.now(),
      })
    }
  }

  function setWinner(player) {
    gameState.value.winner = { ...player }
    gameState.value.phase = 'gameover'
  }

  function checkGameEnd() {
    const active = activePlayers.value
    if (active.length === 1) {
      setWinner(active[0])
      return true
    }
    return false
  }

  function endGameManually() {
    const active = activePlayers.value
    if (active.length === 0) return
    
    const winner = active.reduce((highest, player) => 
      player.balance > highest.balance ? player : highest
    , active[0])
    
    setWinner(winner)
  }

  function restartGame() {
    gameState.value.players.forEach(player => {
      player.balance = gameState.value.startingMoney
      player.isBankrupt = false
    })
    gameState.value.bankruptPlayers = []
    gameState.value.winner = null
    gameState.value.phase = 'playing'
  }

  function fullReset() {
    Object.assign(gameState.value, createDefaultGameState())
  }

  return {
    gameState,
    isSetupPhase,
    isPlayPhase,
    isGameOver,
    activePlayers,
    playerCount,
    activePlayerCount,
    setStartingMoney,
    addPlayer,
    removePlayer,
    updatePlayer,
    startGame,
    getPlayerById,
    updatePlayerBalance,
    markPlayerBankrupt,
    setWinner,
    checkGameEnd,
    endGameManually,
    restartGame,
    fullReset,
  }
}
