import Expo from '../models/Expo.js';
import Booth from '../models/Booth.js';
import Exhibitor from '../models/Exhibitor.js';
import Schedule from '../models/Schedule.js';
import Registration from '../models/Registration.js';
import Ticket from '../models/Ticket.js';
import { isDBConnected } from '../config/db.js';
import { memoryStore } from '../store/memoryStore.js';

// @desc    Get live aggregated organizer analytics across all collections
// @route   GET /api/expos/analytics
// @access  Private/Admin
export const getAnalytics = async (req, res, next) => {
  try {
    let expos = [];
    let booths = [];
    let exhibitors = [];
    let schedules = [];
    let registrations = [];
    let tickets = [];

    if (isDBConnected()) {
      [expos, booths, exhibitors, schedules, registrations, tickets] = await Promise.all([
        Expo.find().lean(),
        Booth.find().lean(),
        Exhibitor.find().lean(),
        Schedule.find().lean(),
        Registration.find().lean(),
        Ticket.find().lean(),
      ]);
    } else {
      expos = memoryStore.expos;
      booths = memoryStore.booths;
      exhibitors = memoryStore.exhibitors;
      schedules = memoryStore.schedules;
      registrations = memoryStore.registrations;
      tickets = memoryStore.tickets;
    }

    const boothStats = {
      total: booths.length,
      booked: booths.filter((b) => b.status === 'booked').length,
      held: booths.filter((b) => b.status === 'held').length,
      available: booths.filter((b) => b.status === 'available').length,
    };

    const hallMap = new Map();
    booths.forEach((b) => {
      const hallName = b.hall || 'Main Hall';
      if (!hallMap.has(hallName)) {
        hallMap.set(hallName, { hall: hallName, totalBooths: 0, booked: 0, held: 0, available: 0 });
      }
      const row = hallMap.get(hallName);
      row.totalBooths += 1;
      if (b.status === 'booked') row.booked += 1;
      else if (b.status === 'held') row.held += 1;
      else row.available += 1;
    });

    const hallMetrics = Array.from(hallMap.values()).map((h) => ({
      ...h,
      occupancyPct: h.totalBooths > 0 ? Math.round(((h.booked + h.held) / h.totalBooths) * 100) : 0,
    }));

    const totalCapacity = schedules.reduce((acc, s) => acc + (Number(s.capacity) || 0), 0);
    const totalRegistered = schedules.reduce((acc, s) => acc + (Number(s.registeredCount) || 0), 0);

    res.status(200).json({
      success: true,
      data: {
        totalExpos: expos.length,
        boothStats,
        hallMetrics,
        exhibitorStats: {
          total: exhibitors.length,
          approved: exhibitors.filter((e) => e.status === 'approved').length,
          pending: exhibitors.filter((e) => e.status === 'pending').length,
          flagged: exhibitors.filter((e) => e.status === 'flagged').length,
          rejected: exhibitors.filter((e) => e.status === 'rejected').length,
        },
        scheduleStats: {
          totalSessions: schedules.length,
          totalCapacity,
          totalRegistered,
          avgEngagementPct: totalCapacity > 0 ? Math.round((totalRegistered / totalCapacity) * 100) : 0,
        },
        registrationCount: registrations.length,
        checkedInCount: registrations.filter((r) => r.checkInStatus).length,
        ticketStats: {
          total: tickets.length,
          open: tickets.filter((t) => t.status === 'open').length,
          resolved: tickets.filter((t) => t.status === 'resolved').length,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all expos with optional search/filter
// @route   GET /api/expos
// @access  Public
export const getExpos = async (req, res, next) => {
  try {
    const { industry, city, search } = req.query;

    if (isDBConnected()) {
      const query = {};
      if (industry && industry !== 'All') query.industry = industry;
      if (city) query.city = new RegExp(city, 'i');
      if (search) {
        query.$or = [
          { title: new RegExp(search, 'i') },
          { venue: new RegExp(search, 'i') },
          { city: new RegExp(search, 'i') },
          { theme: new RegExp(search, 'i') },
        ];
      }
      const expos = await Expo.find(query).sort({ startDate: 1 });
      return res.status(200).json({ success: true, count: expos.length, data: expos });
    }

    const expos = memoryStore.expos.filter((e) => {
      const matchesInd = !industry || industry === 'All' || e.industry === industry;
      const matchesCity = !city || e.city.toLowerCase().includes(city.toLowerCase());
      const q = (search || '').toLowerCase();
      const matchesSearch =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.city.toLowerCase().includes(q) ||
        (e.venue || '').toLowerCase().includes(q) ||
        (e.theme || '').toLowerCase().includes(q);
      return matchesInd && matchesCity && matchesSearch;
    });

    res.status(200).json({ success: true, count: expos.length, data: expos });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single expo by ID or slug
// @route   GET /api/expos/:id
// @access  Public
export const getExpoById = async (req, res, next) => {
  try {
    let expo = null;
    if (isDBConnected()) {
      expo =
        (await Expo.findOne({ $or: [{ slug: req.params.id }] }).catch(() => null)) ||
        (await Expo.findById(req.params.id).catch(() => null));
    } else {
      expo = memoryStore.expos.find(
        (e) => e._id === req.params.id || e.id === req.params.id || e.slug === req.params.id
      );
    }

    if (!expo) {
      return res.status(404).json({
        success: false,
        message: `Expo not found with identifier ${req.params.id}`,
      });
    }

    res.status(200).json({ success: true, data: expo });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new expo (Admin only)
// @route   POST /api/expos
// @access  Private/Admin
export const createExpo = async (req, res, next) => {
  try {
    const title = (req.body.title || '').trim();
    if (!title || !req.body.venue) {
      return res.status(400).json({ success: false, message: 'Title and venue are required.' });
    }

    const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const expoData = {
      ...req.body,
      title,
      slug,
      createdBy: req.user?._id || null,
      allocatedBooths: req.body.allocatedBooths || 0,
      availableBooths: req.body.availableBooths ?? req.body.totalBooths ?? 250,
      date: req.body.date || `${req.body.startDate || 'TBD'} - ${req.body.endDate || 'TBD'}`,
    };

    let expo;
    if (isDBConnected()) {
      expo = await Expo.create(expoData);
    } else {
      expo = { _id: `expo_${Date.now()}`, id: `expo_${Date.now()}`, ...expoData };
      memoryStore.expos.unshift(expo);
    }

    if (req.app.get('io')) {
      req.app.get('io').emit('expo_created', expo);
    }

    res.status(201).json({ success: true, data: expo });
  } catch (err) {
    next(err);
  }
};

// @desc    Update existing expo (Admin only)
// @route   PUT /api/expos/:id
// @access  Private/Admin
export const updateExpo = async (req, res, next) => {
  try {
    const id = req.params.id;
    let updated = null;

    if (isDBConnected()) {
      updated = await Expo.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    } else {
      const idx = memoryStore.expos.findIndex((e) => e._id === id || e.id === id);
      if (idx !== -1) {
        memoryStore.expos[idx] = { ...memoryStore.expos[idx], ...req.body };
        updated = memoryStore.expos[idx];
      }
    }

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Expo not found.' });
    }
    if (req.app.get('io')) {
      req.app.get('io').emit('expo_updated', updated);
    }
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete expo (Admin only)
// @route   DELETE /api/expos/:id
// @access  Private/Admin
export const deleteExpo = async (req, res, next) => {
  try {
    const id = req.params.id;
    let deleted = false;

    if (isDBConnected()) {
      const resDoc = await Expo.findByIdAndDelete(id);
      deleted = Boolean(resDoc);
    } else {
      const before = memoryStore.expos.length;
      memoryStore.expos = memoryStore.expos.filter((e) => e._id !== id && e.id !== id);
      deleted = memoryStore.expos.length < before;
    }

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Expo not found.' });
    }
    if (req.app.get('io')) {
      req.app.get('io').emit('expo_deleted', { id });
    }
    res.status(200).json({ success: true, message: 'Expo deleted successfully.' });
  } catch (err) {
    next(err);
  }
};
