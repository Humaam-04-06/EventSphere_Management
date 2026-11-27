import Booth from '../models/Booth.js';
import Expo from '../models/Expo.js';
import { isDBConnected } from '../config/db.js';
import { memoryStore } from '../store/memoryStore.js';

const sweepExpiredMemoryHolds = () => {
  const now = new Date();
  memoryStore.booths = memoryStore.booths.map((b) => {
    if (b.status === 'held' && b.holdExpiresAt && new Date(b.holdExpiresAt) < now) {
      return {
        ...b,
        status: 'available',
        heldBy: null,
        heldCompanyName: null,
        holdExpiresAt: null,
      };
    }
    return b;
  });
};

// @desc    Get all booths for an expo / hall (with live mutex expiry sweep)
// @route   GET /api/booths
// @access  Public
export const getBooths = async (req, res, next) => {
  try {
    const { expoId, hall } = req.query;

    if (isDBConnected()) {
      const now = new Date();
      await Booth.updateMany(
        { status: 'held', holdExpiresAt: { $lt: now } },
        { status: 'available', heldBy: null, heldCompanyName: null, holdExpiresAt: null }
      );
      const query = {};
      if (expoId && expoId !== 'default') query.expoId = expoId;
      if (hall) query.hall = hall;
      const booths = await Booth.find(query).sort({ boothNumber: 1 });
      return res.status(200).json({ success: true, count: booths.length, data: booths });
    }

    sweepExpiredMemoryHolds();
    const booths = memoryStore.booths.filter((b) => {
      const matchesHall = !hall || b.hall === hall;
      return matchesHall;
    });

    res.status(200).json({ success: true, count: booths.length, data: booths });
  } catch (err) {
    next(err);
  }
};

// Find booth helper by _id OR boothNumber (+ optional hall)
const findBoothInMemory = (idOrNumber, hall) => {
  return memoryStore.booths.findIndex(
    (b) => (b._id === idOrNumber || b.boothNumber === idOrNumber) && (!hall || b.hall === hall)
  );
};

