const handleJoin = require("../game/matchmaker");
const {
  dropDisc,
  isBoardFull,
  activeGames,
  checkWin,
} = require("../game/gameLogic");
const getBotMove = require("../game/botLogic");
const BOT_PLAY_TIME = require('../constant')
const { prisma } = require("../db/prisma");

function handleMessage(ws, message) {
  let data;

  try {
    data = JSON.parse(message);
  } catch {
    return;
  }

  if (data.type === "JOIN") {
    for (const game of activeGames.values()) {
      for (const key of ["player1", "player2"]) {
        if (game.players[key].username === data.username) {
          game.players[key].ws = ws;

          if (game.disconnectTimers?.[key]) {
            clearTimeout(game.disconnectTimers[key]);
            game.disconnectTimers[key] = null;
          }

          ws.send(
            JSON.stringify({
              type: "RECONNECTED",
              gameId: game.gameId,
              board: game.board,
              currentTurn: game.currentTurn,
            })
          );

          return;
        }
      }
    }

    handleJoin(ws, data.username);
    return;
  }

  if (data.type === "MOVE") {
    const game = activeGames.get(data.gameId);
    if (!game) return;

    const playerKey = game.players.player1.ws === ws ? "player1" : "player2";

    if (game.currentTurn !== playerKey) return;

    const row = dropDisc(game.board, data.column, playerKey);
    if (row === -1) return;

    // Check for win after player's move
    const winningCells = checkWin(game.board, playerKey);
    if (winningCells) {
      console.log(`Player ${playerKey} (${game.players[playerKey].username}) won the game ${game.gameId}`);
      endGame(game, playerKey, winningCells);
      return;
    }

    if (isBoardFull(game.board)) {
      endGame(game, "DRAW");
      return;
    }

    game.currentTurn = playerKey === "player1" ? "player2" : "player1";

    broadcast(game);

    if (
      game.players.player2.username === "BOT" &&
      game.currentTurn === "player2"
    ) {
      setTimeout(() => {
        const botColumn = getBotMove(game.board);
        if (botColumn === null) return;

        dropDisc(game.board, botColumn, "player2");

        // Check for win after bot's move
        const winningCells = checkWin(game.board, "player2");
        if (winningCells) {
          console.log(`Bot (player2) won the game ${game.gameId}`);
          endGame(game, "player2", winningCells);
          return;
        }

        if (isBoardFull(game.board)) {
          endGame(game, "DRAW");
          return;
        }

        game.currentTurn = "player1";
        broadcast(game);
      }, BOT_PLAY_TIME); 
    }
  }
}

function broadcast(game) {
  const payload = JSON.stringify({
    type: "GAME_UPDATE",
    board: game.board,
    currentTurn: game.currentTurn,
  });

  game.players.player1.ws?.send(payload);
  game.players.player2.ws?.send(payload);
}

async function endGame(game, winnerKey, winningCells = null) {
  const endTime = Date.now();
  const duration = Math.floor((endTime - game.createdAt) / 1000);
  
  let winnerUsername = "DRAW";
  if (winnerKey !== "DRAW") {
    winnerUsername = game.players[winnerKey].username;
  }

  console.log(`Game ${game.gameId} ended. Winner key: ${winnerKey}, Winner username: ${winnerUsername}`);
  console.log(`Player1: ${game.players.player1.username}, Player2: ${game.players.player2.username}`);
  if (winningCells) {
    console.log(`Winning cells:`, winningCells);
  }

  await prisma.game.update({
    where: { id: game.gameId },
    data: {
      winner: winnerUsername,
      duration,
    },
  });

  if (winnerUsername !== "DRAW" && winnerUsername !== "BOT") {
    await prisma.player.update({
      where: { username: winnerUsername },
      data: {
        wins: { increment: 1 },
      },
    });
  }

  const payload = JSON.stringify({
    type: "GAME_END",
    winner: winnerUsername,
    board: game.board, // Include the final board state with the last move
    winningCells: winningCells || null, // Include the winning cells coordinates
  });

  game.players.player1.ws?.send(payload);
  game.players.player2.ws?.send(payload);

  activeGames.delete(game.gameId);
}

module.exports = handleMessage;
