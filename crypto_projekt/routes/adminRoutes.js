const express = require('express');
const router = express.Router();
const NPCUser = require('../models/npc_user');
const rateLimit = require('express-rate-limit');
const { validate } = require('../middlewares/validate_method');
const { generateToken, doubleCsrfProtection, csrfErrorHandler } = require('../middlewares/security_csrf');

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: 'Zu viele Login-Versuche. Bitte versuchen Sie es später erneut.',
});

router.get('/log1n1fff333_npc', (req, res) => {

    const csrfToken = generateToken(req, res);
    res.cookie('XSRF-TOKEN', csrfToken);
    res.render('login', {
        title: 'Login',
        currentPage: 'login',
        layout: false,
        errorMessages: [],
    });
});

router.post('/log1n1fff333_npc', doubleCsrfProtection, csrfErrorHandler, loginLimiter, async (req, res) => {
    const { username, password } = req.body;

    const validationResult = validate('login', { username, password });
    if (!validationResult.success) {
        console.log('Validation failed:', validationResult.errors);

        return res.status(400).json({
            success: false,
            errors: validationResult.errors,
        });
    }

    try {
        const user = await NPCUser.findOne({ where: { name: username } });

        if (!user || !(await user.validatePassword(password))) {
            return res.status(401).json({
                success: false,
                errors: ['Benutzername oder Passwort ist ungültig.'],
            });
        }

        req.session.user = { id: user.id, name: user.name, role: user.role };
        res.json({
            success: true,
            message: 'Login erfolgreich',
        });
    } catch (error) {
        console.error('Fehler beim Login:', error);
        res.status(500).json({
            success: false,
            errors: ['Ein Fehler ist aufgetreten. Bitte versuchen Sie es später erneut.'],
        });
    }
});

module.exports = router;
