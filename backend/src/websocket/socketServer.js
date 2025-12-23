const WebSocket = require("ws");
const handleMessage = require("./messageHandler");
const { activeGames } = require("../game/gameLogic");
const {DISCONNECTION_TIMER} = require("../constant")

function startWebSocket(server) {
  const wss = new WebSocket.Server({ server });

  wss.on("connection", (ws) => {
    ws.on("message", (message) => {
      handleMessage(ws, message);
    });

    ws.on("close", () => {
      handleDisconnect(ws);
    });

    ws.on("error", () => {
      handleDisconnect(ws);
    });
  });

  console.log("WebSocket server started");
}

function handleDisconnect(ws) {
  for (const game of activeGames.values()) {
    const { players } = game;

    let playerKey = null;

    if (players.player1?.ws === ws) playerKey = "player1";
    if (players.player2?.ws === ws) playerKey = "player2";

    if (!playerKey) continue;

    console.log(`${playerKey} disconnected from game ${game.gameId}`);

    if (!game.disconnectTimers) {
      game.disconnectTimers = {
        player1: null,
        player2: null,
      };
    }

    if (game.disconnectTimers[playerKey]) return;

    game.disconnectTimers[playerKey] = setTimeout(() => {
      const winner = playerKey === "player1" ? "player2" : "player1";

      players[winner]?.ws?.send(
        JSON.stringify({
          type: "GAME_END",
          winner: game.players[winner].username,
          reason: "OPPONENT_DISCONNECTED",
          board: game.board, // Include the final board state
        })
      );

      console.log(`Game ${game.gameId} forfeited. Winner: ${winner}`);

      activeGames.delete(game.gameId);
    }, DISCONNECTION_TIMER);
  }
}

module.exports = startWebSocket;
