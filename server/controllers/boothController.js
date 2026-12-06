import Booth from '../models/Booth.js';
import Expo from '../models/Expo.js';
import Exhibitor from '../models/Exhibitor.js';
import { isDBConnected } from '../config/db.js';
import { escapeRegex, ownsTenantResource } from '../config/security.js';
import { ensureMultiSectorHallSeeded } from '../seed/seedData.js';
import { canonicalHallName } from '../seed/initialCatalog.js';
import {
  BOOTH_TRANSITIONS,
  getEffectiveBoothStatus,
  isBoothHoldActive,
  validateStateTransition,
} from '../config/stateMachines.js';
import { memoryStore } from '../store/memoryStore.js';

const clearHoldFields = () => ({
  heldBy: null,
  heldCompanyName: null,
  holdExpiresAt: null,
});

const sweepExpiredMemoryHolds = () => {
  const now = new Date();
  memoryStore.booths = memoryStore.booths.map((b) => {
    if (b.status === 'held' && b.holdExpiresAt && new Date(b.holdExpiresAt) <= now) {
      return { ...b, status: 'available', ...clearHoldFields() };
    }
    return b;
  });
};

const sweepExpiredDbHolds = async () => {
  const now = new Date();
  await Booth.updateMany(
    { status: 'held', holdExpiresAt: { $lte: now } },
    { status: 'available', ...clearHoldFields() }
  );
};

const findBoothInMemory = (idOrNumber, hall) => {
  return memoryStore.booths.findIndex(
    (b) => (b._id === idOrNumber || b.boothNumber === idOrNumber) && (!hall || b.hall === hall)
  );
};

const BOOTH_TYPE_DEFAULTS = {
  standard: {
    dimensions: '10ft × 10ft (100 sq ft)',
    power: '30A 120V + Dual GigE Drops',
    price: 4200,
  },
  corner: {
    dimensions: '15ft × 15ft (225 sq ft)',
    power: '50A 208V Dual Drop + Fiber',
    price: 6800,
  },
  island: {
    dimensions: '20ft × 20ft (400 sq ft)',
    power: '100A 3-Phase + Dedicated Fiber',
    price: 12500,
  },
};

const syncExpoAllocationDelta = async (expoId, allocatedDelta) => {
  if (!expoId || !allocatedDelta) return;
  if (isDBConnected()) {
    await Expo.findByIdAndUpdate(expoId, {
      $inc: { allocatedBooths: allocatedDelta, availableBooths: -allocatedDelta },
    }).catch(() => {});
    return;
  }
  memoryStore.expos = memoryStore.expos.map((expo) =>
    expo._id === expoId || expo.id === expoId
      ? {
          ...expo,
          allocatedBooths: Math.max(0, (expo.allocatedBooths || 0) + allocatedDelta),
          availableBooths: Math.max(0, (expo.availableBooths || 0) - allocatedDelta),
        }
      : expo
  );
};

const syncExpoInventoryDelta = async (expoId, totalDelta, availableDelta) => {
  if (!expoId || (!totalDelta && !availableDelta)) return;
  if (isDBConnected()) {
    await Expo.findByIdAndUpdate(expoId, {
      $inc: { totalBooths: totalDelta, availableBooths: availableDelta },
    }).catch(() => {});
    return;
  }
  memoryStore.expos = memoryStore.expos.map((expo) =>
    expo._id === expoId || expo.id === expoId
      ? {
          ...expo,
          totalBooths: Math.max(0, (expo.totalBooths || 0) + totalDelta),
          availableBooths: Math.max(0, (expo.availableBooths || 0) + availableDelta),
        }
      : expo
  );
};

const matchesBoothOwner = (booth, user) => {
  if (!booth || !user) return false;
  return (
    ownsTenantResource(
      { ownerId: booth.bookedBy, companyName: booth.bookedCompany },
      user
    ) ||
    ownsTenantResource(
      { ownerId: booth.heldBy, companyName: booth.heldCompanyName },
      user
    )
  );
};

let hallDSeedVerified = false;
const ensureHallDPresent = async () => {
  if (hallDSeedVerified) return;
  try {
    await ensureMultiSectorHallSeeded();
    hallDSeedVerified = true;
  } catch {
    // Retry on next request if startup check failed transiently
  }
};

const findExhibitorForUserOrCompany = async (user, companyName = '') => {
  const emailLower = String(user?.email || '').toLowerCase().trim();
  const cleanCompany = String(companyName || user?.company || '').trim();

  if (isDBConnected()) {
    const orClauses = [];
    if (user?._id) orClauses.push({ userId: user._id });
    if (emailLower) orClauses.push({ email: new RegExp(`^${escapeRegex(emailLower)}$`, 'i') });
    if (cleanCompany) orClauses.push({ company: new RegExp(`^${escapeRegex(cleanCompany)}$`, 'i') });
    if (orClauses.length === 0) return null;
    return Exhibitor.findOne({ $or: orClauses }).sort({ createdAt: -1 });
  }

  return (
    memoryStore.exhibitors.find(
      (ex) =>
        (user?._id && ex.userId && String(ex.userId) === String(user._id)) ||
        (emailLower && ex.email && String(ex.email).toLowerCase().trim() === emailLower) ||
        (cleanCompany && ex.company && String(ex.company).toLowerCase().trim() === cleanCompany.toLowerCase())
    ) || null
  );
};

