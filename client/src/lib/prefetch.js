const ROUTE_CHUNK_LOADERS = {
  '/': () => import('../pages/HomePage.jsx'),
  '/expos': () => import('../pages/ExposPage.jsx'),
  '/floor-plan': () => import('../pages/FloorPlanPage.jsx'),
  '/passports': () => import('../pages/PassportsPage.jsx'),
  '/schedule': () => import('../pages/SchedulePage.jsx'),
  '/exhibitors': () => import('../pages/ExhibitorsPage.jsx'),
  '/become-exhibitor': () => import('../pages/BecomeExhibitorPage.jsx'),
  '/security': () => import('../pages/SecurityPage.jsx'),
  '/login': () => import('../pages/LoginPage.jsx'),
  '/register': () => import('../pages/RegisterPage.jsx'),
  '/dashboard/organizer': () => import('../pages/dashboard/OrganizerDashboard.jsx'),
  '/dashboard/exhibitor': () => import('../pages/dashboard/ExhibitorDashboard.jsx'),
  '/dashboard/attendee': () => import('../pages/dashboard/AttendeeDashboard.jsx'),
};

const prefetchedRoutes = new Set();

export const normalizePrefetchPath = (rawPath = '') => {
  const clean = String(rawPath || '').split(/[?#]/)[0].trim();
  if (!clean) return '/';
  return clean.length > 1 && clean.endsWith('/') ? clean.slice(0, -1) : clean;
};

/**
 * Warms a lazy route chunk once on hover/focus while respecting Save-Data preferences.
 */
export const prefetchRoute = (rawPath, { loaders = ROUTE_CHUNK_LOADERS } = {}) => {
  if (typeof navigator !== 'undefined' && navigator.connection?.saveData) {
    return false;
  }
  const normalized = normalizePrefetchPath(rawPath);
  if (prefetchedRoutes.has(normalized)) {
    return false;
  }
  const loader = loaders[normalized];
  if (typeof loader !== 'function') {
    return false;
  }
  prefetchedRoutes.add(normalized);
  Promise.resolve(loader()).catch(() => {
    prefetchedRoutes.delete(normalized);
  });
  return true;
};

export const resetPrefetchCache = () => {
  prefetchedRoutes.clear();
};
