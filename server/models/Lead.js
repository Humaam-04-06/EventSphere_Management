import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
    exhibitorId: {
      type: mongoose.Schema.Types.Mixed,
      default: 'exhibitor_nvidia',
    },
    exhibitorCompany: {
      type: String,
      default: 'NVIDIA Robotics Labs',
    },
    attendeeId: {
      type: mongoose.Schema.Types.Mixed,
      default: 'attendee_sample',
    },
    name: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      default: '',
    },
    company: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      default: '',
    },
    badgeId: {
      type: String,
      default: '',
    },
    score: {
      type: String,
      enum: ['Hot', 'Warm', 'Cold'],
      default: 'Hot',
    },
    expoId: {
      type: mongoose.Schema.Types.Mixed,
      default: 'expo-robotics-2026',
    },
    notes: {
      type: String,
      default: '',
    },
    scannedAt: {
      type: String,
      default: 'Just Now',
    },
    capturedMethod: {
      type: String,
      enum: ['nfc_tap', 'qr_scan', 'manual'],
      default: 'nfc_tap',
    },
  },
  { timestamps: true }
);

leadSchema.index({ exhibitorId: 1, createdAt: -1 });
leadSchema.index({ exhibitorCompany: 1, createdAt: -1 });
leadSchema.index({ score: 1 });

export default mongoose.models.Lead || mongoose.model('Lead', leadSchema);
