import crypto from 'crypto';
import rateLimit from 'express-rate-limit';
import { getWebhookSecret, sanitizeValue } from '../config/security.js';

export const CSRF_COOKIE_NAME = 'eventsphere_csrf';
export const SESSION_COOKIE_NAME = 'eventsphere_session';

export const getCookieBaseOptions = (isHttpOnly = true) => ({
  httpOnly: isHttpOnly,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
});

export const issueCsrfToken = (res) => {
  const token = crypto.randomBytes(32).toString('hex');
  res.cookie(CSRF_COOKIE_NAME, token, {
    ...getCookieBaseOptions(false),
    maxAge: 24 * 60 * 60 * 1000,
  });
  return token;
};

/**
 * Strips NoSQL `$` operators, dotted paths, and prototype pollution keys from req.body,
 * req.query, and req.params before hitting route controllers.
 */
export const noSqlAndXssSanitizer = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeValue(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeValue(req.params);
  }
  next();
};

/**
 * Double-submit CSRF protection for state-changing requests authenticated via cookies
 * or issued by browser sessions holding the CSRF cookie.
 */
export const csrfProtection = (req, res, next) => {
  const method = req.method.toUpperCase();
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    return next();
  }

  // Incoming signed webhooks authenticate via HMAC signature middleware instead of CSRF cookies
  if (req.originalUrl.startsWith('/api/webhooks')) {
    return next();
  }

  const hasSessionCookie = Boolean(req.cookies?.[SESSION_COOKIE_NAME]);
  const hasCsrfCookie = Boolean(req.cookies?.[CSRF_COOKIE_NAME]);
  const hasOrigin = Boolean(req.headers.origin);

  // Allow non-browser Bearer-only programmatic tests unless cookies or browser Origin are involved
  if (!hasSessionCookie && !hasCsrfCookie && !hasOrigin) {
    return next();
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.headers['x-csrf-token'];

  if (
    typeof cookieToken !== 'string' ||
    typeof headerToken !== 'string' ||
    cookieToken.length < 16 ||
    cookieToken.length !== headerToken.length
  ) {
    return res.status(403).json({
      success: false,
      message: 'CSRF token validation failed or missing X-CSRF-Token header.',
    });
  }

  const isValid = crypto.timingSafeEqual(Buffer.from(cookieToken), Buffer.from(headerToken));
  if (!isValid) {
    return res.status(403).json({
      success: false,
      message: 'Invalid CSRF token.',
    });
  }

  next();
};

/**
 * HMAC-SHA256 webhook signature & replay-window verification middleware.
 */
export const verifyWebhookSignature = (req, res, next) => {
  const signatureHeader = req.headers['x-eventsphere-signature'];
  const timestampHeader = req.headers['x-eventsphere-timestamp'];

  if (!signatureHeader || !timestampHeader) {
    return res.status(401).json({
      success: false,
      message: 'Missing webhook signature or timestamp headers.',
    });
  }

  const tsMs = Number(timestampHeader);
  if (!Number.isFinite(tsMs) || Math.abs(Date.now() - tsMs) > 5 * 60 * 1000) {
    return res.status(401).json({
      success: false,
      message: 'Webhook signature timestamp expired or malformed.',
    });
  }

  const payload = req.rawBody ? req.rawBody.toString('utf8') : JSON.stringify(req.body || {});
  const signedContent = `${timestampHeader}.${payload}`;
  const expectedSig =
    'sha256=' +
    crypto.createHmac('sha256', getWebhookSecret()).update(signedContent).digest('hex');

  const actualSig = String(signatureHeader);
  if (
    actualSig.length !== expectedSig.length ||
    !crypto.timingSafeEqual(Buffer.from(actualSig), Buffer.from(expectedSig))
  ) {
    return res.status(401).json({
      success: false,
      message: 'Invalid webhook HMAC signature.',
    });
  }

  next();
};

export const globalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test' && process.env.ENABLE_RATE_LIMIT_TEST !== 'true',
  message: {
    success: false,
    message: 'Too many requests from this IP. Please slow down and try again shortly.',
  },
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX || 25),
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test' && process.env.ENABLE_RATE_LIMIT_TEST !== 'true',
  message: {
    success: false,
    message: 'Too many authentication attempts. Please wait 15 minutes before retrying.',
  },
});

export const telemetrySimLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test' && process.env.ENABLE_RATE_LIMIT_TEST !== 'true',
  message: {
    success: false,
    message: 'Telemetry simulation rate limit reached. Please pause briefly.',
  },
});