const enforceExhibitorBoothPolicy = async (
  user,
  targetBooth,
  companyName,
  { allowRelocationFrom = null } = {}
) => {
  if (!user || user.role === 'admin') return { allowed: true };

  const exhibitor = await findExhibitorForUserOrCompany(user, companyName);
  if (exhibitor) {
    if (exhibitor.status === 'rejected' || exhibitor.status === 'flagged') {
      return {
        allowed: false,
        statusCode: 403,
        message: 'Your exhibitor application is not approved for booth reservations.',
      };
    }

    const targetCanonHall = canonicalHallName(targetBooth?.hall);
    const exhibitorCanonHall = canonicalHallName(exhibitor.hall);
    if (exhibitorCanonHall && targetCanonHall && exhibitorCanonHall !== targetCanonHall) {
      return {
        allowed: false,
        statusCode: 403,
        message: `Your organization is assigned to ${exhibitorCanonHall}. You cannot hold or reserve booths in ${targetCanonHall}.`,
      };
    }

    const assignedCode =
      exhibitor.floorPlanId && exhibitor.floorPlanId !== 'TBD' ? String(exhibitor.floorPlanId).trim() : '';
    if (
      assignedCode &&
      assignedCode !== targetBooth.boothNumber &&
      assignedCode !== allowRelocationFrom
    ) {
      return {
        allowed: false,
        statusCode: 409,
        message: `Your organization is already allocated Booth ${assignedCode}. Contact an organizer to relocate or release your booth.`,
      };
    }
  }

  const cleanCompany = String(companyName || user.company || '').trim();
  if (isDBConnected()) {
    const existingBooked = await Booth.findOne({
      status: 'booked',
      _id: { $ne: targetBooth._id },
      $or: [
        { bookedBy: user._id },
        ...(cleanCompany ? [{ bookedCompany: new RegExp(`^${escapeRegex(cleanCompany)}$`, 'i') }] : []),
      ],
    }).lean();
    if (existingBooked && existingBooked.boothNumber !== allowRelocationFrom) {
      return {
        allowed: false,
        statusCode: 409,
        message: `Your organization is already booked into Booth ${existingBooked.boothNumber} (${existingBooked.hall}).`,
      };
    }
  } else {
    const existingBooked = memoryStore.booths.find(
      (b) =>
        b.status === 'booked' &&
        String(b._id) !== String(targetBooth._id) &&
        b.boothNumber !== allowRelocationFrom &&
        ((b.bookedBy && String(b.bookedBy) === String(user._id)) ||
          (cleanCompany && b.bookedCompany && b.bookedCompany.toLowerCase() === cleanCompany.toLowerCase()))
    );
    if (existingBooked) {
      return {
        allowed: false,
        statusCode: 409,
        message: `Your organization is already booked into Booth ${existingBooked.boothNumber} (${existingBooked.hall}).`,
      };
    }
  }

  return { allowed: true };
};

const syncExhibitorOnBoothCommit = async (user, booth, finalCompany, isAdmin, io) => {
  const targetExhibitor = await findExhibitorForUserOrCompany(isAdmin ? null : user, finalCompany);
  if (!targetExhibitor) return;

  const formattedBooth = `${booth.hall} • Booth ${booth.boothNumber}`;
  if (isDBConnected()) {
    targetExhibitor.floorPlanId = booth.boothNumber;
    targetExhibitor.booth = formattedBooth;
    targetExhibitor.hall = booth.hall;
    await targetExhibitor.save().catch(() => {});
  } else {
    targetExhibitor.floorPlanId = booth.boothNumber;
    targetExhibitor.booth = formattedBooth;
    targetExhibitor.hall = booth.hall;
  }
  if (io) {
    io.emit('exhibitor_updated', {
      _id: targetExhibitor._id,
      id: targetExhibitor.id,
      company: targetExhibitor.company,
      hall: targetExhibitor.hall,
      booth: targetExhibitor.booth,
      floorPlanId: targetExhibitor.floorPlanId,
      status: targetExhibitor.status,
    });
  }
};

const deduplicateBoothRows = (rows) => {
  const rank = { booked: 3, held: 2, available: 1 };
  const byKey = new Map();
  for (const row of rows) {
    const canonHall = canonicalHallName(row.hall);
    const key = `${canonHall}|${row.boothNumber}`;
    const normalized = canonHall !== row.hall ? { ...row, hall: canonHall } : row;
    const prev = byKey.get(key);
    if (!prev || (rank[normalized.status] || 0) > (rank[prev.status] || 0)) {
      byKey.set(key, normalized);
    }
  }
  return Array.from(byKey.values()).sort((a, b) =>
    String(a.boothNumber).localeCompare(String(b.boothNumber))
  );
};

