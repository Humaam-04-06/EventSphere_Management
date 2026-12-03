import Exhibitor from '../models/Exhibitor.js';
import User from '../models/User.js';
import Booth from '../models/Booth.js';
import Expo from '../models/Expo.js';
import { isDBConnected } from '../config/db.js';
import { escapeRegex, ownsTenantResource, pickAllowedFields } from '../config/security.js';
import { EXHIBITOR_TRANSITIONS, validateStateTransition } from '../config/stateMachines.js';
import { extractAuthToken, verifySessionToken } from '../middleware/authMiddleware.js';
import { getFallbackUserByEmail, removeFallbackUserByEmail, syncFallbackUserRole } from './authController.js';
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

const ownsExhibitorRecord = (ex, user) =>
  ownsTenantResource(
    { ownerId: ex?.userId, ownerEmail: ex?.email, companyName: ex?.company },
    user
  );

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

    if (req.user.role !== 'admin') {
      const existingCompany = isDBConnected()
        ? await Exhibitor.findOne({ company: new RegExp(`^${escapeRegex(companyName)}$`, 'i') })
        : memoryStore.exhibitors.find((e) => e.company.toLowerCase() === companyName.toLowerCase());
      if (existingCompany && !ownsExhibitorRecord(existingCompany, req.user)) {
        return res.status(409).json({
          success: false,
          message: `Company "${companyName}" is already registered to another exhibitor account.`,
        });
      }
    }

    let ownerUserId = req.user._id;
    if (req.user.role === 'admin') {
      ownerUserId = req.body?.userId || req.user._id;
      const targetEmail = String(safeFields.email || '').toLowerCase().trim();
      if (!req.body?.userId && targetEmail) {
        if (isDBConnected()) {
          const linked = await User.findOne({ email: targetEmail }).select('_id').lean();
          if (linked?._id) ownerUserId = linked._id;
        } else {
          const linked = getFallbackUserByEmail(targetEmail);
          if (linked?._id) ownerUserId = linked._id;
        }
      }
    }

    const payload = {
      ...safeFields,
      company: companyName,
      userId: ownerUserId,
      email: safeFields.email || req.user.email || '',
      contact: safeFields.contact || req.user.name || '',
      booth: safeFields.booth || 'Pending Allocation',
      floorPlanId: safeFields.floorPlanId || 'TBD',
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
        if (patch.status === 'rejected') {
          const boothFilter = {
            $or: [
              ...(existing.floorPlanId && existing.floorPlanId !== 'TBD'
                ? [{ boothNumber: existing.floorPlanId }]
                : []),
              ...(existing.userId ? [{ bookedBy: existing.userId }, { heldBy: existing.userId }] : []),
            ],
          };
          if (boothFilter.$or.length > 0) {
            const linkedBooths = await Booth.find(boothFilter).lean();
            await Booth.updateMany(boothFilter, {
              status: 'available',
              bookedBy: null,
              bookedCompany: null,
              heldBy: null,
              heldCompanyName: null,
              holdExpiresAt: null,
            });
            for (const b of linkedBooths) {
              if (b.status === 'booked' && b.expoId) {
                await Expo.findByIdAndUpdate(b.expoId, {
                  $inc: { allocatedBooths: -1, availableBooths: 1 },
                }).catch(() => {});
              }
              if (req.app.get('io')) {
                req.app.get('io').emit('booth_released', {
                  boothId: b._id,
                  boothNumber: b.boothNumber,
                });
              }
            }
          }
          patch.booth = 'Pending Allocation';
          patch.floorPlanId = 'TBD';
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
        if (patch.status === 'rejected') {
          memoryStore.booths = memoryStore.booths.map((b) => {
            const matches =
              (existing.floorPlanId && existing.floorPlanId !== 'TBD' && b.boothNumber === existing.floorPlanId) ||
              (existing.userId && (String(b.bookedBy) === String(existing.userId) || String(b.heldBy) === String(existing.userId)));
            if (!matches) return b;
            if (req.app.get('io')) {
              req.app.get('io').emit('booth_released', {
                boothId: b._id,
                boothNumber: b.boothNumber,
              });
            }
            return {
              ...b,
              status: 'available',
              bookedBy: null,
              bookedCompany: null,
              heldBy: null,
              heldCompanyName: null,
              holdExpiresAt: null,
            };
          });
          patch.booth = 'Pending Allocation';
          patch.floorPlanId = 'TBD';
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

// @desc    Delete an exhibitor listing, release allocated booths, and revoke/delete exhibitor role
// @route   DELETE /api/exhibitors/:id
// @access  Private/Admin
export const deleteExhibitor = async (req, res, next) => {
  try {
    const id = req.params.id;
    const deleteUserAccount = req.query?.deleteUser === 'true';
    const io = req.app.get('io');

    let removed = null;
    if (isDBConnected()) {
      const existing = await Exhibitor.findById(id).catch(() => null);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Exhibitor record not found.' });
      }
      removed = existing.toObject();

      const boothFilter = {
        $or: [
          ...(existing.floorPlanId && existing.floorPlanId !== 'TBD'
            ? [{ boothNumber: existing.floorPlanId }]
            : []),
          ...(existing.company ? [{ bookedCompany: existing.company }, { heldCompanyName: existing.company }] : []),
        ],
      };
      if (boothFilter.$or.length > 0) {
        const linkedBooths = await Booth.find(boothFilter).lean();
        await Booth.updateMany(boothFilter, {
          status: 'available',
          bookedBy: null,
          bookedCompany: null,
          heldBy: null,
          heldCompanyName: null,
          holdExpiresAt: null,
        });
        for (const b of linkedBooths) {
          if (b.status === 'booked' && b.expoId) {
            await Expo.findByIdAndUpdate(b.expoId, {
              $inc: { allocatedBooths: -1, availableBooths: 1 },
            }).catch(() => {});
          }
          if (io) {
            io.emit('booth_released', {
              boothId: b._id,
              hall: b.hall,
              boothNumber: b.boothNumber,
            });
          }
        }
      }

      await Exhibitor.deleteOne({ _id: existing._id });

      if (existing.email) {
        const normalizedEmail = String(existing.email).toLowerCase().trim();
        const linkedUser = await User.findOne({ email: normalizedEmail });
        if (linkedUser && linkedUser.role !== 'admin') {
          if (deleteUserAccount) {
            await User.deleteOne({ _id: linkedUser._id });
          } else if (linkedUser.role === 'exhibitor') {
            linkedUser.role = 'attendee';
            await linkedUser.save();
          }
        }
      }
    } else {
      const idx = memoryStore.exhibitors.findIndex(
        (ex) => ex._id === id || ex.company === id || ex.email === id
      );
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Exhibitor record not found.' });
      }
      removed = memoryStore.exhibitors[idx];
      memoryStore.exhibitors.splice(idx, 1);

      memoryStore.booths = memoryStore.booths.map((b) => {
        const matches =
          (removed.floorPlanId && removed.floorPlanId !== 'TBD' && b.boothNumber === removed.floorPlanId) ||
          (removed.company &&
            ((b.bookedCompany && b.bookedCompany.toLowerCase() === removed.company.toLowerCase()) ||
              (b.heldCompanyName && b.heldCompanyName.toLowerCase() === removed.company.toLowerCase())));
        if (!matches) return b;
        if (b.status === 'booked' && b.expoId) {
          memoryStore.expos = memoryStore.expos.map((expo) =>
            expo._id === b.expoId || expo.id === b.expoId
              ? {
                  ...expo,
                  allocatedBooths: Math.max(0, (expo.allocatedBooths || 0) - 1),
                  availableBooths: Math.max(0, (expo.availableBooths || 0) + 1),
                }
              : expo
          );
        }
        if (io) {
          io.emit('booth_released', {
            boothId: b._id,
            hall: b.hall,
            boothNumber: b.boothNumber,
          });
        }
        return {
          ...b,
          status: 'available',
          bookedBy: null,
          bookedCompany: null,
          heldBy: null,
          heldCompanyName: null,
          holdExpiresAt: null,
        };
      });

      if (removed.email) {
        if (deleteUserAccount) {
          removeFallbackUserByEmail(removed.email);
        } else {
          syncFallbackUserRole(removed.email, 'attendee');
        }
      }
    }

    if (io) {
      io.emit('exhibitor_deleted', { exhibitorId: removed._id, company: removed.company });
      io.emit('users_changed', { action: 'updated', email: removed.email });
    }

    res.status(200).json({
      success: true,
      message: `Exhibitor "${removed.company}" deleted and assigned floor space released.`,
      data: removed,
    });
  } catch (err) {
    next(err);
  }
};
