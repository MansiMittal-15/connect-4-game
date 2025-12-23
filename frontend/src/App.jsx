import { useState, useEffect, useRef } from 'react'
import LandingScreen from './components/LandingScreen'
import GameBoard from './components/GameBoard'
import Leaderboard from './components/Leaderboard'

const WS_URL = 'ws://localhost:4000'

function App() {
  const [gameState, setGameState] = useState('landing') // 'landing', 'waiting', 'playing', 'gameOver'
  const [username, setUsername] = useState('')
  const [ws, setWs] = useState(null)
  const [gameData, setGameData] = useState(null)
  const [connectionStatus, setConnectionStatus] = useState('disconnected')
  const wsRef = useRef(null)
  const reconnectTimeoutRef = useRef(null)

  const connectWebSocket = (user) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return wsRef.current
    }

    const websocket = new WebSocket(WS_URL)
    wsRef.current = websocket

    websocket.onopen = () => {
      console.log('WebSocket connected')
      setConnectionStatus('connected')
      setWs(websocket)
      
      // Send JOIN message
      websocket.send(JSON.stringify({
        type: 'JOIN',
        username: user
      }))
    }

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data)
      handleWebSocketMessage(data)
    }

    websocket.onclose = () => {
      console.log('WebSocket disconnected')
      setConnectionStatus('disconnected')
      
      // Attempt to reconnect if in game
      if (gameState === 'playing' || gameState === 'waiting') {
        setConnectionStatus('reconnecting')
        reconnectTimeoutRef.current = setTimeout(() => {
          if (user) {
            connectWebSocket(user)
          }
        }, 2000)
      }
    }

    websocket.onerror = (error) => {
      console.error('WebSocket error:', error)
      setConnectionStatus('error')
    }

    return websocket
  }

  const handleWebSocketMessage = (data) => {
    switch (data.type) {
      case 'GAME_CREATED':
        setGameData({
          gameId: data.gameId,
          playerNumber: data.playerNumber,
          opponent: data.opponent,
          board: Array(6).fill(null).map(() => Array(7).fill(null)),
          currentTurn: 'player1',
          isMyTurn: data.playerNumber === 1
        })
        setGameState('playing')
        setConnectionStatus('connected')
        break

      case 'GAME_UPDATE':
        setGameData(prev => ({
          ...prev,
          board: data.board,
          currentTurn: data.currentTurn,
          isMyTurn: (prev?.playerNumber === 1 && data.currentTurn === 'player1') ||
                    (prev?.playerNumber === 2 && data.currentTurn === 'player2')
        }))
        break

      case 'GAME_END':
        setGameData(prev => ({
          ...prev,
          winner: data.winner,
          reason: data.reason,
          board: data.board || prev?.board, // Update board with final state including last move
          winningCells: data.winningCells || null // Store winning cells for highlighting
        }))
        setGameState('gameOver')
        break

      case 'RECONNECTED':
        setGameData(prev => {
          if (!prev) {
            // If no previous game data, we can't determine player number
            // This shouldn't happen, but handle gracefully
            return {
              gameId: data.gameId,
              board: data.board,
              currentTurn: data.currentTurn,
              playerNumber: 1, // Default fallback
              opponent: 'Unknown',
              isMyTurn: data.currentTurn === 'player1'
            }
          }
          return {
            ...prev,
            gameId: data.gameId,
            board: data.board,
            currentTurn: data.currentTurn,
            isMyTurn: (prev.playerNumber === 1 && data.currentTurn === 'player1') ||
                      (prev.playerNumber === 2 && data.currentTurn === 'player2')
          }
        })
        setGameState('playing')
        setConnectionStatus('connected')
        break

      default:
        console.log('Unknown message type:', data.type)
    }
  }

  const handleFindMatch = (user) => {
    setUsername(user)
    setGameState('waiting')
    connectWebSocket(user)
  }

  const handleMakeMove = (column) => {
    if (!ws || ws.readyState !== WebSocket.OPEN) return
    if (!gameData?.isMyTurn) return

    ws.send(JSON.stringify({
      type: 'MOVE',
      gameId: gameData.gameId,
      column: column
    }))
  }

  const handlePlayAgain = () => {
    setGameState('landing')
    setGameData(null)
    setUsername('')
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
    }
  }

  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close()
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
    }
  }, [])

  return (
    <div className="w-full max-w-6xl flex flex-col items-center gap-5">
      {gameState === 'landing' && (
        <LandingScreen onFindMatch={handleFindMatch} />
      )}
      
      {(gameState === 'waiting' || gameState === 'playing' || gameState === 'gameOver') && (
        <div className="w-full flex flex-col items-center gap-5">
          {connectionStatus === 'reconnecting' && (
            <div className="px-8 py-4 bg-yellow-100 text-yellow-800 rounded-lg shadow-md text-lg">
              Disconnected. Reconnecting...
            </div>
          )}
          
          {gameState === 'waiting' && (
            <div className="px-8 py-4 bg-white rounded-lg shadow-md text-lg text-gray-800">
              Waiting for opponent...
            </div>
          )}

          {gameState === 'playing' && gameData && (
            <GameBoard
              board={gameData.board}
              playerNumber={gameData.playerNumber}
              opponent={gameData.opponent}
              isMyTurn={gameData.isMyTurn}
              onMakeMove={handleMakeMove}
              username={username}
              winningCells={null}
            />
          )}

          {gameState === 'gameOver' && gameData && (
            <div className="flex flex-col items-center gap-8">
              <GameBoard
                board={gameData.board}
                playerNumber={gameData.playerNumber}
                opponent={gameData.opponent}
                isMyTurn={false}
                onMakeMove={() => {}}
                username={username}
                disabled={true}
                winningCells={gameData.winningCells}
              />
              <div className="text-center py-8 px-8 bg-white rounded-lg shadow-lg">
                {gameData.winner === username ? (
                  <h2 className="text-4xl mb-2.5 text-gray-800">You Win! 🎉</h2>
                ) : gameData.winner === 'DRAW' ? (
                  <h2 className="text-4xl mb-2.5 text-gray-800">Draw! 🤝</h2>
                ) : (
                  <h2 className="text-4xl mb-2.5 text-gray-800">You Lose 😔</h2>
                )}
                {gameData.reason === 'OPPONENT_DISCONNECTED' && (
                  <p className="text-gray-600 mb-5">Opponent disconnected</p>
                )}
                <button 
                  onClick={handlePlayAgain} 
                  className="px-8 py-3 text-base bg-green-500 text-white rounded-md cursor-pointer transition-colors hover:bg-green-600"
                >
                  Play Again
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <Leaderboard />
    </div>
  )
}

export default App

