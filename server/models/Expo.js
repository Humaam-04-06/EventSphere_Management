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
      sparse: true,
      lowercase: true,
    },
    theme: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: 'Enterprise conference and physical AI exposition.',
    },
    industry: {
      type: String,
      required: true,
      default: 'Robotics & AI',
    },
    venue: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      required: true,
    },
    date: {
      type: String,
      default: '',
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
    allocatedBooths: {
      type: Number,
      default: 0,
    },
    attendees: {
      type: String,
      default: '15,000+',
    },
    badgeType: {
      type: String,
      default: 'Enterprise Tier',
    },
    accentColor: {
      type: String,
      default: '#c86142',
    },
    bannerImage: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['upcoming', 'active', 'planning', 'live', 'completed'],
      default: 'upcoming',
    },
    createdBy: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Expo || mongoose.model('Expo', expoSchema);
