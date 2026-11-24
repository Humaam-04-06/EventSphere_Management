import mongoose from 'mongoose';

const scheduleSchema = new mongoose.Schema(
  {
    expoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: true,
    },
    day: {
      type: String,
      required: true, // e.g. "Day 1 (Oct 14)"
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    stage: {
      type: String,
      required: true, // e.g. "Grand Arena Stage (Hall A)"
    },
    track: {
      type: String,
      required: true, // e.g. "Keynote", "Robotics", "AI Infrastructure"
    },
    title: {
      type: String,
      required: true,
    },
    description: {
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
    registeredAttendees: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.Schedule || mongoose.model('Schedule', scheduleSchema);
