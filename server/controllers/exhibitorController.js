import Exhibitor from '../models/Exhibitor.js';
import { isDBConnected } from '../config/db.js';
import { memoryStore } from '../store/memoryStore.js';

// @desc    Get all exhibitors / applications
// @route   GET /api/exhibitors
// @access  Public
export const getExhibitors = async (req, res, next) => {
  try {
    const { status, pavilionId, category, search } = req.query;

    if (isDBConnected()) {
      const query = {};
      if (status && status !== 'all') query.status = status;
      if (pavilionId && pavilionId !== 'pav-all') query.pavilionId = pavilionId;
      if (category && category !== 'All Categories') query.category = category;
      if (search) {
        query.$or = [
          { company: new RegExp(search, 'i') },
          { booth: new RegExp(search, 'i') },
          { city: new RegExp(search, 'i') },
        ];
      }
      const list = await Exhibitor.find(query).sort({ createdAt: 1 });
      return res.status(200).json({ success: true, count: list.length, data: list });
    }

    const list = memoryStore.exhibitors.filter((ex) => {
      const matchesStatus = !status || status === 'all' || ex.status === status;
      const matchesPav = !pavilionId || pavilionId === 'pav-all' || ex.pavilionId === pavilionId;
      const matchesCat = !category || category === 'All Categories' || ex.category === category;
      const q = (search || '').toLowerCase();
      const matchesSearch =
        !q ||
        ex.company.toLowerCase().includes(q) ||
        ex.booth.toLowerCase().includes(q) ||
        ex.city.toLowerCase().includes(q) ||
        (ex.products || []).some((p) => p.toLowerCase().includes(q));
      return matchesStatus && matchesPav && matchesCat && matchesSearch;
    });

    res.status(200).json({ success: true, count: list.length, data: list });
  } catch (err) {
    next(err);
  }
};

// @desc    Register / apply as an exhibitor
// @route   POST /api/exhibitors
// @access  Public
export const createExhibitor = async (req, res, next) => {
  try {
    if (!req.body.company) {
      return res.status(400).json({ success: false, message: 'Company name is required.' });
    }

    let created;
    if (isDBConnected()) {
      created = await Exhibitor.create(req.body);
    } else {
      created = { _id: `exh_${Date.now()}`, ...req.body };
      memoryStore.exhibitors.unshift(created);
    }
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
};

// @desc    Update exhibitor status, assigned booth, profile, products, documents, or staff
// @route   PATCH /api/exhibitors/:id
// @access  Private / Session
export const updateExhibitor = async (req, res, next) => {
  try {
    const id = req.params.id;
    let updated = null;

    if (isDBConnected()) {
      updated = await Exhibitor.findByIdAndUpdate(id, req.body, { new: true });
    } else {
      const idx = memoryStore.exhibitors.findIndex(
        (ex) => ex._id === id || ex.company === id || ex.email === id
      );
      if (idx !== -1) {
        memoryStore.exhibitors[idx] = { ...memoryStore.exhibitors[idx], ...req.body };
        updated = memoryStore.exhibitors[idx];
      }
    }

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Exhibitor record not found.' });
    }
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};
