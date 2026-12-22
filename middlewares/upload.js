const path = require("path");
const crypto = require("crypto");
const multer = require("multer");

const types = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp"
};

const storage = multer.diskStorage({
    destination: path.join(__dirname, "..", "public", "uploads"),
    filename: (req, file, cb) => {
        cb(null, crypto.randomUUID() + types[file.mimetype]);
    }
});

const fileFilter = (req, file, cb) => {
    if (!types[file.mimetype]) {
        req.fileError = "Sadece JPG, PNG veya WEBP resim yükleyebilirsin.";
        return cb(null, false);
    }
    cb(null, true);
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }
});

module.exports = (req, res, next) => {
    upload.single("image")(req, res, (err) => {
        if (err && err.code === "LIMIT_FILE_SIZE") {
            req.fileError = "Resim en fazla 5 MB olabilir.";
            return next();
        }
        next(err);
    });
};