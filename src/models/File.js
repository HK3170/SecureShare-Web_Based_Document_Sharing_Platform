const mongoose = require('mongoose');

// storageKey = the filename inside your /uploads folder
// e.g.  "a1b2c3d4-uuid.enc"

const fileSchema = new mongoose.Schema({
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  originalName: { type: String, required: true },
  storageKey:   { type: String, required: true },  // filename in /uploads (was s3Key)
  encryptedDEK: { type: String, required: true },  // base64 — wrapped encryption key
  dekIv:        { type: String, required: true },  // hex
  iv:           { type: String, required: true },  // hex — file encryption IV
  authTag:      { type: String, required: true },  // hex — AES-GCM integrity tag
  mimeType:     { type: String, required: true },
  size:         { type: Number, required: true },
}, { timestamps: true });

module.exports = mongoose.model('File', fileSchema);

