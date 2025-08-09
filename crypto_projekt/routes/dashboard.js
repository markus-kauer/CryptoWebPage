const express = require('express');
const router = express.Router();
const { upload } = require('../middlewares/upload');
const fs = require('fs');
const path = require('path');

// Importiere die Models und Assoziationen
const { CategoryLearning_Learnings, CategoryLearning, Learnings, ProjectResearch, CategoryProject, Subcategory, sequelize } = require('../models/associations');
const NewestProjects = require('../models/newest_projects');
const { validate } = require('../middlewares/validate_method');
const { generateToken, doubleCsrfProtection, csrfErrorHandler } = require('../middlewares/security_csrf');

// Route: Dashboard Grundlayout
router.get('/', async (req, res) => {
    try {
        const csrfToken = generateToken(req, res);
        res.cookie('XSRF-TOKEN', csrfToken);
        res.render('dashboard', { title: 'Dashboard', currentPage: 'dashboard', });
    } catch (err) {
        console.error('Fehler beim Rendern des Dashboards:', err);
        res.status(500).json({ error: 'Fehler beim Rendern des Dashboards' });
    }
});

// API: Projekte abrufen
router.get('/get-projects', async (req, res) => {
    try {
        const projects = await ProjectResearch.findAll({
            include: [
                {
                    model: CategoryProject,
                    as: 'categories',
                    through: { attributes: [] },
                },
                {
                    model: Subcategory,
                    as: 'subcategories',
                    through: { attributes: [] },
                },
            ],
        });

        if (!projects || projects.length === 0) {
            return res.status(204).send();
        }

        res.json(projects);
    } catch (err) {
        console.error('Fehler beim Abrufen der Projekte:', err);
        res.status(500).json({ error: 'Fehler beim Abrufen der Projekte' });
    }
});

router.get('/get-project/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const validation = validate('getProject', { id });
        if (!validation.success) {
            return res.status(400).json({ error: validation.errors });
        }

        const project = await ProjectResearch.findByPk(id, {
            include: [
                {
                    model: CategoryProject,
                    as: 'categories',
                    attributes: ['id', 'name'],
                    through: { attributes: [] },
                },
                {
                    model: Subcategory,
                    as: 'subcategories',
                    attributes: ['id', 'name'],
                    through: { attributes: [] },
                },
            ],
        });

        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }
        res.json(project);
    } catch (err) {
        console.error('Fehler beim Abrufen des Projekts:', err);
        res.status(500).json({ error: 'Fehler beim Abrufen des Projekts' });
    }
});

router.post('/create-project', doubleCsrfProtection, csrfErrorHandler, upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'pdf', maxCount: 1 },
]), async (req, res) => {
    try {
        const { name, link, categoryId, subcategories } = req.body;

        const check = validate('createProject', { name, link, categoryId, subcategories });
        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        const category = await CategoryProject.findByPk(categoryId);
        if (!category) {
            return res.status(400).json({ error: 'Invalid categoryId' });
        }

        const project = await ProjectResearch.create({ name, link });

        const targetDir = `public/uploads/projects/${project.id}`;
        fs.mkdirSync(targetDir, { recursive: true });

        if (req.files.image) {
            const imagePath = `uploads/projects/${project.id}/${path.basename(req.files.image[0].path)}`;
            fs.renameSync(req.files.image[0].path, `public/${imagePath}`);
            project.imagePath = imagePath;
        }

        if (req.files.pdf) {
            const pdfPath = `uploads/projects/${project.id}/${path.basename(req.files.pdf[0].path)}`;
            fs.renameSync(req.files.pdf[0].path, `public/${pdfPath}`);
            project.pdfPath = pdfPath;
        }

        await project.save();

        if (categoryId) {
            const category = await CategoryProject.findByPk(categoryId);
            if (!category) {
                return res.status(400).json({ error: 'Invalid categoryId' });
            }

            await project.addCategory(category);
        }


        if (subcategories) {
            console.error("subcategories received:", subcategories);

            let subcategoryArray = Array.isArray(subcategories) ? subcategories : [subcategories];

            const subcategoryIds = subcategoryArray.map(Number);
            const subcategoryInstances = await Subcategory.findAll({
                where: { id: subcategoryIds },
            });

            if (subcategoryInstances.length !== subcategoryIds.length) {
                return res.status(400).json({ error: 'Invalid subcategory IDs' });
            }

            console.error('Subcategories:', subcategoryInstances);
            console.error('Subcategory IDs:', subcategoryIds);

            await project.addSubcategories(subcategoryInstances);

        }

        res.json(project);
    } catch (err) {
        console.error('Fehler beim Erstellen des Projekts:', err);
        res.status(500).json({ error: 'Fehler beim Erstellen des Projekts' });
    }
});

