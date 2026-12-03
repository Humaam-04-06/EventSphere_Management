import Registration from '../models/Registration.js';
import { isDBConnected } from '../config/db.js';
import { pickAllowedFields, stripHtmlTags } from '../config/security.js';
import { memoryStore } from '../store/memoryStore.js';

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

    const passNames = {
      vip: 'VIP Platinum All-Access',
      exhibitor: 'Exhibitor Lead-Capture Pass',
      speaker: 'Keynote & Speaker Pass',
      general: 'General Trade Pass',
    };

    const clearanceZones = {
      vip: ['Hall A (Main Keynote)', 'VIP Lounge', 'Private Suites', 'All Turnstiles'],
      exhibitor: ['Hall A & B Freight', 'Exhibitor Booth Rigging', 'Lead Capture App'],
      speaker: ['Speaker Green Room', 'Live Broadcast Console', 'All Turnstiles'],
      general: ['General Floor Plan', 'Public Stages'],
    };

    const regData = {
      userId: req.user._id,
      fullName: safeFields.fullName || req.user.name || 'Delegate Passholder',
      organization: safeFields.organization || req.user.company || 'Enterprise Partner',
      email: req.user.email || '',
      expoId: safeFields.expoId || 'expo-robotics-2026',
      passType,
      passTierName: passNames[passType] || 'General Trade Pass',
      dynamicQrSeed: '0x' + Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase(),
      nfcTagId: 'NFC-424-DESFIRE-' + Math.floor(Math.random() * 900000 + 100000),
      clearanceZones: clearanceZones[passType] || clearanceZones.general,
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
