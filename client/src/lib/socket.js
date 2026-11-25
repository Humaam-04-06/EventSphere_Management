import { io } from 'socket.io-client';

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');

const noopSocket = {
  connected: false,
  id: null,
  on() {
    return this;
  },
  off() {
    return this;
  },
  emit() {
    return this;
  },
  connect() {
    return this;
  },
  disconnect() {
    return this;
  },
};

let socket = null;

export const getSocket = () => {
  if (!SOCKET_URL) {
    return noopSocket;
  }

  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 5000,
    });

    socket.on('connect', () => {
      console.log('[Socket] Connected to EventSphere Real-time Gateway:', socket.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected from Gateway:', reason);
    });

    socket.on('connect_error', (error) => {
      console.warn('[Socket] Connection warning (using offline fallback simulation):', error.message);
    });
  }
  return socket;
};

export const joinExpoFloor = (expoId = 'default', hall = 'Hall-A') => {
  const s = getSocket();
  s.emit('join_expo_floor', { expoId, hall });
};

export const onBoothLocked = (callback) => {
  const s = getSocket();
  s.on('booth_locked', callback);
  return () => s.off('booth_locked', callback);
};

export const onBoothReleased = (callback) => {
  const s = getSocket();
  s.on('booth_released', callback);
  return () => s.off('booth_released', callback);
};

export const onBoothBooked = (callback) => {
  const s = getSocket();
  s.on('booth_booked', callback);
  return () => s.off('booth_booked', callback);
};

export const onTurnstileIngress = (callback) => {
  const s = getSocket();
  s.on('turnstile_ingress', callback);
  return () => s.off('turnstile_ingress', callback);
};

export default {
  getSocket,
  joinExpoFloor,
  onBoothLocked,
  onBoothReleased,
  onBoothBooked,
  onTurnstileIngress,
};
