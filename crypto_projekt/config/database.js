const { Sequelize } = require('sequelize');
require('dotenv').config();

// MySQL-Verbindung konfigurieren
const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USERNAME,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_SERVER,
        dialect: process.env.DB_DRIVER.toLowerCase(),
        port: parseInt(process.env.DB_PORT, 10),
        dialectOptions: {
            connectTimeout: parseInt(process.env.DB_CONNECTION_TIMEOUT, 10) * 1000,
        },
    }
);

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2');

// MySQL-Verbindung konfigurieren

const connection = mysql.createConnection({
    host: process.env.DB_SERVER,
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

// notlösung, änder die variable alteration = true, wenn du die datenbank neu aufsetzen willst
// #TODO: dynamischer Pfad, andere Lösung für SQL-Dateien

alteration = false;
if (alteration) {
    // Verzeichnis mit SQL-Dateien
    const directoryPath = 'path to sql files';

    // Alle Dateien im Verzeichnis auslesen
    fs.readdir(directoryPath, (err, files) => {
        if (err) {
            console.error('Fehler beim Lesen des Verzeichnisses:', err);
            return;
        }

        // Nur .sql-Dateien filtern
        const sqlFiles = files.filter(file => file.endsWith('.sql'));

        if (sqlFiles.length === 0) {
            console.log('Keine SQL-Dateien gefunden.');
            connection.end();
            return;
        }

        sqlFiles.forEach((file, index) => {
            const filePath = path.join(directoryPath, file);
            const sql = fs.readFileSync(filePath, 'utf8');

            connection.query(sql, (err, results) => {
                if (err) {
                    console.error(`Fehler beim Ausführen der Datei ${file}:`, err);
                } else {
                    console.log(`Erfolgreich ausgeführt: ${file}`);
                }

                // Verbindung nach der letzten Datei schließen
                if (index === sqlFiles.length - 1) {
                    connection.end();
                }
            });
        });
    });
}

module.exports = sequelize;
