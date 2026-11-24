import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
    exhibitorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    attendeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    expoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: true,
    },
    notes: {
      type: String,
      default: '',
    },
    qualification: {
      type: String,
      enum: ['hot', 'warm', 'cold'],
      default: 'warm',
    },
    capturedMethod: {
      type: String,
      enum: ['nfc_tap', 'qr_scan', 'manual'],
      default: 'nfc_tap',
    },
  },
  { timestamps: true }
);

export default mongoose.models.Lead || mongoose.model('Lead', leadSchema);
