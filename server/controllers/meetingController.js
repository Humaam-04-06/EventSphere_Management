import Meeting from '../models/Meeting.js';
import { isDBConnected } from '../config/db.js';
import { pickAllowedFields } from '../config/security.js';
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

const ownsOrParticipatesInMeeting = (m, user) => {
  if (!m || !user) return false;
  if (user.role === 'admin') return true;
  if (m.userId && user._id && String(m.userId) === String(user._id)) return true;
  if (user.role === 'exhibitor' && user.company) {
    return (m.exhibitorName || '').toLowerCase() === user.company.toLowerCase();
  }
  return Boolean(
    user.email && (m.email || '').toLowerCase() === user.email.toLowerCase()
  );
};

// @desc    Get B2B meetings / RFPs / exhibitor inquiries (tenant scoped)
// @route   GET /api/meetings
// @access  Private
export const getMeetings = async (req, res, next) => {
  try {
    let allMeetings = [];
    if (isDBConnected()) {
      allMeetings = await Meeting.find().sort({ createdAt: -1 });
    } else {
      allMeetings = memoryStore.meetings;
    }

    const filtered = allMeetings.filter((m) => ownsOrParticipatesInMeeting(m, req.user));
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

const canConfirmMeeting = (meeting, user) => {
  if (!meeting || !user) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'exhibitor' && user.company) {
    return (meeting.exhibitorName || '').toLowerCase() === user.company.toLowerCase();
  }
  return false;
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
    if (!ownsOrParticipatesInMeeting(existing, req.user)) {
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
        !canConfirmMeeting(existing, req.user)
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
