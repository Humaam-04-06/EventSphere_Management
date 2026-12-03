/**
 * EventSphere Adaptive Performance Tiering
 * Detects low-RAM / dual-core / mobile / reduced-motion / software-WebGL hardware
 * so the site stays responsive and lag-free on low-spec PCs, laptops, and mobile.
 */

let cachedProfile = null;

const detectSoftwareWebGL = () => {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return true;
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const renderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
      if (/swiftshader|llvmpipe|softpipe|microsoft basic render|mesa offscreen/.test(renderer)) {
        return true;
      }
    }
    return false;
  } catch {
    return true;
  }
};

export const getDevicePerformanceProfile = ({ resetCache = false } = {}) => {
  if (cachedProfile && !resetCache) return cachedProfile;

  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      tier: 'balanced',
      isLowSpec: false,
      isCoarsePointer: false,
      prefersReducedMotion: false,
      enableWebGL: true,
      enableParticles: true,
      enableBackdropBlur: false,
      maxDpr: 1,
      cubeGridSize: 29,
      enableShadows: false,
      targetFps: 30,
    };
  }

  const prefersReducedMotion = Boolean(
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  const saveData = Boolean(navigator.connection?.saveData);
  const cores = Number(navigator.hardwareConcurrency || 4);
  const memoryGb = Number(navigator.deviceMemory || 4);
  const isSmallScreen = window.innerWidth < 768;
  const isCoarsePointer = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
  const isSoftwareWebGL = prefersReducedMotion || saveData ? true : detectSoftwareWebGL();

  let tier = 'high';
  if (
    prefersReducedMotion ||
    saveData ||
    cores <= 2 ||
    memoryGb <= 2 ||
    isSoftwareWebGL
  ) {
    tier = 'low';
  } else if (cores <= 4 || memoryGb <= 4 || isSmallScreen || isCoarsePointer) {
    tier = 'balanced';
  }

  const profile = {
    tier,
    isLowSpec: tier === 'low',
    isCoarsePointer,
    prefersReducedMotion,
    enableWebGL: tier !== 'low',
    enableParticles: tier !== 'low',
    enableBackdropBlur: tier === 'high' && !isCoarsePointer,
    maxDpr: tier === 'high' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1,
    cubeGridSize: tier === 'high' ? 49 : tier === 'balanced' ? 29 : 0,
    enableShadows: false,
    targetFps: tier === 'high' ? 60 : 30,
  };

  cachedProfile = profile;
  return profile;
};

export const applyPerformanceDocumentClasses = () => {
  if (typeof document === 'undefined') return null;
  const profile = getDevicePerformanceProfile();
  const root = document.documentElement;
  root.classList.remove('perf-low', 'perf-balanced', 'perf-high', 'perf-touch');
  root.classList.add(`perf-${profile.tier}`);
  if (profile.isCoarsePointer) {
    root.classList.add('perf-touch');
  }
  return profile;
};

export const resetDevicePerformanceCache = () => {
  cachedProfile = null;
};

/**
 * Computes remaining minimum display time before dismissing the boot preloader
 * so fast cached loads never flicker and slow loads dismiss immediately.
 */
export const computePreloaderDelay = ({
  elapsedMs = 0,
  minDurationMs = 420,
  reducedMotion = false,
} = {}) => {
  if (reducedMotion) return 0;
  return Math.max(0, minDurationMs - Math.max(0, elapsedMs));
};
