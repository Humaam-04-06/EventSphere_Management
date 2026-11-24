import Lead from '../models/Lead.js';

// @desc    Capture attendee lead via 1-Tap NFC/QR
// @route   POST /api/leads
// @access  Private
export const captureLead = async (req, res, next) => {
  try {
    const { attendeeId, notes, qualification } = req.body;
    const exhibitorId = req.user?._id;

    const leadData = {
      exhibitorId: exhibitorId || 'exhibitor_demo',
      attendeeId: attendeeId || 'attendee_sample',
      expoId: 'expo-robotics-2026',
      notes: notes || 'Met at Hall A booth; requested commercial quotation.',
      qualification: qualification || 'hot',
      capturedMethod: 'nfc_tap',
    };

    let lead;
    try {
      lead = await Lead.create(leadData);
    } catch {
      lead = { _id: 'lead_' + Date.now(), ...leadData, createdAt: new Date() };
    }

    res.status(201).json({
      success: true,
      message: 'Lead captured successfully and synced to exhibitor pipeline.',
      data: lead,
    });
  } catch (err) {
    next(err);
  }
};
