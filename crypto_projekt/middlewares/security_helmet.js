const helmet = require('helmet');
const crypto = require('crypto');

require('dotenv').config();

const isProduction = process.env.PRODUCTION;
function setupHelmet(app) {
    // Middleware zur Generierung einer neuen Nonce für jede Anfrage
    app.use((req, res, next) => {
        res.locals.nonce = Buffer.from(crypto.randomBytes(16)).toString('base64');
        next();
    });

    app.use((req, res, next) => {
        helmet({
            contentSecurityPolicy: {
                directives: {
                    scriptSrc: [
                        "'self'",
                        "https://cdn.jsdelivr.net",
                        "https://cdnjs.cloudflare.com",
                        "https://unpkg.com",
                        "https://cdn.jsdelivr.net",
                        "https://cdnjs.cloudflare.com ",
                        `'nonce-${res.locals.nonce}'`
                    ],
                    scriptSrcElem: [
                        "'self'",
                        "https://cdn.jsdelivr.net",
                        `'nonce-${res.locals.nonce}'`
                    ],
                    styleSrc: [
                        "'self'",
                        "'unsafe-inline'",
                        "https://fonts.googleapis.com",
                        "https://cdn.jsdelivr.net",
                        "https://fonts.cdnfonts.com",
                        "https://use.typekit.net",
                        "https://p.typekit.net",
                    ],
                    imgSrc: [
                        "'self'",
                        "data:",
                        "https://cdn.jsdelivr.net",
                        "https://trusted.image-source.com",
                        "https://coin-images.coingecko.com",
                        "http://localhost:3000/favicon.ico"
                    ],
                    fontSrc: [
                        "'self'",
                        "https://fonts.gstatic.com",
                        "https://fonts.cdnfonts.com",
                        "https://use.typekit.net",
                        "https://assets.codepen.io",
                        "https://cdn.jsdelivr.net",
                    ],
                    connectSrc: ["'self'", "https://api.coingecko.com"],
                    mediaSrc: ["'self'"],
                    frameSrc: ["'self'"],
                    objectSrc: isProduction ? ["'self'", "http://localhost:3000/"] : ["'self'"],
                },
            },
            frameguard: { action: 'sameorigin' },
            referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
            crossOriginEmbedderPolicy: false,
            crossOriginResourcePolicy: { policy: 'same-origin' },
            noSniff: true,
        })(req, res, next);
    });

    console.log('Helmet-Sicherheitsheader wurden erfolgreich gesetzt.');
}

module.exports = { setupHelmet };