router.put('/edit-project/:id', doubleCsrfProtection, csrfErrorHandler, upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'pdf', maxCount: 1 },
]), async (req, res) => {
    try {
        const { id } = req.params;
        const { name, link, categoryId, subcategories } = req.body;

        check = validate('editProject', { id, name, link, categoryId, subcategories });

        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        const project = await ProjectResearch.findByPk(id);
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        project.name = name;
        project.link = link;

        if (categoryId) {
            const category = await CategoryProject.findByPk(categoryId);
            if (!category) {
                return res.status(400).json({ error: 'Invalid categoryId' });
            }
            await project.setCategories([category]);
        }

        if (req.files.image) {
            const imagePath = `uploads/projects/${id}/${path.basename(req.files.image[0].path)}`;
            fs.renameSync(req.files.image[0].path, `public/${imagePath}`);
            project.imagePath = imagePath;
        }

        if (req.files.pdf) {
            const pdfPath = `uploads/projects/${id}/${path.basename(req.files.pdf[0].path)}`;
            fs.renameSync(req.files.pdf[0].path, `public/${pdfPath}`);
            project.pdfPath = pdfPath;
        }

        await project.save();

        if (subcategories && Array.isArray(subcategories)) {
            const subcategoryIds = subcategories.map(Number);
            const subcategoryInstances = await Subcategory.findAll({ where: { id: subcategoryIds } });

            if (subcategoryInstances.length !== subcategoryIds.length) {
                return res.status(400).json({ error: 'Invalid subcategory IDs' });
            }

            await project.setSubcategories(subcategoryInstances);
        }

        res.json(project);
    } catch (err) {
        console.error('Error updating project:', err);
        res.status(500).json({ error: 'Failed to update project' });
    }
});


router.delete('/delete-project/:id', doubleCsrfProtection, csrfErrorHandler, async (req, res) => {
    try {
        const { id } = req.params;
        const project = await ProjectResearch.findByPk(id);

        check = validate('deleteProject', { id });

        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        if (project) {
            const projectDir = `public/uploads/projects/${id}`;
            if (fs.existsSync(projectDir)) {
                fs.rmSync(projectDir, { recursive: true, force: true });
            }
            await project.destroy();
        }

        res.json({ success: true });
    } catch (err) {
        console.error('Fehler beim Löschen des Projekts:', err);
        res.status(500).json({ error: 'Fehler beim Löschen des Projekts' });
    }
});

router.get('/get-learnings', async (req, res) => {
    try {
        const learnings = await Learnings.findAll({
            include: [
                {
                    model: CategoryLearning,
                    as: 'categories',
                    through: { attributes: [] },
                },
                {
                    model: Subcategory,
                    as: 'subcategories',
                    through: { attributes: [] },
                },
            ],
        });

        if (!learnings || learnings.length === 0) {
            return res.status(204).send();
        }

        res.json(learnings);
    } catch (err) {
        console.error('Fehler beim Abrufen der Learnings:', err);
        res.status(500).json({ error: 'Fehler beim Abrufen der Learnings' });
    }
});

router.get('/get-learning/:id', async (req, res) => {
    try {
        const { id } = req.params;

        validate('getLearning', { id });

        const learning = await Learnings.findByPk(id, {
            include: [
                {
                    model: CategoryLearning,
                    as: 'categories',
                    attributes: ['id', 'name'],
                    through: { attributes: [] },
                },
                {
                    model: Subcategory,
                    as: 'subcategories',
                    through: { attributes: [] },
                },
            ],
        });

        if (!learning) {
            return res.status(404).json({ error: 'Learning not found' });
        }

        res.json(learning);
    } catch (err) {
        console.error('Fehler beim Abrufen des Learnings:', err);
        res.status(500).json({ error: 'Fehler beim Abrufen des Learnings' });
    }
});

