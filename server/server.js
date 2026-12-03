import express from 'express';
import http from 'node:http';
import zlib from 'node:zlib';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import morgan from 'morgan';
import { connectDB, getDBStatus } from './config/db.js';
import { getJwtSecret } from './config/security.js';
import { initSocket } from './socket/socketHandler.js';
import { errorHandler } from './middleware/errorHandler.js';
import {
  csrfProtection,
  globalApiLimiter,
  issueCsrfToken,
  noSqlAndXssSanitizer,
  verifyWebhookSignature,
} from './middleware/securityMiddleware.js';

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
import chatRoutes from './routes/chatRoutes.js';

// Load environment variables
dotenv.config();

const isTestEnv = process.env.NODE_ENV === 'test';

// Ensure strong JWT secret is configured early at boot
getJwtSecret();

// Connect eagerly in persistent local/VM runtime; serverless awaits per-request in middleware below
if (!process.env.VERCEL && !isTestEnv) {
  connectDB();
}

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

if (process.env.NODE_ENV !== 'production') {
  if (!allowedOrigins.includes('http://localhost:5173')) allowedOrigins.push('http://localhost:5173');
  if (!allowedOrigins.includes('http://127.0.0.1:5173')) allowedOrigins.push('http://127.0.0.1:5173');
}
if (process.env.VERCEL_URL) {
  allowedOrigins.push(`https://${process.env.VERCEL_URL}`);
}
if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
  allowedOrigins.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
}

const isOriginAllowed = (origin) => {
  if (!origin) return true;
  return allowedOrigins.includes(origin);
};

const corsOriginHandler = (origin, callback) => {
  if (isOriginAllowed(origin)) {
    return callback(null, true);
  }
  return callback(new Error(`CORS policy blocked origin: ${origin}`));
};

const app = express();
const server = http.createServer(app);

// Initialize Socket.io with same strict origin allowlist and cookie credentials
const io = new Server(server, {
  cors: {
    origin: corsOriginHandler,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  },
});

// Attach socket instance to app for controller broadcast access
app.set('io', io);
initSocket(io);

// Security Headers & Reverse-Proxy Readiness
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: [
          "'self'",
          'data:',
          'https://images.unsplash.com',
          'https://lh3.googleusercontent.com',
          'https://avatars.githubusercontent.com',
        ],
        connectSrc: ["'self'", ...allowedOrigins, 'ws:', 'wss:'],
        fontSrc: ["'self'", 'data:'],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
      },
    },
  })
);

// Core Middleware
app.use(
  cors({
    origin: corsOriginHandler,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  })
);
app.use(cookieParser());
app.use((req, res, next) => {
  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  if (!acceptEncoding.includes('gzip')) return next();

  const origJson = res.json.bind(res);
  res.json = (body) => {
    if (res.headersSent) return origJson(body);
    try {
      const payload = Buffer.from(JSON.stringify(body));
      if (payload.length < 1024) {
        return origJson(body);
      }
      const compressed = zlib.gzipSync(payload, { level: zlib.constants.Z_BEST_SPEED });
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Length', String(compressed.length));
      return res.send(compressed);
    } catch {
      return origJson(body);
    }
  };
  return next();
});
app.use(
  express.json({
    limit: '3mb',
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: true, limit: '3mb' }));
app.use('/api', globalApiLimiter);
app.use('/api', noSqlAndXssSanitizer);
app.use('/api', csrfProtection);

// Ensure MongoDB settles before /api route handlers run on serverless cold starts
app.use('/api', async (req, res, next) => {
  if (!isTestEnv) {
    await connectDB();
  }
  next();
});

// Sanitized request logging (strips query strings and excludes headers/tokens/bodies)
if (process.env.NODE_ENV !== 'production' && !isTestEnv) {
  app.use(morgan(':method :path :status :response-time ms', {
    skip: (req) => req.path === '/api/health',
  }));
}
morgan.token('path', (req) => req.originalUrl.split('?')[0]);

// Health Check Endpoint (also seeds initial CSRF token cookie for browser sessions)
app.get('/api/health', (req, res) => {
  if (!req.cookies?.eventsphere_csrf) {
    issueCsrfToken(res);
  }
  res.status(200).json({
    status: 'online',
    service: 'EventSphere Management OS - Concurrency Backend',
    uptime: `${Math.floor(process.uptime())}s`,
    timestamp: new Date().toISOString(),
    database: getDBStatus(),
    version: '4.8.2',
  });
});

// Signed Inbound Webhook Receiver (HMAC-SHA256 + timestamp replay protection)
app.post('/api/webhooks/turnstile', verifyWebhookSignature, (req, res) => {
  const { gate, passId, eventType } = req.body || {};
  io.emit('turnstile_ingress', {
    gate: gate || 'Gate-01',
    passId: passId ? `${String(passId).slice(0, 6)}***` : '0xWEBHOOK',
    eventType: eventType || 'VERIFIED_WEBHOOK',
    time: new Date().toLocaleTimeString(),
  });
  res.status(200).json({ success: true, verified: true });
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
app.use('/api/chat', chatRoutes);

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

if (!process.env.VERCEL && !isTestEnv) {
  server.listen(PORT, () => {
    console.log(`[EventSphere Backend] Server running on http://localhost:${PORT}`);
    console.log(`[EventSphere Backend] Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`[EventSphere Backend] Client CORS Origin: ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
  });
}

export { app, server };
export default app;