// @desc    Hold a booth with 10-minute Distributed Mutex Lock
// @route   POST /api/booths/:id/hold
// @access  Public / Session
export const holdBooth = async (req, res, next) => {
  try {
    const boothId = req.params.id;
    const holdDurationMinutes = parseInt(process.env.MUTEX_HOLD_MINUTES || '10', 10);
    const holdExpiresAt = new Date(Date.now() + holdDurationMinutes * 60 * 1000);
    const userId = req.user?._id || req.body.userId || `session_${Date.now()}`;
    const companyName = req.body.company || req.user?.company || 'Prospective Exhibitor';
    const hall = req.body.hall;

    let booth = null;

    if (isDBConnected()) {
      booth =
        (await Booth.findById(boothId).catch(() => null)) ||
        (await Booth.findOne({ boothNumber: boothId, ...(hall ? { hall } : {}) }));

      if (!booth) {
        return res.status(404).json({ success: false, message: `Booth ${boothId} not found.` });
      }
      if (booth.status === 'booked') {
        return res.status(409).json({
          success: false,
          message: `Booth ${booth.boothNumber} is already confirmed and booked.`,
        });
      }
      if (
        booth.status === 'held' &&
        booth.holdExpiresAt &&
        new Date(booth.holdExpiresAt) > new Date() &&
        String(booth.heldBy) !== String(userId)
      ) {
        const remSecs = Math.round((new Date(booth.holdExpiresAt) - new Date()) / 1000);
        return res.status(409).json({
          success: false,
          message: `Booth ${booth.boothNumber} is held by another exhibitor (${remSecs}s remaining).`,
        });
      }

      booth.status = 'held';
      booth.heldBy = userId;
      booth.heldCompanyName = companyName;
      booth.holdExpiresAt = holdExpiresAt;
      await booth.save();
    } else {
      sweepExpiredMemoryHolds();
      const idx = findBoothInMemory(boothId, hall);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: `Booth ${boothId} not found.` });
      }
      const b = memoryStore.booths[idx];
      if (b.status === 'booked') {
        return res.status(409).json({ success: false, message: 'Booth already booked.' });
      }
      if (
        b.status === 'held' &&
        b.holdExpiresAt &&
        new Date(b.holdExpiresAt) > new Date() &&
        String(b.heldBy) !== String(userId)
      ) {
        const remSecs = Math.round((new Date(b.holdExpiresAt) - new Date()) / 1000);
        return res.status(409).json({
          success: false,
          message: `Booth ${b.boothNumber} is held by another exhibitor (${remSecs}s remaining).`,
        });
      }
      memoryStore.booths[idx] = {
        ...b,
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

// @desc    Confirm Booth Reservation / Booking
// @route   POST /api/booths/:id/reserve
// @access  Public / Session
export const reserveBooth = async (req, res, next) => {
  try {
    const boothId = req.params.id;
    const { companyName, company, hall } = req.body;
    const finalCompany = companyName || company || req.user?.company || 'Verified Exhibitor';
    const userId = req.user?._id || null;

    let booth = null;

    if (isDBConnected()) {
      booth =
        (await Booth.findById(boothId).catch(() => null)) ||
        (await Booth.findOne({ boothNumber: boothId, ...(hall ? { hall } : {}) }));

      if (!booth) {
        return res.status(404).json({ success: false, message: 'Booth not found.' });
      }
      if (booth.status === 'booked') {
        return res.status(409).json({
          success: false,
          message: `Booth ${booth.boothNumber} is already confirmed and booked.`,
        });
      }
      if (
        booth.status === 'held' &&
        booth.holdExpiresAt &&
        new Date(booth.holdExpiresAt) > new Date() &&
        booth.heldBy &&
        String(booth.heldBy) !== String(userId)
      ) {
        return res.status(409).json({
          success: false,
          message: `Booth ${booth.boothNumber} is currently locked by another exhibitor.`,
        });
      }

      const wasAvailable = booth.status !== 'booked';
      booth.status = 'booked';
      booth.bookedBy = userId;
      booth.bookedCompany = finalCompany;
      booth.heldBy = null;
      booth.heldCompanyName = null;
      booth.holdExpiresAt = null;
      await booth.save();

      if (wasAvailable && booth.expoId) {
        await Expo.findByIdAndUpdate(booth.expoId, {
          $inc: { availableBooths: -1, allocatedBooths: 1 },
        }).catch(() => {});
      }
    } else {
      const idx = findBoothInMemory(boothId, hall);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Booth not found.' });
      }
      const existingBooth = memoryStore.booths[idx];
      if (existingBooth.status === 'booked') {
        return res.status(409).json({ success: false, message: 'Booth already booked.' });
      }
      if (
        existingBooth.status === 'held' &&
        existingBooth.holdExpiresAt &&
        new Date(existingBooth.holdExpiresAt) > new Date() &&
        existingBooth.heldBy &&
        String(existingBooth.heldBy) !== String(userId)
      ) {
        return res.status(409).json({
          success: false,
          message: `Booth ${existingBooth.boothNumber} is currently locked by another exhibitor.`,
        });
      }
      memoryStore.booths[idx] = {
        ...memoryStore.booths[idx],
        status: 'booked',
        bookedBy: userId,
        bookedCompany: finalCompany,
        heldBy: null,
        heldCompanyName: null,
        holdExpiresAt: null,
      };
      booth = memoryStore.booths[idx];
    }

    if (req.app.get('io')) {
      req.app.get('io').emit('booth_booked', {
        boothId: booth._id,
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

// @desc    Organizer direct assignment / release / relocation of a booth
// @route   POST /api/booths/:id/assign
// @access  Private/Admin or Exhibitor Relocation
export const assignBooth = async (req, res, next) => {
  try {
    const boothId = req.params.id;
    const { companyName, releasePreviousBoothNumber, hall } = req.body;
    const finalCompany =
      req.user?.role === 'admin'
        ? companyName || req.user?.company || 'Verified Exhibitor'
        : req.user?.company || companyName || req.user?.name || 'Verified Exhibitor';

    if (isDBConnected()) {
      if (releasePreviousBoothNumber) {
        await Booth.updateMany(
          { boothNumber: releasePreviousBoothNumber },
          { status: 'available', bookedCompany: null, heldBy: null, holdExpiresAt: null }
        );
      }
      const booth =
        (await Booth.findById(boothId).catch(() => null)) ||
        (await Booth.findOne({ boothNumber: boothId, ...(hall ? { hall } : {}) }));

      if (!booth) {
        return res.status(404).json({ success: false, message: 'Target booth not found.' });
      }
      booth.status = 'booked';
      booth.bookedCompany = finalCompany;
      booth.bookedBy = req.user?._id || null;
      booth.heldBy = null;
      booth.holdExpiresAt = null;
      await booth.save();

      if (req.app.get('io')) {
        req.app.get('io').emit('booth_booked', {
          boothId: booth._id,
          boothNumber: booth.boothNumber,
          bookedCompany: finalCompany,
        });
      }
      return res.status(200).json({ success: true, data: booth });
    }

    if (releasePreviousBoothNumber) {
      memoryStore.booths = memoryStore.booths.map((b) =>
        b.boothNumber === releasePreviousBoothNumber
          ? { ...b, status: 'available', bookedCompany: null, heldBy: null, holdExpiresAt: null }
          : b
      );
    }

    const idx = findBoothInMemory(boothId, hall);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Target booth not found.' });
    }
    memoryStore.booths[idx] = {
      ...memoryStore.booths[idx],
      status: 'booked',
      bookedCompany: finalCompany,
      bookedBy: req.user?._id || null,
      heldBy: null,
      holdExpiresAt: null,
    };
    const updatedBooth = memoryStore.booths[idx];

    if (req.app.get('io')) {
      req.app.get('io').emit('booth_booked', {
        boothId: updatedBooth._id,
        boothNumber: updatedBooth.boothNumber,
        bookedCompany: finalCompany,
      });
    }

    res.status(200).json({ success: true, data: updatedBooth });
  } catch (err) {
    next(err);
  }
};