router.post('/create-learning', doubleCsrfProtection, csrfErrorHandler, upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'pdf', maxCount: 1 },
]), async (req, res) => {
    try {
        const { name, categoryId, subcategories } = req.body;

        const check = validate('createLearning', { name, categoryId, subcategories });

        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        const learning = await Learnings.create({ name });

        if (categoryId) {
            const category = await CategoryLearning.findByPk(categoryId);
            if (!category) {
                return res.status(400).json({ error: 'Invalid categoryId' });
            }

            const maxOrderIndex = await CategoryLearning_Learnings.max('orderIndex', {
                where: { categoryLearningId: categoryId },
            });

            await CategoryLearning_Learnings.create({
                categoryLearningId: categoryId,
                learningId: learning.id,
                orderIndex: (maxOrderIndex || 0) + 1,
            });
        }

        // Dateien speichern
        const targetDir = `public/uploads/learnings/${learning.id}`;
        fs.mkdirSync(targetDir, { recursive: true });

        if (req.files.image) {
            const imagePath = `uploads/learnings/${learning.id}/${path.basename(req.files.image[0].path)}`;
            fs.renameSync(req.files.image[0].path, `public/${imagePath}`);
            learning.imagePath = imagePath;
        }

        if (req.files.pdf) {
            const pdfPath = `uploads/learnings/${learning.id}/${path.basename(req.files.pdf[0].path)}`;
            fs.renameSync(req.files.pdf[0].path, `public/${pdfPath}`);
            learning.pdfPath = pdfPath;
        }

        await learning.save();

        // Subkategorien verknüpfen
        if (subcategories) {
            const subcategoryIds = Array.isArray(subcategories) ? subcategories.map(Number) : [Number(subcategories)];
            const subcategoryInstances = await Subcategory.findAll({
                where: { id: subcategoryIds, type: 'learning' },
            });

            if (subcategoryInstances.length !== subcategoryIds.length) {
                return res.status(400).json({ error: 'Invalid subcategory IDs' });
            }

            await learning.setSubcategories(subcategoryInstances); // Verknüpfung herstellen
        }

        res.json(learning);
    } catch (err) {
        console.error('Fehler beim Erstellen des Learnings:', err);
        res.status(500).json({ error: 'Fehler beim Erstellen des Learnings' });
    }
});


// Learning bearbeiten
router.put('/edit-learning/:id', doubleCsrfProtection, csrfErrorHandler, upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'pdf', maxCount: 1 },
]), async (req, res) => {
    try {
        const { id } = req.params;
        const { name, categoryId, subcategories } = req.body;

        const check = validate('editLearning', { id, name, categoryId, subcategories });

        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        const learning = await Learnings.findByPk(id);
        if (!learning) {
            return res.status(404).json({ error: 'Learning not found' });
        }

        learning.name = name;

        if (categoryId) {
            const category = await CategoryLearning.findByPk(categoryId);
            if (!category) {
                return res.status(400).json({ error: 'Invalid categoryId' });
            }
            await learning.setCategories([category]);
        }

        if (req.files.image) {
            const imagePath = `uploads/learnings/${id}/${path.basename(req.files.image[0].path)}`;
            fs.renameSync(req.files.image[0].path, `public/${imagePath}`);
            learning.imagePath = imagePath;
        }

        if (req.files.pdf) {
            const pdfPath = `uploads/learnings/${id}/${path.basename(req.files.pdf[0].path)}`;
            fs.renameSync(req.files.pdf[0].path, `public/${pdfPath}`);
            learning.pdfPath = pdfPath;
        }

        await learning.save();

        if (subcategories && Array.isArray(subcategories)) {
            const subcategoryIds = subcategories.map(Number);
            const subcategoryInstances = await Subcategory.findAll({ where: { id: subcategoryIds, type: 'learning' } });

            if (subcategoryInstances.length !== subcategoryIds.length) {
                return res.status(400).json({ error: 'Invalid subcategory IDs' });
            }

            await learning.setSubcategories(subcategoryInstances);
        }

        res.json(learning);
    } catch (err) {
        console.error('Error updating learning:', err);
        res.status(500).json({ error: 'Failed to update learning' });
    }
});

