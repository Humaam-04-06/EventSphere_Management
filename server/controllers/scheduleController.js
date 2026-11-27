import Schedule from '../models/Schedule.js';
import { isDBConnected } from '../config/db.js';
import { memoryStore } from '../store/memoryStore.js';

// @desc    Get schedules with optional day/track/format filter
// @route   GET /api/schedules
// @access  Public
export const getSchedules = async (req, res, next) => {
  try {
    const { expoId, day, track, format } = req.query;

    if (isDBConnected()) {
      const query = {};
      if (expoId && expoId !== 'default') query.expoId = expoId;
      if (day && day !== 'All Days') query.day = day;
      if (track && track !== 'All Tracks') query.track = track;
      if (format && format !== 'All Formats') query.format = format;

      const schedules = await Schedule.find(query).sort({ day: 1, startTime: 1 });
      return res.status(200).json({ success: true, count: schedules.length, data: schedules });
    }

    const schedules = memoryStore.schedules.filter((s) => {
      const matchesDay = !day || day === 'All Days' || s.day === day;
      const matchesTrack = !track || track === 'All Tracks' || s.track === track;
      const matchesFormat = !format || format === 'All Formats' || s.format === format;
      return matchesDay && matchesTrack && matchesFormat;
    });

    res.status(200).json({ success: true, count: schedules.length, data: schedules });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new schedule session (Admin only)
// @route   POST /api/schedules
// @access  Private/Admin
export const createSchedule = async (req, res, next) => {
  try {
    const { title, day, time, startTime, endTime, stage, location, track, format, speaker, capacity, description } =
      req.body;

    if (!title || !speaker) {
      return res.status(400).json({ success: false, message: 'Title and speaker are required.' });
    }

    const speakerObj =
      typeof speaker === 'string'
        ? { name: speaker, role: 'Summit Speaker', company: '' }
        : speaker;

    const payload = {
      expoId: req.body.expoId || 'expo-robotics-2026',
      day: day || 'Day 1 (Oct 14)',
      startTime: startTime || (time ? time.split('-')[0].trim() : '09:00 AM'),
      endTime: endTime || (time && time.includes('-') ? time.split('-')[1].trim() : '10:00 AM'),
      time: time || `${startTime || '09:00 AM'} - ${endTime || '10:00 AM'}`,
      stage: stage || location || 'Grand Arena Stage (Hall A)',
      format: format || 'Keynote',
      track: track || 'Robotics & AI',
      title,
      description: description || 'Technical session added via EventSphere Schedule Builder.',
      speaker: speakerObj,
      capacity: Number(capacity) || 500,
      registeredCount: req.body.registeredCount ?? 0,
      tags: req.body.tags || [track || 'Robotics & AI'],
    };

    let session;
    if (isDBConnected()) {
      session = await Schedule.create(payload);
    } else {
      session = { _id: `sess_${Date.now()}`, ...payload, registeredAttendees: [] };
      memoryStore.schedules.unshift(session);
    }

    if (req.app.get('io')) {
      req.app.get('io').emit('schedule_created', session);
    }

    res.status(201).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};

// @desc    Update schedule session (Admin only)
// @route   PUT /api/schedules/:id
// @access  Private/Admin
export const updateSchedule = async (req, res, next) => {
  try {
    const id = req.params.id;
    const body = { ...req.body };
    if (body.location && !body.stage) body.stage = body.location;
    if (typeof body.speaker === 'string') {
      body.speaker = { name: body.speaker, role: 'Summit Speaker', company: '' };
    }

    let updated = null;
    if (isDBConnected()) {
      updated = await Schedule.findByIdAndUpdate(id, body, { new: true });
    } else {
      const idx = memoryStore.schedules.findIndex((s) => s._id === id);
      if (idx !== -1) {
        memoryStore.schedules[idx] = { ...memoryStore.schedules[idx], ...body };
        updated = memoryStore.schedules[idx];
      }
    }

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }
    if (req.app.get('io')) {
      req.app.get('io').emit('schedule_updated', updated);
    }
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete schedule session (Admin only)
// @route   DELETE /api/schedules/:id
// @access  Private/Admin
export const deleteSchedule = async (req, res, next) => {
  try {
    const id = req.params.id;
    let deleted = false;

    if (isDBConnected()) {
      const doc = await Schedule.findByIdAndDelete(id);
      deleted = Boolean(doc);
    } else {
      const before = memoryStore.schedules.length;
      memoryStore.schedules = memoryStore.schedules.filter((s) => s._id !== id);
      deleted = memoryStore.schedules.length < before;
    }

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }
    if (req.app.get('io')) {
      req.app.get('io').emit('schedule_deleted', { id });
    }
    res.status(200).json({ success: true, message: 'Session removed from schedule.' });
  } catch (err) {
    next(err);
  }
};

// @desc    Register / bookmark attendee for a session
// @route   POST /api/schedules/:id/register
// @access  Private
export const registerForSchedule = async (req, res, next) => {
  try {
    const id = req.params.id;
    const userKey = req.user?.email || req.body.email;
    if (!userKey) {
      return res.status(400).json({ success: false, message: 'User email is required for registration.' });
    }

    let session = null;
    if (isDBConnected()) {
      session = await Schedule.findById(id).catch(() => null);
      if (session) {
        const exists = (session.registeredAttendees || []).includes(userKey);
        if (!exists) {
          session.registeredAttendees.push(userKey);
          session.registeredCount = (session.registeredCount || 0) + 1;
          await session.save();
        }
      }
    } else {
      const idx = memoryStore.schedules.findIndex((s) => s._id === id);
      if (idx !== -1) {
        const s = memoryStore.schedules[idx];
        const list = s.registeredAttendees || [];
        if (!list.includes(userKey)) {
          s.registeredAttendees = [...list, userKey];
          s.registeredCount = (s.registeredCount || 0) + 1;
        }
        session = s;
      }
    }

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }
    if (req.app.get('io')) {
      req.app.get('io').emit('schedule_updated', session);
    }
    res.status(200).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};
