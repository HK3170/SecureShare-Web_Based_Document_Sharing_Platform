const fs   = require('fs');
const path = require('path');

const UPLOAD_DIR = path.join(__dirname, '../../uploads');

// Create the uploads folder automatically if it does not exist
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

/** Save an encrypted buffer to local disk */
const uploadToStorage = async (key, buffer) => {
  const filePath = path.join(UPLOAD_DIR, key);
  fs.writeFileSync(filePath, buffer);
  return key;
};

/** Read an encrypted file from local disk */
const downloadFromStorage = async (key) => {
  const filePath = path.join(UPLOAD_DIR, key);
  return fs.readFileSync(filePath);
};

/** Delete a file from local disk */
const deleteFromStorage = async (key) => {
  const filePath = path.join(UPLOAD_DIR, key);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

module.exports = { uploadToStorage, downloadFromStorage, deleteFromStorage };
