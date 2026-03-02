const { validateToken }       = require('../services/token.service');
const { decryptFile }         = require('../services/encryption.service');
const { downloadFromStorage } = require('../config/storage');

const BLOCK_MESSAGES = {
  NOT_FOUND:      { icon: '🔍', title: 'Link Not Found',      msg: 'This share link does not exist or has been deleted.' },
  EXPIRED:        { icon: '⏰', title: 'Link Expired',         msg: 'This share link has expired. The file has been automatically deleted.' },
  REVOKED:        { icon: '🚫', title: 'Access Revoked',       msg: 'The owner has revoked access. This link is permanently disabled.' },
  VIEW_LIMIT:     { icon: '👁', title: 'View Limit Reached',   msg: 'This file has reached the maximum number of allowed views.' },
  WRONG_PASSWORD: { icon: '🔑', title: 'Wrong Password',       msg: 'The password you entered is incorrect.' },
  IP_MISMATCH:    { icon: '🌐', title: 'Access Restricted',    msg: 'This link is restricted to a specific IP address.' },
};

// GET /share/:token
const accessShare = async (req, res) => {
  const { token } = req.params;
  const result = await validateToken(token, req.ip, req.headers['user-agent'] || '', null);

  if (result.reason === 'NEEDS_PASSWORD') {
    return res.render('share/password', { title: 'Password Required', token, error: null });
  }
  if (!result.valid) {
    return res.render('share/blocked', { title: 'Access Denied', ...BLOCK_MESSAGES[result.reason] });
  }
  res.render('share/access', {
    title: 'Download File', token,
    file:     result.tokenDoc.fileId,
    tokenDoc: result.tokenDoc,
  });
};

// POST /share/:token/unlock
const unlockShare = async (req, res) => {
  const { token }    = req.params;
  const { password } = req.body;
  const result = await validateToken(token, req.ip, req.headers['user-agent'] || '', password);

  if (!result.valid) {
    if (result.reason === 'WRONG_PASSWORD' || result.reason === 'NEEDS_PASSWORD') {
      return res.render('share/password', {
        title: 'Password Required', token,
        error: result.reason === 'WRONG_PASSWORD' ? 'Incorrect password. Please try again.' : null,
      });
    }
    return res.render('share/blocked', {
      title: 'Access Denied', ...(BLOCK_MESSAGES[result.reason] || BLOCK_MESSAGES.NOT_FOUND),
    });
  }
  res.render('share/access', {
    title: 'Download File', token,
    file: result.tokenDoc.fileId, tokenDoc: result.tokenDoc,
  });
};

// GET /share/:token/download
const downloadFile = async (req, res) => {
  const { token } = req.params;
  const password  = req.query.pw || null;
  const result    = await validateToken(token, req.ip, req.headers['user-agent'] || '', password);

  if (!result.valid) {
    return res.status(403).render('share/blocked', {
      title: 'Access Denied', ...(BLOCK_MESSAGES[result.reason] || BLOCK_MESSAGES.NOT_FOUND),
    });
  }

  try {
    const fileDoc = result.tokenDoc.fileId;

    // Read encrypted file from local /uploads folder
    const encryptedBuffer = await downloadFromStorage(fileDoc.storageKey);

    // Decrypt the file
    const decrypted = decryptFile({
      encryptedBuffer,
      iv:           fileDoc.iv,
      authTag:      fileDoc.authTag,
      encryptedDEK: fileDoc.encryptedDEK,
      dekIv:        fileDoc.dekIv,
    });

    // Stream decrypted file to browser
    res.setHeader('Content-Disposition', `attachment; filename="${fileDoc.originalName}"`);
    res.setHeader('Content-Type', fileDoc.mimeType);
    res.setHeader('Content-Length', decrypted.length);
    res.send(decrypted);

  } catch (err) {
    console.error('Download/decrypt error:', err);
    res.status(500).render('partials/error', { title: 'Error', message: 'Failed to decrypt file.' });
  }
};

module.exports = { accessShare, unlockShare, downloadFile };
