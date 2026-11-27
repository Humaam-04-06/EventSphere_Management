import { useState, useEffect } from 'react';

export const TOKEN_KEY = 'eventsphere_token';
export const USER_KEY = 'eventsphere_user';
export const AUTH_EVENT = 'eventsphere:auth-changed';

export const getStoredToken = () => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token || token === 'mock_jwt_token_fallback' || token === 'mock_token_registered') {
      return null;
    }
    return token;
  } catch {
    return null;
  }
};

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const isAuthenticated = () => Boolean(getStoredToken() && getStoredUser());

export const notifyAuthChanged = () => {
  window.dispatchEvent(new CustomEvent(AUTH_EVENT));
};

export const setAuthSession = (token, user) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  notifyAuthChanged();
};

export const updateStoredUser = (patchOrUser) => {
  const current = getStoredUser() || {};
  const next = { ...current, ...patchOrUser };
  localStorage.setItem(USER_KEY, JSON.stringify(next));
  notifyAuthChanged();
  return next;
};

export const clearAuthSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  notifyAuthChanged();
};

export const getDashboardPathForRole = (role) => {
  if (role === 'admin' || role === 'organizer') return '/dashboard/organizer';
  if (role === 'exhibitor') return '/dashboard/exhibitor';
  return '/dashboard/attendee';
};

export const getUserInitials = (name) => {
  const parts = String(name || 'ES')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'ES';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

/**
 * Center-crops and compresses an uploaded image file to a clean square Data URL
 * so device uploads fit smoothly inside JSON API payloads and MongoDB documents.
 */
export const resizeImageToDataUrl = (file, size = 256) => {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith('image/')) {
      reject(new Error('Please select a valid PNG, JPG, WebP, or GIF image file.'));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error('Please choose an image smaller than 10 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file could not be decoded as an image.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser canvas context is unavailable.'));
          return;
        }

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
};

export const useAuthSession = () => {
  const [session, setSession] = useState(() => ({
    token: getStoredToken(),
    user: getStoredUser(),
  }));

  useEffect(() => {
    const sync = () => {
      setSession({
        token: getStoredToken(),
        user: getStoredUser(),
      });
    };

    window.addEventListener(AUTH_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(AUTH_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return {
    token: session.token,
    user: session.user,
    authenticated: Boolean(session.token && session.user),
  };
};
