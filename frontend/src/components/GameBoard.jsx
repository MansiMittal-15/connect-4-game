function GameBoard({ board, playerNumber, opponent, isMyTurn, onMakeMove, username, disabled = false, winningCells = null }) {
  const handleColumnClick = (colIndex) => {
    if (disabled || !isMyTurn) return
    onMakeMove(colIndex)
  }

  const getCellColor = (cell) => {
    if (!cell) return 'bg-white'
    if (cell === 'player1') return 'bg-red-500'
    if (cell === 'player2') return 'bg-yellow-400'
    return 'bg-white'
  }

  const getPlayerName = () => {
    return username
  }

  const getOpponentName = () => {
    if (opponent === 'BOT') return 'Bot'
    return opponent
  }

  // Check if a cell is part of the winning line
  const isWinningCell = (rowIndex, colIndex) => {
    if (!winningCells) return false
    // Board is displayed with row 5 at bottom, row 0 at top
    // Backend: board[0] = top (empty), board[5] = bottom (where discs land)
    // Display: We show board[5] at bottom, board[0] at top
    // So displayed rowIndex = actual rowIndex (no conversion needed)
    return winningCells.some(cell => cell.row === rowIndex && cell.col === colIndex)
  }

  // Display board: row 5 at bottom, row 0 at top
  // Backend stores: board[0] = top row (empty), board[5] = bottom row (where discs land)
  // We want: row 5 displayed at bottom, row 0 at top
  // So we display board in normal order (no reverse)
  // But since CSS flex-col displays top-to-bottom, board[0] will be at top, board[5] at bottom
  // This is correct! We just need to make sure the visual matches
  const displayBoard = board

  return (
    <div className="flex flex-col items-center gap-5 p-5 bg-white rounded-xl shadow-lg">
      <div className="flex justify-between items-center w-full max-w-[500px] px-2.5">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">You ({getPlayerName()}):</span>
          <span className={`w-8 h-8 rounded-full border-2 border-gray-800 ${playerNumber === 1 ? 'bg-red-500' : 'bg-yellow-400'}`}></span>
        </div>
        <div className="font-semibold text-base">
          {isMyTurn ? (
            <span className="text-green-500">Your Turn</span>
          ) : (
            <span className="text-orange-500">Waiting for {getOpponentName()}...</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Opponent ({getOpponentName()}):</span>
          <span className={`w-8 h-8 rounded-full border-2 border-gray-800 ${playerNumber === 1 ? 'bg-yellow-400' : 'bg-red-500'}`}></span>
        </div>
      </div>

      <div className="flex flex-col gap-1 bg-blue-500 p-2.5 rounded-lg">
        {displayBoard.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-1">
            {row.map((cell, colIndex) => {
              const isWinner = isWinningCell(rowIndex, colIndex)
              return (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={`w-12 h-12 rounded-full border-2 transition-all duration-300 ${
                    isWinner 
                      ? 'border-green-500 border-4 winning-cell' 
                      : 'border-blue-700'
                  } ${getCellColor(cell)}`}
                />
              )
            })}
          </div>
        ))}
      </div>

      <div className="flex gap-1 px-2.5">
        {Array(7).fill(null).map((_, colIndex) => (
          <button
            key={colIndex}
            className={`w-12 h-10 text-xl bg-green-500 text-white rounded-md cursor-pointer transition-all font-bold ${
              !isMyTurn || disabled 
                ? 'bg-gray-400 cursor-not-allowed opacity-60' 
                : 'hover:bg-green-600 hover:-translate-y-0.5 active:translate-y-0'
            }`}
            onClick={() => handleColumnClick(colIndex)}
            disabled={!isMyTurn || disabled}
            title={disabled || !isMyTurn ? '' : `Drop disc in column ${colIndex + 1}`}
          >
            ↓
          </button>
        ))}
      </div>
    </div>
  )
}

export default GameBoard

