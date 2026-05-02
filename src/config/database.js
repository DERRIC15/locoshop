const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { env } = require('./env');
const logger = require('../utils/logger');

let memoryServer;

async function connectDatabase() {
  mongoose.set('strictQuery', true);
  const uri = await getMongoUri();
  await mongoose.connect(uri);
  logger.info(env.useMemoryDb ? 'In-memory MongoDB connected' : 'MongoDB connected');
}

async function getMongoUri() {
  if (!env.useMemoryDb) return env.mongoUri;
  memoryServer = await MongoMemoryServer.create({
    instance: {
      dbName: 'localmarket'
    }
  });
  return memoryServer.getUri();
}

async function stopDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
  }
}

module.exports = { connectDatabase, stopDatabase };
