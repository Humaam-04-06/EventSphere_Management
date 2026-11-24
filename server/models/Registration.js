import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    expoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: true,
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

registrationSchema.index({ userId: 1, expoId: 1 }, { unique: true });

export default mongoose.models.Registration || mongoose.model('Registration', registrationSchema);
