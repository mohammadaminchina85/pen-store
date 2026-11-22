const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const config = require('../config');
const { errors } = require('../utils/errors');

const uploadDir = path.join(config.root, 'public', 'uploads', 'products');
fs.mkdirSync(uploadDir, { recursive: true });

const allowed = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: (req, file, callback) => callback(null, uploadDir),
  filename: (req, file, callback) => {
    const ext = allowed[file.mimetype];
    const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    callback(null, name);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (!allowed[file.mimetype]) {
      return callback(errors.validation('فقط تصویر JPG، PNG یا WebP مجاز است.'));
    }
    return callback(null, true);
  },
});

function singleImage(req, res, next) {
  upload.single('image')(req, res, (error) => {
    if (error) return next(error);
    if (!req.file) return next(errors.validation('فایل تصویر را انتخاب کنید.'));
    return next();
  });
}

module.exports = { singleImage };
