import mongoose from 'mongoose';
import { seedDatabase } from '../seed/seedData.js';
import { redactMongoUri } from './security.js';

// Disable Mongoose command buffering when disconnected so offline fallback is instant (sub-2ms)
mongoose.set('bufferCommands', false);

let connectPromise = null;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectPromise) {
    return connectPromise;
  }

  const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere';

  connectPromise = (async () => {
    try {
      const conn = await mongoose.connect(mongoURI, {
        serverSelectionTimeoutMS: process.env.VERCEL ? 5000 : 2500,
      });
      console.log(`[Database] MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);

      // Auto-seed initial records if database collections are completely empty
      await seedDatabase(false).catch((seedErr) => {
        console.warn('[Auto-Seed Warning]', seedErr.message);
      });

      return conn.connection;
    } catch (error) {
      connectPromise = null;
      console.warn(`[Database Warning] Could not connect to MongoDB at ${redactMongoUri(mongoURI)}`);
      console.log('[Database Info] Running in hybrid fallback mode with shared runtime memoryStore.');
      return null;
    }
  })();

  return connectPromise;
};

export const isDBConnected = () => mongoose.connection.readyState === 1;

export const getDBStatus = () => ({
  connected: mongoose.connection.readyState === 1,
  state: mongoose.connection.readyState,
  name: mongoose.connection.name || 'eventsphere',
});
