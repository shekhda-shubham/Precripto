const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create upload directory helper
const createDir = (dir) => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
};

const storageConfig = (folder) => multer.diskStorage({
    destination: function (req, file, cb) {
        const dir = `uploads/${folder}`;
        createDir(dir);
        cb(null, dir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, `${folder}-${uniqueSuffix}${path.extname(file.originalname)}`);
    }
});

const fileFilter = (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|pdf/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

    if (mimetype && extname) {
        return cb(null, true);
    }
    cb(new Error("Error: Unsupported file format!"));
};

const limits = { fileSize: 5 * 1024 * 1024 };

exports.uploadPrescription = multer({ storage: storageConfig('prescriptions'), fileFilter, limits });
exports.uploadProfilePic = multer({ storage: storageConfig('profiles'), fileFilter, limits });
exports.uploadDocs = multer({ storage: storageConfig('documents'), fileFilter, limits });

