import mongoose from 'mongoose';

const boothSchema = new mongoose.Schema(
  {
    expoId: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      default: 'expo-robotics-2026',
    },
    hall: {
      type: String,
      required: true,
      default: 'Hall A (Robotics)',
    },
    boothNumber: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['standard', 'corner', 'island'],
      default: 'standard',
    },
    dimensions: {
      type: String,
      default: '10ft × 10ft (100 sq ft)',
    },
    price: {
      type: Number,
      required: true,
      default: 4200,
    },
    power: {
      type: String,
      default: '30A 120V + Dual GigE Drops',
    },
    status: {
      type: String,
      enum: ['available', 'held', 'booked'],
      default: 'available',
    },
    heldBy: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    heldCompanyName: {
      type: String,
      default: null,
    },
    holdExpiresAt: {
      type: Date,
      default: null,
    },
    bookedBy: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    bookedCompany: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

// Index for high-concurrency mutex query lookups across halls
boothSchema.index({ expoId: 1, hall: 1, boothNumber: 1 }, { unique: true });

export default mongoose.models.Booth || mongoose.model('Booth', boothSchema);
