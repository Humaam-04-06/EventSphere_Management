/**
 * EventSphere Management OS - Client API Service
 * Authenticates exclusively via HttpOnly SameSite cookies + Double-Submit CSRF header.
 */

const API_BASE =
  import.meta.env?.VITE_API_URL || (import.meta.env?.DEV ? 'http://localhost:5000/api' : '/api');

let inFlightCsrfPromise = null;

const GET_CACHE_TTL_MS = 15000;
const CACHEABLE_GET_PREFIXES = ['/expos', '/booths', '/schedules', '/exhibitors'];
const inFlightGets = new Map();
const getResponseCache = new Map();

const isCacheableGetPath = (path) =>
  CACHEABLE_GET_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}?`) || path.startsWith(`${prefix}/`));

export const clearApiGetCache = () => {
  getResponseCache.clear();
  inFlightGets.clear();
};

const readCookie = (name) => {
  if (typeof document === 'undefined') return '';
  const prefix = `${name}=`;
  const match = document.cookie
    .split(/;\s*/)
    .find((row) => row.startsWith(prefix));
  return match ? decodeURIComponent(match.slice(prefix.length)) : '';
};

const fetchFreshCsrfToken = async () => {
  if (!inFlightCsrfPromise) {
    inFlightCsrfPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/csrf-token`, {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
        });
        const data = await res.json();
        if (data?.csrfToken) {
          return data.csrfToken;
        }
      } catch {}
      return '';
    })().finally(() => {
      inFlightCsrfPromise = null;
    });
  }
  return inFlightCsrfPromise;
};

const ensureCsrfToken = async ({ forceRefresh = false } = {}) => {
  if (!forceRefresh) {
    const fromCookie = readCookie('eventsphere_csrf');
    if (fromCookie) {
      return fromCookie;
    }
  }
  return fetchFreshCsrfToken();
};

const parseResponsePayload = async (res) => {
  const rawText = await res.text();
  if (!rawText) {
    return { success: res.ok, message: res.ok ? '' : `Request failed with status ${res.status}` };
  }
  try {
    return JSON.parse(rawText);
  } catch {
    throw new Error(`Unexpected server response (${res.status}).`);
  }
};

