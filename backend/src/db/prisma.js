const { PrismaClient } = require("@prisma/client");
const {PrismaPg} = require("@prisma/adapter-pg");
const pkg = require("pg");
const dotenv = require('dotenv') 

dotenv.config({});

const {Pool} = pkg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({adapter});

module.exports = {
  prisma
}