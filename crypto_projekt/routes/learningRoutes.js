const express = require('express');
const router = express.Router();
const LearningCategory = require('../models/category_learn');
const Learnings = require('../models/learnings');

router.get('/', async (req, res) => {
    try {
        const categories = await LearningCategory.findAll({
            include: {
                model: Learnings,
                as: 'learnings',
                through: {
                    attributes: ['orderIndex'],
                },
            },
            order: [['orderIndex', 'ASC']],
        });

        categories.forEach((category) => {
            if (category.learnings && Array.isArray(category.learnings)) {
                category.learnings.sort(
                    (a, b) =>
                        (a.CategoryLearning_Learnings?.orderIndex || 0) -
                        (b.CategoryLearning_Learnings?.orderIndex || 0)
                );
            }
        });

        const academy_image = '/images/mix/index_academy.png';

        res.render('learning_academy', {
            title: 'Learning Academy',
            categories,
            academy_image,
            currentPage: 'learning',
        });
    } catch (err) {
        console.error('Fehler beim Abrufen der Daten:', err);
        res.status(500).render('error', {
            message: 'Fehler beim Laden der Seite.',
            error: err,
        });
    }
});

module.exports = router;
