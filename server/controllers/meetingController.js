import Meeting from '../models/Meeting.js';
import Exhibitor from '../models/Exhibitor.js';
import { isDBConnected } from '../config/db.js';
import { escapeRegex, ownsTenantResource, pickAllowedFields } from '../config/security.js';
import { MEETING_TRANSITIONS, validateStateTransition } from '../config/stateMachines.js';
import { memoryStore } from '../store/memoryStore.js';

const MEETING_CREATE_FIELDS = [
  'exhibitorName',
  'booth',
  'host',
  'time',
  'topic',
  'budget',
  'timeline',
  'type',
];

const MEETING_UPDATE_FIELDS = ['status', 'time', 'topic', 'host'];

const resolveOwnedExhibitorNames = async (user) => {
  if (!user || user.role !== 'exhibitor') return new Set();
  const list = isDBConnected()
    ? await Exhibitor.find({}).select('company userId email').lean()
    : memoryStore.exhibitors;

  const owned = new Set();
  for (const ex of list) {
    if (ownsTenantResource({ ownerId: ex.userId, ownerEmail: ex.email, companyName: ex.company }, user)) {
      owned.add(String(ex.company || '').toLowerCase());
    }
  }
  return owned;
};

const ownsOrParticipatesInMeeting = (m, user, ownedCompanies = new Set()) => {
  if (!m || !user) return false;
  if (user.role === 'admin') return true;
  if (ownsTenantResource({ ownerId: m.userId, ownerEmail: m.email }, user)) return true;
  if (user.role === 'exhibitor') {
    const targetCompany = String(m.exhibitorName || '').toLowerCase().trim();
    if (ownedCompanies.has(targetCompany)) return true;
    return ownsTenantResource({ companyName: m.exhibitorName }, user);
  }
  return false;
};

// @desc    Get B2B meetings / RFPs / exhibitor inquiries (tenant scoped)
// @route   GET /api/meetings
// @access  Private
export const getMeetings = async (req, res, next) => {
  try {
    let allMeetings = [];
    if (isDBConnected()) {
      allMeetings = await Meeting.find().sort({ createdAt: -1 }).lean();
    } else {
      allMeetings = memoryStore.meetings;
    }

    const ownedCompanies = await resolveOwnedExhibitorNames(req.user);
    const filtered = allMeetings.filter((m) => ownsOrParticipatesInMeeting(m, req.user, ownedCompanies));
    res.status(200).json({ success: true, count: filtered.length, data: filtered });
  } catch (err) {
    next(err);
  }
};

// @desc    Create B2B meeting booking, RFP, or exhibitor inquiry
// @route   POST /api/meetings
// @access  Private
export const createMeeting = async (req, res, next) => {
  try {
    const safeFields = pickAllowedFields(req.body, MEETING_CREATE_FIELDS);

    if (!safeFields.exhibitorName || !safeFields.topic) {
      return res.status(400).json({ success: false, message: 'Exhibitor name and topic are required.' });
    }

    const payload = {
      userId: req.user._id,
      exhibitorName: safeFields.exhibitorName,
      booth: safeFields.booth || 'Booth TBD',
      attendeeName: req.user.name,
      company: req.user.company || '',
      email: req.user.email || '',
      host: safeFields.host || 'Exhibitor Solutions Lead',
      time: safeFields.time || 'Tomorrow • 02:00 PM',
      topic: safeFields.topic,
      budget: safeFields.budget || '',
      timeline: safeFields.timeline || '',
      type: ['meeting', 'rfp', 'inquiry'].includes(safeFields.type) ? safeFields.type : 'meeting',
      status: 'requested',
    };

    let meeting;
    if (isDBConnected()) {
      meeting = await Meeting.create(payload);
    } else {
      meeting = { _id: `meet_${Date.now()}`, ...payload, createdAt: new Date() };
      memoryStore.meetings.unshift(meeting);
    }

    res.status(201).json({ success: true, data: meeting });
  } catch (err) {
    next(err);
  }
};

const canConfirmMeeting = async (meeting, user) => {
  if (!meeting || !user) return false;
  if (user.role === 'admin') return true;
  if (user.role !== 'exhibitor') return false;
  const targetCompany = String(meeting.exhibitorName || '').trim();
  const exh = isDBConnected()
    ? await Exhibitor.findOne({ company: new RegExp(`^${escapeRegex(targetCompany)}$`, 'i') })
    : memoryStore.exhibitors.find((e) => e.company.toLowerCase() === targetCompany.toLowerCase());
  if (exh) {
    return ownsTenantResource({ ownerId: exh.userId, ownerEmail: exh.email, companyName: exh.company }, user);
  }
  return ownsTenantResource({ companyName: targetCompany }, user);
};

// @desc    Update B2B meeting status (confirm/reschedule/cancel with FSM guard)
// @route   PATCH /api/meetings/:id
// @access  Private (Participant or Admin)
export const updateMeeting = async (req, res, next) => {
  try {
    const id = req.params.id;
    const safePatch = pickAllowedFields(req.body, MEETING_UPDATE_FIELDS);
    let existing = null;
    let memIdx = -1;

    if (isDBConnected()) {
      existing = await Meeting.findById(id).catch(() => null);
    } else {
      memIdx = memoryStore.meetings.findIndex((m) => m._id === id);
      if (memIdx !== -1) existing = memoryStore.meetings[memIdx];
    }

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Meeting not found.' });
    }
    const ownedCompanies = await resolveOwnedExhibitorNames(req.user);
    if (!ownsOrParticipatesInMeeting(existing, req.user, ownedCompanies)) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this meeting.' });
    }

    if (safePatch.status !== undefined) {
      const check = validateStateTransition(MEETING_TRANSITIONS, existing.status, safePatch.status, 'Meeting');
      if (!check.valid) {
        return res.status(check.statusCode).json({ success: false, message: check.message });
      }
      if (
        ['confirmed', 'pending'].includes(safePatch.status) &&
        safePatch.status !== existing.status &&
        !(await canConfirmMeeting(existing, req.user))
      ) {
        return res.status(403).json({
          success: false,
          message: 'Only the host exhibitor or an organizer can confirm a meeting request.',
        });
      }
    }

    let updated = null;
    if (isDBConnected()) {
      updated = await Meeting.findByIdAndUpdate(id, safePatch, { new: true, runValidators: true });
    } else {
      memoryStore.meetings[memIdx] = { ...existing, ...safePatch };
      updated = memoryStore.meetings[memIdx];
    }

    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};
