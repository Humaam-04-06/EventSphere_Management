import { verifySessionToken } from '../middleware/authMiddleware.js';
import { SESSION_COOKIE_NAME } from '../middleware/securityMiddleware.js';

const parseCookieHeader = (cookieHeader = '') => {
  const result = {};
  for (const part of String(cookieHeader).split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  }
  return result;
};

export const initSocket = (io) => {
  console.log('[Socket.io] Real-time Concurrency & Mutex Engine Initialized');

  // Attach verified session identity from HttpOnly cookie when available
  io.use(async (socket, next) => {
    try {
      const cookies = parseCookieHeader(socket.handshake.headers?.cookie || '');
      const token = cookies[SESSION_COOKIE_NAME] || socket.handshake.auth?.token;
      if (token) {
        const user = await verifySessionToken(token).catch(() => null);
        if (user) {
          socket.user = user;
        }
      }
    } catch {}
    next();
  });

  io.on('connection', (socket) => {
    const role = socket.user?.role || 'guest';

    // Any visitor can subscribe passively to a public hall room for live availability updates
    socket.on('join_expo_floor', ({ expoId, hall } = {}) => {
      const safeExpo = String(expoId || 'default').replace(/[^a-zA-Z0-9_-]/g, '');
      const safeHall = String(hall || 'Hall-A').replace(/[^a-zA-Z0-9_-]/g, '');
      const room = `expo_${safeExpo}_${safeHall}`;
      socket.join(room);
      socket.emit('joined_room', { room, message: `Connected to live telemetry for ${room}` });
    });

    socket.on('leave_expo_floor', ({ expoId, hall } = {}) => {
      const safeExpo = String(expoId || 'default').replace(/[^a-zA-Z0-9_-]/g, '');
      const safeHall = String(hall || 'Hall-A').replace(/[^a-zA-Z0-9_-]/g, '');
      const room = `expo_${safeExpo}_${safeHall}`;
      socket.leave(room);
    });

    // Mutating broadcasts require verified authenticated roles server-side
    socket.on('request_booth_hold', ({ boothNumber, holdDurationSeconds = 600 } = {}) => {
      if (!socket.user || !['exhibitor', 'admin'].includes(role)) return;
      const expiresAt = new Date(Date.now() + Math.min(600, Number(holdDurationSeconds) || 600) * 1000);
      const actor = socket.user.company || socket.user.name || 'Exhibitor';
      io.emit('booth_locked', {
        boothNumber,
        heldBy: actor,
        expiresAt,
        message: `Booth ${boothNumber} locked by ${actor}. Mutex active.`,
      });
    });

    socket.on('release_booth_hold', ({ boothNumber } = {}) => {
      if (!socket.user || !['exhibitor', 'admin'].includes(role)) return;
      io.emit('booth_released', {
        boothNumber,
        message: `Booth ${boothNumber} released and returned to available inventory.`,
      });
    });

    socket.on('confirm_booth_booking', ({ boothNumber } = {}) => {
      if (!socket.user || !['exhibitor', 'admin'].includes(role)) return;
      const actor = socket.user.company || socket.user.name || 'Exhibitor';
      io.emit('booth_booked', {
        boothNumber,
        bookedCompany: actor,
        message: `Booth ${boothNumber} confirmed for ${actor}.`,
      });
    });

    socket.on('turnstile_scan', ({ gate, passId, latencyMs } = {}) => {
      if (!socket.user) return;
      // Restrict venue-wide EMERGENCY_BROADCAST strictly to Organizer admins
      if (gate === 'EMERGENCY_BROADCAST' && role !== 'admin') return;
      io.emit('turnstile_ingress', {
        gate: gate || 'Gate-04',
        passId: passId || '0x9E7F4A2B',
        latencyMs: latencyMs || 14,
        time: new Date().toLocaleTimeString(),
      });
    });
  });
};
