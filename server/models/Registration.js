import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    fullName: {
      type: String,
      default: '',
    },
    organization: {
      type: String,
      default: '',
    },
    email: {
      type: String,
      default: '',
    },
    expoId: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      default: 'expo-robotics-2026',
    },
    passType: {
      type: String,
      enum: ['vip', 'exhibitor', 'speaker', 'general'],
      default: 'general',
    },
    passTierName: {
      type: String,
      default: 'General Trade Pass',
    },
    dynamicQrSeed: {
      type: String,
      default: () => '0x' + Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase(),
    },
    nfcTagId: {
      type: String,
      default: () => 'NFC-' + Math.floor(Math.random() * 9000000 + 1000000),
    },
    clearanceZones: [
      {
        type: String,
      },
    ],
    checkInStatus: {
      type: Boolean,
      default: false,
    },
    checkInTime: {
      type: Date,
      default: null,
    },
    gateUsed: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

registrationSchema.index({ userId: 1, createdAt: -1 });
registrationSchema.index({ email: 1, createdAt: -1 });

export default mongoose.models.Registration || mongoose.model('Registration', registrationSchema);
