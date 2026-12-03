import mongoose from 'mongoose';

const scheduleSchema = new mongoose.Schema(
  {
    expoId: {
      type: mongoose.Schema.Types.Mixed,
      default: 'expo-robotics-2026',
    },
    day: {
      type: String,
      required: true,
    },
    startTime: {
      type: String,
      default: '09:00 AM',
    },
    endTime: {
      type: String,
      default: '10:00 AM',
    },
    time: {
      type: String,
      default: '',
    },
    stage: {
      type: String,
      required: true,
    },
    format: {
      type: String,
      default: 'Keynote',
    },
    track: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      default: '',
    },
    speaker: {
      name: { type: String, required: true },
      role: { type: String, default: '' },
      company: { type: String, default: '' },
      avatar: { type: String, default: '' },
    },
    capacity: {
      type: Number,
      default: 500,
    },
    registeredCount: {
      type: Number,
      default: 0,
    },
    tags: [{ type: String }],
    registeredAttendees: [
      {
        type: mongoose.Schema.Types.Mixed,
      },
    ],
    mutedReminderAttendees: [
      {
        type: String,
      },
    ],
  },
  { timestamps: true }
);

scheduleSchema.index({ day: 1, startTime: 1 });
scheduleSchema.index({ track: 1 });

export default mongoose.models.Schedule || mongoose.model('Schedule', scheduleSchema);
