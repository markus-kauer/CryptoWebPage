const multer = require('multer');
const path = require('path');
const fs = require('fs');

const getUploadPath = (req) => {
    let uploadPath = 'public/uploads';

    if (req.originalUrl.includes('/dashboard/create-project') || req.originalUrl.includes('/dashboard/edit-project')) {
        const projectId = req.body.id || req.params.id || 'temp';
        uploadPath = path.join(uploadPath, 'projects', projectId.toString());
    } else if (req.originalUrl.includes('/dashboard/create-learning') || req.originalUrl.includes('/dashboard/edit-learning')) {
        const learningId = req.body.id || req.params.id || 'temp';
        uploadPath = path.join(uploadPath, 'learnings', learningId.toString());
    } else if (req.originalUrl.includes('/dashboard/create-newest-project') || req.originalUrl.includes('/dashboard/edit-newest-project')) {
        const newestProjectId = req.body.id || req.params.id || 'temp';
        uploadPath = path.join(uploadPath, 'newestProjects', newestProjectId.toString());
    } else {
        throw new Error(`Unbekannte Route für Datei-Upload: ${req.originalUrl}`);
    }

    if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
    }

    return uploadPath;
};

// Multer-Konfiguration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        try {
            const uploadPath = getUploadPath(req);
            cb(null, uploadPath);
        } catch (error) {
            cb(error);
        }
    },
    filename: (req, file, cb) => {
        // Sicherstellen, dass der Dateiname sicher ist
        const cleanFileName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
        cb(null, `${Date.now()}_${cleanFileName}`);
    },
});

// Filter für erlaubte Dateitypen
const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = ['image/png', 'image/jpeg', 'application/pdf'];

    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only .png, .jpg and .pdf files are allowed!'));
    }
};

// Multer-Upload-Instanz
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 15 * 1024 * 1024 }, // 5 MB Limit
});

module.exports = { upload };
