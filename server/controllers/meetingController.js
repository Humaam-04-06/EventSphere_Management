import Meeting from '../models/Meeting.js';
import { isDBConnected } from '../config/db.js';
import { memoryStore } from '../store/memoryStore.js';

// @desc    Get B2B meetings / RFPs / exhibitor inquiries
// @route   GET /api/meetings
// @access  Public
export const getMeetings = async (req, res, next) => {
  try {
    if (isDBConnected()) {
      const meetings = await Meeting.find().sort({ createdAt: -1 });
      return res.status(200).json({ success: true, count: meetings.length, data: meetings });
    }
    res.status(200).json({ success: true, count: memoryStore.meetings.length, data: memoryStore.meetings });
  } catch (err) {
    next(err);
  }
};

// @desc    Create B2B meeting booking, RFP, or exhibitor inquiry
// @route   POST /api/meetings
// @access  Public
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
      attendeeName: attendeeName || req.user?.name || 'Dr. Elena Vance',
      company: company || req.user?.company || 'DeepTech Ventures',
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
    let updated = null;

    if (isDBConnected()) {
      updated = await Meeting.findByIdAndUpdate(id, req.body, { new: true });
    } else {
      const idx = memoryStore.meetings.findIndex((m) => m._id === id);
      if (idx !== -1) {
        memoryStore.meetings[idx] = { ...memoryStore.meetings[idx], ...req.body };
        updated = memoryStore.meetings[idx];
      }
    }

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Meeting not found.' });
    }
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};
