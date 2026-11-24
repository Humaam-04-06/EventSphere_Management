import mongoose from 'mongoose';
import { seedDatabase } from '../seed/seedData.js';

// Disable Mongoose command buffering when disconnected so offline fallback is instant (sub-2ms)
mongoose.set('bufferCommands', false);

let isConnected = false;

export const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere';

  try {
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 2500,
    });
    isConnected = true;
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);

    // Auto-seed initial records if database collections are completely empty
    await seedDatabase(false).catch((seedErr) => {
      console.warn('[Auto-Seed Warning]', seedErr.message);
    });
  } catch (error) {
    console.warn(`[Database Warning] Could not connect to MongoDB at ${mongoURI}`);
    console.log('[Database Info] Running in hybrid fallback mode with shared runtime memoryStore.');
    isConnected = false;
  }
};

export const isDBConnected = () => mongoose.connection.readyState === 1;

export const getDBStatus = () => ({
  connected: mongoose.connection.readyState === 1,
  state: mongoose.connection.readyState,
  name: mongoose.connection.name || 'eventsphere',
});
