const { v4: uuidv4 }     = require('uuid');
const File               = require('../models/File');
const Token              = require('../models/Token');
const AuditLog           = require('../models/AuditLog');
const { encryptFile }    = require('../services/encryption.service');
const { createToken }    = require('../services/token.service');
const { uploadToStorage, deleteFromStorage } = require('../config/storage');
const { EXPIRY_OPTIONS, VIEW_OPTIONS }       = require('../config/constants');

const showUpload = (req, res) => {
  res.render('dashboard/upload', {
    title: 'Upload File',
    expiryOptions: EXPIRY_OPTIONS,
    viewOptions:   VIEW_OPTIONS,
    error: null,
  });
};

const uploadFile = async (req, res) => {
  if (!req.file) {
    return res.render('dashboard/upload', {
      title: 'Upload File', expiryOptions: EXPIRY_OPTIONS,
      viewOptions: VIEW_OPTIONS, error: 'Please select a file to upload.'
    });
  }

  try {
    const { durationMs, maxViews, password, ipBind } = req.body;

    // 1. Encrypt the file buffer with AES-256-GCM
    const { encryptedBuffer, iv, authTag, encryptedDEK, dekIv } = encryptFile(req.file.buffer);

    // 2. Save encrypted file to /uploads folder
    const storageKey = uuidv4() + '.enc';
    await uploadToStorage(storageKey, encryptedBuffer);

    // 3. Save file metadata to MongoDB
    const fileDoc = await File.create({
      userId:       req.session.user.id,
      originalName: req.file.originalname,
      storageKey,
      encryptedDEK,
      dekIv,
      iv,
      authTag,
      mimeType: req.file.mimetype,
      size:     req.file.size,
    });

    // 4. Generate share token
    const clientIp = ipBind === 'on' ? (req.ip || '127.0.0.1') : null;
    const { rawToken, tokenDoc } = await createToken({
      fileId:     fileDoc._id,
      userId:     req.session.user.id,
      durationMs: parseInt(durationMs) || 86400000,
      maxViews:   parseInt(maxViews)   || 0,
      password:   password || null,
      ipBind:     clientIp,
    });

    const shareUrl  = (process.env.BASE_URL || 'http://localhost:3000') + '/share/' + rawToken;
    const QRCode    = require('qrcode');
    const qrDataUrl = await QRCode.toDataURL(shareUrl);

    res.render('dashboard/share-created', {
      title: 'Share Created',
      shareUrl, rawToken, qrDataUrl,
      file:  fileDoc,
      token: tokenDoc,
    });

  } catch (err) {
    console.error('Upload error:', err);
    res.render('dashboard/upload', {
      title: 'Upload File', expiryOptions: EXPIRY_OPTIONS,
      viewOptions: VIEW_OPTIONS, error: 'Upload failed: ' + err.message
    });
  }
};

const deleteFile = async (req, res) => {
  try {
    const file = await File.findOne({ _id: req.params.id, userId: req.session.user.id });
    if (!file) return res.status(404).json({ error: 'File not found.' });

    // Delete physical encrypted file from /uploads
    await deleteFromStorage(file.storageKey);

    // Delete tokens and their audit logs
    const tokens = await Token.find({ fileId: file._id });
    for (const t of tokens) {
      await AuditLog.deleteMany({ tokenId: t._id });
    }
    await Token.deleteMany({ fileId: file._id });
    await File.findByIdAndDelete(file._id);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { showUpload, uploadFile, deleteFile };