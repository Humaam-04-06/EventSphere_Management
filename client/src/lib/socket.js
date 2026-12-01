import { io } from 'socket.io-client';
import { clearApiGetCache } from './api';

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
      withCredentials: true,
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

    [
      'booth_locked',
      'booth_released',
      'booth_booked',
      'booths_changed',
      'schedule_created',
      'schedule_updated',
      'schedule_deleted',
      'expo_created',
      'expo_updated',
      'expo_deleted',
      'exhibitor_created',
      'exhibitor_updated',
      'exhibitor_deleted',
    ].forEach((eventName) => {
      socket.on(eventName, clearApiGetCache);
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

export const onBoothsChanged = (callback) => {
  const s = getSocket();
  s.on('booths_changed', callback);
  return () => s.off('booths_changed', callback);
};

export const onTurnstileIngress = (callback) => {
  const s = getSocket();
  s.on('turnstile_ingress', callback);
  return () => s.off('turnstile_ingress', callback);
};

export const onScheduleChanged = (callback) => {
  const s = getSocket();
  const handle = () => callback();
  s.on('schedule_created', handle);
  s.on('schedule_updated', handle);
  s.on('schedule_deleted', handle);
  return () => {
    s.off('schedule_created', handle);
    s.off('schedule_updated', handle);
    s.off('schedule_deleted', handle);
  };
};

export const onExpoChanged = (callback) => {
  const s = getSocket();
  const handle = () => callback();
  s.on('expo_created', handle);
  s.on('expo_updated', handle);
  s.on('expo_deleted', handle);
  return () => {
    s.off('expo_created', handle);
    s.off('expo_updated', handle);
    s.off('expo_deleted', handle);
  };
};

export const onExhibitorChanged = (callback) => {
  const s = getSocket();
  const handle = () => callback();
  s.on('exhibitor_created', handle);
  s.on('exhibitor_updated', handle);
  s.on('exhibitor_deleted', handle);
  return () => {
    s.off('exhibitor_created', handle);
    s.off('exhibitor_updated', handle);
    s.off('exhibitor_deleted', handle);
  };
};

export const onUsersChanged = (callback) => {
  const s = getSocket();
  const handle = () => callback();
  s.on('users_changed', handle);
  return () => {
    s.off('users_changed', handle);
  };
};

export const onTicketChanged = (callback) => {
  const s = getSocket();
  const handle = () => callback();
  s.on('ticket_created', handle);
  s.on('ticket_updated', handle);
  return () => {
    s.off('ticket_created', handle);
    s.off('ticket_updated', handle);
  };
};

export default {
  getSocket,
  joinExpoFloor,
  onBoothLocked,
  onBoothReleased,
  onBoothBooked,
  onTurnstileIngress,
  onScheduleChanged,
  onExpoChanged,
  onExhibitorChanged,
  onTicketChanged,
};
