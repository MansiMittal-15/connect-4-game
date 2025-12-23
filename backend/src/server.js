const express = require("express");
const http = require("http");
const cors = require("cors");
const setupWebSocket = require("./websocket/socketServer");
const leaderboardRoute = require("./routes/leaderboard.js");
const dotenv = require("dotenv");

dotenv.config({});

const app = express();
app.use(cors());
app.use(express.json());
app.use("/leaderboard", leaderboardRoute);

app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

const server = http.createServer(app);

setupWebSocket(server);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});