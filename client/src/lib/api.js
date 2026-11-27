/**
 * EventSphere Management OS - Client API Service
 * Handles communication with the Express + Node.js + MongoDB backend.
 */

const API_BASE =
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');

const getAuthHeaders = () => {
  const token = localStorage.getItem('eventsphere_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const requestJson = async (path, options = {}) => {
  const res = await fetch(`${API_BASE}${path}`, options);
  return await res.json();
};

export const api = {
  // Health & Server Status
  checkHealth: async () => {
    try {
      return await requestJson('/health');
    } catch {
      return { status: 'offline', database: { connected: false }, fallback: true };
    }
  },

  // Auth APIs
  auth: {
    login: async (credentials) =>
      requestJson('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      }),
    register: async (userData) =>
      requestJson('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      }),
    oauthLogin: async (payload) =>
      requestJson('/auth/oauth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),
    getMe: async () =>
      requestJson('/auth/me', {
        headers: getAuthHeaders(),
      }),
    updateProfile: async (payload) =>
      requestJson('/auth/profile', {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      }),
    forgotPassword: async (email) =>
      requestJson('/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      }),
    resetPassword: async (payload) =>
      requestJson('/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),
  },

  // Expo CRUD APIs
  expos: {
    getAll: async (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return requestJson(`/expos${query ? `?${query}` : ''}`);
    },
    getAnalytics: async () =>
      requestJson('/expos/analytics', {
        headers: getAuthHeaders(),
      }),
    getById: async (id) => requestJson(`/expos/${id}`),
    create: async (payload) =>
      requestJson('/expos', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      }),
    update: async (id, payload) =>
      requestJson(`/expos/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      }),
    remove: async (id) =>
      requestJson(`/expos/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      }),
  },

  // Booth & Mutex Lock APIs
  booths: {
    getAll: async (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return requestJson(`/booths${query ? `?${query}` : ''}`);
    },
    hold: async (boothId, data = {}) =>
      requestJson(`/booths/${boothId}/hold`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      }),
    reserve: async (boothId, data = {}) =>
      requestJson(`/booths/${boothId}/reserve`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      }),
    assign: async (boothId, data = {}) =>
      requestJson(`/booths/${boothId}/assign`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      }),
  },

  // Exhibitors & Applications APIs
  exhibitors: {
    getAll: async (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return requestJson(`/exhibitors${query ? `?${query}` : ''}`);
    },
    create: async (payload) =>
      requestJson('/exhibitors', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      }),
    update: async (id, payload) =>
      requestJson(`/exhibitors/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      }),
  },

  // Conference Schedule CRUD APIs
  schedules: {
    getAll: async (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return requestJson(`/schedules${query ? `?${query}` : ''}`);
    },
    create: async (payload) =>
      requestJson('/schedules', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      }),
    update: async (id, payload) =>
      requestJson(`/schedules/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      }),
    remove: async (id) =>
      requestJson(`/schedules/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      }),
    registerAttendee: async (id, email) =>
      requestJson(`/schedules/${id}/register`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ email }),
      }),
  },

  // Registration, Passes & Turnstile Ingress APIs
  registrations: {
    getAll: async () => requestJson('/registrations'),
    getTelemetry: async () => requestJson('/registrations/telemetry'),
    register: async (passData) =>
      requestJson('/registrations', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(passData),
      }),
    verifyTurnstile: async (data) =>
      requestJson('/registrations/verify-turnstile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }),
  },

  // Exhibitor Lead APIs
  leads: {
    getAll: async (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return requestJson(`/leads${query ? `?${query}` : ''}`);
    },
    capture: async (leadData) =>
      requestJson('/leads', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(leadData),
      }),
    update: async (id, payload) =>
      requestJson(`/leads/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      }),
  },

  // B2B Meetings, Inquiries & RFPs APIs
  meetings: {
    getAll: async () => requestJson('/meetings'),
    create: async (payload) =>
      requestJson('/meetings', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      }),
    update: async (id, payload) =>
      requestJson(`/meetings/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      }),
  },

  // Support Tickets, Feedback & Neighbor Comms APIs
  tickets: {
    getAll: async () => requestJson('/tickets'),
    create: async (payload) =>
      requestJson('/tickets', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      }),
    update: async (id, payload) =>
      requestJson(`/tickets/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      }),
  },
};

export default api;
