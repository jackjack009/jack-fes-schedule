import express from 'express';
import mongoose from 'mongoose';
import Date from '../models/Date.js';
import { requireAuth } from '../middleware/auth.js';
import { syncGoogleSheets } from '../services/sheetSync.js';

const router = express.Router();

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const validateDateFields = ({ name, location, note }, { requireName = true } = {}) => {
    if (requireName || name !== undefined) {
        if (typeof name !== 'string' || !name.trim()) {
            return 'Date name is required';
        }
        if (name.trim().length > 120) {
            return 'Date name must be 120 characters or less';
        }
    }
    if (location !== undefined && (typeof location !== 'string' || location.length > 300)) {
        return 'Invalid location';
    }
    if (note !== undefined && (typeof note !== 'string' || note.length > 1000)) {
        return 'Invalid note';
    }
    return null;
};

// Sync dates and slots from Google Sheets (admin only)
router.post('/sync', requireAuth, async (req, res) => {
    try {
        const result = await syncGoogleSheets();
        if (result.success) {
            res.json({ message: 'Sync completed successfully', ...result });
        } else {
            res.status(500).json({ message: result.message || 'Sync failed', error: result.error });
        }
    } catch (error) {
        console.error('Manual sync route error:', error);
        res.status(500).json({ message: 'Server error during sync', error: error.message });
    }
});

// Get all dates with slots (public)
router.get('/', async (req, res) => {
    try {
        const dates = await Date.find().sort({ order: 1 });
        res.json(dates);
    } catch (error) {
        console.error('Error fetching dates:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Create new date (admin only)
router.post('/', requireAuth, async (req, res) => {
    try {
        const { name, location, note } = req.body;
        const validationError = validateDateFields({ name, location, note }, { requireName: true });
        if (validationError) {
            return res.status(400).json({ message: validationError });
        }

        // Get the highest order number
        const lastDate = await Date.findOne().sort({ order: -1 });
        const order = lastDate ? lastDate.order + 1 : 0;

        // Create new date with slots
        const newDate = new Date({
            name: name.trim(),
            location: (location || '').trim(),
            note: (note || '').trim(),
            order
        });
        newDate.generateSlots();

        await newDate.save();
        res.status(201).json(newDate);
    } catch (error) {
        console.error('Error creating date:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Reorder dates (admin only) - declared before /:id routes
router.put('/reorder/all', requireAuth, async (req, res) => {
    try {
        const { dateIds } = req.body; // Array of date IDs in new order

        if (!Array.isArray(dateIds) || dateIds.length === 0 || !dateIds.every(isValidObjectId)) {
            return res.status(400).json({ message: 'Invalid dateIds array' });
        }

        // Update order for each date
        const updatePromises = dateIds.map((id, index) =>
            Date.findByIdAndUpdate(id, { order: index })
        );

        await Promise.all(updatePromises);

        const dates = await Date.find().sort({ order: 1 });
        res.json(dates);
    } catch (error) {
        console.error('Error reordering dates:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update date name (admin only)
router.put('/:id', requireAuth, async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid date ID' });
        }

        const { name, location, note } = req.body;
        const validationError = validateDateFields({ name, location, note }, { requireName: true });
        if (validationError) {
            return res.status(400).json({ message: validationError });
        }

        const updateData = { name: name.trim() };
        if (location !== undefined) updateData.location = location.trim();
        if (note !== undefined) updateData.note = note.trim();
        const date = await Date.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        );

        if (!date) {
            return res.status(404).json({ message: 'Date not found' });
        }

        res.json(date);
    } catch (error) {
        console.error('Error updating date:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete date (admin only)
router.delete('/:id', requireAuth, async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid date ID' });
        }

        const date = await Date.findByIdAndDelete(req.params.id);

        if (!date) {
            return res.status(404).json({ message: 'Date not found' });
        }

        res.json({ message: 'Date deleted successfully' });
    } catch (error) {
        console.error('Error deleting date:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Toggle slot availability (admin only)
router.put('/:id/slots/:slotId', requireAuth, async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id) || !isValidObjectId(req.params.slotId)) {
            return res.status(400).json({ message: 'Invalid date or slot ID' });
        }

        const date = await Date.findById(req.params.id);

        if (!date) {
            return res.status(404).json({ message: 'Date not found' });
        }

        const slot = date.slots.id(req.params.slotId);
        if (!slot) {
            return res.status(404).json({ message: 'Slot not found' });
        }

        slot.available = !slot.available;
        await date.save();

        res.json(date);
    } catch (error) {
        console.error('Error toggling slot:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Toggle fullSlot flag (admin only)
router.put('/:id/fullslot', requireAuth, async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid date ID' });
        }

        const { message } = req.body;
        if (message !== undefined && (typeof message !== 'string' || message.length > 500)) {
            return res.status(400).json({ message: 'Invalid full slot message' });
        }

        const date = await Date.findById(req.params.id);
        if (!date) {
            return res.status(404).json({ message: 'Date not found' });
        }
        date.fullSlot = !date.fullSlot;
        // Save custom message when turning ON; clear it when turning OFF
        date.fullSlotMessage = date.fullSlot ? ((message || '').trim()) : '';
        await date.save();
        res.json(date);
    } catch (error) {
        console.error('Error toggling fullSlot:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

export default router;
