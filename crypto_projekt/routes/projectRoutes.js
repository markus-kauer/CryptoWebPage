const express = require('express');
const router = express.Router();
const { ProjectResearch, CategoryProject, Subcategory, Rating } = require('../models/associations');
const NewestProjects = require('../models/newest_projects');
const { Sequelize } = require('sequelize');

router.get('/', async (req, res) => {
    try {
        const categories = await CategoryProject.findAll({
            include: [
                {
                    model: ProjectResearch,
                    as: 'projects',
                    attributes: ['id', 'name', 'imagePath', 'pdfPath', 'link', 'thumbsUp', 'thumbsDown'],
                    through: { attributes: [] },
                    include: [
                        {
                            model: Subcategory,
                            as: 'subcategories',
                            attributes: ['id', 'name'],
                        }
                    ],
                },
            ],
            attributes: ['id', 'name'],
        });

        // 🔹 Lade die neuesten Forschungen
        const newestResearches = await NewestProjects.findAll({
            limit: 4,
            order: [['createdAt', 'DESC']],
            attributes: ['id', 'name', 'description', 'imagePath', 'pdfPath', 'link'],
        });

        // 🔹 Hole die Ratings für jedes Projekt
        const projectIds = categories.flatMap(category => category.projects.map(project => project.id));

        const ratings = await Rating.findAll({
            where: {
                entityId: projectIds,
                type: 'project'
            },
            attributes: ['entityId', 'rating', [Sequelize.fn('COUNT', Sequelize.col('rating')), 'count']],
            group: ['entityId', 'rating'],
            raw: true,
        });

        // 🔹 Füge die Ratings den Projekten hinzu
        const ratingMap = {};
        ratings.forEach(r => {
            if (!ratingMap[r.entityId]) {
                ratingMap[r.entityId] = { thumbsUp: 0, thumbsDown: 0 };
            }
            if (r.rating === 'up') {
                ratingMap[r.entityId].thumbsUp = r.count;
            } else {
                ratingMap[r.entityId].thumbsDown = r.count;
            }
        });

        categories.forEach(category => {
            category.projects.forEach(project => {
                const projectRatings = ratingMap[project.id] || { thumbsUp: 0, thumbsDown: 0 };
                project.thumbsUp = projectRatings.thumbsUp;
                project.thumbsDown = projectRatings.thumbsDown;
            });
        });

        // 🔹 Render die Seite mit allen Daten
        res.render('project_research', {
            title: 'Project Researches',
            newestResearches,
            categories,
            currentPage: 'projects',
        });

    } catch (err) {
        console.error('Fehler beim Abrufen der Projekte:', err);
        res.status(500).send('Fehler beim Abrufen der Projekte');
    }
});

module.exports = router;
