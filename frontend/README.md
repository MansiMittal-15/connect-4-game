# Connect 4 Frontend

A simple React frontend for the Connect 4 multiplayer game.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Features

- **Landing Screen**: Enter username and find a match
- **Game Board**: 7×6 grid with real-time updates
- **WebSocket Integration**: Real-time game state synchronization
- **Leaderboard**: View top players with automatic refresh
- **Reconnection Handling**: Automatic reconnection on disconnect
- **Bot Support**: Play against AI when no opponent is available

## Backend Integration

The frontend expects the backend to be running on `http://localhost:4000`.

### WebSocket Events

**Client → Server:**
- `{ type: "JOIN", username: "..." }` - Join matchmaking
- `{ type: "MOVE", gameId: "...", column: 0-6 }` - Make a move

**Server → Client:**
- `{ type: "GAME_CREATED", gameId: "...", playerNumber: 1|2, opponent: "..." }` - Game started
- `{ type: "GAME_UPDATE", board: [...], currentTurn: "player1"|"player2" }` - Board updated
- `{ type: "GAME_END", winner: "..." }` - Game ended
- `{ type: "RECONNECTED", gameId: "...", board: [...], currentTurn: "..." }` - Reconnected to game

### REST API

- `GET /leaderboard` - Returns `{ leaderboard: [{ username, wins }] }`

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── LandingScreen.jsx    # Username input and matchmaking
│   │   ├── GameBoard.jsx        # Game board UI
│   │   └── Leaderboard.jsx      # Leaderboard display
│   ├── App.jsx                  # Main app component with WebSocket logic
│   ├── main.jsx                 # React entry point
│   └── index.css                # Global styles
├── index.html
├── package.json
└── vite.config.js
```

