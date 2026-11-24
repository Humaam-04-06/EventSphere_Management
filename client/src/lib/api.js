/**
 * EventSphere Management OS - Client API Service
 * Handles communication with the Express + Node.js backend.
 */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('eventsphere_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  // Health & Server Status
  checkHealth: async () => {
    try {
      const res = await fetch(`${API_BASE}/health`);
      return await res.json();
    } catch {
      return { status: 'offline', fallback: true };
    }
  },

  // Auth APIs
  auth: {
    login: async (credentials) => {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      return await res.json();
    },
    register: async (userData) => {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      return await res.json();
    },
    getMe: async () => {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: getAuthHeaders(),
      });
      return await res.json();
    },
    forgotPassword: async (email) => {
      const res = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      return await res.json();
    },
    resetPassword: async (payload) => {
      const res = await fetch(`${API_BASE}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return await res.json();
    },
  },

  // Expo APIs
  expos: {
    getAll: async (params = {}) => {
      const query = new URLSearchParams(params).toString();
      const res = await fetch(`${API_BASE}/expos?${query}`);
      return await res.json();
    },
    getById: async (id) => {
      const res = await fetch(`${API_BASE}/expos/${id}`);
      return await res.json();
    },
  },

  // Booth & Mutex Lock APIs
  booths: {
    getAll: async (params = {}) => {
      const query = new URLSearchParams(params).toString();
      const res = await fetch(`${API_BASE}/booths?${query}`);
      return await res.json();
    },
    hold: async (boothId, data = {}) => {
      const res = await fetch(`${API_BASE}/booths/${boothId}/hold`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return await res.json();
    },
    reserve: async (boothId, data = {}) => {
      const res = await fetch(`${API_BASE}/booths/${boothId}/reserve`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return await res.json();
    },
  },

  // Conference Schedule APIs
  schedules: {
    getAll: async (params = {}) => {
      const query = new URLSearchParams(params).toString();
      const res = await fetch(`${API_BASE}/schedules?${query}`);
      return await res.json();
    },
  },

  // Registration & Turnstile Ingress APIs
  registrations: {
    register: async (passData) => {
      const res = await fetch(`${API_BASE}/registrations`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(passData),
      });
      return await res.json();
    },
    verifyTurnstile: async (data) => {
      const res = await fetch(`${API_BASE}/registrations/verify-turnstile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return await res.json();
    },
  },

  // Exhibitor Lead APIs
  leads: {
    capture: async (leadData) => {
      const res = await fetch(`${API_BASE}/leads`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(leadData),
      });
      return await res.json();
    },
  },
};

export default api;