// Learning-Karte löschen
router.delete('/delete-learnings/:id', doubleCsrfProtection, csrfErrorHandler, async (req, res) => {
    try {
        const { id } = req.params;
        const learning = await Learnings.findByPk(id);

        const check = validate('deleteLearning', { id });

        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        if (learning) {
            const learningDir = `public/uploads/learnings/${id}`;
            if (fs.existsSync(learningDir)) {
                fs.rmSync(learningDir, { recursive: true, force: true });
            }
            await learning.destroy();
        }

        res.json({ success: true });
    } catch (err) {
        console.error('Fehler beim Löschen des Learnings:', err);
        res.status(500).json({ error: 'Fehler beim Löschen des Learnings' });
    }
});

router.get('/get-project-categories', async (req, res) => {
    try {
        const categories = await CategoryProject.findAll({
            attributes: ['id', 'name'],
        });


        if (!categories || categories.length === 0) {
            return res.status(204).send();
        }

        res.json(categories);
    } catch (err) {
        console.error('Error fetching project categories:', err);
        res.status(500).json({ error: 'Failed to fetch project categories' });
    }
});


router.post('/create-projectCategory', doubleCsrfProtection, csrfErrorHandler, async (req, res) => {
    try {

        console.log('Creating project category:', req.body);
        const { name } = req.body;
        const check = validate('createCategory', { name });

        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        if (!name) {
            return res.status(400).json({ error: 'Category name is required' });
        }

        const category = await CategoryProject.create({ name });
        res.json(category);
    } catch (err) {
        console.error('Fehler beim Erstellen der Projektkategorie:', err);
        res.status(500).json({ error: 'Fehler beim Erstellen der Projektkategorie' });
    }
});

router.put('/edit-projectCategory/:id', doubleCsrfProtection, csrfErrorHandler, async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;
        const check = validate('editCategory', { id, name });

        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        const category = await CategoryProject.findByPk(id);
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        category.name = name;
        await category.save();
        res.json(category);
    } catch (err) {
        console.error('Fehler beim Bearbeiten der Projektkategorie:', err);
        res.status(500).json({ error: 'Fehler beim Bearbeiten der Projektkategorie' });
    }
});


router.get('/get-projectCategory/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const category = await CategoryProject.findByPk(id);
        const check = validate('getCategory', { id });

        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        if (!category) return res.status(404).json({ error: 'Project Category not found' });
        res.json(category);
    } catch (err) {
        console.error('Fehler beim Abrufen der Projektkategorie:', err);
        res.status(500).json({ error: 'Fehler beim Abrufen der Projektkategorie' });
    }
});

router.delete('/delete-projectCategory/:id', doubleCsrfProtection, csrfErrorHandler, async (req, res) => {
    try {
        const { id } = req.params;
        const check = validate('deleteCategory', { id });

        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        const category = await CategoryProject.findByPk(id);

        if (!category) {
            return res.status(404).json({ error: 'Project Category not found' });
        }

        await category.setProjects([]);

        await category.destroy();
        res.json({ success: true });
    } catch (err) {
        console.error('Error deleting projectCategory:', err);
        res.status(500).json({ error: 'Fehler beim Löschen der Projektkategorie' });
    }
});

router.get('/get-learning-categories', async (req, res) => {
    try {
        const categories = await CategoryLearning.findAll({
            attributes: ['id', 'name', 'orderIndex'],
            order: [['orderIndex', 'ASC']],
        });

        if (!categories || categories.length === 0) {
            return res.status(204).send();
        }

        res.json(categories);
    } catch (err) {
        console.error('Error fetching learning categories:', err);
        res.status(500).json({ error: 'Failed to fetch learning categories' });
    }
});


router.get('/get-learningCategory/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const check = validate('getCategory', { id });

        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }
        const category = await CategoryLearning.findByPk(id);
        if (!category) return res.status(404).json({ error: 'Learning Category not found' });
        res.json(category);
    } catch (err) {
        console.error('Fehler beim Abrufen der Lernkategorie:', err);
        res.status(500).json({ error: 'Fehler beim Abrufen der Lernkategorie' });
    }
});

// Neue Lernkategorie erstellen
router.post('/create-learningCategory', doubleCsrfProtection, csrfErrorHandler, async (req, res) => {
    try {
        const { name } = req.body;
        const check = validate('createCategory', { name });

        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        if (!name) {
            return res.status(400).json({ error: 'Category name is required' });
        }

        const maxOrderIndex = await CategoryLearning.max('orderIndex');

        const category = await CategoryLearning.create({
            name,
            orderIndex: (maxOrderIndex || 0) + 1,
        });

        res.json(category);
    } catch (err) {
        console.error('Fehler beim Erstellen der Lernkategorie:', err);
        res.status(500).json({ error: 'Fehler beim Erstellen der Lernkategorie' });
    }
});