const requestJson = async (path, options = {}, { csrfRetried = false } = {}) => {
  const method = (options.method || 'GET').toUpperCase();
  const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
  const canCacheGet = method === 'GET' && !options.skipCache && isCacheableGetPath(path);

  if (canCacheGet) {
    const cached = getResponseCache.get(path);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }
    if (inFlightGets.has(path)) {
      return inFlightGets.get(path);
    }
  }

  const execute = async () => {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (isMutation) {
      getResponseCache.clear();
      const csrf = await ensureCsrfToken({ forceRefresh: csrfRetried });
      if (csrf) {
        headers['X-CSRF-Token'] = csrf;
      }
    }

    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      method,
      headers,
      credentials: 'include',
    });

    const data = await parseResponsePayload(res);
    if (
      isMutation &&
      !csrfRetried &&
      res.status === 403 &&
      typeof data?.message === 'string' &&
      /csrf/i.test(data.message)
    ) {
      return requestJson(path, options, { csrfRetried: true });
    }

    if (canCacheGet && res.ok && data?.success !== false) {
      getResponseCache.set(path, {
        data,
        expiresAt: Date.now() + GET_CACHE_TTL_MS,
      });
    }

    return data;
  };

  if (canCacheGet) {
    const pending = execute().finally(() => {
      inFlightGets.delete(path);
    });
    inFlightGets.set(path, pending);
    return pending;
  }

  return execute();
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

  // Auth & MFA APIs
  auth: {
    getCsrfToken: async () => requestJson('/auth/csrf-token'),
    login: async (credentials) =>
      requestJson('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      }),
    demoLogin: async (role) =>
      requestJson('/auth/demo', {
        method: 'POST',
        body: JSON.stringify({ role }),
      }),
    register: async (userData) =>
      requestJson('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      }),
    getOAuthProviders: async () => requestJson('/auth/oauth/providers'),
    getOAuthStartUrl: (provider, { role = 'attendee', from = '' } = {}) => {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const params = new URLSearchParams({
        role,
        ...(from ? { from } : {}),
        ...(origin ? { origin } : {}),
      });
      return `${API_BASE}/auth/oauth/${encodeURIComponent(provider)}/start?${params.toString()}`;
    },
    oauthLogin: async (payload) =>
      requestJson('/auth/oauth', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    logout: async () => requestJson('/auth/logout', { method: 'POST' }),
    getMe: async () => requestJson('/auth/me', { skipCache: true, cache: 'no-store' }),
    updateProfile: async (payload) =>
      requestJson('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    forgotPassword: async (email) =>
      requestJson('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      }),
    resetPassword: async (payload) =>
      requestJson('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    mfaSetup: async () => requestJson('/auth/mfa/setup', { method: 'POST' }),
    mfaVerifySetup: async (code) =>
      requestJson('/auth/mfa/verify-setup', {
        method: 'POST',
        body: JSON.stringify({ code }),
      }),
    mfaDisable: async (payload) =>
      requestJson('/auth/mfa/disable', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    mfaVerifyLogin: async (payload) =>
      requestJson('/auth/mfa/login-verify', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    getUsers: async () => requestJson('/auth/users'),
    createUser: async (payload) =>
      requestJson('/auth/users', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    updateUserRole: async (id, role) =>
      requestJson(`/auth/users/${id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      }),
    deleteUser: async (id) =>
      requestJson(`/auth/users/${id}`, {
        method: 'DELETE',
      }),
  },

  // Expo CRUD APIs
  expos: {
    getAll: async (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return requestJson(`/expos${query ? `?${query}` : ''}`);
    },
    getAnalytics: async () => requestJson('/expos/analytics'),
    getById: async (id) => requestJson(`/expos/${id}`),
    create: async (payload) =>
      requestJson('/expos', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    update: async (id, payload) =>
      requestJson(`/expos/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    remove: async (id) =>
      requestJson(`/expos/${id}`, {
        method: 'DELETE',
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
        body: JSON.stringify(data),
      }),
    reserve: async (boothId, data = {}) =>
      requestJson(`/booths/${boothId}/reserve`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    assign: async (boothId, data = {}) =>
      requestJson(`/booths/${boothId}/assign`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    release: async (boothId, data = {}) =>
      requestJson(`/booths/${boothId}/release`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    create: async (data) =>
      requestJson('/booths', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: async (boothId, data) =>
      requestJson(`/booths/${boothId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    remove: async (boothId, params = {}) => {
      const query = new URLSearchParams(params).toString();
      return requestJson(`/booths/${boothId}${query ? `?${query}` : ''}`, {
        method: 'DELETE',
      });
    },
  },

  // Exhibitors & Applications APIs
  exhibitors: {
    getAll: async (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return requestJson(`/exhibitors${query ? `?${query}` : ''}`);
    },
    getMine: async () => requestJson('/exhibitors/mine', { skipCache: true }),
    apply: async (payload) =>
      requestJson('/exhibitors/apply', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    create: async (payload) =>
      requestJson('/exhibitors', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    update: async (id, payload) =>
      requestJson(`/exhibitors/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    remove: async (id, params = {}) => {
      const query = new URLSearchParams(params).toString();
      return requestJson(`/exhibitors/${id}${query ? `?${query}` : ''}`, {
        method: 'DELETE',
      });
    },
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
        body: JSON.stringify(payload),
      }),
    update: async (id, payload) =>
      requestJson(`/schedules/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    remove: async (id) =>
      requestJson(`/schedules/${id}`, {
        method: 'DELETE',
      }),
    registerAttendee: async (id, email) =>
      requestJson(`/schedules/${id}/register`, {
        method: 'POST',
        body: JSON.stringify({ email }),
      }),
    unregisterAttendee: async (id) =>
      requestJson(`/schedules/${id}/register`, {
        method: 'DELETE',
      }),
    setReminder: async (id, enabled) =>
      requestJson(`/schedules/${id}/reminder`, {
        method: 'PATCH',
        body: JSON.stringify({ enabled }),
      }),
  },

  // Registration, Passes & Turnstile Ingress APIs
  registrations: {
    getAll: async () => requestJson('/registrations'),
    getTelemetry: async () => requestJson('/registrations/telemetry'),
    register: async (passData) =>
      requestJson('/registrations', {
        method: 'POST',
        body: JSON.stringify(passData),
      }),
    verifyPass: async (data) =>
      requestJson('/registrations/verify-pass', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    verifyTurnstile: async (data) =>
      requestJson('/registrations/verify-turnstile', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    broadcastAlert: async (message) =>
      requestJson('/registrations/broadcast', {
        method: 'POST',
        body: JSON.stringify({ message }),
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
        body: JSON.stringify(leadData),
      }),
    update: async (id, payload) =>
      requestJson(`/leads/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
  },

  // B2B Meetings, Inquiries & RFPs APIs
  meetings: {
    getAll: async () => requestJson('/meetings'),
    create: async (payload) =>
      requestJson('/meetings', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    update: async (id, payload) =>
      requestJson(`/meetings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
  },

  // Support Tickets, Feedback & Neighbor Comms APIs
  tickets: {
    getAll: async () => requestJson('/tickets'),
    create: async (payload) =>
      requestJson('/tickets', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    update: async (id, payload) =>
      requestJson(`/tickets/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
  },

  // Groq-Backed EventSphere AI Concierge
  chat: {
    send: async (payload) =>
      requestJson('/chat', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  },
};

export default api;
