import { useState, useEffect } from 'react';
import api from './api';

export const AUTH_EVENT = 'eventsphere:auth-changed';

// In-memory session store ONLY — zero tokens or credentials in localStorage/sessionStorage
let currentUser = null;
let sessionResolved = false;
let bootstrapPromise = null;

// Clean up any legacy localStorage keys left from earlier builds
try {
  localStorage.removeItem('eventsphere_token');
  localStorage.removeItem('eventsphere_user');
} catch {}

export const getStoredUser = () => currentUser;

export const isAuthenticated = () => Boolean(currentUser);

export const notifyAuthChanged = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_EVENT));
  }
};

export const setAuthSession = (user) => {
  currentUser = user || null;
  sessionResolved = true;
  notifyAuthChanged();
};

export const updateStoredUser = (patchOrUser) => {
  currentUser = currentUser ? { ...currentUser, ...patchOrUser } : { ...patchOrUser };
  sessionResolved = true;
  notifyAuthChanged();
  return currentUser;
};

export const clearAuthSession = async () => {
  currentUser = null;
  sessionResolved = true;
  try {
    await api.auth.logout();
  } catch {}
  notifyAuthChanged();
};

export const bootstrapAuthSession = async () => {
  if (sessionResolved) return currentUser;
  if (!bootstrapPromise) {
    bootstrapPromise = api.auth
      .getMe()
      .then((res) => {
        currentUser = res?.success && res.user ? res.user : null;
      })
      .catch(() => {
        currentUser = null;
      })
      .finally(() => {
        sessionResolved = true;
        bootstrapPromise = null;
        notifyAuthChanged();
      });
  }
  return bootstrapPromise;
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
 * Center-crops and compresses an uploaded image file cleanly to a square Data URL.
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
  const [state, setState] = useState(() => ({
    user: currentUser,
    resolved: sessionResolved,
  }));

  useEffect(() => {
    const sync = () => {
      setState({
        user: currentUser,
        resolved: sessionResolved,
      });
    };

    window.addEventListener(AUTH_EVENT, sync);
    if (!sessionResolved) {
      bootstrapAuthSession();
    }
    return () => {
      window.removeEventListener(AUTH_EVENT, sync);
    };
  }, []);

  return {
    user: state.user,
    resolved: state.resolved,
    authenticated: Boolean(state.user),
  };
};
