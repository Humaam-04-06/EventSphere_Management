import Exhibitor from '../models/Exhibitor.js';
import User from '../models/User.js';
import Booth from '../models/Booth.js';
import Expo from '../models/Expo.js';
import { isDBConnected } from '../config/db.js';
import { escapeRegex, ownsTenantResource, pickAllowedFields } from '../config/security.js';
import { EXHIBITOR_TRANSITIONS, validateStateTransition } from '../config/stateMachines.js';
import { extractAuthToken, verifySessionToken } from '../middleware/authMiddleware.js';
import { getFallbackUserByEmail, removeFallbackUserByEmail, syncFallbackUserRole, syncFallbackUserRoleByIdOrEmail } from './authController.js';
import { memoryStore } from '../store/memoryStore.js';
import { canonicalHallName } from '../seed/initialCatalog.js';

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
  'website',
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
  'rejectionReason',
  'reviewedAt',
  'reviewedBy',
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
  hall: canonicalHallName(ex.hall),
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

      const ownerList = list.map((item) =>
        item.hall ? { ...item, hall: canonicalHallName(item.hall) } : item
      );
    res.status(200).json({ success: true, count: ownerList.length, data: ownerList });
  } catch (err) {
    next(err);
  }
};

// @desc    Get the signed-in user's own exhibitor application & review status
// @route   GET /api/exhibitors/mine
// @access  Private
export const getMyExhibitorApplication = async (req, res, next) => {
  try {
    const emailKey = String(req.user?.email || '').toLowerCase().trim();
    let application = null;

    if (isDBConnected()) {
      const orClauses = [{ userId: req.user._id }];
      if (emailKey) {
        orClauses.push({ email: new RegExp(`^${escapeRegex(emailKey)}$`, 'i') });
      }
      application = await Exhibitor.findOne({ $or: orClauses }).sort({ createdAt: -1 }).lean();
    } else {
      application =
        memoryStore.exhibitors.find(
          (ex) =>
            (ex.userId && String(ex.userId) === String(req.user._id)) ||
            (emailKey && String(ex.email || '').toLowerCase().trim() === emailKey)
        ) || null;
    }

    if (application && application.hall) {
      application = { ...application, hall: canonicalHallName(application.hall) };
    }
    res.status(200).json({ success: true, data: application });
  } catch (err) {
    next(err);
  }
};

const parseApplicationProducts = (rawProducts) => {
  if (Array.isArray(rawProducts)) {
    return rawProducts.map((p) => String(p || '').trim()).filter(Boolean);
  }
  if (typeof rawProducts === 'string') {
    return rawProducts
      .split(/[\n,;]+/)
      .map((p) => p.trim())
      .filter(Boolean);
  }
  return [];
};