router.put('/edit-learningCategory/:id', doubleCsrfProtection, csrfErrorHandler, async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;
        const check = validate('editCategory', { id, name });
        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        const category = await CategoryLearning.findByPk(id);
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        category.name = name;

        await category.save();
        res.json(category);
    } catch (err) {
        console.error('Fehler beim Bearbeiten der Lernkategorie:', err);
        res.status(500).json({ error: 'Fehler beim Bearbeiten der Lernkategorie' });
    }
});


// Lernkategorien löschen
router.delete('/delete-learningCategory/:id', doubleCsrfProtection, csrfErrorHandler, async (req, res) => {
    try {
        const { id } = req.params;

        const check = validate('deleteCategory', { id });

        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        const category = await CategoryLearning.findByPk(id);
        if (!category) {
            return res.status(404).json({ error: 'Learning Category not found' });
        }

        await category.destroy();

        const remainingCategories = await CategoryLearning.findAll({
            order: [['orderIndex', 'ASC']]
        });

        for (let i = 0; i < remainingCategories.length; i++) {
            await remainingCategories[i].update({ orderIndex: i + 1 });
        }

        res.json({ message: 'Learning category deleted and orderIndex updated!' });

    } catch (err) {
        console.error('Fehler beim Löschen der Lernkategorie:', err);
        res.status(500).json({ error: 'Fehler beim Löschen der Lernkategorie' });
    }
});


router.get('/get-subcategories/:type', async (req, res) => {
    try {
        const { type } = req.params;

        const check = validate('getSubCategory', { type });
        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        const subcategories = await Subcategory.findAll({
            where: { type },
            include: type === 'learningSubcategory'
                ? [{ model: Learnings, as: 'learnings', attributes: ['id', 'name'], through: { attributes: [] } }]
                : [{ model: ProjectResearch, as: 'projects', attributes: ['id', 'name'], through: { attributes: [] } }],
        });

        if (!subcategories || subcategories.length === 0) {
            return res.status(204).json({ message: 'No subcategories found' });
        }

        res.json(subcategories);
    } catch (err) {
        console.error('Fehler beim Abrufen der Subkategorien:', err);
        res.status(500).json({ error: 'Fehler beim Abrufen der Subkategorien' });
    }
});

router.get('/get-subcategory/:type/:id', async (req, res) => {
    try {
        const { type, id } = req.params;

        const check = validate('getSubCategory', { type, id });
        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        const subcategory = await Subcategory.findOne({
            where: { id, type },
            include: type === 'learningSubcategory'
                ? [{ model: Learnings, as: 'learnings', attributes: ['id', 'name'], through: { attributes: [] } }]
                : [{ model: ProjectResearch, as: 'projects', attributes: ['id', 'name'], through: { attributes: [] } }],
        });

        if (!subcategory) {
            return res.status(404).json({ error: 'Subcategory not found' });
        }

        res.json(subcategory);
    } catch (err) {
        console.error('Fehler beim Abrufen der Subkategorie:', err);
        res.status(500).json({ error: 'Fehler beim Abrufen der Subkategorie' });
    }
});

router.post('/create-subcategory', doubleCsrfProtection, csrfErrorHandler, async (req, res) => {
    try {
        const { name, type } = req.body;

        const check = validate('createSubCategory', { name, type });
        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        const subcategory = await Subcategory.create({ name, type });
        res.json(subcategory);
    } catch (err) {
        console.error('Fehler beim Erstellen der Subkategorie:', err);
        res.status(500).json({ error: 'Fehler beim Erstellen der Subkategorie' });
    }
});

router.put('/edit-subcategory/:type/:id', doubleCsrfProtection, csrfErrorHandler, async (req, res) => {
    try {
        const { id, type } = req.params;
        const { name } = req.body;

        const check = validate('editSubCategory', { id, name, type });
        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        const subcategory = await Subcategory.findByPk(id);
        if (!subcategory) {
            return res.status(404).json({ error: 'Subcategory not found' });
        }

        subcategory.name = name;
        subcategory.type = type;
        await subcategory.save();

        res.json(subcategory);
    } catch (err) {
        console.error('Fehler beim Bearbeiten der Subkategorie:', err);
        res.status(500).json({ error: 'Fehler beim Bearbeiten der Subkategorie' });
    }
});

