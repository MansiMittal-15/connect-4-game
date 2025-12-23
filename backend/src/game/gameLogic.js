const { v4: uuidv4 } = require("uuid");
const {ROWS, COLS} = require('../constant')

const activeGames = new Map();  // gameId -> game 

function createBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

function dropDisc(board, col, player) {
  if (!board || !Array.isArray(board)) return -1;
  if (col < 0 || col >= 7) return -1;
  for (let row = ROWS - 1; row >= 0; row--) {
    if (!board[row][col]) {
      board[row][col] = player;
      return row;
    }
  }
  return -1;
}

function isBoardFull(board) {
  return board[0].every(cell => cell !== null);
}

function createGame(player1, player2) {
  return {
    gameId: uuidv4(),
    board: createBoard(),
    players: {
      player1,
      player2
    },
    currentTurn: "player1",
    disconnectTimers: {
      player1: null,
      player2: null
    },
    createdAt: Date.now()
  };
}

function checkWin(board, player) {
  const directions = [
    [0, 1],   // horizontal (right)
    [1, 0],   // vertical (down)
    [1, 1],   // diagonal \ (down-right)
    [1, -1]   // diagonal / (down-left)
  ];

  // Check every possible starting position for a 4-in-a-row
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      // Check each direction from this starting position
      for (let [dr, dc] of directions) {
        let winningCells = [];
        let allMatch = true;

        // Check 4 consecutive cells in this direction
        for (let k = 0; k < 4; k++) {
          const nr = r + dr * k;
          const nc = c + dc * k;

          // Check if within bounds
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) {
            allMatch = false;
            break;
          }

          // Check if cell matches the player
          if (board[nr][nc] === player) {
            winningCells.push({ row: nr, col: nc });
          } else {
            allMatch = false;
            break;
          }
        }

        // If we found exactly 4 matching cells, return the winning cells
        if (winningCells.length === 4 && allMatch) {
          return winningCells;
        }
      }
    }
  }

  return null;
}

module.exports = {
  createBoard,
  dropDisc,
  isBoardFull,
  activeGames,
  createGame,
  checkWin
};