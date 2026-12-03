import mongoose from 'mongoose';
import { seedDatabase } from '../seed/seedData.js';
import { redactMongoUri } from './security.js';

// Disable Mongoose command buffering when disconnected so offline fallback is instant (sub-2ms)
mongoose.set('bufferCommands', false);

const inFlightConnections = new WeakMap();
const seededClients = new WeakSet();

/**
 * Connects cleanly to MongoDB (deduplicating concurrent cold-start calls and
 * re-connecting whenever a serverless idle socket drops back to readyState !== 1).
 */
export const connectDB = async ({
  mongooseClient = mongoose,
  seedFn = seedDatabase,
} = {}) => {
  if (mongooseClient.connection?.readyState === 1) {
    return mongooseClient.connection;
  }

  const existingPromise = inFlightConnections.get(mongooseClient);
  if (existingPromise) {
    return existingPromise;
  }

  const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere';

  const attemptPromise = (async () => {
    try {
      const conn = await mongooseClient.connect(mongoURI, {
        serverSelectionTimeoutMS: process.env.VERCEL ? 8000 : 2500,
        maxPoolSize: process.env.VERCEL ? 5 : 10,
        socketTimeoutMS: 20000,
      });
      const activeConn = conn?.connection || mongooseClient.connection;
      console.log(
        `[Database] MongoDB Connected: ${activeConn?.host || 'atlas'}/${activeConn?.name || 'eventsphere'}`
      );

      // Auto-seed once per connected client lifecycle if collections are completely empty
      if (!seededClients.has(mongooseClient)) {
        try {
          await seedFn(false);
          seededClients.add(mongooseClient);
        } catch (seedErr) {
          console.warn('[Auto-Seed Warning]', seedErr.message);
        }
      }

      return activeConn;
    } catch (error) {
      console.warn(`[Database Warning] Could not connect to MongoDB at ${redactMongoUri(mongoURI)}`);
      console.log('[Database Info] Running in hybrid fallback mode with shared runtime memoryStore.');
      return null;
    } finally {
      inFlightConnections.delete(mongooseClient);
    }
  })();

  inFlightConnections.set(mongooseClient, attemptPromise);
  return attemptPromise;
};

export const isDBConnected = () => mongoose.connection.readyState === 1;

export const getDBStatus = () => ({
  connected: mongoose.connection.readyState === 1,
  state: mongoose.connection.readyState,
  name: mongoose.connection.name || 'eventsphere',
});
