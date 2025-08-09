require('dotenv').config();
const { doubleCsrf } = require('csrf-csrf');

const isProduction = process.env.PRODUCTION;

const {
    invalidCsrfTokenError,
    generateToken,
    doubleCsrfProtection
} = doubleCsrf({
    getSecret: (req) => req.secret,
    secret: process.env.CSRF_SECRET,
    cookieName: isProduction ? '__Host-csrf_token' : 'csrftoken',
    cookieOptions: {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        signed: true,
    },
    size: 64,
    ignoredMethods: ['GET', 'HEAD', 'OPTIONS'],
});

// CSRF-Error-Handler
const csrfErrorHandler = (error, req, res, next) => {
    if (error === invalidCsrfTokenError) {

        return res.status(403).json({ error: 'CSRF validation error' });
    } else {
        next();
    }
};

module.exports = {
    doubleCsrfProtection,
    csrfErrorHandler,
    generateToken,
};

