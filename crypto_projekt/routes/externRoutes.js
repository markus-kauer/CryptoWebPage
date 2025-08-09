const express = require("express");
const router = express.Router();
const sequelize = require('../config/database');

let trendingCoinsCache = null;
let lastUpdated = null;

async function fetchTrendingCoins(force = false) {
    try {
        const now = new Date();
        const interval = 24 * 60 * 60 * 1000;

        if (!force && lastUpdated && now - lastUpdated < interval) {
            console.log("Cache ist aktuell, Abruf wird übersprungen.");
            return trendingCoinsCache;
        }

        console.log("Abrufen der neuesten Trend-Coins...");
        const response = await fetch("https://api.coingecko.com/api/v3/search/trending");
        if (!response.ok) {
            throw new Error(`Fehler beim Abrufen der Daten: ${response.status}`);
        }
        const data = await response.json();

        trendingCoinsCache = data.coins.slice(0, 6);
        lastUpdated = now;

        return trendingCoinsCache;
    } catch (error) {
        console.error("Fehler beim Abrufen der Trend-Coins:", error);
        throw error;
    }
}

router.get("/trending-coins", async (req, res) => {
    try {
        const data = await fetchTrendingCoins();
        res.json({
            data,
            lastUpdated,
        });
    } catch (error) {
        console.error("Fehler beim Abrufen der Daten:", error.message);
        res.status(500).json({ error: "Fehler beim Abrufen der Trend-Coins." });
    }
});

router.get('/visitors/daily', async (req, res) => {
    try {
        const dailyVisitors = await sequelize.query(
            `
            SELECT DATE(visit_date) AS day, COUNT(visitor_id) AS count
            FROM Visitors
            GROUP BY day
            ORDER BY day;
            `,
            { type: sequelize.QueryTypes.SELECT }
        );

        /*
        SELECT DATE(visit_date) AS day, COUNT(visitor_id) AS count
        FROM Visitors
        WHERE visit_date BETWEEN '2025-01-01' AND '2025-01-31'
        GROUP BY day
        ORDER BY day;
        */
        console.warn("dailyVisitors:", dailyVisitors);

        res.json({ dailyVisitors });
    } catch (error) {
        console.error("Fehler beim Abrufen der täglichen Besucheranzahl:", error);
        res.status(500).json({ error: "Interner Serverfehler", details: error.message });
    }
});
module.exports = router;
