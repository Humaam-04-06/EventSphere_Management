import Lead from '../models/Lead.js';
import { isDBConnected } from '../config/db.js';
import { memoryStore } from '../store/memoryStore.js';

// @desc    Get captured exhibitor leads
// @route   GET /api/leads
// @access  Public / Exhibitor
export const getLeads = async (req, res, next) => {
  try {
    const { score } = req.query;
    const isAdmin = req.user?.role === 'admin';
    const userCompany = req.user?.company || '';
    const userId = req.user?._id ? String(req.user._id) : '';

    if (isDBConnected()) {
      const query = {};
      if (score && score !== 'all') {
        query.score = new RegExp(`^${score}$`, 'i');
      }
      if (!isAdmin) {
        query.$or = [
          ...(userId ? [{ exhibitorId: userId }] : []),
          ...(userCompany ? [{ exhibitorCompany: new RegExp(`^${userCompany.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }] : []),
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
// @access  Public / Exhibitor
export const captureLead = async (req, res, next) => {
  try {
    const { name, role, company, email, score, notes, qualification, capturedMethod, exhibitorCompany } =
      req.body;

    const leadData = {
      exhibitorId: req.user?._id || 'exhibitor_nvidia',
      exhibitorCompany: exhibitorCompany || req.user?.company || 'NVIDIA Robotics Labs',
      attendeeId: req.body.attendeeId || 'attendee_sample',
      name: name || 'Walkup Delegate',
      role: role || 'Executive Attendee',
      company: company || 'Enterprise Partner',
      email: email || 'delegate@enterprise.io',
      badgeId: req.body.badgeId || `WALK-0x${Math.floor(Math.random() * 0xffffff).toString(16).toUpperCase()}`,
      score: score || (qualification ? qualification[0].toUpperCase() + qualification.slice(1) : 'Hot'),
      expoId: 'expo-robotics-2026',
      notes: notes || 'Met at Hall A booth; requested commercial quotation.',
      scannedAt: 'Just Now',
      capturedMethod: capturedMethod || 'nfc_tap',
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
// @access  Public / Exhibitor
export const updateLead = async (req, res, next) => {
  try {
    const id = req.params.id;
    const isAdmin = req.user?.role === 'admin';
    const userCompany = (req.user?.company || '').toLowerCase();
    const userId = req.user?._id ? String(req.user._id) : '';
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
      updated = await Lead.findByIdAndUpdate(id, req.body, { new: true });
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
      memoryStore.leads[idx] = { ...existing, ...req.body };
      updated = memoryStore.leads[idx];
    }

    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};