const validateExhibitorApplication = (body, user) => {
  const safe = pickAllowedFields(body, EXHIBITOR_CREATE_FIELDS);
  const company = String(safe.company || '').trim();
  const contact = String(safe.contact || user?.name || '').trim();
  const email = String(safe.email || user?.email || '').toLowerCase().trim();
  const category = String(safe.category || '').trim();
  const hall = canonicalHallName(safe.hall);
  const tier = String(safe.tier || '').trim();
  const city = String(safe.city || '').trim();
  const country = String(safe.country || '').trim();
  const description = String(safe.description || '').trim();
  const website = String(safe.website || '').trim();
  const products = parseApplicationProducts(safe.products);

  if (company.length < 2) {
    return { valid: false, message: 'Company / organization name (at least 2 characters) is required.' };
  }
  if (contact.length < 2) {
    return { valid: false, message: 'Primary contact full name is required.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { valid: false, message: 'A valid business contact email address is required.' };
  }
  if (!category) {
    return { valid: false, message: 'Industry category is required.' };
  }
  if (!hall) {
    return { valid: false, message: 'Preferred expo hall is required.' };
  }
  if (!tier) {
    return { valid: false, message: 'Requested booth tier / package is required.' };
  }
  if (!city || !country) {
    return { valid: false, message: 'Headquarters city and country are required.' };
  }
  if (products.length === 0) {
    return { valid: false, message: 'Please list at least one product, hardware rig, or system to showcase.' };
  }
  if (description.length < 20) {
    return {
      valid: false,
      message: 'Company & showcase description must be at least 20 characters explaining what you plan to exhibit.',
    };
  }
  if (body?.complianceAccepted === false) {
    return {
      valid: false,
      message: 'Please confirm expo exhibitor terms and safety compliance to submit your application.',
    };
  }

  return {
    valid: true,
    fields: {
      ...safe,
      company,
      contact,
      email,
      category,
      hall,
      tier,
      city,
      country,
      products,
      description,
      website,
      expoId: String(safe.expoId || 'expo-robotics-2026').trim(),
      expoTitle: String(safe.expoTitle || 'World Robotics & Autonomous Systems Expo 2026').trim(),
      logoText: company.slice(0, 2).toUpperCase(),
    },
  };
};

// @desc    Signed-in user applies to become an Exhibitor (pending admin approval)
// @route   POST /api/exhibitors/apply
// @access  Private (Attendee / Exhibitor)
export const applyAsExhibitor = async (req, res, next) => {
  try {
    const validation = validateExhibitorApplication(req.body, req.user);
    if (!validation.valid) {
      return res.status(400).json({ success: false, message: validation.message });
    }

    const { fields } = validation;
    const ownerEmail = String(req.user?.email || '').toLowerCase().trim();

    if (isDBConnected()) {
      const existingCompany = await Exhibitor.findOne({
        company: new RegExp(`^${escapeRegex(fields.company)}$`, 'i'),
      });
      if (existingCompany && !ownsExhibitorRecord(existingCompany, req.user)) {
        return res.status(409).json({
          success: false,
          message: `Company "${fields.company}" is already registered to another exhibitor account.`,
        });
      }

      const existingMine = await Exhibitor.findOne({
        $or: [
          { userId: req.user._id },
          ...(ownerEmail ? [{ email: new RegExp(`^${escapeRegex(ownerEmail)}$`, 'i') }] : []),
        ],
      }).sort({ createdAt: -1 });

      if (existingMine) {
        if (existingMine.status === 'pending' || existingMine.status === 'flagged') {
          return res.status(409).json({
            success: false,
            message: 'Your exhibitor application is already pending organizer review.',
          });
        }
        if (existingMine.status === 'approved') {
          return res.status(409).json({
            success: false,
            message: 'Your organization is already approved as an exhibitor.',
          });
        }
        // Resubmit a previously rejected application
        const updated = await Exhibitor.findByIdAndUpdate(
          existingMine._id,
          {
            ...fields,
            userId: req.user._id,
            status: 'pending',
            rejectionReason: '',
            reviewedAt: null,
            reviewedBy: '',
            submittedAt: 'Resubmitted Just Now',
          },
          { new: true, runValidators: true }
        );
        if (req.app.get('io')) {
          req.app.get('io').emit('exhibitor_updated', toPublicDirectoryView(updated));
        }
        return res.status(200).json({ success: true, data: updated });
      }

      const created = await Exhibitor.create({
        ...fields,
        userId: req.user._id,
        booth: 'Pending Allocation',
        floorPlanId: 'TBD',
        status: 'pending',
        rejectionReason: '',
        submittedAt: 'Just Now',
      });
      if (req.app.get('io')) {
        req.app.get('io').emit('exhibitor_created', toPublicDirectoryView(created));
      }
      return res.status(201).json({ success: true, data: created });
    }

    // Memory fallback mode
    const existingCompany = memoryStore.exhibitors.find(
      (e) => String(e.company || '').toLowerCase() === fields.company.toLowerCase()
    );
    if (existingCompany && !ownsExhibitorRecord(existingCompany, req.user)) {
      return res.status(409).json({
        success: false,
        message: `Company "${fields.company}" is already registered to another exhibitor account.`,
      });
    }

    const mineIdx = memoryStore.exhibitors.findIndex(
      (ex) =>
        (ex.userId && String(ex.userId) === String(req.user._id)) ||
        (ownerEmail && String(ex.email || '').toLowerCase().trim() === ownerEmail)
    );

    if (mineIdx !== -1) {
      const existingMine = memoryStore.exhibitors[mineIdx];
      if (existingMine.status === 'pending' || existingMine.status === 'flagged') {
        return res.status(409).json({
          success: false,
          message: 'Your exhibitor application is already pending organizer review.',
        });
      }
      if (existingMine.status === 'approved') {
        return res.status(409).json({
          success: false,
          message: 'Your organization is already approved as an exhibitor.',
        });
      }
      const resubmitted = {
        ...existingMine,
        ...fields,
        userId: req.user._id,
        status: 'pending',
        rejectionReason: '',
        reviewedAt: null,
        reviewedBy: '',
        submittedAt: 'Resubmitted Just Now',
      };
      memoryStore.exhibitors[mineIdx] = resubmitted;
      if (req.app.get('io')) {
        req.app.get('io').emit('exhibitor_updated', toPublicDirectoryView(resubmitted));
      }
      return res.status(200).json({ success: true, data: resubmitted });
    }

    const created = {
      _id: `exh_${Date.now()}`,
      ...fields,
      userId: req.user._id,
      booth: 'Pending Allocation',
      floorPlanId: 'TBD',
      status: 'pending',
      rejectionReason: '',
      submittedAt: 'Just Now',
    };
    memoryStore.exhibitors.unshift(created);
    if (req.app.get('io')) {
      req.app.get('io').emit('exhibitor_created', toPublicDirectoryView(created));
    }
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
};

// @desc    Register / apply as an exhibitor
// @route   POST /api/exhibitors
// @access  Private (Admin)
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

const promoteApprovedApplicant = async (existing, io) => {
  if (!existing) return;
  let promotedEmail = existing.email || '';

  if (isDBConnected()) {
    let linkedUser = null;
    if (existing.userId) {
      linkedUser = await User.findById(existing.userId).catch(() => null);
    }
    if (!linkedUser && existing.email) {
      linkedUser = await User.findOne({
        email: String(existing.email).toLowerCase().trim(),
      }).catch(() => null);
    }
    if (linkedUser && linkedUser.role !== 'admin') {
      linkedUser.role = 'exhibitor';
      if (!linkedUser.company && existing.company) {
        linkedUser.company = existing.company;
      }
      await linkedUser.save();
      promotedEmail = linkedUser.email || promotedEmail;
    }
  } else {
    const promoted = syncFallbackUserRoleByIdOrEmail(
      existing.userId,
      existing.email,
      'exhibitor',
      existing.company
    );
    if (promoted?.email) promotedEmail = promoted.email;
  }

  if (io && promotedEmail) {
    io.emit('users_changed', { action: 'updated', email: promotedEmail });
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
    if (patch.hall) {
      patch.hall = canonicalHallName(patch.hall);
    }

    if (isAdmin && patch.status === 'rejected') {
      const reason = String(req.body?.rejectionReason ?? '').trim();
      if (reason.length < 5) {
        return res.status(400).json({
          success: false,
          message:
            'A rejection reason (at least 5 characters) is required when rejecting an exhibitor application.',
        });
      }
      patch.rejectionReason = reason;
      patch.reviewedAt = new Date();
      patch.reviewedBy = req.user.email || req.user.name || 'Admin';
    } else if (isAdmin && patch.status === 'approved') {
      patch.rejectionReason = '';
      patch.reviewedAt = new Date();
      patch.reviewedBy = req.user.email || req.user.name || 'Admin';
    }

    let updated = null;
    let existingRecord = null;

    if (isDBConnected()) {
      const existing = await Exhibitor.findById(id).catch(() => null);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Exhibitor record not found.' });
      }
      existingRecord = existing;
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
      existingRecord = existing;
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

    if (isAdmin && patch.status === 'approved') {
      await promoteApprovedApplicant(updated || existingRecord, req.app.get('io'));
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
