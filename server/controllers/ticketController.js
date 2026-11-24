import Ticket from '../models/Ticket.js';
import { isDBConnected } from '../config/db.js';
import { memoryStore } from '../store/memoryStore.js';

// @desc    Get support tickets, feedback, and collaboration inquiries
// @route   GET /api/tickets
// @access  Public
export const getTickets = async (req, res, next) => {
  try {
    if (isDBConnected()) {
      const tickets = await Ticket.find().sort({ createdAt: -1 });
      return res.status(200).json({ success: true, count: tickets.length, data: tickets });
    }
    res.status(200).json({ success: true, count: memoryStore.tickets.length, data: memoryStore.tickets });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a feedback submission, support ticket, or neighbor chat message
// @route   POST /api/tickets
// @access  Public
export const createTicket = async (req, res, next) => {
  try {
    const { sender, target, category, rating, subject, reply, priority, status } = req.body;
    if (!subject) {
      return res.status(400).json({ success: false, message: 'Message or subject is required.' });
    }

    const payload = {
      sender: sender || req.user?.name || 'EventSphere User',
      target: target || 'Organizer Command',
      category: category || 'Operations Support',
      rating: rating ?? null,
      subject,
      reply: reply || '',
      priority: priority || 'medium',
      time: 'Just Now',
      status: status || 'open',
    };

    let created;
    if (isDBConnected()) {
      created = await Ticket.create(payload);
    } else {
      created = { _id: `tkt_${Date.now()}`, ...payload, createdAt: new Date() };
      memoryStore.tickets.unshift(created);
    }

    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
};

// @desc    Resolve or reply to a ticket
// @route   PATCH /api/tickets/:id
// @access  Public
export const updateTicket = async (req, res, next) => {
  try {
    const id = req.params.id;
    let updated = null;

    if (isDBConnected()) {
      updated = await Ticket.findByIdAndUpdate(id, req.body, { new: true });
    } else {
      const idx = memoryStore.tickets.findIndex((t) => t._id === id);
      if (idx !== -1) {
        memoryStore.tickets[idx] = { ...memoryStore.tickets[idx], ...req.body };
        updated = memoryStore.tickets[idx];
      }
    }

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};