// @desc    Get all booths for an expo / hall (with live mutex expiry sweep)
// @route   GET /api/booths
// @access  Public
export const getBooths = async (req, res, next) => {
  try {
    const { expoId, hall } = req.query;
    const requestedHall = hall ? canonicalHallName(hall) : '';

    if (isDBConnected()) {
      await ensureHallDPresent();
      await sweepExpiredDbHolds();
      const query = {};
      if (expoId && expoId !== 'default') query.expoId = expoId;
      if (requestedHall) {
        query.hall = requestedHall === 'Hall D (Other)' ? /^hall\s*d\b/i : requestedHall;
      }
      const rawBooths = await Booth.find(query).sort({ boothNumber: 1 }).lean();
      const booths = deduplicateBoothRows(rawBooths);
      return res.status(200).json({ success: true, count: booths.length, data: booths });
    }

    sweepExpiredMemoryHolds();
    const rawBooths = memoryStore.booths.filter(
      (b) => !requestedHall || canonicalHallName(b.hall) === requestedHall
    );
    const booths = deduplicateBoothRows(rawBooths);
    res.status(200).json({ success: true, count: booths.length, data: booths });
  } catch (err) {
    next(err);
  }
};

// @desc    Hold a booth with 10-minute Distributed Mutex Lock (available|own-held -> held)
// @route   POST /api/booths/:id/hold
// @access  Private (Exhibitor / Admin)
export const holdBooth = async (req, res, next) => {
  try {
    const boothId = req.params.id;
    const holdDurationMinutes = parseInt(process.env.MUTEX_HOLD_MINUTES || '10', 10);
    const holdExpiresAt = new Date(Date.now() + holdDurationMinutes * 60 * 1000);
    const userId = req.user._id;
    const companyName =
      req.user.role === 'admin'
        ? req.body.company || req.user.company || 'Organizer Hold'
        : req.user.company || req.user.name || 'Verified Exhibitor';
    const hall = typeof req.body.hall === 'string' ? canonicalHallName(req.body.hall) : undefined;

    let booth = null;
    if (isDBConnected()) {
      await sweepExpiredDbHolds();
      const hallQuery = hall === 'Hall D (Other)' ? /^hall\s*d\b/i : hall;
      booth =
        (await Booth.findById(boothId).catch(() => null)) ||
        (await Booth.findOne({ boothNumber: boothId, ...(hall ? { hall: hallQuery } : {}) }));

      if (!booth) {
        return res.status(404).json({ success: false, message: `Booth ${boothId} not found.` });
      }

      const policy = await enforceExhibitorBoothPolicy(req.user, booth, companyName);
      if (!policy.allowed) {
        return res.status(policy.statusCode).json({ success: false, message: policy.message });
      }

      const effectiveStatus = getEffectiveBoothStatus(booth);
      const check = validateStateTransition(BOOTH_TRANSITIONS, effectiveStatus, 'held', 'Booth');
      if (!check.valid) {
        return res.status(check.statusCode).json({ success: false, message: check.message });
      }

      if (effectiveStatus === 'held' && isBoothHoldActive(booth) && String(booth.heldBy) !== String(userId)) {
        const remSecs = Math.round((new Date(booth.holdExpiresAt) - new Date()) / 1000);
        return res.status(409).json({
          success: false,
          message: `Booth ${booth.boothNumber} is held by another exhibitor (${remSecs}s remaining).`,
        });
      }

      const now = new Date();
      const atomicHeld = await Booth.findOneAndUpdate(
        {
          _id: booth._id,
          $or: [
            { status: 'available' },
            { status: 'held', holdExpiresAt: { $lte: now } },
            { status: 'held', heldBy: userId },
          ],
        },
        {
          $set: {
            status: 'held',
            heldBy: userId,
            heldCompanyName: companyName,
            holdExpiresAt,
          },
        },
        { new: true }
      );
      if (!atomicHeld) {
        return res.status(409).json({
          success: false,
          message: `Booth ${booth.boothNumber} was just locked or booked by another exhibitor.`,
        });
      }
      booth = atomicHeld;
    } else {
      sweepExpiredMemoryHolds();
      const idx = findBoothInMemory(boothId, hall);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: `Booth ${boothId} not found.` });
      }
      const existing = memoryStore.booths[idx];
      const policy = await enforceExhibitorBoothPolicy(req.user, existing, companyName);
      if (!policy.allowed) {
        return res.status(policy.statusCode).json({ success: false, message: policy.message });
      }

      const effectiveStatus = getEffectiveBoothStatus(existing);
      const check = validateStateTransition(BOOTH_TRANSITIONS, effectiveStatus, 'held', 'Booth');
      if (!check.valid) {
        return res.status(check.statusCode).json({ success: false, message: check.message });
      }
      if (effectiveStatus === 'held' && isBoothHoldActive(existing) && String(existing.heldBy) !== String(userId)) {
        const remSecs = Math.round((new Date(existing.holdExpiresAt) - new Date()) / 1000);
        return res.status(409).json({
          success: false,
          message: `Booth ${existing.boothNumber} is held by another exhibitor (${remSecs}s remaining).`,
        });
      }

      memoryStore.booths[idx] = {
        ...existing,
        status: 'held',
        heldBy: userId,
        heldCompanyName: companyName,
        holdExpiresAt,
      };
      booth = memoryStore.booths[idx];
    }

    if (req.app.get('io')) {
      req.app.get('io').emit('booth_locked', {
        boothId: booth._id,
        hall: booth.hall,
        boothNumber: booth.boothNumber,
        heldBy: companyName,
        holdExpiresAt,
      });
    }

    res.status(200).json({
      success: true,
      message: `Mutex hold acquired for Booth ${booth.boothNumber} (${holdDurationMinutes}m TTL).`,
      data: booth,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Confirm Booth Reservation / Booking (available|own-held -> booked)
// @route   POST /api/booths/:id/reserve
// @access  Private (Exhibitor / Admin)
export const reserveBooth = async (req, res, next) => {
  try {
    const boothId = req.params.id;
    const { companyName, company } = req.body;
    const hall = typeof req.body.hall === 'string' ? canonicalHallName(req.body.hall) : undefined;
    const finalCompany =
      req.user.role === 'admin'
        ? companyName || company || req.user.company || 'Verified Exhibitor'
        : req.user.company || req.user.name || 'Verified Exhibitor';
    const userId = req.user._id;

    let booth = null;

    if (isDBConnected()) {
      await sweepExpiredDbHolds();
      const hallQuery = hall === 'Hall D (Other)' ? /^hall\s*d\b/i : hall;
      booth =
        (await Booth.findById(boothId).catch(() => null)) ||
        (await Booth.findOne({ boothNumber: boothId, ...(hall ? { hall: hallQuery } : {}) }));

      if (!booth) {
        return res.status(404).json({ success: false, message: 'Booth not found.' });
      }

      const policy = await enforceExhibitorBoothPolicy(req.user, booth, finalCompany);
      if (!policy.allowed) {
        return res.status(policy.statusCode).json({ success: false, message: policy.message });
      }

      const effectiveStatus = getEffectiveBoothStatus(booth);
      if (effectiveStatus === 'booked') {
        return res.status(409).json({
          success: false,
          message: `Booth ${booth.boothNumber} is already confirmed and booked.`,
        });
      }

      const check = validateStateTransition(BOOTH_TRANSITIONS, effectiveStatus, 'booked', 'Booth');
      if (!check.valid) {
        return res.status(check.statusCode).json({ success: false, message: check.message });
      }

      if (effectiveStatus === 'held' && isBoothHoldActive(booth) && booth.heldBy && String(booth.heldBy) !== String(userId)) {
        return res.status(409).json({
          success: false,
          message: `Booth ${booth.boothNumber} is currently locked by another exhibitor.`,
        });
      }

      const now = new Date();
      const atomicBooked = await Booth.findOneAndUpdate(
        {
          _id: booth._id,
          status: { $ne: 'booked' },
          $or: [
            { status: 'available' },
            { status: 'held', holdExpiresAt: { $lte: now } },
            { status: 'held', heldBy: userId },
            { status: 'held', heldBy: null },
          ],
        },
        {
          $set: {
            status: 'booked',
            bookedBy: userId,
            bookedCompany: finalCompany,
            ...clearHoldFields(),
          },
        },
        { new: true }
      );
      if (!atomicBooked) {
        return res.status(409).json({
          success: false,
          message: `Booth ${booth.boothNumber} was just locked or booked by another exhibitor.`,
        });
      }
      booth = atomicBooked;

      await syncExpoAllocationDelta(booth.expoId, 1);
    } else {
      sweepExpiredMemoryHolds();
      const idx = findBoothInMemory(boothId, hall);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Booth not found.' });
      }
      const existingBooth = memoryStore.booths[idx];
      const policy = await enforceExhibitorBoothPolicy(req.user, existingBooth, finalCompany);
      if (!policy.allowed) {
        return res.status(policy.statusCode).json({ success: false, message: policy.message });
      }

      const effectiveStatus = getEffectiveBoothStatus(existingBooth);
      if (effectiveStatus === 'booked') {
        return res.status(409).json({ success: false, message: 'Booth already booked.' });
      }
      const check = validateStateTransition(BOOTH_TRANSITIONS, effectiveStatus, 'booked', 'Booth');
      if (!check.valid) {
        return res.status(check.statusCode).json({ success: false, message: check.message });
      }
      if (
        effectiveStatus === 'held' &&
        isBoothHoldActive(existingBooth) &&
        existingBooth.heldBy &&
        String(existingBooth.heldBy) !== String(userId)
      ) {
        return res.status(409).json({
          success: false,
          message: `Booth ${existingBooth.boothNumber} is currently locked by another exhibitor.`,
        });
      }

      memoryStore.booths[idx] = {
        ...existingBooth,
        status: 'booked',
        bookedBy: userId,
        bookedCompany: finalCompany,
        ...clearHoldFields(),
      };
      booth = memoryStore.booths[idx];
    }

    await syncExhibitorOnBoothCommit(
      req.user,
      booth,
      finalCompany,
      req.user.role === 'admin',
      req.app.get('io')
    );

    if (req.app.get('io')) {
      req.app.get('io').emit('booth_booked', {
        boothId: booth._id,
        hall: booth.hall,
        boothNumber: booth.boothNumber,
        bookedCompany: finalCompany,
      });
    }

    res.status(200).json({
      success: true,
      message: `Booth ${booth.boothNumber} legally reserved for ${finalCompany}!`,
      data: booth,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Organizer direct assignment / exhibitor relocation of a booth
// @route   POST /api/booths/:id/assign
// @access  Private/Admin or Exhibitor Relocation
export const assignBooth = async (req, res, next) => {
  try {
    const boothId = req.params.id;
    const { companyName, releasePreviousBoothNumber } = req.body;
    const hall = typeof req.body?.hall === 'string' ? canonicalHallName(req.body.hall) : undefined;
    const isAdmin = req.user.role === 'admin';
    const userId = String(req.user._id || '');
    const userCompany = req.user.company || req.user.name || '';
    const finalCompany = isAdmin
      ? companyName || userCompany || 'Verified Exhibitor'
      : userCompany || 'Verified Exhibitor';

    if (isDBConnected()) {
      await sweepExpiredDbHolds();
      const hallQuery = hall === 'Hall D (Other)' ? /^hall\s*d\b/i : hall;
      const targetBooth =
        (await Booth.findById(boothId).catch(() => null)) ||
        (await Booth.findOne({ boothNumber: boothId, ...(hall ? { hall: hallQuery } : {}) }));

      if (!targetBooth) {
        return res.status(404).json({ success: false, message: 'Target booth not found.' });
      }

      const policy = await enforceExhibitorBoothPolicy(req.user, targetBooth, finalCompany, {
        allowRelocationFrom: releasePreviousBoothNumber || null,
      });
      if (!policy.allowed) {
        return res.status(policy.statusCode).json({ success: false, message: policy.message });
      }

      const effectiveStatus = getEffectiveBoothStatus(targetBooth);
      const transitionCheck = validateStateTransition(BOOTH_TRANSITIONS, effectiveStatus, 'booked', 'Booth');
      if (!transitionCheck.valid) {
        return res.status(transitionCheck.statusCode).json({ success: false, message: transitionCheck.message });
      }
      if (!isAdmin) {
        if (effectiveStatus === 'booked' && !matchesBoothOwner(targetBooth, req.user)) {
          return res.status(409).json({
            success: false,
            message: `Booth ${targetBooth.boothNumber} is already allocated to another exhibitor.`,
          });
        }
        if (effectiveStatus === 'held' && isBoothHoldActive(targetBooth) && String(targetBooth.heldBy) !== userId) {
          return res.status(409).json({
            success: false,
            message: `Booth ${targetBooth.boothNumber} is currently held by another exhibitor.`,
          });
        }
      }

      if (typeof releasePreviousBoothNumber === 'string' && releasePreviousBoothNumber.trim()) {
        const prevFilter = isAdmin
          ? { boothNumber: releasePreviousBoothNumber }
          : {
              boothNumber: releasePreviousBoothNumber,
              $or: [
                { bookedBy: req.user._id },
                ...(userCompany ? [{ bookedCompany: userCompany }] : []),
              ],
            };
        const prevBooths = await Booth.find({ ...prevFilter, status: 'booked' }).lean();
        await Booth.updateMany(prevFilter, {
          status: 'available',
          bookedCompany: null,
          bookedBy: null,
          ...clearHoldFields(),
        });
        for (const prev of prevBooths) {
          await syncExpoAllocationDelta(prev.expoId, -1);
          if (req.app.get('io')) {
            req.app.get('io').emit('booth_released', {
              boothId: prev._id,
              hall: prev.hall,
              boothNumber: prev.boothNumber,
            });
          }
        }
      }

      const assignedOwnerExh = isAdmin
        ? await findExhibitorForUserOrCompany(null, finalCompany)
        : null;
      const wasNewlyBooked = effectiveStatus !== 'booked';
      targetBooth.status = 'booked';
      targetBooth.bookedCompany = finalCompany;
      targetBooth.bookedBy = assignedOwnerExh?.userId || req.user._id;
      Object.assign(targetBooth, clearHoldFields());
      await targetBooth.save();

      if (wasNewlyBooked) {
        await syncExpoAllocationDelta(targetBooth.expoId, 1);
      }

      await syncExhibitorOnBoothCommit(
        req.user,
        targetBooth,
        finalCompany,
        isAdmin,
        req.app.get('io')
      );

      if (req.app.get('io')) {
        req.app.get('io').emit('booth_booked', {
          boothId: targetBooth._id,
          hall: targetBooth.hall,
          boothNumber: targetBooth.boothNumber,
          bookedCompany: finalCompany,
        });
      }
      return res.status(200).json({ success: true, data: targetBooth });
    }

    sweepExpiredMemoryHolds();
    const idx = findBoothInMemory(boothId, typeof hall === 'string' ? hall : undefined);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Target booth not found.' });
    }

    const existingTarget = memoryStore.booths[idx];
    const policy = await enforceExhibitorBoothPolicy(req.user, existingTarget, finalCompany, {
      allowRelocationFrom: releasePreviousBoothNumber || null,
    });
    if (!policy.allowed) {
      return res.status(policy.statusCode).json({ success: false, message: policy.message });
    }

    const effectiveStatus = getEffectiveBoothStatus(existingTarget);
    const transitionCheck = validateStateTransition(BOOTH_TRANSITIONS, effectiveStatus, 'booked', 'Booth');
    if (!transitionCheck.valid) {
      return res.status(transitionCheck.statusCode).json({ success: false, message: transitionCheck.message });
    }
    if (!isAdmin) {
      if (effectiveStatus === 'booked' && !matchesBoothOwner(existingTarget, req.user)) {
        return res.status(409).json({
          success: false,
          message: `Booth ${existingTarget.boothNumber} is already allocated to another exhibitor.`,
        });
      }
      if (effectiveStatus === 'held' && isBoothHoldActive(existingTarget) && String(existingTarget.heldBy) !== userId) {
        return res.status(409).json({
          success: false,
          message: `Booth ${existingTarget.boothNumber} is currently held by another exhibitor.`,
        });
      }
    }

    if (typeof releasePreviousBoothNumber === 'string' && releasePreviousBoothNumber.trim()) {
      memoryStore.booths = memoryStore.booths.map((b) => {
        if (b.boothNumber !== releasePreviousBoothNumber) return b;
        return isAdmin || matchesBoothOwner(b, req.user)
          ? { ...b, status: 'available', bookedCompany: null, bookedBy: null, ...clearHoldFields() }
          : b;
      });
    }

    memoryStore.booths[idx] = {
      ...memoryStore.booths[idx],
      status: 'booked',
      bookedCompany: finalCompany,
      bookedBy: req.user._id,
      ...clearHoldFields(),
    };
    const updatedBooth = memoryStore.booths[idx];

    await syncExhibitorOnBoothCommit(
      req.user,
      updatedBooth,
      finalCompany,
      isAdmin,
      req.app.get('io')
    );

    if (req.app.get('io')) {
      req.app.get('io').emit('booth_booked', {
        boothId: updatedBooth._id,
        hall: updatedBooth.hall,
        boothNumber: updatedBooth.boothNumber,
        bookedCompany: finalCompany,
      });
    }

    res.status(200).json({ success: true, data: updatedBooth });
  } catch (err) {
    next(err);
  }
};

// @desc    Explicitly release a held or booked booth back to available inventory
// @route   POST /api/booths/:id/release
// @access  Private (Booth Owner / Holder or Admin)
export const releaseBooth = async (req, res, next) => {
  try {
    const boothId = req.params.id;
    const isAdmin = req.user.role === 'admin';
    const hall = typeof req.body?.hall === 'string' ? req.body.hall : undefined;

    let released = null;
    if (isDBConnected()) {
      await sweepExpiredDbHolds();
      const booth =
        (await Booth.findById(boothId).catch(() => null)) ||
        (await Booth.findOne({ boothNumber: boothId, ...(hall ? { hall } : {}) }));

      if (!booth) {
        return res.status(404).json({ success: false, message: `Booth ${boothId} not found.` });
      }

      const effectiveStatus = getEffectiveBoothStatus(booth);
      if (effectiveStatus === 'available') {
        return res.status(409).json({
          success: false,
          message: `Booth ${booth.boothNumber} is already available.`,
        });
      }
      if (!isAdmin && !matchesBoothOwner(booth, req.user)) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to release another exhibitor booth.',
        });
      }

      const wasBooked = effectiveStatus === 'booked';
      const previousBookedBy = booth.bookedBy;
      booth.status = 'available';
      booth.bookedCompany = null;
      booth.bookedBy = null;
      Object.assign(booth, clearHoldFields());
      await booth.save();

      if (wasBooked) {
        await syncExpoAllocationDelta(booth.expoId, -1);
      }
      await Exhibitor.updateMany(
        {
          $or: [
            { floorPlanId: booth.boothNumber },
            ...(previousBookedBy ? [{ userId: previousBookedBy, floorPlanId: booth.boothNumber }] : []),
          ],
        },
        { $set: { booth: 'Pending Allocation', floorPlanId: 'TBD' } }
      ).catch(() => {});
      released = booth;
    } else {
      sweepExpiredMemoryHolds();
      const idx = findBoothInMemory(boothId, hall);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: `Booth ${boothId} not found.` });
      }
      const existing = memoryStore.booths[idx];
      const effectiveStatus = getEffectiveBoothStatus(existing);
      if (effectiveStatus === 'available') {
        return res.status(409).json({
          success: false,
          message: `Booth ${existing.boothNumber} is already available.`,
        });
      }
      if (!isAdmin && !matchesBoothOwner(existing, req.user)) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to release another exhibitor booth.',
        });
      }

      const wasBooked = effectiveStatus === 'booked';
      memoryStore.booths[idx] = {
        ...existing,
        status: 'available',
        bookedCompany: null,
        bookedBy: null,
        ...clearHoldFields(),
      };
      if (wasBooked) {
        await syncExpoAllocationDelta(existing.expoId, -1);
      }
      memoryStore.exhibitors = memoryStore.exhibitors.map((ex) =>
        ex.floorPlanId === existing.boothNumber
          ? { ...ex, booth: 'Pending Allocation', floorPlanId: 'TBD' }
          : ex
      );
      released = memoryStore.booths[idx];
    }

    if (req.app.get('io')) {
      req.app.get('io').emit('booth_released', {
        boothId: released._id,
        hall: released.hall,
        boothNumber: released.boothNumber,
      });
    }

    res.status(200).json({
      success: true,
      message: `Booth ${released.boothNumber} released back to available inventory.`,
      data: released,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add a new floor plan booth slot
// @route   POST /api/booths
// @access  Private/Admin
export const createBooth = async (req, res, next) => {
  try {
    const expoId = String(req.body?.expoId || 'expo-robotics-2026').trim() || 'expo-robotics-2026';
    const hall = String(req.body?.hall || 'Hall A (Robotics)').trim() || 'Hall A (Robotics)';
    const boothNumber = String(req.body?.boothNumber || '').trim().toUpperCase();
    const boothType = String(req.body?.type || 'standard').trim().toLowerCase();

    if (!boothNumber) {
      return res.status(400).json({ success: false, message: 'Booth number is required (e.g. A-49).' });
    }
    if (!BOOTH_TYPE_DEFAULTS[boothType]) {
      return res.status(400).json({
        success: false,
        message: 'Booth type must be standard, corner, or island.',
      });
    }

    const defaults = BOOTH_TYPE_DEFAULTS[boothType];
    const parsedPrice = req.body?.price !== undefined && req.body?.price !== ''
      ? Number(req.body.price)
      : defaults.price;
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ success: false, message: 'Booth price must be a non-negative number.' });
    }

    const payload = {
      expoId,
      hall,
      boothNumber,
      type: boothType,
      dimensions: String(req.body?.dimensions || '').trim() || defaults.dimensions,
      power: String(req.body?.power || '').trim() || defaults.power,
      price: Math.round(parsedPrice),
      status: 'available',
      heldBy: null,
      heldCompanyName: null,
      holdExpiresAt: null,
      bookedBy: null,
      bookedCompany: null,
    };

    let createdBooth = null;
    if (isDBConnected()) {
      const existing = await Booth.findOne({ expoId, hall, boothNumber }).lean();
      if (existing) {
        return res.status(409).json({
          success: false,
          message: `Booth ${boothNumber} already exists in ${hall}.`,
        });
      }
      createdBooth = await Booth.create(payload);
    } else {
      const duplicate = memoryStore.booths.some(
        (b) => b.hall === hall && String(b.boothNumber).toUpperCase() === boothNumber
      );
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: `Booth ${boothNumber} already exists in ${hall}.`,
        });
      }
      createdBooth = {
        _id: `bth_${boothNumber}_${Date.now()}`,
        ...payload,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      memoryStore.booths.push(createdBooth);
    }

    await syncExpoInventoryDelta(expoId, 1, 1);

    if (req.app.get('io')) {
      req.app.get('io').emit('booths_changed', {
        action: 'created',
        boothId: createdBooth._id,
        hall: createdBooth.hall,
        boothNumber: createdBooth.boothNumber,
      });
    }

    res.status(201).json({
      success: true,
      message: `Booth ${createdBooth.boothNumber} added to ${createdBooth.hall}.`,
      data: createdBooth,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update floor plan booth specs, hall, type, or price
// @route   PATCH /api/booths/:id
// @access  Private/Admin
export const updateBooth = async (req, res, next) => {
  try {
    const boothId = req.params.id;
    const requestedHall = typeof req.body?.hall === 'string'
      ? req.body.hall.trim()
      : typeof req.query?.hall === 'string'
      ? req.query.hall.trim()
      : undefined;

    const updates = {};
    if (req.body?.boothNumber !== undefined) {
      const normalizedNumber = String(req.body.boothNumber).trim().toUpperCase();
      if (!normalizedNumber) {
        return res.status(400).json({ success: false, message: 'Booth number cannot be empty.' });
      }
      updates.boothNumber = normalizedNumber;
    }
    if (typeof req.body?.hall === 'string') {
      const trimmedHall = req.body.hall.trim();
      if (!trimmedHall) {
        return res.status(400).json({ success: false, message: 'Hall name cannot be empty.' });
      }
      updates.hall = trimmedHall;
    }
    if (req.body?.type !== undefined) {
      const normalizedType = String(req.body.type).trim().toLowerCase();
      if (!BOOTH_TYPE_DEFAULTS[normalizedType]) {
        return res.status(400).json({
          success: false,
          message: 'Booth type must be standard, corner, or island.',
        });
      }
      updates.type = normalizedType;
    }
    if (req.body?.dimensions !== undefined) {
      const dim = String(req.body.dimensions).trim();
      if (!dim) {
        return res.status(400).json({ success: false, message: 'Dimensions cannot be empty.' });
      }
      updates.dimensions = dim;
    }
    if (req.body?.power !== undefined) {
      const pwr = String(req.body.power).trim();
      if (!pwr) {
        return res.status(400).json({ success: false, message: 'Power specification cannot be empty.' });
      }
      updates.power = pwr;
    }
    if (req.body?.price !== undefined) {
      const parsedPrice = Number(req.body.price);
      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({ success: false, message: 'Price must be a non-negative number.' });
      }
      updates.price = Math.round(parsedPrice);
    }

    let updatedBooth = null;
    if (isDBConnected()) {
      const booth =
        (await Booth.findById(boothId).catch(() => null)) ||
        (await Booth.findOne({ boothNumber: boothId, ...(requestedHall ? { hall: requestedHall } : {}) }));

      if (!booth) {
        return res.status(404).json({ success: false, message: `Booth ${boothId} not found.` });
      }

      const nextHall = updates.hall || booth.hall;
      const nextNumber = updates.boothNumber || booth.boothNumber;
      if (nextHall !== booth.hall || nextNumber !== booth.boothNumber) {
        const conflict = await Booth.findOne({
          _id: { $ne: booth._id },
          expoId: booth.expoId,
          hall: nextHall,
          boothNumber: nextNumber,
        }).lean();
        if (conflict) {
          return res.status(409).json({
            success: false,
            message: `Booth ${nextNumber} already exists in ${nextHall}.`,
          });
        }
      }

      Object.assign(booth, updates);
      await booth.save();
      updatedBooth = booth;
    } else {
      const idx = findBoothInMemory(boothId, requestedHall);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: `Booth ${boothId} not found.` });
      }
      const existing = memoryStore.booths[idx];
      const nextHall = updates.hall || existing.hall;
      const nextNumber = updates.boothNumber || existing.boothNumber;
      const conflict = memoryStore.booths.some(
        (b, i) => i !== idx && b.hall === nextHall && String(b.boothNumber).toUpperCase() === nextNumber
      );
      if (conflict) {
        return res.status(409).json({
          success: false,
          message: `Booth ${nextNumber} already exists in ${nextHall}.`,
        });
      }
      memoryStore.booths[idx] = {
        ...existing,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      updatedBooth = memoryStore.booths[idx];
    }

    if (req.app.get('io')) {
      req.app.get('io').emit('booths_changed', {
        action: 'updated',
        boothId: updatedBooth._id,
        hall: updatedBooth.hall,
        boothNumber: updatedBooth.boothNumber,
      });
    }

    res.status(200).json({
      success: true,
      message: `Booth ${updatedBooth.boothNumber} updated.`,
      data: updatedBooth,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete an available floor plan booth slot
// @route   DELETE /api/booths/:id
// @access  Private/Admin
export const deleteBooth = async (req, res, next) => {
  try {
    const boothId = req.params.id;
    const requestedHall = typeof req.body?.hall === 'string'
      ? req.body.hall.trim()
      : typeof req.query?.hall === 'string'
      ? req.query.hall.trim()
      : undefined;

    let deletedBooth = null;
    if (isDBConnected()) {
      await sweepExpiredDbHolds();
      const booth =
        (await Booth.findById(boothId).catch(() => null)) ||
        (await Booth.findOne({ boothNumber: boothId, ...(requestedHall ? { hall: requestedHall } : {}) }));

      if (!booth) {
        return res.status(404).json({ success: false, message: `Booth ${boothId} not found.` });
      }

      const effectiveStatus = getEffectiveBoothStatus(booth);
      if (effectiveStatus !== 'available') {
        return res.status(409).json({
          success: false,
          message: `Booth ${booth.boothNumber} is currently ${effectiveStatus}. Release it before deleting from floor inventory.`,
        });
      }

      deletedBooth = booth.toObject();
      await Booth.deleteOne({ _id: booth._id });
    } else {
      sweepExpiredMemoryHolds();
      const idx = findBoothInMemory(boothId, requestedHall);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: `Booth ${boothId} not found.` });
      }
      const existing = memoryStore.booths[idx];
      const effectiveStatus = getEffectiveBoothStatus(existing);
      if (effectiveStatus !== 'available') {
        return res.status(409).json({
          success: false,
          message: `Booth ${existing.boothNumber} is currently ${effectiveStatus}. Release it before deleting from floor inventory.`,
        });
      }
      deletedBooth = existing;
      memoryStore.booths.splice(idx, 1);
    }

    await syncExpoInventoryDelta(deletedBooth.expoId, -1, -1);

    if (req.app.get('io')) {
      req.app.get('io').emit('booths_changed', {
        action: 'deleted',
        boothId: deletedBooth._id,
        hall: deletedBooth.hall,
        boothNumber: deletedBooth.boothNumber,
      });
    }

    res.status(200).json({
      success: true,
      message: `Booth ${deletedBooth.boothNumber} removed from ${deletedBooth.hall}.`,
      data: deletedBooth,
    });
  } catch (err) {
    next(err);
  }
};
