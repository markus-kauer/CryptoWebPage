const NPCUser = require('../models/npc_user');
const { validate } = require('../middlewares/validate_method');

async function isAdmin(req, res, next) {
    if (req.session && req.session.user) {
        try {
            const validationResult = validate('session', req.session);

            if (!validationResult.success) {
                console.error('Session-Validierungsfehler:', validationResult.errors);
                return res.status(403).json({
                    error: 'not_authenticated',
                    validationErrors: validationResult.errors
                });
            }

            const user = await NPCUser.findByPk(req.session.user.id);

            if (!user || user.role !== 'admin') {
                return res.status(403).send('Zugriff verweigert. Nur für Administratoren.');
            }

            return next();
        } catch (err) {
            console.error('Fehler beim Überprüfen der Admin-Rolle:', err);
            return res.status(500).send('Serverfehler bei der Admin-Überprüfung');
        }
    }

    return res.redirect('/login/log1n1fff333_npc');
}

module.exports = { isAdmin };
