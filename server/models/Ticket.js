import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, default: null },
    senderEmail: { type: String, default: '' },
    sender: { type: String, required: true, trim: true },
    target: { type: String, default: 'Organizer Command' },
    category: { type: String, default: 'Operations Support' },
    rating: { type: Number, min: 1, max: 5, default: null },
    subject: { type: String, required: true },
    reply: { type: String, default: '' },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    time: { type: String, default: 'Just Now' },
    status: {
      type: String,
      enum: ['open', 'resolved', 'answered', 'sent'],
      default: 'open',
    },
  },
  { timestamps: true }
);

ticketSchema.index({ userId: 1, createdAt: -1 });
ticketSchema.index({ status: 1, createdAt: -1 });

export default mongoose.models.Ticket || mongoose.model('Ticket', ticketSchema);
