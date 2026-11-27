import Meeting from '../models/Meeting.js';
import { isDBConnected } from '../config/db.js';
import { memoryStore } from '../store/memoryStore.js';

// @desc    Get B2B meetings / RFPs / exhibitor inquiries
// @route   GET /api/meetings
// @access  Public
export const getMeetings = async (req, res, next) => {
  try {
    const isAdmin = req.user?.role === 'admin';
    const isExhibitor = req.user?.role === 'exhibitor';
    const userCompany = (req.user?.company || '').toLowerCase();
    const userEmail = (req.user?.email || '').toLowerCase();
    const userName = (req.user?.name || '').toLowerCase();

    let allMeetings = [];
    if (isDBConnected()) {
      allMeetings = await Meeting.find().sort({ createdAt: -1 });
    } else {
      allMeetings = memoryStore.meetings;
    }

    const filtered = isAdmin
      ? allMeetings
      : allMeetings.filter((m) => {
          if (isExhibitor) {
            return userCompany && (m.exhibitorName || '').toLowerCase().includes(userCompany);
          }
          return (
            (userEmail && (m.email || '').toLowerCase() === userEmail) ||
            (userName && (m.attendeeName || '').toLowerCase() === userName)
          );
        });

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
    const { exhibitorName, booth, attendeeName, company, email, host, time, topic, budget, timeline, type, status } =
      req.body;

    if (!exhibitorName || !topic) {
      return res.status(400).json({ success: false, message: 'Exhibitor name and topic are required.' });
    }

    const payload = {
      exhibitorName,
      booth: booth || 'Booth TBD',
      attendeeName: attendeeName || req.user?.name || 'Registered Delegate',
      company: company || req.user?.company || '',
      email: email || req.user?.email || '',
      host: host || 'Exhibitor Solutions Lead',
      time: time || 'Tomorrow • 02:00 PM',
      topic,
      budget: budget || '',
      timeline: timeline || '',
      type: type || 'meeting',
      status: status || 'requested',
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

// @desc    Update B2B meeting status (confirm/reschedule)
// @route   PATCH /api/meetings/:id
// @access  Public
export const updateMeeting = async (req, res, next) => {
  try {
    const id = req.params.id;
    const isAdmin = req.user?.role === 'admin';
    const userCompany = (req.user?.company || '').toLowerCase();
    const userEmail = (req.user?.email || '').toLowerCase();
    const userName = (req.user?.name || '').toLowerCase();
    let updated = null;

    const canAccess = (m) =>
      isAdmin ||
      (req.user?.role === 'exhibitor' && userCompany && (m.exhibitorName || '').toLowerCase().includes(userCompany)) ||
      (userEmail && (m.email || '').toLowerCase() === userEmail) ||
      (userName && (m.attendeeName || '').toLowerCase() === userName);

    if (isDBConnected()) {
      const existing = await Meeting.findById(id).catch(() => null);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Meeting not found.' });
      }
      if (!canAccess(existing)) {
        return res.status(403).json({ success: false, message: 'Not authorized to modify this meeting.' });
      }
      updated = await Meeting.findByIdAndUpdate(id, req.body, { new: true });
    } else {
      const idx = memoryStore.meetings.findIndex((m) => m._id === id);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Meeting not found.' });
      }
      if (!canAccess(memoryStore.meetings[idx])) {
        return res.status(403).json({ success: false, message: 'Not authorized to modify this meeting.' });
      }
      memoryStore.meetings[idx] = { ...memoryStore.meetings[idx], ...req.body };
      updated = memoryStore.meetings[idx];
    }

    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};
