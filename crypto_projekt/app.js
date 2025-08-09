const express = require('express');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const sequelize = require('./config/database');
const session = require('express-session');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');

const { isAdmin } = require('./middlewares/security_auth');
const { setupHelmet } = require('./middlewares/security_helmet');
const dashboardRoutes = require('./routes/dashboard');
const dashboardFeatures = require('./routes/dashboardFeatureRoutes');

const learningRoutes = require('./routes/learningRoutes');
const projectRoutes = require('./routes/projectRoutes');
const externRoutes = require('./routes/externRoutes');
const adminRoutes = require('./routes/adminRoutes');
const featureRoutes = require('./routes/featureRoutes');
const CryptoEvent = require('./models/crypto_events');
const Visitor = require('./models/visitor');
const { Op } = require('sequelize');
const { QuizCategory, Quiz, Answer } = require("./models/quiz");

require('dotenv').config();

const app = express();

// -------------------------------
// Middleware-Einrichtung
// -------------------------------

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const isProduction = (process.env.PRODUCTION === 'true');

const sessionMiddleware = session({
    secret: process.env.COOKIE_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: isProduction,
        httpOnly: true,
        sameSite: isProduction ? 'none' : 'lax',
        maxAge: 30 * 60 * 1000,
    },
});


const { doubleCsrfProtection, csrfErrorHandler, generateToken } = require('./middlewares/security_csrf');
// Aktiviere Sicherheitsmaßnahmen
app.use(doubleCsrfProtection);
app.use(csrfErrorHandler);
app.use(cookieParser(process.env.COOKIE_SECRET));

setupHelmet(app);

// -------------------------------
// Cookie-Banner anzeigen (Nur wenn keine Entscheidung getroffen wurde)
// -------------------------------
// Wird nicht in Login angezeigt, da der Login das main-layout nicht verwendet, wo der Banner existiert
app.use((req, res, next) => {
    // Routen, die vom Cookie-Banner ausgenommen werden sollen
    const excludedRoutes = ['/dashboard', '/login'];

    // Überprüfen, ob die aktuelle Route betroffen ist
    if (excludedRoutes.some(route => req.path.startsWith(route))) {
        res.locals.showCookieBanner = false;
    } else {
        res.locals.showCookieBanner = !req.cookies.cookie_consent;
    }
    next();
});


// -------------------------------
// Besucherzähler (Tracking nur mit Zustimmung)
// -------------------------------
app.use(async (req, res, next) => {
    const cookieConsent = req.cookies.cookie_consent;
    let visitorId = req.cookies.visitor_id;

    if (cookieConsent !== "accepted") {
        return next();
    }

    if (!visitorId) {
        visitorId = Math.random().toString(36).substr(2, 9);
        res.cookie('visitor_id', visitorId, {
            maxAge: 1000 * 60 * 60 * 24, // 1 Tag gültig
            httpOnly: true,
            secure: isProduction,
            sameSite: 'Lax'
        });

        try {
            await Visitor.create({ visitor_id: visitorId });
            console.log(`Neuer Besucher registriert: ${visitorId}`);
        } catch (error) {
            console.error("Fehler beim Speichern des Besuchers:", error);
        }
    }

    next();
});

// EJS-Template-Engine konfigurieren
app.use(expressLayouts);
app.set('layout', './layouts/main-layout');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Statische Dateien
app.use(express.static(path.join(__dirname, 'public')));

// -------------------------------
// Datenbank-Synchronisation
// -------------------------------
sequelize.sync()
    .then(async () => {
        console.log('Datenbank synchronisiert');
        await initializeAdmin();
    })
    .catch(err => console.error('Fehler bei der Datenbank-Synchronisierung:', err));

const NPCUser = require('./models/npc_user');

async function initializeAdmin() {
    try {
        console.log('Admin-Initialisierung gestartet...');
        const adminName = process.env.ADMIN_USERNAME;
        const adminPassword = process.env.ADMIN_PASSWORD;

        const adminExists = await NPCUser.findOne({ where: { name: adminName } });
        if (!adminExists) {
            console.log(`Admin-Benutzer ${adminName} existiert nicht. Erstelle...`);
            const hashedPassword = await NPCUser.hashPassword(adminPassword);
            await NPCUser.create({ name: adminName, password: hashedPassword, role: 'admin' });
            console.log('Admin-Benutzer erstellt');
        } else {
            console.log('Admin-Benutzer existiert bereits.');
        }
    } catch (err) {
        console.error('Fehler bei der Admin-Initialisierung:', err);
    }
}

// -------------------------------
// Rate Limiting
// -------------------------------
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Zu viele Anfragen von dieser IP. Bitte versuche es später erneut.',
});
app.use(globalLimiter);

const loginLimiter = rateLimit({
    windowMs: 5 * 60 * 1000,
    max: 5,
    message: 'Zu viele Login-Versuche. Bitte versuche es später erneut.',
});
app.use('/login', loginLimiter);

// -------------------------------
// Routen-Definitionen
// -------------------------------
app.use('/projects', projectRoutes);
app.use('/learning', learningRoutes);
app.use('/extern', externRoutes);
app.use('/login', sessionMiddleware, adminRoutes);
app.use('/features', featureRoutes);


app.use('/dashboard', sessionMiddleware, isAdmin, dashboardRoutes);
app.use('/dashboard', sessionMiddleware, isAdmin, dashboardFeatures);

