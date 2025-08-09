const express = require('express');
const router = express.Router();
const Rating = require('../models/rating');
const ProjectResearch = require('../models/project_research');
const Learnings = require('../models/learnings');
const Visitor = require('../models/visitor');

const sequelize = require('../config/database');

router.post('/rate', async (req, res) => {
    let { visitor_id, entityId, type, rating } = req.body;

    if (!visitor_id || visitor_id === 'unknown') {
        visitor_id = req.cookies.visitor_id;
    }

    if (!visitor_id || !entityId || !['up', 'down'].includes(rating) || !['project', 'learning'].includes(type)) {
        return res.status(400).json({ error: 'Invalid request' });
    }

    try {
        const entityModel = type === 'project' ? ProjectResearch : Learnings;

        const existingVote = await Rating.findOne({ where: { visitor_id, entityId, type } });

        if (existingVote) {
            if (existingVote.rating === rating) {
                await existingVote.destroy();
                await entityModel.decrement(rating === 'up' ? 'thumbsUp' : 'thumbsDown', { where: { id: entityId } });

                const entity = await entityModel.findByPk(entityId, { attributes: ['thumbsUp', 'thumbsDown'] });

                return res.json({ success: true, message: 'Vote removed', thumbsUp: entity.thumbsUp, thumbsDown: entity.thumbsDown });
            }

            await existingVote.update({ rating });

            await entityModel.increment(rating === 'up' ? 'thumbsUp' : 'thumbsDown', { where: { id: entityId } });
            await entityModel.decrement(rating === 'up' ? 'thumbsDown' : 'thumbsUp', { where: { id: entityId } });

            const entity = await entityModel.findByPk(entityId, { attributes: ['thumbsUp', 'thumbsDown'] });

            return res.json({ success: true, message: 'Vote updated', thumbsUp: entity.thumbsUp, thumbsDown: entity.thumbsDown });
        }

        await Rating.create({ visitor_id, entityId, type, rating });
        await entityModel.increment(rating === 'up' ? 'thumbsUp' : 'thumbsDown', { where: { id: entityId } });

        const entity = await entityModel.findByPk(entityId, { attributes: ['thumbsUp', 'thumbsDown'] });

        res.json({ success: true, message: 'Vote recorded', thumbsUp: entity.thumbsUp, thumbsDown: entity.thumbsDown });

    } catch (error) {
        console.error("Fehler beim Rating:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

router.get('/ratings/:entityId/:type', async (req, res) => {
    const { entityId, type } = req.params;

    try {
        const entity = type === 'project'
            ? await ProjectResearch.findByPk(entityId, { attributes: ['thumbsUp', 'thumbsDown'] })
            : await Learnings.findByPk(entityId, { attributes: ['thumbsUp', 'thumbsDown'] });

        if (!entity) {
            return res.status(404).json({ error: 'Entity not found' });
        }

        res.json({ thumbsUp: entity.thumbsUp, thumbsDown: entity.thumbsDown });

    } catch (error) {
        console.error("Fehler beim Abrufen der Ratings:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// -------------------------------
// Visitor Count
// -------------------------------
router.get('/visitors/topsecretvisitorcountkey', async (req, res) => {
    try {

        const count = await Visitor.count();

        res.json({ visitors: count });
    } catch (error) {
        console.error("Fehler beim Abrufen der Besucheranzahl:", error);
        res.status(500).json({ error: "Fehler beim Abrufen der Besucheranzahl" });
    }
});


module.exports = router;
