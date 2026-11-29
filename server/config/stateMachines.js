/**
 * Centralized finite state machines for all domain lifecycles.
 * Every status mutation must validate through these transition maps
 * rather than performing ad-hoc string checks or arbitrary overwrites.
 */

export const BOOTH_TRANSITIONS = Object.freeze({
  available: Object.freeze(['available', 'held', 'booked']),
  held: Object.freeze(['available', 'held', 'booked']),
  booked: Object.freeze(['available', 'booked']),
});

export const EXHIBITOR_TRANSITIONS = Object.freeze({
  pending: Object.freeze(['pending', 'approved', 'flagged', 'rejected']),
  flagged: Object.freeze(['flagged', 'approved', 'rejected', 'pending']),
  approved: Object.freeze(['approved', 'flagged', 'rejected']),
  rejected: Object.freeze(['rejected', 'pending']),
});

export const EXPO_TRANSITIONS = Object.freeze({
  planning: Object.freeze(['planning', 'upcoming', 'active', 'live', 'completed']),
  upcoming: Object.freeze(['upcoming', 'planning', 'active', 'live', 'completed']),
  active: Object.freeze(['active', 'live', 'completed']),
  live: Object.freeze(['live', 'completed']),
  completed: Object.freeze(['completed']),
});

export const TICKET_TRANSITIONS = Object.freeze({
  open: Object.freeze(['open', 'answered', 'resolved']),
  sent: Object.freeze(['sent', 'answered', 'resolved']),
  answered: Object.freeze(['answered', 'resolved', 'open']),
  resolved: Object.freeze(['resolved', 'open']),
});

export const MEETING_TRANSITIONS = Object.freeze({
  requested: Object.freeze(['requested', 'pending', 'confirmed', 'cancelled']),
  pending: Object.freeze(['pending', 'confirmed', 'cancelled']),
  confirmed: Object.freeze(['confirmed', 'cancelled']),
  cancelled: Object.freeze(['cancelled']),
});

/**
 * Validates a proposed state transition against an explicit transition table.
 * Returns { valid: true, from, to } or { valid: false, statusCode: 400|409, message }.
 */
export const validateStateTransition = (transitions, currentState, nextState, entityName = 'Record') => {
  const from = String(currentState || '').trim();
  const to = String(nextState || '').trim();

  if (!Object.prototype.hasOwnProperty.call(transitions, to)) {
    return {
      valid: false,
      statusCode: 400,
      message: `Invalid ${entityName.toLowerCase()} state "${to}". Allowed states: ${Object.keys(transitions).join(', ')}.`,
    };
  }

  const allowedTargets = transitions[from] || [];
  if (!allowedTargets.includes(to)) {
    return {
      valid: false,
      statusCode: 409,
      message: `${entityName} cannot transition directly from "${from}" to "${to}". Allowed next states from "${from}": ${
        allowedTargets.filter((s) => s !== from).join(', ') || 'none (terminal state)'
      }.`,
    };
  }

  return { valid: true, from, to };
};

/**
 * Normalizes a booth's effective status: an expired hold automatically resolves to "available".
 */
export const isBoothHoldActive = (booth, now = new Date()) => {
  return Boolean(
    booth &&
      booth.status === 'held' &&
      booth.holdExpiresAt &&
      new Date(booth.holdExpiresAt) > now
  );
};

export const getEffectiveBoothStatus = (booth, now = new Date()) => {
  if (!booth) return 'available';
  if (booth.status === 'held' && booth.holdExpiresAt && new Date(booth.holdExpiresAt) <= now) {
    return 'available';
  }
  return Object.prototype.hasOwnProperty.call(BOOTH_TRANSITIONS, booth.status)
    ? booth.status
    : 'available';
};

/**
 * Derives the explicit MFA enrollment state from User document fields.
 * Prevents ambiguous flag combinations between mfaEnabled, mfaSecret, and mfaTempSecret.
 */
export const resolveMfaState = (user) => {
  if (user?.mfaEnabled && user?.mfaSecret) return 'enabled';
  if (user?.mfaTempSecret) return 'setup_pending';
  return 'unconfigured';
};

/**
 * Derives explicit password-reset token state ('none' | 'expired' | 'invalid' | 'valid').
 */
export const resolveResetTokenState = (record, hashedToken, nowMs = Date.now()) => {
  if (!record?.resetPasswordToken && !record?.hashedToken) return 'none';
  const storedHash = record.resetPasswordToken || record.hashedToken;
  const expireVal = record.resetPasswordExpire ?? record.expireAt;
  const expireMs = expireVal instanceof Date ? expireVal.getTime() : Number(expireVal);
  if (!Number.isFinite(expireMs) || expireMs <= nowMs) return 'expired';
  if (typeof hashedToken !== 'string' || storedHash.length !== hashedToken.length) return 'invalid';
  return storedHash === hashedToken ? 'valid' : 'invalid';
};
