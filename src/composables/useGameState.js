import { computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'

const PLAYER_COLORS = [
  { bg: 'bg-monopoly-red', text: 'text-white', border: 'border-monopoly-red', hex: '#E74C3C' },
  { bg: 'bg-monopoly-blue', text: 'text-white', border: 'border-monopoly-blue', hex: '#3498DB' },
  { bg: 'bg-monopoly-green', text: 'text-white', border: 'border-monopoly-green', hex: '#2ECC71' },
  { bg: 'bg-monopoly-purple', text: 'text-white', border: 'border-monopoly-purple', hex: '#9B59B6' },
]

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

  function addPlayer(name) {
    if (gameState.value.players.length >= 4) return false
    if (!name.trim()) return false
    
    const colorIndex = gameState.value.players.length
    gameState.value.players.push({
      id: crypto.randomUUID(),
      name: name.trim(),
      balance: gameState.value.startingMoney,
      color: PLAYER_COLORS[colorIndex],
      isBankrupt: false,
      createdAt: Date.now(),
    })
    return true
  }

  function removePlayer(playerId) {
    const index = gameState.value.players.findIndex(p => p.id === playerId)
    if (index > -1) {
      gameState.value.players.splice(index, 1)
      gameState.value.players.forEach((player, i) => {
        player.color = PLAYER_COLORS[i]
      })
    }
  }

  function updatePlayerName(playerId, newName) {
    const player = gameState.value.players.find(p => p.id === playerId)
    if (player && newName.trim()) {
      player.name = newName.trim()
    }
  }

  function startGame() {
    if (gameState.value.players.length < 2) return false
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
    updatePlayerName,
    startGame,
    getPlayerById,
    updatePlayerBalance,
    markPlayerBankrupt,
    setWinner,
    checkGameEnd,
    endGameManually,
    restartGame,
    fullReset,
    PLAYER_COLORS,
    DEFAULT_STARTING_MONEY,
  }
}
