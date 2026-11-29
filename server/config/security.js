import crypto from 'crypto';

let cachedDevJwtSecret = null;
let cachedDevWebhookSecret = null;

/**
 * Returns the runtime JWT signing secret.
 * In production, requires a strong configured env secret (>= 32 chars).
 * In development/test, uses env secret or an ephemeral per-process CSPRNG key.
 */
export const getJwtSecret = () => {
  const envSecret = process.env.JWT_SECRET;
  if (envSecret && envSecret.length >= 32 && !/dev_prod|concurrency_os/i.test(envSecret)) {
    return envSecret;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'SECURITY ERROR: JWT_SECRET must be set to a cryptographically strong value (>= 32 chars) in production.'
    );
  }

  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }

  if (!cachedDevJwtSecret) {
    cachedDevJwtSecret = crypto.randomBytes(64).toString('hex');
  }
  return cachedDevJwtSecret;
};

/**
 * Returns the HMAC-SHA256 secret used to verify incoming signed webhooks.
 */
export const getWebhookSecret = () => {
  if (process.env.WEBHOOK_SECRET && process.env.WEBHOOK_SECRET.length >= 32) {
    return process.env.WEBHOOK_SECRET;
  }
  if (!cachedDevWebhookSecret) {
    cachedDevWebhookSecret = crypto.randomBytes(32).toString('hex');
  }
  return cachedDevWebhookSecret;
};

/**
 * Redacts user credentials inside MongoDB connection URIs before logging.
 */
export const redactMongoUri = (uri) => {
  if (typeof uri !== 'string') return '';
  return uri.replace(/(mongodb(?:\+srv)?:\/\/)([^:@/]+)(?::([^@/]*))?@/gi, '$1<redacted>@');
};

/**
 * Escapes regex metacharacters so user queries cannot trigger ReDoS or NoSQL regex injection.
 */
export const escapeRegex = (value) => {
  if (typeof value !== 'string') return '';
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').slice(0, 100);
};

/**
 * Strips HTML tags and control characters from plain-text inputs to mitigate stored XSS.
 */
export const stripHtmlTags = (value) => {
  if (typeof value !== 'string') return value;
  return value
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
};

/**
 * Recursively clones plain objects/arrays while dropping NoSQL `$` operators,
 * dotted keys, and prototype-pollution keys (`__proto__`, `constructor`, `prototype`).
 */
export const sanitizeValue = (input) => {
  if (input === null || input === undefined) return input;
  if (typeof input === 'string') return input;
  if (typeof input === 'number' || typeof input === 'boolean') return input;

  if (Array.isArray(input)) {
    return input.map((item) => sanitizeValue(item));
  }

  if (typeof input === 'object') {
    const clean = {};
    for (const [key, val] of Object.entries(input)) {
      if (
        key.startsWith('$') ||
        key.includes('.') ||
        key === '__proto__' ||
        key === 'constructor' ||
        key === 'prototype'
      ) {
        continue;
      }
      clean[key] = sanitizeValue(val);
    }
    return clean;
  }

  return input;
};

const stripHtmlDeep = (value) => {
  if (typeof value === 'string') return stripHtmlTags(value);
  if (Array.isArray(value)) return value.map((item) => stripHtmlDeep(item));
  if (value && typeof value === 'object') {
    const cleaned = {};
    for (const [k, v] of Object.entries(value)) {
      if (k.startsWith('$') || k.includes('.') || k === '__proto__' || k === 'constructor' || k === 'prototype') {
        continue;
      }
      cleaned[k] = stripHtmlDeep(v);
    }
    return cleaned;
  }
  return value;
};

/**
 * Extracts only allowlisted keys from untrusted payloads and applies deep XSS/NoSQL sanitization.
 */
export const pickAllowedFields = (source, allowedKeys, { sanitizeText = true } = {}) => {
  const result = {};
  if (!source || typeof source !== 'object') return result;

  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
      const val = source[key];
      if (sanitizeText && key !== 'profileImage' && key !== 'password') {
        result[key] = stripHtmlDeep(val);
      } else {
        result[key] = sanitizeValue(val);
      }
    }
  }
  return result;
};

const SEEDED_LEGACY_IDS = new Set(['', 'exhibitor_nvidia', 'attendee_sample', 'walkup']);

const SEEDED_COMPANY_EMAIL_MAP = Object.freeze({
  'nvidia robotics labs': 'marcus@nvidia-robotics.com',
});

/**
 * Strict multi-tenant ownership check that prevents company-name spoofing.
 * When a record carries an authoritative owner ID, only that user ID (or admin) matches.
 */
