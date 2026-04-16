const express = require('express');
const router = express.Router();
const Item = require('../models/Item');

// ─── CREATE — POST /api/items ─────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { title, description, category, priority, status, dueDate } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }

    const newItem = new Item({ title, description, category, priority, status, dueDate });
    const savedItem = await newItem.save();

    res.status(201).json({ success: true, message: 'Item created successfully', data: savedItem });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// ─── READ ALL — GET /api/items ────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { category, priority, status, sortBy = 'createdAt', order = 'desc' } = req.query;

    const filter = {};
    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (status) filter.status = status;

    const sortOrder = order === 'asc' ? 1 : -1;
    const items = await Item.find(filter).sort({ [sortBy]: sortOrder });

    res.json({ success: true, count: items.length, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// ─── READ ONE — GET /api/items/:id ───────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }
    res.json({ success: true, data: item });
  } catch (err) {
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ success: false, message: 'Invalid item ID' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// ─── UPDATE — PUT /api/items/:id ─────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const { title, description, category, priority, status, dueDate } = req.body;

    if (title !== undefined && title.trim() === '') {
      return res.status(400).json({ success: false, message: 'Title cannot be empty' });
    }

    const updatedItem = await Item.findByIdAndUpdate(
      req.params.id,
      { title, description, category, priority, status, dueDate },
      { new: true, runValidators: true }
    );

    if (!updatedItem) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    res.json({ success: true, message: 'Item updated successfully', data: updatedItem });
  } catch (err) {
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ success: false, message: 'Invalid item ID' });
    }
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// ─── DELETE — DELETE /api/items/:id ──────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const deletedItem = await Item.findByIdAndDelete(req.params.id);
    if (!deletedItem) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }
    res.json({ success: true, message: 'Item deleted successfully', data: deletedItem });
  } catch (err) {
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ success: false, message: 'Invalid item ID' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

module.exports = router;
