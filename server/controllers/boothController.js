import Booth from '../models/Booth.js';
import Expo from '../models/Expo.js';

// In-memory fallback booth store when MongoDB is starting
let IN_MEMORY_BOOTHS = Array.from({ length: 48 }, (_, i) => {
  const num = i + 1;
  const isIsland = num === 14 || num === 15 || num === 34 || num === 35;
  const isCorner = num === 1 || num === 8 || num === 41 || num === 48;
  const isBooked = [3, 7, 18, 22, 29, 40].includes(num);
  const isHeld = [5, 14, 27].includes(num);

  return {
    _id: `bth_${num}`,
    expoId: 'expo-robotics-2026',
    hall: 'Hall A',
    boothNumber: `A-${num < 10 ? '0' + num : num}`,
    type: isIsland ? 'island' : isCorner ? 'corner' : 'standard',
    dimensions: isIsland ? '20ft × 20ft (400 sq ft)' : isCorner ? '15ft × 15ft (225 sq ft)' : '10ft × 10ft (100 sq ft)',
    power: isIsland ? '100A 3-Phase + Dedicated Fiber' : '30A 120V + Dual GigE Drops',
    price: isIsland ? 12500 : isCorner ? 6800 : 4200,
    status: isBooked ? 'booked' : isHeld ? 'held' : 'available',
    heldBy: isHeld ? 'usr_demo_marcus' : null,
    heldCompanyName: isHeld ? 'NVIDIA Robotics Labs' : null,
    holdExpiresAt: isHeld ? new Date(Date.now() + 480 * 1000) : null,
    bookedCompany: isBooked ? (num === 3 ? 'Unitree Robotics' : num === 7 ? 'Figure AI' : 'Tesla Optimus Rig') : null,
  };
});

// Helper to sweep expired mutex holds
const sweepExpiredHolds = (boothsList) => {
  const now = new Date();
  return boothsList.map((b) => {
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

// @desc    Get all booths for an expo and hall (with live mutex hold check)
// @route   GET /api/booths
// @access  Public
export const getBooths = async (req, res, next) => {
  try {
    const { expoId, hall } = req.query;
    let query = {};
    if (expoId) query.expoId = expoId;
    if (hall) query.hall = hall;

    let booths = [];
    try {
      // Find all and sweep expired holds in database
      const now = new Date();
      await Booth.updateMany(
        { status: 'held', holdExpiresAt: { $lt: now } },
        { status: 'available', heldBy: null, heldCompanyName: null, holdExpiresAt: null }
      );
      booths = await Booth.find(query).sort({ boothNumber: 1 });
    } catch {}

    if (!booths || booths.length === 0) {
      IN_MEMORY_BOOTHS = sweepExpiredHolds(IN_MEMORY_BOOTHS);
      booths = IN_MEMORY_BOOTHS;
    }

    res.status(200).json({
      success: true,
      count: booths.length,
      data: booths,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Hold a booth with 10-minute Distributed Mutex Lock
// @route   POST /api/booths/:id/hold
// @access  Private (or Session-held)
export const holdBooth = async (req, res, next) => {
  try {
    const boothId = req.params.id;
    const holdDurationMinutes = parseInt(process.env.MUTEX_HOLD_MINUTES || '10', 10);
    const holdExpiresAt = new Date(Date.now() + holdDurationMinutes * 60 * 1000);
    const userId = req.user?._id || 'session_' + Date.now();
    const companyName = req.body.company || req.user?.company || 'Prospective Exhibitor';

    let booth = null;
    try {
      booth = await Booth.findById(boothId);
      if (booth) {
        // Check if booth is already booked
        if (booth.status === 'booked') {
          return res.status(409).json({
            success: false,
            message: `Booth ${booth.boothNumber} is already confirmed and booked.`,
          });
        }
        // Check if held by someone else and not expired
        if (
          booth.status === 'held' &&
          booth.holdExpiresAt &&
          new Date(booth.holdExpiresAt) > new Date() &&
          String(booth.heldBy) !== String(userId)
        ) {
          const remSecs = Math.round((new Date(booth.holdExpiresAt) - new Date()) / 1000);
          return res.status(409).json({
            success: false,
            message: `Booth ${booth.boothNumber} is currently held by another exhibitor. Mutex expires in ${remSecs}s.`,
          });
        }

        // Apply mutex hold
        booth.status = 'held';
        booth.heldBy = userId;
        booth.heldCompanyName = companyName;
        booth.holdExpiresAt = holdExpiresAt;
        await booth.save();
      }
    } catch {}

    // Fallback in-memory
    if (!booth) {
      const idx = IN_MEMORY_BOOTHS.findIndex((b) => b._id === boothId || b.boothNumber === boothId);
      if (idx !== -1) {
        const b = IN_MEMORY_BOOTHS[idx];
        if (b.status === 'booked') {
          return res.status(409).json({ success: false, message: 'Booth already booked.' });
        }
        IN_MEMORY_BOOTHS[idx] = {
          ...b,
          status: 'held',
          heldBy: userId,
          heldCompanyName: companyName,
          holdExpiresAt,
        };
        booth = IN_MEMORY_BOOTHS[idx];
      }
    }

    // Broadcast Socket.io event if server attached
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
      message: `Mutex hold acquired for Booth ${booth?.boothNumber || boothId}. You have ${holdDurationMinutes} minutes to checkout.`,
      data: booth,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Confirm Booth Reservation / Booking
// @route   POST /api/booths/:id/reserve
// @access  Private
export const reserveBooth = async (req, res, next) => {
  try {
    const boothId = req.params.id;
    const { companyName, contactEmail, riggingNotes } = req.body;
    const userId = req.user?._id;

    let booth = null;
    try {
      booth = await Booth.findById(boothId);
      if (booth) {
        booth.status = 'booked';
        booth.bookedBy = userId;
        booth.bookedCompany = companyName || req.user?.company || 'Verified Exhibitor';
        booth.heldBy = null;
        booth.holdExpiresAt = null;
        await booth.save();

        // Decrement available booths count on expo
        await Expo.findByIdAndUpdate(booth.expoId, { $inc: { availableBooths: -1 } });
      }
    } catch {}

    // In-memory fallback
    if (!booth) {
      const idx = IN_MEMORY_BOOTHS.findIndex((b) => b._id === boothId || b.boothNumber === boothId);
      if (idx !== -1) {
        IN_MEMORY_BOOTHS[idx] = {
          ...IN_MEMORY_BOOTHS[idx],
          status: 'booked',
          bookedCompany: companyName || 'Verified Exhibitor',
          heldBy: null,
          holdExpiresAt: null,
        };
        booth = IN_MEMORY_BOOTHS[idx];
      }
    }

    // Broadcast Socket.io event
    if (req.app.get('io')) {
      req.app.get('io').emit('booth_booked', {
        boothId: booth._id,
        boothNumber: booth.boothNumber,
        companyName: booth.bookedCompany,
      });
    }

    res.status(200).json({
      success: true,
      message: `Booth ${booth?.boothNumber || boothId} successfully confirmed and booked!`,
      data: booth,
    });
  } catch (err) {
    next(err);
  }
};
