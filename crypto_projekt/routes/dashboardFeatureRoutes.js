const express = require('express');
const router = express.Router();

// Importiere die Models und Assoziationen
const CryptoEvent = require('../models/crypto_events');
const { CategoryLearning_Learnings, Learnings, CategoryLearning } = require('../models/associations');

const { validate } = require('../middlewares/validate_method');
const { _, doubleCsrfProtection, csrfErrorHandler } = require('../middlewares/security_csrf');

// -------------------------------
// GET: Alle CryptoEvents abrufen
// -------------------------------
router.get('/crypto-events', async (req, res) => {
    try {
        const events = await CryptoEvent.findAll({
            order: [['date', 'ASC']]
        });
        res.status(200).json(events);
    } catch (err) {
        console.error('Fehler beim Abrufen von Events:', err);
        res.status(500).json({ error: 'Fehler beim Abrufen der Events' });
    }
});

// -------------------------------
// GET: Ein CryptoEvent abrufen
// -------------------------------
router.get('/get-crypto-event/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const check = validate('getCryptoEvent', { id });
        if (!check.success) {
            return res.status(400).json({ errors: check.errors });
        }

        const event = await CryptoEvent.findByPk(id);
        res.status(200).json(event);

    } catch (err) {
        console.error('Fehler beim Löschen eines Events:', err);
        res.status(500).json({ error: 'Fehler beim Löschen des Events' });
    }
});
// -------------------------------
// POST: Neues CryptoEvent erstellen
// -------------------------------
router.post('/create-crypto-event', doubleCsrfProtection, csrfErrorHandler, async (req, res) => {
    const { name, date, description, url } = req.body;

    const check = validate('createCryptoEvent', { name, date, description, url });
    if (!check.success) {
        return res.status(400).json({ errors: check.errors });
    }

    try {
        const newEvent = await CryptoEvent.create({ name, date, description, url });
        res.status(201).json(newEvent);
    } catch (err) {
        console.error('Fehler beim Erstellen eines Events:', err);
        res.status(500).json({ error: 'Fehler beim Erstellen des Events' });
    }
});

// -------------------------------
// PUT: Ein CryptoEvent aktualisieren
// -------------------------------
router.put('/edit-crypto-event/:id', async (req, res) => {
    const { id } = req.params;
    const { date, name, description, url } = req.body;

    const check = validate('editCryptoEvent', { id, date, name, description, url });
    if (!check.success) {
        return res.status(400).json({ errors: check.errors });
    }

    try {
        const event = await CryptoEvent.findByPk(id);
        if (!event) {
            return res.status(404).json({ error: 'Event nicht gefunden' });
        }

        await event.update({ date, name, description, url });
        res.status(200).json(event);
    } catch (err) {
        console.error('Fehler beim Aktualisieren eines Events:', err);
        res.status(500).json({ error: 'Fehler beim Aktualisieren des Events' });
    }
});

// -------------------------------
// DELETE: Ein CryptoEvent löschen
// -------------------------------
router.delete('/delete-crypto-event/:id', doubleCsrfProtection, csrfErrorHandler, async (req, res) => {
    const { id } = req.params;

    const check = validate('deleteCryptoEvent', { id });
    if (!check.success) {
        return res.status(400).json({ errors: check.errors });
    }

    try {
        const event = await CryptoEvent.findByPk(id);
        if (!event) {
            return res.status(404).json({ error: 'Event nicht gefunden' });
        }

        await event.destroy();
        res.status(200).json({ message: 'Event erfolgreich gelöscht' });
    } catch (err) {
        console.error('Fehler beim Löschen eines Events:', err);
        res.status(500).json({ error: 'Fehler beim Löschen des Events' });
    }
});

// Crypto Events

router.get('/get-category-learning-mappings', async (req, res) => {
    try {
        const mappings = await CategoryLearning_Learnings.findAll({
            include: [
                {
                    model: CategoryLearning,
                    as: 'categoryLearning',
                    attributes: ['id', 'name'],
                },
                {
                    model: Learnings,
                    as: 'learning',
                    attributes: ['id', 'name'],
                },
            ],
            order: [['orderIndex', 'ASC']],
        });

        res.json(mappings);
    } catch (error) {
        console.error('Error fetching mappings:', error);
        res.status(500).json({ message: 'Failed to fetch mappings' });
    }
});

router.put('/update-category-learning-order', doubleCsrfProtection, csrfErrorHandler, async (req, res) => {
    try {
        const { updatedOrder } = req.body;

        const check = validate('updateOrder', { updatedOrder });
        if (!check.success) {
            return res.status(400).json({ errors: check.errors });
        }

        for (const { categoryLearningId, learningId, orderIndex } of updatedOrder) {
            if (!categoryLearningId || !learningId) continue;

            await CategoryLearning_Learnings.update(
                { orderIndex },
                {
                    where: { categoryLearningId, learningId },
                }
            );
        }

        res.json({ message: 'Order updated successfully!' });
    } catch (error) {
        console.error('Error updating order:', error);
        res.status(500).json({ message: 'Failed to update order' });
    }
});

router.put('/update-category-order', doubleCsrfProtection, csrfErrorHandler, async (req, res) => {
    try {
        const { updatedOrder } = req.body;

        const check = validate('updateOrder', { updatedOrder });
        if (!check.success) {
            return res.status(400).json({ errors: check.errors });
        }

        if (!Array.isArray(updatedOrder) || updatedOrder.length === 0) {
            return res.status(400).json({ message: "Invalid data structure." });
        }

        for (const entry of updatedOrder) {
            const categoryId = entry.categoryLearningId || entry.categoryId;
            const { orderIndex } = entry;

            await CategoryLearning.update(
                { orderIndex },
                { where: { id: categoryId } }
            );
        }

        res.json({ message: 'Category order updated successfully!' });

    } catch (error) {
        res.status(500).json({ message: 'Failed to update category order.' });
    }
});

module.exports = router;