router.delete('/delete-subcategory/:id', doubleCsrfProtection, csrfErrorHandler, async (req, res) => {
    try {
        const { id } = req.params;

        const check = validate('deleteSubCategory', { id });
        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        const subcategory = await Subcategory.findByPk(id);
        if (!subcategory) {
            return res.status(404).json({ error: 'Subcategory not found' });
        }

        await subcategory.setProjects([]);
        await subcategory.setLearnings([]);
        await subcategory.destroy();

        res.json({ success: true });
    } catch (err) {
        console.error('Fehler beim Löschen der Subkategorie:', err);
        res.status(500).json({ error: 'Fehler beim Löschen der Subkategorie' });
    }
});

router.post('/create-newest-project', doubleCsrfProtection, csrfErrorHandler, upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'pdf', maxCount: 1 },
]), async (req, res) => {
    try {
        const { name, description, link } = req.body;

        const check = validate('createNewestProject', { name, description, link });

        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        let imagePath = null;
        let pdfPath = null;

        if (req.files.image) {
            imagePath = `uploads/newestProjects/${path.basename(req.files.image[0].path)}`;
            fs.renameSync(req.files.image[0].path, `public/${imagePath}`);
        }

        if (req.files.pdf) {
            pdfPath = `uploads/newestProjects/${path.basename(req.files.pdf[0].path)}`;
            fs.renameSync(req.files.pdf[0].path, `public/${pdfPath}`);
        }

        const newProject = await NewestProjects.create({
            name,
            description,
            link,
            imagePath,
            pdfPath,
        });

        res.status(201).json(newProject);
    } catch (err) {
        console.error('Fehler beim Erstellen des Projekts:', err);
        res.status(500).json({ error: err.message || 'Fehler beim Erstellen des Projekts' });
    }
});

router.get('/get-newest-projects', async (req, res) => {
    try {
        const projects = await NewestProjects.findAll();

        if (!projects || projects.length === 0) {
            return res.status(204).send();
        }

        res.json(projects);
    } catch (err) {
        console.error('Fehler beim Abrufen der Projekte:', err);
        res.status(500).json({ error: 'Fehler beim Abrufen der Projekte' });
    }
});

router.get('/get-newest-project/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const check = validate('getNewestProject', { id });

        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid project ID' });
        }

        const project = await NewestProjects.findByPk(id);

        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        res.json(project);
    } catch (err) {
        console.error('Fehler beim Abrufen des Projekts:', err);
        res.status(500).json({ error: 'Fehler beim Abrufen des Projekts' });
    }
});

router.put('/edit-newest-project/:id', doubleCsrfProtection, csrfErrorHandler, upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'pdf', maxCount: 1 },
]), async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, link } = req.body;

        const check = validate('editNewestProject', { id, name, description, link });

        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        const project = await NewestProjects.findByPk(id);

        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        project.name = name || project.name;
        project.description = description || project.description;
        project.link = link || project.link;

        if (req.files.image) {
            const imagePath = `uploads/newestProjects/${id}/${path.basename(req.files.image[0].path)}`;
            fs.renameSync(req.files.image[0].path, `public/${imagePath}`);
            project.imagePath = imagePath;
        }

        if (req.files.pdf) {
            const pdfPath = `uploads/newestProjects/${id}/${path.basename(req.files.pdf[0].path)}`;
            fs.renameSync(req.files.pdf[0].path, `public/${pdfPath}`);
            project.pdfPath = pdfPath;
        }

        await project.save();

        res.json(project);
    } catch (err) {
        console.error('Fehler beim Bearbeiten des Projekts:', err);
        res.status(500).json({ error: 'Fehler beim Bearbeiten des Projekts' });
    }
});

router.delete('/delete-newest-project/:id', doubleCsrfProtection, csrfErrorHandler, async (req, res) => {
    try {
        const { id } = req.params;

        const check = validate('deleteNewestProject', { id });

        if (!check.success) {
            return res.status(400).json({ error: check.errors });
        }

        const project = await NewestProjects.findByPk(id);

        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        await project.destroy();
        res.json({ success: true, message: 'Project successfully deleted' });
    } catch (err) {
        console.error('Fehler beim Löschen des Projekts:', err);
        res.status(500).json({ error: 'Fehler beim Löschen des Projekts' });
    }
});

module.exports = router;
