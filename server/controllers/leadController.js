import Lead from '../models/Lead.js';
import { isDBConnected } from '../config/db.js';
import { escapeRegex, pickAllowedFields } from '../config/security.js';
import { memoryStore } from '../store/memoryStore.js';

const LEAD_CREATE_FIELDS = [
  'attendeeId',
  'name',
  'role',
  'company',
  'email',
  'badgeId',
  'score',
  'qualification',
  'expoId',
  'notes',
  'capturedMethod',
];

const LEAD_UPDATE_FIELDS = ['score', 'notes', 'role'];

// @desc    Get captured exhibitor leads (scoped strictly to exhibitor owner unless Admin)
// @route   GET /api/leads
// @access  Private (Exhibitor / Admin)
export const getLeads = async (req, res, next) => {
  try {
    const score = typeof req.query.score === 'string' ? req.query.score : '';
    const isAdmin = req.user?.role === 'admin';
    const userCompany = req.user?.company || '';
    const userId = req.user?._id ? String(req.user._id) : '';

    if (isDBConnected()) {
      const query = {};
      if (score && score !== 'all') {
        query.score = new RegExp(`^${escapeRegex(score)}$`, 'i');
      }
      if (!isAdmin) {
        query.$or = [
          ...(userId ? [{ exhibitorId: userId }] : []),
          ...(userCompany ? [{ exhibitorCompany: new RegExp(`^${escapeRegex(userCompany)}$`, 'i') }] : []),
        ];
      }
      const leads = await Lead.find(query).sort({ createdAt: -1 });
      return res.status(200).json({ success: true, count: leads.length, data: leads });
    }

    const leads = memoryStore.leads.filter((l) => {
      const matchesScore = !score || score === 'all' || l.score.toLowerCase() === score.toLowerCase();
      const matchesOwner =
        isAdmin ||
        (userId && String(l.exhibitorId) === userId) ||
        (userCompany && (l.exhibitorCompany || '').toLowerCase() === userCompany.toLowerCase());
      return matchesScore && matchesOwner;
    });

    res.status(200).json({ success: true, count: leads.length, data: leads });
  } catch (err) {
    next(err);
  }
};

// @desc    Capture attendee lead via 1-Tap NFC/QR or manual entry
// @route   POST /api/leads
// @access  Private (Exhibitor / Admin)
export const captureLead = async (req, res, next) => {
  try {
    const safeFields = pickAllowedFields(req.body, LEAD_CREATE_FIELDS);
    const { name, role, company, email, score, notes, qualification, capturedMethod } = safeFields;

    const leadData = {
      exhibitorId: req.user._id,
      exhibitorCompany:
        req.user.role === 'admin'
          ? String(req.body.exhibitorCompany || req.user.company || 'EventSphere Exhibitor')
          : req.user.company || req.user.name || 'Exhibitor Partner',
      attendeeId: safeFields.attendeeId || 'walkup',
      name: name || 'Walkup Delegate',
      role: role || 'Executive Attendee',
      company: company || 'Enterprise Partner',
      email: email || '',
      badgeId:
        safeFields.badgeId || `WALK-0x${Math.floor(Math.random() * 0xffffff).toString(16).toUpperCase()}`,
      score: ['Hot', 'Warm', 'Cold'].includes(score)
        ? score
        : qualification
        ? String(qualification).charAt(0).toUpperCase() + String(qualification).slice(1)
        : 'Hot',
      expoId: safeFields.expoId || 'expo-robotics-2026',
      notes: notes || 'Met at booth; requested technical follow-up.',
      scannedAt: 'Just Now',
      capturedMethod: ['nfc_tap', 'qr_scan', 'manual'].includes(capturedMethod) ? capturedMethod : 'nfc_tap',
    };

    let lead;
    if (isDBConnected()) {
      lead = await Lead.create(leadData);
    } else {
      lead = { _id: `lead_${Date.now()}`, ...leadData, createdAt: new Date() };
      memoryStore.leads.unshift(lead);
    }

    res.status(201).json({
      success: true,
      message: 'Lead captured and persisted successfully.',
      data: lead,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update lead qualification score or notes
// @route   PATCH /api/leads/:id
// @access  Private (Owner Exhibitor / Admin)
export const updateLead = async (req, res, next) => {
  try {
    const id = req.params.id;
    const isAdmin = req.user.role === 'admin';
    const userCompany = (req.user.company || '').toLowerCase();
    const userId = String(req.user._id || '');
    const safePatch = pickAllowedFields(req.body, LEAD_UPDATE_FIELDS);
    let updated = null;

    if (isDBConnected()) {
      const existing = await Lead.findById(id).catch(() => null);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Lead record not found.' });
      }
      const owns =
        isAdmin ||
        (userId && String(existing.exhibitorId) === userId) ||
        (userCompany && (existing.exhibitorCompany || '').toLowerCase() === userCompany);
      if (!owns) {
        return res.status(403).json({ success: false, message: 'Not authorized to update this lead.' });
      }
      updated = await Lead.findByIdAndUpdate(id, safePatch, { new: true, runValidators: true });
    } else {
      const idx = memoryStore.leads.findIndex((l) => l._id === id);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Lead record not found.' });
      }
      const existing = memoryStore.leads[idx];
      const owns =
        isAdmin ||
        (userId && String(existing.exhibitorId) === userId) ||
        (userCompany && (existing.exhibitorCompany || '').toLowerCase() === userCompany);
      if (!owns) {
        return res.status(403).json({ success: false, message: 'Not authorized to update this lead.' });
      }
      memoryStore.leads[idx] = { ...existing, ...safePatch };
      updated = memoryStore.leads[idx];
    }

    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};
