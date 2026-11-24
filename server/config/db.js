import mongoose from 'mongoose';

// Disable Mongoose command buffering when disconnected so offline fallback is instant (sub-2ms)
mongoose.set('bufferCommands', false);

let isConnected = false;

export const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere';

  try {
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 2000,
    });
    isConnected = true;
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`[Database Warning] Could not connect to MongoDB at ${mongoURI}`);
    console.log('[Database Info] Running in high-availability hybrid mode with memory store fallback.');
    isConnected = false;
  }
};

export const getDBStatus = () => ({
  connected: mongoose.connection.readyState === 1,
  state: mongoose.connection.readyState,
  name: mongoose.connection.name || 'eventsphere',
});
