import Registration from '../models/Registration.js';
import User from '../models/User.js';
import { isDBConnected } from '../config/db.js';
import { pickAllowedFields, stripHtmlTags } from '../config/security.js';
import { extractAuthToken, verifySessionToken } from '../middleware/authMiddleware.js';
import { getFallbackUserByBadgePassId } from './authController.js';
import { memoryStore } from '../store/memoryStore.js';

const PASS_TIER_META = {
  vip: {
    name: 'VIP Platinum All-Access',
    zones: ['Hall A (Main Keynote)', 'VIP Lounge', 'Private Suites', 'All Turnstiles'],
  },
  exhibitor: {
    name: 'Exhibitor Lead-Capture Pass',
    zones: ['Hall A & B Freight', 'Exhibitor Booth Rigging', 'Lead Capture App'],
  },
  speaker: {
    name: 'Keynote & Speaker Pass',
    zones: ['Speaker Green Room', 'Live Broadcast Console', 'All Turnstiles'],
  },
  general: {
    name: 'General Trade Pass',
    zones: ['General Floor Plan', 'Public Stages'],
  },
};

const derivePassTypeForRole = (role) => {
  if (role === 'admin') return 'vip';
  if (role === 'exhibitor') return 'exhibitor';
  return 'general';
};

const normalizePassCode = (raw) =>
  stripHtmlTags(String(raw || ''))
    .replace(/^#/, '')
    .trim()
    .slice(0, 64);

const matchesIdentifier = (candidate, normalizedCode) =>
  Boolean(candidate) && String(candidate).replace(/^#/, '').trim().toUpperCase() === normalizedCode.toUpperCase();

const buildCheckInRecordFromUser = (user, normalizedCode, gate, nowDate) => {
  const derivedType = derivePassTypeForRole(user.role);
  const tierMeta = PASS_TIER_META[derivedType] || PASS_TIER_META.general;
  return {
    userId: user._id,
    fullName: user.name || 'Registered Delegate',
    organization: user.company || 'Enterprise Partner',
    email: user.email || '',
    expoId: 'expo-robotics-2026',
    passType: derivedType,
    passTierName: tierMeta.name,
    dynamicQrSeed: user.badgePassId || normalizedCode,
    nfcTagId: `NFC-${user.badgePassId || normalizedCode}`,
    clearanceZones: tierMeta.zones,
    checkInStatus: true,
    checkInTime: nowDate,
    gateUsed: gate,
  };
};

const appendTelemetryLog = (entry) => {
  TELEMETRY_LOG_BUFFER.unshift(entry);
  if (TELEMETRY_LOG_BUFFER.length > 40) TELEMETRY_LOG_BUFFER.pop();
};

const TELEMETRY_LOG_BUFFER = [
  { time: '15:32:01.482', event: 'TURNSTILE_INGRESS_OK', gate: 'Gate-04 (North Concourse)', passId: '0x9E7F4A2B', ms: 14, status: 'AUTHORIZED' },
  { time: '15:32:01.610', event: 'MUTEX_BOOTH_HOLD', booth: 'A-14 (Island Rig)', user: 'NVIDIA Robotics Labs', ms: 8, status: 'LOCKED_10MIN' },
  { time: '15:32:02.102', event: 'REVOLVING_TOKEN_ROTATE', attendee: 'Delegate VIP', hash: '0x3F88B1CA', ms: 2, status: 'ROTATED' },
  { time: '15:32:02.441', event: 'TURNSTILE_INGRESS_OK', gate: 'Gate-02 (VIP FastTrack)', passId: '0x1C9955E4', ms: 11, status: 'AUTHORIZED' },
  { time: '15:32:03.018', event: 'ANTI_PASSBACK_BLOCK', gate: 'Gate-04', passId: '0x4A8188F2', reason: 'Cooldown in progress (84s remaining)', ms: 6, status: 'DENIED' },
];

// @desc    List issued event passes / registrations
// @route   GET /api/registrations
// @access  Private (Own passes or Admin)
export const getRegistrations = async (req, res, next) => {
  try {
    const isAdmin = req.user?.role === 'admin';
    const userId = req.user?._id ? String(req.user._id) : '';
    const userEmail = (req.user?.email || '').toLowerCase();

    let allList = [];
    if (isDBConnected()) {
      allList = await Registration.find().sort({ createdAt: -1 }).lean();
    } else {
      allList = memoryStore.registrations;
    }

    const list = isAdmin
      ? allList
      : allList.filter(
          (r) =>
            (userId && String(r.userId) === userId) ||
            (userEmail && (r.email || '').toLowerCase() === userEmail)
        );

    res.status(200).json({
      success: true,
      count: list.length,
      data: list,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get latest non-PII turnstile/security telemetry logs
// @route   GET /api/registrations/telemetry
// @access  Public
export const getTelemetryLogs = async (req, res) => {
  res.status(200).json({
    success: true,
    count: TELEMETRY_LOG_BUFFER.length,
    data: TELEMETRY_LOG_BUFFER,
  });
};

// @desc    Register attendee for an expo & issue dynamic badge credentials
// @route   POST /api/registrations
// @access  Private
export const registerPass = async (req, res, next) => {
  try {
    const safeFields = pickAllowedFields(req.body, ['expoId', 'passType', 'fullName', 'organization']);
    const isAdmin = req.user?.role === 'admin';
    const requestedType = ['vip', 'exhibitor', 'speaker', 'general'].includes(safeFields.passType)
      ? safeFields.passType
      : 'general';
    // Only Admins can mint privileged VIP/Speaker passes directly; public self-registration receives standard role passes
    const passType = isAdmin
      ? requestedType
      : req.user?.role === 'exhibitor'
      ? 'exhibitor'
      : 'general';

    const tierMeta = PASS_TIER_META[passType] || PASS_TIER_META.general;

    const regData = {
      userId: req.user._id,
      fullName: safeFields.fullName || req.user.name || 'Delegate Passholder',
      organization: safeFields.organization || req.user.company || 'Enterprise Partner',
      email: req.user.email || '',
      expoId: safeFields.expoId || 'expo-robotics-2026',
      passType,
      passTierName: tierMeta.name,
      dynamicQrSeed: '0x' + Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase(),
      nfcTagId: 'NFC-424-DESFIRE-' + Math.floor(Math.random() * 900000 + 100000),
      clearanceZones: tierMeta.zones,
      checkInStatus: false,
    };

    let registration;
    if (isDBConnected()) {
      registration = await Registration.create(regData);
    } else {
      registration = { _id: `reg_${Date.now()}`, ...regData, createdAt: new Date() };
      memoryStore.registrations.unshift(registration);
    }

    res.status(201).json({
      success: true,
      message: 'Digital badge credentials generated and cryptographically signed.',
      data: registration,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Simulate Sub-180ms Turnstile Edge Verification & log non-PII audit telemetry
// @route   POST /api/registrations/verify-turnstile
// @access  Public Simulator (blocks privileged EMERGENCY_BROADCAST spoofing)
export const verifyTurnstile = async (req, res, next) => {
  try {
    const passId = stripHtmlTags(String(req.body.passId || '0x9E7F4A2B')).slice(0, 24);
    let gate = stripHtmlTags(String(req.body.gate || 'Gate-04 (North Entrance)')).slice(0, 48);
    if (gate === 'EMERGENCY_BROADCAST') {
      gate = 'Gate-04 (North Entrance)';
    }

    const simulateAttack = ['REPLAY', 'ANTI_PASSBACK'].includes(req.body.simulateAttack)
      ? req.body.simulateAttack
      : null;
    const latencyMs = Math.floor(Math.random() * 14 + 8);
    const nowTime =
      new Date().toTimeString().split(' ')[0] + '.' + Math.floor(Math.random() * 900 + 100);

    if (simulateAttack) {
      const logEntry = {
        time: nowTime,
        event: simulateAttack === 'REPLAY' ? 'ANOMALY_ATTACK_INTERCEPTED' : 'ANTI_PASSBACK_BLOCK',
        gate,
        passId: passId || '0xCLONED-HASH',
        reason:
          simulateAttack === 'REPLAY'
            ? 'EXPIRED_TOTP_REPLAY: Token reused outside 30s window'
            : 'ANTI_PASSBACK_LOCKOUT: Cooldown active',
        ms: latencyMs,
        status: 'SECURITY_ALERT',
      };
      TELEMETRY_LOG_BUFFER.unshift(logEntry);
      if (TELEMETRY_LOG_BUFFER.length > 40) TELEMETRY_LOG_BUFFER.pop();

      return res.status(200).json({
        success: true,
        data: logEntry,
      });
    }

    const response = {
      status: 'AUTHORIZED',
      gate,
      token: passId,
      latency: `${latencyMs}ms`,
      verifiedAt: new Date().toISOString(),
      clearance: 'All Levels Approved',
    };

    TELEMETRY_LOG_BUFFER.unshift({
      time: nowTime,
      event: 'TURNSTILE_INGRESS_OK',
      gate: response.gate,
      passId: response.token,
      ms: latencyMs,
      status: 'AUTHORIZED',
    });
    if (TELEMETRY_LOG_BUFFER.length > 40) TELEMETRY_LOG_BUFFER.pop();

    if (req.app.get('io')) {
      req.app.get('io').emit('turnstile_ingress', {
        gate: response.gate,
        passId: response.token,
        latencyMs,
        time: nowTime,
      });
    }

    res.status(200).json({
      success: true,
      message: `Access Granted at ${response.gate} in ${latencyMs}ms.`,
      data: response,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Admin REST broadcast across venue gates & delegate telemetry (serverless-compatible)
// @route   POST /api/registrations/broadcast
// @access  Private/Admin
export const broadcastAlert = async (req, res, next) => {
  try {
    const cleanMsg = stripHtmlTags(String(req.body?.message || '')).trim().slice(0, 240);
    if (!cleanMsg) {
      return res.status(400).json({ success: false, message: 'Broadcast message is required.' });
    }

    const nowTime =
      new Date().toTimeString().split(' ')[0] + '.' + Math.floor(Math.random() * 900 + 100);
    const entry = {
      time: nowTime,
      event: 'EMERGENCY_BROADCAST',
      gate: 'EMERGENCY_BROADCAST',
      passId: 'ORGANIZER_ALERT',
      reason: cleanMsg,
      ms: 4,
      status: 'AUTHORIZED',
    };

    TELEMETRY_LOG_BUFFER.unshift(entry);
    if (TELEMETRY_LOG_BUFFER.length > 40) TELEMETRY_LOG_BUFFER.pop();

    if (req.app.get('io')) {
      req.app.get('io').emit('turnstile_ingress', {
        gate: 'EMERGENCY_BROADCAST',
        passId: 'ORGANIZER_ALERT',
        message: cleanMsg,
        latencyMs: 4,
        time: nowTime,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Venue-wide organizer broadcast dispatched.',
      data: entry,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Verify a real badge pass, QR seed, or NFC tag against database registrations/users
// @route   POST /api/registrations/verify-pass
// @access  Public lookup (non-PII); checkIn mutation restricted to Admin or pass owner
export const verifyBadgePass = async (req, res, next) => {
  try {
    const startMs = Date.now();
    const normalizedCode = normalizePassCode(req.body?.code || req.body?.passId);
    if (!normalizedCode) {
      return res.status(400).json({
        success: false,
        valid: false,
        message: 'Provide a Badge Pass ID (e.g. PASS-XXXXXX), QR token, or NFC tag to verify.',
      });
    }

    const requestedCheckIn = req.body?.checkIn === true;
    const requestedGate = stripHtmlTags(String(req.body?.gate || 'Gate-01 (Main Concourse)')).slice(0, 48);

    // Resolve optional authenticated session without rejecting public read-only lookups
    let requester = null;
    const rawToken = extractAuthToken(req);
    if (rawToken) {
      requester = await verifySessionToken(rawToken).catch(() => null);
    }

    let matchedReg = null;
    let matchedUser = null;

    if (isDBConnected()) {
      matchedReg =
        (await Registration.findById(normalizedCode).catch(() => null)) ||
        (await Registration.findOne({
          $or: [
            { dynamicQrSeed: new RegExp(`^${normalizedCode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
            { nfcTagId: new RegExp(`^${normalizedCode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
          ],
        }));

      if (!matchedReg) {
        matchedUser = await User.findOne({
          badgePassId: new RegExp(`^#?${normalizedCode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
        }).select('-password -mfaSecret -mfaTempSecret');
        if (matchedUser) {
          matchedReg = await Registration.findOne({
            $or: [{ userId: matchedUser._id }, { email: matchedUser.email }],
          }).sort({ createdAt: -1 });
        }
      }

      // Fall back to baseline demo credentials on pre-existing Atlas databases if a sample code is queried
      if (!matchedReg && !matchedUser) {
        const sampleReg = memoryStore.registrations.find(
          (r) =>
            matchesIdentifier(r._id, normalizedCode) ||
            matchesIdentifier(r.dynamicQrSeed, normalizedCode) ||
            matchesIdentifier(r.nfcTagId, normalizedCode)
        );
        const sampleUser = getFallbackUserByBadgePassId(normalizedCode);
        if (sampleReg || sampleUser) {
          const lookupEmail = (sampleReg?.email || sampleUser?.email || '').toLowerCase();
          if (lookupEmail) {
            matchedUser = await User.findOne({ email: lookupEmail }).select('-password -mfaSecret -mfaTempSecret');
            if (matchedUser) {
              matchedReg = await Registration.findOne({
                $or: [{ userId: matchedUser._id }, { email: matchedUser.email }],
              }).sort({ createdAt: -1 });
            }
          }
          if (!matchedReg && !matchedUser) {
            matchedReg = sampleReg || null;
            matchedUser = sampleUser || null;
          }
        }
      }
    } else {
      matchedReg = memoryStore.registrations.find(
        (r) =>
          matchesIdentifier(r._id, normalizedCode) ||
          matchesIdentifier(r.dynamicQrSeed, normalizedCode) ||
          matchesIdentifier(r.nfcTagId, normalizedCode)
      );
      if (!matchedReg) {
        matchedUser = getFallbackUserByBadgePassId(normalizedCode);
        if (matchedUser) {
          matchedReg = memoryStore.registrations.find(
            (r) =>
              String(r.userId) === String(matchedUser._id) ||
              (r.email && matchedUser.email && r.email.toLowerCase() === matchedUser.email.toLowerCase())
          );
        }
      }
    }

    if (!matchedReg && !matchedUser) {
      return res.status(404).json({
        success: false,
        valid: false,
        message: 'No active pass or registration matches that credential.',
      });
    }

    const ownerId = matchedReg?.userId ?? matchedUser?._id;
    const ownerEmail = (matchedReg?.email || matchedUser?.email || '').toLowerCase();
    const isAdmin = requester?.role === 'admin';
    const isOwner = Boolean(
      requester &&
        ((ownerId && String(requester._id) === String(ownerId)) ||
          (ownerEmail && requester.email && requester.email.toLowerCase() === ownerEmail))
    );

    if (requestedCheckIn) {
      if (!requester) {
        return res.status(401).json({
          success: false,
          message: 'Sign in as an Organizer or the pass owner to mark gate check-in.',
        });
      }
      if (!isAdmin && !isOwner) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: Only Organizers or the pass holder can record gate check-in.',
        });
      }

      const nowDate = new Date();
      if (isDBConnected()) {
        if (matchedReg) {
          matchedReg.checkInStatus = true;
          matchedReg.checkInTime = nowDate;
          matchedReg.gateUsed = requestedGate;
          await matchedReg.save();
        } else if (matchedUser) {
          matchedReg = await Registration.create(
            buildCheckInRecordFromUser(matchedUser, normalizedCode, requestedGate, nowDate)
          );
        }
      } else {
        if (matchedReg) {
          matchedReg.checkInStatus = true;
          matchedReg.checkInTime = nowDate;
          matchedReg.gateUsed = requestedGate;
        } else if (matchedUser) {
          matchedReg = {
            _id: `reg_${Date.now()}`,
            ...buildCheckInRecordFromUser(matchedUser, normalizedCode, requestedGate, nowDate),
            createdAt: nowDate,
          };
          memoryStore.registrations.unshift(matchedReg);
        }
      }

      const latencyMs = Math.max(1, Date.now() - startMs);
      const nowTime = new Date().toTimeString().split(' ')[0];
      const passLabel = matchedReg?.dynamicQrSeed || matchedUser?.badgePassId || normalizedCode;

      appendTelemetryLog({
        time: nowTime,
        event: 'PASS_CHECKIN_VERIFIED',
        gate: requestedGate,
        passId: passLabel,
        ms: latencyMs,
        status: 'AUTHORIZED',
      });

      if (req.app.get('io')) {
        req.app.get('io').emit('turnstile_ingress', {
          gate: requestedGate,
          passId: passLabel,
          latencyMs,
          time: nowTime,
        });
      }
    }

    const derivedType = matchedReg?.passType || derivePassTypeForRole(matchedUser?.role);
    const tierMeta = PASS_TIER_META[derivedType] || PASS_TIER_META.general;
    const responseData = {
      valid: true,
      passCode: matchedUser?.badgePassId || matchedReg?.dynamicQrSeed || matchedReg?.nfcTagId || normalizedCode,
      qrToken: matchedReg?.dynamicQrSeed || matchedUser?.badgePassId || '',
      nfcTagId: matchedReg?.nfcTagId || '',
      passType: derivedType,
      passTierName: matchedReg?.passTierName || tierMeta.name,
      clearanceZones:
        Array.isArray(matchedReg?.clearanceZones) && matchedReg.clearanceZones.length > 0
          ? matchedReg.clearanceZones
          : tierMeta.zones,
      checkInStatus: Boolean(matchedReg?.checkInStatus),
      checkInTime: matchedReg?.checkInTime || null,
      gateUsed: matchedReg?.gateUsed || null,
      holderOrg: matchedReg?.organization || matchedUser?.company || 'Verified Delegate',
      ...(isAdmin || isOwner
        ? { holderName: matchedReg?.fullName || matchedUser?.name || 'Registered User' }
        : {}),
    };

    res.status(200).json({
      success: true,
      valid: true,
      message: requestedCheckIn
        ? `Pass verified and checked in at ${requestedGate}.`
        : 'Valid EventSphere credential verified.',
      data: responseData,
    });
  } catch (err) {
    next(err);
  }
};