app.get('/', async (req, res) => {
    // const csrfToken = generateToken(req, res);
    // res.cookie('XSRF-TOKEN', csrfToken);

    const contentItems = [
        {
            title: "Academy",
            description: [
                "New to the game? Lost in the void? 🤖 No worries, we've laid the path for you.",
                "Enter the Academy. Learn, evolve, dominate. 🚀"
            ],
            image: "/images/mix/npc_academy.png",
            link: "/learning"
        },
        {
            title: "Research Lab",
            description: [
                "Seeking the hidden patterns? Craving deeper knowledge? 🕵️‍♂️ The answers aren’t given, they’re uncovered.",
                "Step into the research lab. Decode the unseen."
            ],
            image: "/images/mix/research_lib.png",
            link: "/projects"
        },
        {
            title: "Taomaggelansheet",
            description: [
                "Unravel the Tao. The networks, the wallets, the essence.",
                "A guide forged with precision, for those who seek.",
                'Shoutout to <a href="https://twitter.com/CryptoZPunisher" target="_blank">@CryptoZPunisher</a> for bringing clarity to the chaos.'
            ],
            image: "/images/mix/Tao sheet.png",
            link: "/projects"
        },
        {
            title: "Events",
            description: [
                "Time moves. Markets shift. Knowledge is power. ",
                "Stay synced with critical events—CPI, FOMC, and game-changing moves.",
                "No surprises. No regrets. Just precision."
            ],
            image: "/images/mix/Event_1.png",
            link: "/projects"
        }
    ];

    const npc_gif = '/images/gif/npc_gif.gif';

    res.render('welcome', {
        title: 'Home',
        currentPage: 'home',
        contentItems,
        npc_gif
    });
});


app.get('/aboutus', async (req, res) => {
    const items = {
        "Innovation & Technology": { link: "/images/aboutus/wwhdsf.png", prev: "SUP" },
        "Empowering People": { link: "/images/aboutus/building.png", prev: "BUILD" },
        "Diversity & Expertise": { link: "/images/aboutus/wsua.png", prev: "WORK" },
        "Shaping the Future": { link: "/images/aboutus/team.png", prev: "TEAM" },
        "Goals & Achievements": { link: "/images/aboutus/goals.png", prev: "GOALS" }
    };

    res.render('about_us', { title: 'About', currentPage: 'about', items: Object.values(items) });
});

app.get('/impressum', async (req, res) => {
    res.render('impressum', { title: 'Impressum', currentPage: 'impressum' });
});
app.get('/legal', async (req, res) => {
    res.render('legal', { title: 'Legal', currentPage: 'legal' });
});

app.get("/events", async (req, res) => {
    try {
        const cryptoEvents = await CryptoEvent.findAll({
            order: [['date', 'ASC']]
        });

        const months = [
            "january", "february", "march", "april", "may", "june",
            "july", "august", "september", "october", "november", "december"
        ];

        const monthOrder = {};
        months.forEach(month => {
            monthOrder[month] = [];
        });

        cryptoEvents.forEach(event => {
            const month = new Date(event.date).toLocaleString('default', { month: 'long' }).toLowerCase();
            if (monthOrder[month] !== undefined) {
                monthOrder[month].push({
                    name: event.name,
                    date: new Date(event.date).toLocaleDateString('en-GB'),
                    description: event.description,
                    url: event.url
                });
            }
        });

        const event_image = '/images/mix/Event.png';

        res.render("events", {
            title: "Events",
            currentPage: "events",
            monthOrder,
            event_image,
        });
    } catch (error) {
        console.error("Fehler beim Abrufen der Events:", error);
        res.status(500).send("Fehler beim Laden der Nachrichten");
    }
});

app.get('/next-event', async (req, res) => {
    try {
        const nextEvent = await CryptoEvent.findOne({
            where: { date: { [Op.gte]: new Date() } }, 
            order: [['date', 'ASC']]
        });

        console.warn("new dafdasfsdafasdtte: ", new Date());
        console.warn('nextEvent ', nextEvent);

        if (!nextEvent) {
            return res.status(404).json({ message: 'Kein kommendes Event gefunden' });
        }

        res.json({
            name: nextEvent.name,
            date: nextEvent.date,
            description: nextEvent.description,
            url: nextEvent.url
        });
    } catch (error) {
        console.error('Fehler beim Abrufen des nächsten Events:', error);
        res.status(500).json({ message: 'Fehler beim Abrufen des nächsten Events' });
    }
});
app.get('/quiz', async (req, res) => {
    res.render('quiz', { title: 'Quiz', currentPage: 'quiz' });
});

app.get("/quizcategories", async (req, res) => {
    try {
        const categories = await QuizCategory.findAll();
        res.json(categories);
    } catch (error) {
        console.error("Fehler beim Abrufen der Quiz-Kategorien:", error);
        res.status(500).json({ error: "Fehler beim Laden der Quiz-Kategorien" });
    }
});

app.get("/quiz/:categoryId", async (req, res) => {
    try {
        const { categoryId } = req.params;
        const questions = await Quiz.findAll({
            where: { category_id: categoryId },
            include: { model: Answer, as: "answers" },
        });

        res.json(questions);
    } catch (error) {
        console.error("Fehler beim Abrufen des Quiz:", error);
        res.status(500).json({ error: "Fehler beim Laden des Quiz" });
    }
});

// -------------------------------
// Server starten
// -------------------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server läuft auf http://localhost:${PORT}`);
});
