import Ticket from '../models/Ticket.js';
import { isDBConnected } from '../config/db.js';
import { pickAllowedFields } from '../config/security.js';
import { TICKET_TRANSITIONS, validateStateTransition } from '../config/stateMachines.js';
import { memoryStore } from '../store/memoryStore.js';

const TICKET_CREATE_FIELDS = ['target', 'category', 'rating', 'subject', 'priority'];
const TICKET_UPDATE_FIELDS = ['status', 'reply', 'priority'];

const canViewTicket = (t, user) => {
  if (!t || !user) return false;
  if (user.role === 'admin') return true;
  if (t.userId && user._id && String(t.userId) === String(user._id)) return true;
  if (t.senderEmail && user.email && t.senderEmail.toLowerCase() === user.email.toLowerCase()) return true;
  if (user.company) {
    const companyLower = user.company.toLowerCase();
    const targetLower = (t.target || '').toLowerCase();
    const senderLower = (t.sender || '').toLowerCase();
    if (
      targetLower === companyLower ||
      targetLower === `neighbor • ${companyLower}` ||
      senderLower.startsWith(companyLower)
    ) {
      return true;
    }
  }
  return false;
};

// @desc    Get support tickets, feedback, and collaboration inquiries (strictly scoped)
// @route   GET /api/tickets
// @access  Private
export const getTickets = async (req, res, next) => {
  try {
    let allTickets = [];
    if (isDBConnected()) {
      allTickets = await Ticket.find().sort({ createdAt: -1 });
    } else {
      allTickets = memoryStore.tickets;
    }

    const filtered = allTickets.filter((t) => canViewTicket(t, req.user));
    res.status(200).json({ success: true, count: filtered.length, data: filtered });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a feedback submission, support ticket, or neighbor chat message
// @route   POST /api/tickets
// @access  Private
export const createTicket = async (req, res, next) => {
  try {
    const safeFields = pickAllowedFields(req.body, TICKET_CREATE_FIELDS);
    if (!safeFields.subject) {
      return res.status(400).json({ success: false, message: 'Message or subject is required.' });
    }

    const rawRating = safeFields.rating;
    const rating =
      rawRating !== undefined && rawRating !== null
        ? Math.min(5, Math.max(1, Number(rawRating) || 5))
        : null;

    const payload = {
      userId: req.user._id,
      senderEmail: req.user.email || '',
      sender: req.user.company ? `${req.user.name} (${req.user.company})` : req.user.name,
      target: safeFields.target || 'Organizer Command',
      category: safeFields.category || 'Operations Support',
      rating,
      subject: safeFields.subject,
      reply: '',
      priority: ['low', 'medium', 'high'].includes(safeFields.priority) ? safeFields.priority : 'medium',
      time: 'Just Now',
      status: 'open',
    };

    let created;
    if (isDBConnected()) {
      created = await Ticket.create(payload);
    } else {
      created = { _id: `tkt_${Date.now()}`, ...payload, createdAt: new Date() };
      memoryStore.tickets.unshift(created);
    }

    if (req.app.get('io')) {
      req.app.get('io').emit('ticket_created', created);
    }

    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
};

// @desc    Resolve or reply to a ticket
// @route   PATCH /api/tickets/:id
// @access  Private/Admin
export const updateTicket = async (req, res, next) => {
  try {
    const id = req.params.id;
    const safePatch = pickAllowedFields(req.body, TICKET_UPDATE_FIELDS);
    let updated = null;

    if (isDBConnected()) {
      const existing = await Ticket.findById(id).catch(() => null);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Ticket not found.' });
      }
      if (!safePatch.status && safePatch.reply && ['open', 'sent'].includes(existing.status)) {
        safePatch.status = 'answered';
      }
      if (safePatch.status !== undefined) {
        const check = validateStateTransition(TICKET_TRANSITIONS, existing.status, safePatch.status, 'Ticket');
        if (!check.valid) {
          return res.status(check.statusCode).json({ success: false, message: check.message });
        }
      }
      updated = await Ticket.findByIdAndUpdate(id, safePatch, { new: true, runValidators: true });
    } else {
      const idx = memoryStore.tickets.findIndex((t) => t._id === id);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Ticket not found.' });
      }
      const existing = memoryStore.tickets[idx];
      if (!safePatch.status && safePatch.reply && ['open', 'sent'].includes(existing.status)) {
        safePatch.status = 'answered';
      }
      if (safePatch.status !== undefined) {
        const check = validateStateTransition(TICKET_TRANSITIONS, existing.status, safePatch.status, 'Ticket');
        if (!check.valid) {
          return res.status(check.statusCode).json({ success: false, message: check.message });
        }
      }
      memoryStore.tickets[idx] = { ...existing, ...safePatch };
      updated = memoryStore.tickets[idx];
    }

    if (req.app.get('io')) {
      req.app.get('io').emit('ticket_updated', updated);
    }
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};
