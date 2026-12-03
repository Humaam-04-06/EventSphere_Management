import Schedule from '../models/Schedule.js';
import { isDBConnected } from '../config/db.js';
import { pickAllowedFields } from '../config/security.js';
import { memoryStore } from '../store/memoryStore.js';

const SCHEDULE_ALLOWED_FIELDS = [
  'expoId',
  'day',
  'time',
  'startTime',
  'endTime',
  'stage',
  'location',
  'format',
  'track',
  'title',
  'description',
  'speaker',
  'capacity',
  'tags',
  'happeningNow',
];

// @desc    Get schedules with optional day/track/format filter
// @route   GET /api/schedules
// @access  Public
export const getSchedules = async (req, res, next) => {
  try {
    const expoId = typeof req.query.expoId === 'string' ? req.query.expoId : '';
    const day = typeof req.query.day === 'string' ? req.query.day : '';
    const track = typeof req.query.track === 'string' ? req.query.track : '';
    const format = typeof req.query.format === 'string' ? req.query.format : '';

    if (isDBConnected()) {
      const query = {};
      if (expoId && expoId !== 'default') query.expoId = expoId;
      if (day && day !== 'All Days') query.day = day;
      if (track && track !== 'All Tracks') query.track = track;
      if (format && format !== 'All Formats') query.format = format;

      const schedules = await Schedule.find(query).sort({ day: 1, startTime: 1 }).lean();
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
    const safeFields = pickAllowedFields(req.body, SCHEDULE_ALLOWED_FIELDS);
    const { title, day, time, startTime, endTime, stage, location, track, format, speaker, capacity, description } =
      safeFields;

    if (!title || !speaker) {
      return res.status(400).json({ success: false, message: 'Title and speaker are required.' });
    }

    const speakerObj =
      typeof speaker === 'string'
        ? { name: speaker, role: 'Summit Speaker', company: '' }
        : speaker;

    const payload = {
      expoId: safeFields.expoId || 'expo-robotics-2026',
      day: day || 'Day 1 (Oct 14)',
      startTime: startTime || (typeof time === 'string' ? time.split('-')[0].trim() : '09:00 AM'),
      endTime:
        endTime || (typeof time === 'string' && time.includes('-') ? time.split('-')[1].trim() : '10:00 AM'),
      time: time || `${startTime || '09:00 AM'} - ${endTime || '10:00 AM'}`,
      stage: stage || location || 'Grand Arena Stage (Hall A)',
      format: format || 'Keynote',
      track: track || 'Robotics & AI',
      title,
      description: description || 'Technical session added via EventSphere Schedule Builder.',
      speaker: speakerObj,
      capacity: Math.max(10, Number(capacity) || 500),
      registeredCount: 0,
      tags: Array.isArray(safeFields.tags) ? safeFields.tags : [track || 'Robotics & AI'],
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
    const body = pickAllowedFields(req.body, SCHEDULE_ALLOWED_FIELDS);
    if (body.location && !body.stage) body.stage = body.location;
    delete body.location;
    if (typeof body.speaker === 'string') {
      body.speaker = { name: body.speaker, role: 'Summit Speaker', company: '' };
    }

    let updated = null;
    if (isDBConnected()) {
      updated = await Schedule.findByIdAndUpdate(id, body, { new: true, runValidators: true });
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

// @desc    Register / bookmark attendee for a session (atomic capacity increment)
// @route   POST /api/schedules/:id/register
// @access  Private
export const registerForSchedule = async (req, res, next) => {
  try {
    const id = req.params.id;
    const userKey = req.user.email;
    if (!userKey) {
      return res.status(400).json({ success: false, message: 'User email is required for registration.' });
    }

    let session = null;
    if (isDBConnected()) {
      const existing = await Schedule.findById(id).catch(() => null);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Session not found.' });
      }
      if ((existing.registeredAttendees || []).includes(userKey)) {
        session = existing;
      } else {
        const atomicUpdated = await Schedule.findOneAndUpdate(
          {
            _id: id,
            registeredAttendees: { $ne: userKey },
            $expr: { $lt: ['$registeredCount', '$capacity'] },
          },
          {
            $addToSet: { registeredAttendees: userKey },
            $pull: { mutedReminderAttendees: userKey.toLowerCase().trim() },
            $inc: { registeredCount: 1 },
          },
          { new: true }
        );
        if (!atomicUpdated) {
          const refreshed = await Schedule.findById(id).catch(() => null);
          if (refreshed && (refreshed.registeredAttendees || []).includes(userKey)) {
            session = refreshed;
          } else {
            return res.status(409).json({
              success: false,
              message: `Session "${existing.title}" has reached full seat capacity.`,
            });
          }
        } else {
          session = atomicUpdated;
        }
      }
    } else {
      const idx = memoryStore.schedules.findIndex((s) => s._id === id);
      if (idx !== -1) {
        const s = memoryStore.schedules[idx];
        const list = s.registeredAttendees || [];
        if (!list.includes(userKey)) {
          if ((s.registeredCount || 0) >= (s.capacity || 0)) {
            return res.status(409).json({
              success: false,
              message: `Session "${s.title}" has reached full seat capacity.`,
            });
          }
          s.registeredAttendees = [...list, userKey];
          s.mutedReminderAttendees = (s.mutedReminderAttendees || []).filter(
            (e) => String(e).toLowerCase() !== userKey.toLowerCase().trim()
          );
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

// @desc    Unregister / remove attendee from a session
// @route   DELETE /api/schedules/:id/register
// @access  Private
export const unregisterFromSchedule = async (req, res, next) => {
  try {
    const id = req.params.id;
    const userKey = req.user.email;
    if (!userKey) {
      return res.status(400).json({ success: false, message: 'User email is required.' });
    }

    let session = null;
    if (isDBConnected()) {
      const existing = await Schedule.findById(id).catch(() => null);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Session not found.' });
      }
      if ((existing.registeredAttendees || []).includes(userKey)) {
        session = await Schedule.findOneAndUpdate(
          { _id: id, registeredAttendees: userKey },
          [
            {
              $set: {
                registeredAttendees: {
                  $filter: {
                    input: '$registeredAttendees',
                    as: 'email',
                    cond: { $ne: ['$$email', userKey] },
                  },
                },
                registeredCount: {
                  $max: [0, { $subtract: ['$registeredCount', 1] }],
                },
              },
            },
          ],
          { new: true }
        );
      } else {
        session = existing;
      }
    } else {
      const idx = memoryStore.schedules.findIndex((s) => s._id === id);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Session not found.' });
      }
      const s = memoryStore.schedules[idx];
      const list = s.registeredAttendees || [];
      if (list.includes(userKey)) {
        s.registeredAttendees = list.filter((e) => e !== userKey);
        s.registeredCount = Math.max(0, (s.registeredCount || 0) - 1);
      }
      session = s;
    }

    if (req.app.get('io')) {
      req.app.get('io').emit('schedule_updated', session);
    }
    res.status(200).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};

// @desc    Persist per-user session reminder preference (enabled / muted)
// @route   PATCH /api/schedules/:id/reminder
// @access  Private
export const setScheduleReminder = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { enabled } = req.body || {};
    if (typeof enabled !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Reminder state must be a boolean (enabled: true/false).',
      });
    }

    const userEmail = String(req.user?.email || '').toLowerCase().trim();
    if (!userEmail) {
      return res.status(400).json({ success: false, message: 'User email is required.' });
    }

    let session = null;
    if (isDBConnected()) {
      const updateOp = enabled
        ? { $pull: { mutedReminderAttendees: userEmail } }
        : { $addToSet: { mutedReminderAttendees: userEmail } };
      session = await Schedule.findByIdAndUpdate(id, updateOp, { new: true }).catch(() => null);
    } else {
      const idx = memoryStore.schedules.findIndex((s) => s._id === id);
      if (idx !== -1) {
        const s = memoryStore.schedules[idx];
        const mutedList = Array.isArray(s.mutedReminderAttendees) ? s.mutedReminderAttendees : [];
        s.mutedReminderAttendees = enabled
          ? mutedList.filter((e) => String(e).toLowerCase() !== userEmail)
          : mutedList.some((e) => String(e).toLowerCase() === userEmail)
            ? mutedList
            : [...mutedList, userEmail];
        session = s;
      }
    }

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }

    res.status(200).json({ success: true, data: session, reminderEnabled: enabled });
  } catch (err) {
    next(err);
  }
};
