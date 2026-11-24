import Expo from '../models/Expo.js';
import { isDBConnected } from '../config/db.js';
import { memoryStore } from '../store/memoryStore.js';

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
    res.status(200).json({ success: true, message: 'Expo deleted successfully.' });
  } catch (err) {
    next(err);
  }
};
