const express =  require('express');
const { prisma } = require('../db/prisma.js');

const router = express.Router();

router.get("/", async (req, res)=>{
  const leaderboard = await prisma.player.findMany({
    orderBy: {wins: 'desc'},
    take: 10,
  });
  return res.status(200).json({
    leaderboard
  })
});

module.exports = router;