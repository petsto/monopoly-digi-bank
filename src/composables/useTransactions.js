import { computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { useGameState } from './useGameState'
import { useI18n } from './useI18n'

const MAX_HISTORY_LENGTH = 50

const transactionHistory = useLocalStorage('monopoly-bank-history', [])

/** Returns null for anything that isn't a positive, finite number. */
function parseAmount(value) {
  const amount = Number(value)
  return Number.isFinite(amount) && amount > 0 ? amount : null
}

export function useTransactions() {
  const { t } = useI18n()
  const { 
    getPlayerById, 
    updatePlayerBalance, 
    markPlayerBankrupt, 
    checkGameEnd,
    activePlayers,
  } = useGameState()

  const history = computed(() => transactionHistory.value)
  
  const recentHistory = computed(() => 
    transactionHistory.value.slice(0, 10)
  )

  function addToHistory(transaction) {
    transactionHistory.value.unshift({
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      ...transaction,
    })
    
    if (transactionHistory.value.length > MAX_HISTORY_LENGTH) {
      transactionHistory.value = transactionHistory.value.slice(0, MAX_HISTORY_LENGTH)
    }
  }

  function transferBetweenPlayers(fromPlayerId, toPlayerId, amount) {
    const fromPlayer = getPlayerById(fromPlayerId)
    const toPlayer = getPlayerById(toPlayerId)
    
    if (!fromPlayer || !toPlayer) {
      return { success: false, error: { key: 'error.playerNotFound' } }
    }
    
    if (fromPlayer.isBankrupt) {
      return { success: false, error: { key: 'error.isBankrupt', params: { name: fromPlayer.name } } }
    }

    if (toPlayer.isBankrupt) {
      return { success: false, error: { key: 'error.isBankrupt', params: { name: toPlayer.name } } }
    }
    
    const transferAmount = parseAmount(amount)
    if (transferAmount === null) {
      return { success: false, error: { key: 'error.invalidAmount' } }
    }

    const newBalance = fromPlayer.balance - transferAmount
    
    if (newBalance <= 0) {
      // Read the balance first: going bankrupt resets it to 0.
      const amountPaid = fromPlayer.balance
      markPlayerBankrupt(fromPlayerId)
      updatePlayerBalance(toPlayerId, toPlayer.balance + amountPaid)
      
      addToHistory({
        type: 'bankruptcy-transfer',
        from: { id: fromPlayer.id, name: fromPlayer.name },
        to: { id: toPlayer.id, name: toPlayer.name },
        amount: amountPaid,
        attemptedAmount: transferAmount,
      })
      
      const gameEnded = checkGameEnd()
      
      return { 
        success: true, 
        bankruptcy: true, 
        bankruptPlayer: fromPlayer.name,
        gameEnded,
        fromId: fromPlayerId,
        toId: toPlayerId,
        amount: amountPaid,
      }
    }
    
    updatePlayerBalance(fromPlayerId, newBalance)
    updatePlayerBalance(toPlayerId, toPlayer.balance + transferAmount)
    
    addToHistory({
      type: 'player-transfer',
      from: { id: fromPlayer.id, name: fromPlayer.name },
      to: { id: toPlayer.id, name: toPlayer.name },
      amount: transferAmount,
    })
    
    return { success: true, fromId: fromPlayerId, toId: toPlayerId, amount: transferAmount }
  }

  function receiveFromBank(playerId, amount) {
    const player = getPlayerById(playerId)
    
    if (!player) {
      return { success: false, error: { key: 'error.playerNotFound' } }
    }
    
    if (player.isBankrupt) {
      return { success: false, error: { key: 'error.isBankrupt', params: { name: player.name } } }
    }
    
    const receiveAmount = parseAmount(amount)
    if (receiveAmount === null) {
      return { success: false, error: { key: 'error.invalidAmount' } }
    }
    
    updatePlayerBalance(playerId, player.balance + receiveAmount)
    
    addToHistory({
      type: 'bank-give',
      to: { id: player.id, name: player.name },
      amount: receiveAmount,
    })
    
    return { success: true, toId: playerId, amount: receiveAmount }
  }

  function payToBank(playerId, amount) {
    const player = getPlayerById(playerId)
    
    if (!player) {
      return { success: false, error: { key: 'error.playerNotFound' } }
    }
    
    if (player.isBankrupt) {
      return { success: false, error: { key: 'error.isBankrupt', params: { name: player.name } } }
    }
    
    const payAmount = parseAmount(amount)
    if (payAmount === null) {
      return { success: false, error: { key: 'error.invalidAmount' } }
    }
    
    const newBalance = player.balance - payAmount
    
    if (newBalance <= 0) {
      // Read the balance first: going bankrupt resets it to 0.
      const amountPaid = player.balance
      markPlayerBankrupt(playerId)
      
      addToHistory({
        type: 'bankruptcy-bank',
        from: { id: player.id, name: player.name },
        amount: amountPaid,
        attemptedAmount: payAmount,
      })
      
      const gameEnded = checkGameEnd()
      
      return { 
        success: true, 
        bankruptcy: true, 
        bankruptPlayer: player.name,
        gameEnded,
        fromId: playerId,
        amount: amountPaid,
      }
    }
    
    updatePlayerBalance(playerId, newBalance)
    
    addToHistory({
      type: 'bank-take',
      from: { id: player.id, name: player.name },
      amount: payAmount,
    })
    
    return { success: true, fromId: playerId, amount: payAmount }
  }

  function clearHistory() {
    transactionHistory.value = []
  }

  function formatTransaction({ type, from, to, amount }) {
    const params = { from: from?.name, to: to?.name, amount: `${amount} 🪙` }

    switch (type) {
      case 'player-transfer':
      case 'bank-give':
      case 'bank-take':
      case 'bankruptcy-transfer':
      case 'bankruptcy-bank':
        return t(`transaction.${type}`, params)
      default:
        return t('transaction.unknown')
    }
  }

  function getTransactionIcon(type) {
    switch (type) {
      case 'player-transfer':
        return '↔️'
      case 'bank-give':
        return '🏦➡️'
      case 'bank-take':
        return '➡️🏦'
      case 'bankruptcy-transfer':
      case 'bankruptcy-bank':
        return '💸'
      default:
        return '💰'
    }
  }

  return {
    history,
    recentHistory,
    transferBetweenPlayers,
    receiveFromBank,
    payToBank,
    clearHistory,
    formatTransaction,
    getTransactionIcon,
  }
}
