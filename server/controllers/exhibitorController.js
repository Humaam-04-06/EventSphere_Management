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

const ownsExhibitorRecord = (ex, user) => {
  if (!ex || !user) return false;
  if (user.role === 'admin') return true;
  if (ex.userId && user._id && String(ex.userId) === String(user._id)) return true;
  if (ex.email && user.email && ex.email.toLowerCase() === user.email.toLowerCase()) return true;
  if (ex.company && user.company && ex.company.toLowerCase() === user.company.toLowerCase()) return true;
  return false;
};

// @desc    Register / apply as an exhibitor
// @route   POST /api/exhibitors
// @access  Private (Exhibitor / Admin)
export const createExhibitor = async (req, res, next) => {
  try {
    const companyName = (req.body.company || req.user?.company || '').trim();
    if (!companyName) {
      return res.status(400).json({ success: false, message: 'Company name is required.' });
    }

    const payload = {
      ...req.body,
      company: companyName,
      userId: req.user?._id || null,
      email: req.body.email || req.user?.email || '',
      contact: req.body.contact || req.user?.name || '',
      logoText: req.body.logoText || companyName.slice(0, 2).toUpperCase(),
      status: req.user?.role === 'admin' ? req.body.status || 'approved' : 'pending',
      submittedAt: 'Just Now',
    };

    let created;
    if (isDBConnected()) {
      created = await Exhibitor.create(payload);
    } else {
      created = { _id: `exh_${Date.now()}`, ...payload };
      memoryStore.exhibitors.unshift(created);
    }

    if (req.app.get('io')) {
      req.app.get('io').emit('exhibitor_created', created);
    }
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
};

// @desc    Update exhibitor status, assigned booth, profile, products, documents, or staff
// @route   PATCH /api/exhibitors/:id
// @access  Private (Owner or Admin)
export const updateExhibitor = async (req, res, next) => {
  try {
    const id = req.params.id;
    const isAdmin = req.user?.role === 'admin';
    const patch = { ...req.body };

    if (!isAdmin) {
      delete patch.status;
      delete patch.booth;
      delete patch.floorPlanId;
      delete patch.depositPaid;
    }

    let updated = null;

    if (isDBConnected()) {
      const existing = await Exhibitor.findById(id).catch(() => null);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Exhibitor record not found.' });
      }
      if (!ownsExhibitorRecord(existing, req.user)) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to modify another exhibitor profile.',
        });
      }
      updated = await Exhibitor.findByIdAndUpdate(id, patch, { new: true });
    } else {
      const idx = memoryStore.exhibitors.findIndex(
        (ex) => ex._id === id || ex.company === id || ex.email === id
      );
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Exhibitor record not found.' });
      }
      if (!ownsExhibitorRecord(memoryStore.exhibitors[idx], req.user)) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to modify another exhibitor profile.',
        });
      }
      memoryStore.exhibitors[idx] = { ...memoryStore.exhibitors[idx], ...patch };
      updated = memoryStore.exhibitors[idx];
    }

    if (req.app.get('io')) {
      req.app.get('io').emit('exhibitor_updated', updated);
    }
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};
