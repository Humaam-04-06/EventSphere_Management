import mongoose from 'mongoose';

const exhibitorSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, default: null },
    expoId: { type: String, default: 'expo-robotics-2026' },
    expoTitle: { type: String, default: 'World Robotics & Autonomous Systems Expo 2026' },
    company: { type: String, required: true, trim: true },
    contact: { type: String, default: '' },
    email: { type: String, default: '' },
    category: { type: String, default: 'Robotics & AI' },
    tier: { type: String, default: 'Gold Pavilion' },
    pavilionId: { type: String, default: 'pav-sv' },
    pavilionName: { type: String, default: 'Silicon Valley AI Vanguard' },
    hall: { type: String, default: 'Hall A (Robotics)' },
    booth: { type: String, default: 'Pending Allocation' },
    floorPlanId: { type: String, default: 'TBD' },
    power: { type: String, default: '30A Standard' },
    amount: { type: String, default: '$4,200' },
    depositPaid: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['pending', 'approved', 'flagged', 'rejected'],
      default: 'pending',
    },
    city: { type: String, default: 'San Francisco, CA' },
    country: { type: String, default: 'United States' },
    description: { type: String, default: '' },
    tagline: { type: String, default: '' },
    products: [{ type: String }],
    certifications: [{ type: String }],
    demoSlot: { type: String, default: 'TBD Daily' },
    specSheetFile: { type: String, default: 'Exhibitor-Spec-Sheet.pdf' },
    website: { type: String, default: '', trim: true },
    leadStatus: { type: String, default: 'Instant 1-Tap NFC Lead Retrieval Active' },
    accent: { type: String, default: '#c86142' },
    logoText: { type: String, default: 'EX' },
    rejectionReason: { type: String, default: '', trim: true },
    reviewedAt: { type: Date, default: null },
    reviewedBy: { type: String, default: '', trim: true },
    documents: [
      {
        name: String,
        status: { type: String, default: 'pending' },
        updated: { type: String, default: 'Awaiting Upload' },
      },
    ],
    staff: [
      {
        name: String,
        role: String,
        badgeId: String,
        status: { type: String, default: 'Active' },
      },
    ],
    submittedAt: { type: String, default: 'Just Now' },
  },
  { timestamps: true }
);

exhibitorSchema.index({ status: 1, createdAt: 1 });
exhibitorSchema.index({ userId: 1 });
exhibitorSchema.index({ email: 1 });
exhibitorSchema.index({ company: 1 });

export default mongoose.models.Exhibitor || mongoose.model('Exhibitor', exhibitorSchema);
