import Exhibitor from '../models/Exhibitor.js';
import { isDBConnected } from '../config/db.js';
import { escapeRegex, pickAllowedFields } from '../config/security.js';
import { EXHIBITOR_TRANSITIONS, validateStateTransition } from '../config/stateMachines.js';
import { extractAuthToken, verifySessionToken } from '../middleware/authMiddleware.js';
import { memoryStore } from '../store/memoryStore.js';

const EXHIBITOR_CREATE_FIELDS = [
  'expoId',
  'expoTitle',
  'company',
  'contact',
  'email',
  'category',
  'tier',
  'pavilionId',
  'pavilionName',
  'hall',
  'power',
  'city',
  'country',
  'description',
  'tagline',
  'products',
  'certifications',
  'demoSlot',
  'specSheetFile',
  'logoText',
  'documents',
  'staff',
];

const EXHIBITOR_ADMIN_FIELDS = [
  ...EXHIBITOR_CREATE_FIELDS,
  'status',
  'booth',
  'floorPlanId',
  'depositPaid',
];

const ownsExhibitorRecord = (ex, user) => {
  if (!ex || !user) return false;
  if (user.role === 'admin') return true;
  if (ex.userId && user._id && String(ex.userId) === String(user._id)) return true;
  if (ex.email && user.email && ex.email.toLowerCase() === user.email.toLowerCase()) return true;
  if (ex.company && user.company && ex.company.toLowerCase() === user.company.toLowerCase()) return true;
  return false;
};

const toPublicDirectoryView = (ex) => ({
  _id: ex._id,
  id: ex.id,
  expoId: ex.expoId,
  expoTitle: ex.expoTitle,
  company: ex.company,
  contact: ex.contact ? ex.contact.split(' (')[0] : '',
  category: ex.category,
  tier: ex.tier,
  pavilionId: ex.pavilionId,
  pavilionName: ex.pavilionName,
  hall: ex.hall,
  booth: ex.booth,
  floorPlanId: ex.floorPlanId,
  power: ex.power,
  status: ex.status,
  city: ex.city,
  country: ex.country,
  description: ex.description,
  tagline: ex.tagline,
  products: ex.products || [],
  certifications: ex.certifications || [],
  demoSlot: ex.demoSlot,
  specSheetFile: ex.specSheetFile,
  leadStatus: ex.leadStatus,
  accent: ex.accent,
  logoText: ex.logoText,
  submittedAt: ex.submittedAt,
});

// @desc    Get exhibitors directory (admins/owners get private fields; public directory redacted)
// @route   GET /api/exhibitors
// @access  Public / Role-Scoped
export const getExhibitors = async (req, res, next) => {
  try {
    let viewer = null;
    try {
      const token = extractAuthToken(req);
      if (token) viewer = await verifySessionToken(token);
    } catch {}

    const status = typeof req.query.status === 'string' ? req.query.status : '';
    const pavilionId = typeof req.query.pavilionId === 'string' ? req.query.pavilionId : '';
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const search = typeof req.query.search === 'string' ? req.query.search : '';

    let rawList = [];
    if (isDBConnected()) {
      const query = {};
      if (status && status !== 'all') query.status = status;
      if (pavilionId && pavilionId !== 'pav-all') query.pavilionId = pavilionId;
      if (category && category !== 'All Categories') query.category = category;
      if (search) {
        const rx = new RegExp(escapeRegex(search), 'i');
        query.$or = [{ company: rx }, { booth: rx }, { city: rx }];
      }
      rawList = await Exhibitor.find(query).sort({ createdAt: 1 }).lean();
    } else {
      const q = search.toLowerCase();
      rawList = memoryStore.exhibitors.filter((ex) => {
        const matchesStatus = !status || status === 'all' || ex.status === status;
        const matchesPav = !pavilionId || pavilionId === 'pav-all' || ex.pavilionId === pavilionId;
        const matchesCat = !category || category === 'All Categories' || ex.category === category;
        const matchesSearch =
          !q ||
          ex.company.toLowerCase().includes(q) ||
          (ex.booth || '').toLowerCase().includes(q) ||
          (ex.city || '').toLowerCase().includes(q) ||
          (ex.products || []).some((p) => p.toLowerCase().includes(q));
        return matchesStatus && matchesPav && matchesCat && matchesSearch;
      });
    }

    const isAdmin = viewer?.role === 'admin';
    const list = rawList
      .filter((ex) => isAdmin || ownsExhibitorRecord(ex, viewer) || ex.status !== 'rejected')
      .map((ex) => (isAdmin || ownsExhibitorRecord(ex, viewer) ? ex : toPublicDirectoryView(ex)));

    res.status(200).json({ success: true, count: list.length, data: list });
  } catch (err) {
    next(err);
  }
};

// @desc    Register / apply as an exhibitor
// @route   POST /api/exhibitors
// @access  Private (Exhibitor / Admin)
export const createExhibitor = async (req, res, next) => {
  try {
    const safeFields = pickAllowedFields(req.body, EXHIBITOR_CREATE_FIELDS);
    const companyName = String(safeFields.company || req.user?.company || '').trim();
    if (!companyName) {
      return res.status(400).json({ success: false, message: 'Company name is required.' });
    }

    const payload = {
      ...safeFields,
      company: companyName,
      userId: req.user._id,
      email: safeFields.email || req.user.email || '',
      contact: safeFields.contact || req.user.name || '',
      logoText: safeFields.logoText || companyName.slice(0, 2).toUpperCase(),
      status: req.user.role === 'admin' ? (req.body.status === 'approved' ? 'approved' : 'pending') : 'pending',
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
      req.app.get('io').emit('exhibitor_created', toPublicDirectoryView(created));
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
    const isAdmin = req.user.role === 'admin';
    const patch = pickAllowedFields(
      req.body,
      isAdmin ? EXHIBITOR_ADMIN_FIELDS : EXHIBITOR_CREATE_FIELDS
    );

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
      if (isAdmin && patch.status !== undefined) {
        const check = validateStateTransition(
          EXHIBITOR_TRANSITIONS,
          existing.status,
          patch.status,
          'Exhibitor application'
        );
        if (!check.valid) {
          return res.status(check.statusCode).json({ success: false, message: check.message });
        }
      }
      updated = await Exhibitor.findByIdAndUpdate(id, patch, { new: true, runValidators: true });
    } else {
      const idx = memoryStore.exhibitors.findIndex(
        (ex) => ex._id === id || ex.company === id || ex.email === id
      );
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Exhibitor record not found.' });
      }
      const existing = memoryStore.exhibitors[idx];
      if (!ownsExhibitorRecord(existing, req.user)) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to modify another exhibitor profile.',
        });
      }
      if (isAdmin && patch.status !== undefined) {
        const check = validateStateTransition(
          EXHIBITOR_TRANSITIONS,
          existing.status,
          patch.status,
          'Exhibitor application'
        );
        if (!check.valid) {
          return res.status(check.statusCode).json({ success: false, message: check.message });
        }
      }
      memoryStore.exhibitors[idx] = { ...existing, ...patch };
      updated = memoryStore.exhibitors[idx];
    }

    if (req.app.get('io')) {
      req.app.get('io').emit('exhibitor_updated', toPublicDirectoryView(updated));
    }
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};
