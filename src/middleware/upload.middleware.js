const multer  = require('multer');
const path    = require('path');
const { ALLOWED_MIME_TYPES, MAX_FILE_SIZE } = require('../config/constants');

const storage = multer.memoryStorage(); // Store in memory for encryption before S3

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type not allowed: ${file.mimetype}. Allowed: PDF, DOCX, TXT, PNG, JPG, XLSX`), false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter,
});

module.exports = upload;
