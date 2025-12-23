const { dropDisc, checkWin } = require("./gameLogic");

const {COLS} = require("../constant")

function cloneBoard(board) {
  return board.map(row => [...row]);
}

function getBotMove(board) {
  for (let col = 0; col < COLS; col++) {
    const tempBoard = cloneBoard(board);
    const row = dropDisc(tempBoard, col, "player2");
    if (row !== -1 && checkWin(tempBoard, "player2")) {
      return col;
    }
  }

  for (let col = 0; col < COLS; col++) {
    const tempBoard = cloneBoard(board);
    const row = dropDisc(tempBoard, col, "player1");
    if (row !== -1 && checkWin(tempBoard, "player1")) {
      return col;
    } 
  }
 
  const preferred = [3, 2, 4, 1, 5, 0, 6];
  for (let col of preferred) {
    const tempBoard = cloneBoard(board);
    if (dropDisc(tempBoard, col, "player2") !== -1) {
      return col;
    }
  }

  return null;
}

module.exports = getBotMove;