export const ownsTenantResource = (
  { ownerId = null, ownerEmail = '', companyName = '' } = {},
  user
) => {
  if (!user) return false;
  if (user.role === 'admin') return true;

  const userIdStr = user._id ? String(user._id) : '';
  const ownerIdStr = ownerId !== null && ownerId !== undefined ? String(ownerId) : '';
  const hasRealOwnerId = Boolean(ownerIdStr) && !SEEDED_LEGACY_IDS.has(ownerIdStr);

  if (hasRealOwnerId) {
    return Boolean(userIdStr && ownerIdStr === userIdStr);
  }

  const userEmail = String(user.email || '').toLowerCase().trim();
  const recEmail = String(ownerEmail || '').toLowerCase().trim();
  if (recEmail && userEmail && recEmail === userEmail) {
    return true;
  }

  const recCompany = String(companyName || '').toLowerCase().trim();
  const userCompany = String(user.company || '').toLowerCase().trim();
  if (recCompany && userCompany && recCompany === userCompany) {
    const allowedSeedEmail = SEEDED_COMPANY_EMAIL_MAP[recCompany];
    return Boolean(allowedSeedEmail && userEmail === allowedSeedEmail);
  }

  return false;
};

/**
 * Validates external URLs and rejects private/loopback SSRF ranges and dangerous schemes.
 */
export const isSafePublicHttpUrl = (rawUrl) => {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      /^0\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
};

/**
 * Validates avatar image upload strings (base64 Data URL) by enforcing MIME header,
 * maximum decoded binary size, AND magic-byte signature verification.
 */
export const validateAvatarDataUrl = (dataUrl, maxBytes = 1_500_000) => {
  if (dataUrl === '') {
    return { valid: true, value: '' };
  }
  if (typeof dataUrl !== 'string') {
    return { valid: false, message: 'Invalid avatar image format.' };
  }

  const match = /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/i.exec(dataUrl);
  if (!match) {
    return {
      valid: false,
      message: 'Avatar must be a base64 PNG, JPEG, WebP, or GIF image.',
    };
  }

  const declaredSubtype = match[1].toLowerCase() === 'jpg' ? 'jpeg' : match[1].toLowerCase();
  const base64Body = match[2];

  let buffer;
  try {
    buffer = Buffer.from(base64Body, 'base64');
  } catch {
    return { valid: false, message: 'Corrupted base64 image payload.' };
  }

  if (buffer.length === 0 || buffer.length > maxBytes) {
    return {
      valid: false,
      message: `Decoded avatar exceeds maximum ${Math.round(maxBytes / 1000)}KB size limit.`,
    };
  }

  // Inspect actual binary magic bytes (reject polyglots / renamed SVG/HTML/scripts)
  const isPng =
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  const isJpeg =
    buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isGif =
    buffer.length >= 6 &&
    (buffer.subarray(0, 6).toString('ascii') === 'GIF87a' ||
      buffer.subarray(0, 6).toString('ascii') === 'GIF89a');
  const isWebp =
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';

  const matchesMagic =
    (declaredSubtype === 'png' && isPng) ||
    (declaredSubtype === 'jpeg' && isJpeg) ||
    (declaredSubtype === 'gif' && isGif) ||
    (declaredSubtype === 'webp' && isWebp);

  if (!matchesMagic) {
    return {
      valid: false,
      message: 'Uploaded file binary signature does not match the declared image format.',
    };
  }

  return { valid: true, value: dataUrl };
};

/**
 * Generates an RFC-6238 TOTP base32 secret and verifies 6-digit codes with constant-time compare.
 */
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export const generateBase32Secret = (byteLength = 20) => {
  const bytes = crypto.randomBytes(byteLength);
  let bits = 0;
  let value = 0;
  let output = '';

  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
};

const decodeBase32 = (secret) => {
  const cleaned = String(secret || '').toUpperCase().replace(/=+$/, '').replace(/\s+/g, '');
  let bits = 0;
  let value = 0;
  const bytes = [];

  for (const ch of cleaned) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
};

export const generateTotpToken = (base32Secret, timeStepOffset = 0, stepSeconds = 30) => {
  const key = decodeBase32(base32Secret);
  const counter = Math.floor(Date.now() / 1000 / stepSeconds) + timeStepOffset;
  const counterBuf = Buffer.alloc(8);
  counterBuf.writeBigUInt64BE(BigInt(counter));

  const hmac = crypto.createHmac('sha1', key).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  return String(binary % 1_000_000).padStart(6, '0');
};

export const verifyTotpCode = (base32Secret, inputCode, windowSteps = 1) => {
  const normalized = String(inputCode || '').trim();
  if (!/^\d{6}$/.test(normalized) || !base32Secret) {
    return false;
  }

  for (let offset = -windowSteps; offset <= windowSteps; offset += 1) {
    const expected = generateTotpToken(base32Secret, offset);
    if (crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(normalized))) {
      return true;
    }
  }
  return false;
};
