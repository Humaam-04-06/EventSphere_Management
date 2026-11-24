import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import { connectDB, getDBStatus } from './config/db.js';
import { initSocket } from './socket/socketHandler.js';
import { errorHandler } from './middleware/errorHandler.js';

// Route Imports
import authRoutes from './routes/authRoutes.js';
import expoRoutes from './routes/expoRoutes.js';
import boothRoutes from './routes/boothRoutes.js';
import scheduleRoutes from './routes/scheduleRoutes.js';
import registrationRoutes from './routes/registrationRoutes.js';
import leadRoutes from './routes/leadRoutes.js';
import exhibitorRoutes from './routes/exhibitorRoutes.js';
import meetingRoutes from './routes/meetingRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';

// Load environment variables
dotenv.config();

// Connect to MongoDB (auto-seeds empty collections on initial connection)
connectDB();

const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  },
});

// Attach socket instance to app for controller broadcast access
app.set('io', io);
initSocket(io);

// Core Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    service: 'EventSphere Management OS - Concurrency Backend',
    uptime: `${Math.floor(process.uptime())}s`,
    timestamp: new Date().toISOString(),
    database: getDBStatus(),
    version: '4.8.2',
  });
});

// API Routes Mounting
app.use('/api/auth', authRoutes);
app.use('/api/expos', expoRoutes);
app.use('/api/booths', boothRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/exhibitors', exhibitorRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/tickets', ticketRoutes);

// 404 Handler for undefined API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint '${req.originalUrl}' does not exist on this server.`,
  });
});

// Global Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`[EventSphere Backend] Server running on http://localhost:${PORT}`);
  console.log(`[EventSphere Backend] Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`[EventSphere Backend] Client CORS Origin: ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
});

export default app;
