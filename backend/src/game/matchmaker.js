const { createGame, activeGames } = require("./gameLogic");
const { prisma } = require("../db/prisma.js");
const BOT_JOIN_TIME = require('../constant.js')

const waitingQueue = [];

async function ensurePlayer(username) {
  await prisma.player.upsert({
    where: { username },
    update: {},
    create: { username },
  });
}

async function matchPlayers(player1, player2) {
  // Clear any pending bot timeouts
  if (player1.timeout) {
    clearTimeout(player1.timeout);
    player1.timeout = null;
    console.log(`[MATCH] Cleared bot timeout for ${player1.username}`);
  }
  if (player2.timeout) {
    clearTimeout(player2.timeout);
    player2.timeout = null;
    console.log(`[MATCH] Cleared bot timeout for ${player2.username}`);
  }

  const game = createGame(player1, player2);
  activeGames.set(game.gameId, game);

  await prisma.game.create({
    data: {
      id: game.gameId,
      player1: player1.username,
      player2: player2.username,
      winner: "PENDING",
      duration: 0,
    },
  });

  player1.ws.send(
    JSON.stringify({
      type: "GAME_CREATED",
      gameId: game.gameId,
      playerNumber: 1,
      opponent: player2.username,
    })
  );

  player2.ws.send(
    JSON.stringify({
      type: "GAME_CREATED",
      gameId: game.gameId,
      playerNumber: 2,
      opponent: player1.username,
    })
  );

  console.log(`✓ [MATCH] Matched ${player1.username} with ${player2.username} (Player vs Player)`);
}

async function matchWithBot(player) {
  // Remove player from queue
  const index = waitingQueue.findIndex((p) => p.username === player.username);
  if (index !== -1) {
    waitingQueue.splice(index, 1);
  }

  // Check if player's websocket is still connected
  if (player.ws.readyState !== 1) { // 1 = OPEN
    console.log(`[BOT] Player ${player.username} disconnected before bot match`);
    return;
  }

  console.log(`⏱️ [BOT] 10 seconds passed. No other player found for ${player.username}. Matching with BOT...`);

  const botPlayer = {
    username: "BOT",
    ws: null,
  };

  const game = createGame(player, botPlayer);
  activeGames.set(game.gameId, game);

  await prisma.game.create({
    data: {
      id: game.gameId,
      player1: player.username,
      player2: "BOT",
      winner: "PENDING",
      duration: 0
    }
  });

  player.ws.send(
    JSON.stringify({
      type: "GAME_CREATED",
      gameId: game.gameId,
      playerNumber: 1,
      opponent: "BOT",
    })
  );

  console.log(`✓ [BOT] Matched ${player.username} with BOT`);
}

async function handleJoin(ws, username) {
  // Check if player is already in queue
  if (waitingQueue.find((p) => p.username === username)) {
    console.log(`[QUEUE] Player ${username} is already in queue`);
    return;
  }

  // Check if player is already in an active game (for reconnection)
  for (const game of activeGames.values()) {
    if (game.players.player1.username === username || game.players.player2.username === username) {
      console.log(`[RECONNECT] Player ${username} is already in an active game`);
      return;
    }
  }

  await ensurePlayer(username);

  const player = {
    username,
    ws,
    joinedAt: Date.now(),
    timeout: null,
  };

  // ALWAYS set the bot timeout FIRST - every player waits 10 seconds
  player.timeout = setTimeout(() => {
    matchWithBot(player);
  }, BOT_JOIN_TIME);

  // Add player to queue
  waitingQueue.push(player);
  console.log(`[JOIN] Player ${username} joined. Queue size: ${waitingQueue.length}. Will wait ${BOT_JOIN_TIME}ms (${BOT_JOIN_TIME/1000}s) for another player...`);

  // Check if there's another player waiting (after adding this player)
  if (waitingQueue.length >= 2) {
    // Match the two waiting players immediately
    const player1 = waitingQueue.shift();
    const player2 = waitingQueue.shift();
    
    // Match them (this will clear their timeouts)
    await matchPlayers(player1, player2);
  }
  // If only one player, the timeout will fire after 10 seconds and match with bot
}

module.exports = handleJoin;
