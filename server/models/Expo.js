import mongoose from 'mongoose';

const expoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an expo title'],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide expo description'],
    },
    industry: {
      type: String,
      required: true,
      enum: [
        'Robotics & AI',
        'Artificial Intelligence',
        'Healthcare & BioTech',
        'Automotive & EV',
        'Cybersecurity',
        'Energy & Climate',
        'Other',
      ],
    },
    venue: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    halls: [
      {
        type: String,
      },
    ],
    totalBooths: {
      type: Number,
      default: 48,
    },
    availableBooths: {
      type: Number,
      default: 48,
    },
    bannerImage: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['upcoming', 'live', 'completed'],
      default: 'upcoming',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

export default mongoose.models.Expo || mongoose.model('Expo', expoSchema);
