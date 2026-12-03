import mongoose from 'mongoose';

const meetingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, default: null },
    exhibitorName: { type: String, required: true, trim: true },
    booth: { type: String, default: 'Booth TBD' },
    attendeeName: { type: String, required: true, trim: true },
    company: { type: String, default: '' },
    email: { type: String, default: '' },
    host: { type: String, default: 'Exhibitor Team' },
    time: { type: String, required: true },
    topic: { type: String, required: true },
    budget: { type: String, default: '' },
    timeline: { type: String, default: '' },
    type: {
      type: String,
      enum: ['meeting', 'rfp', 'inquiry'],
      default: 'meeting',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'requested', 'cancelled'],
      default: 'requested',
    },
  },
  { timestamps: true }
);

meetingSchema.index({ userId: 1, createdAt: -1 });
meetingSchema.index({ exhibitorName: 1, createdAt: -1 });

export default mongoose.models.Meeting || mongoose.model('Meeting', meetingSchema);
