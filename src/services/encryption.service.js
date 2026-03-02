const crypto = require('crypto');

const ALGORITHM = 'aes-256-gcm';
const KEK = Buffer.from(process.env.MASTER_KEY || crypto.randomBytes(32).toString('hex'), 'hex');

/**
 * Encrypt a file buffer using AES-256-GCM.
 * Returns: { encryptedBuffer, iv, authTag, encryptedDEK, dekIv }
 */
const encryptFile = (fileBuffer) => {
  // 1. Generate a random Data Encryption Key (DEK)
  const dek = crypto.randomBytes(32);
  const iv  = crypto.randomBytes(12); // 96-bit IV for GCM

  // 2. Encrypt the file
  const cipher    = crypto.createCipheriv(ALGORITHM, dek, iv);
  const encrypted = Buffer.concat([cipher.update(fileBuffer), cipher.final()]);
  const authTag   = cipher.getAuthTag();

  // 3. Wrap (encrypt) the DEK with the master KEK
  const dekIv        = crypto.randomBytes(12);
  const dekCipher    = crypto.createCipheriv(ALGORITHM, KEK, dekIv);
  const encDEKBuf    = Buffer.concat([dekCipher.update(dek), dekCipher.final()]);
  const dekAuthTag   = dekCipher.getAuthTag();
  // Store DEK as: encryptedDEK:authTag (base64)
  const encryptedDEK = Buffer.concat([encDEKBuf, dekAuthTag]).toString('base64');

  return {
    encryptedBuffer: encrypted,
    iv:              iv.toString('hex'),
    authTag:         authTag.toString('hex'),
    encryptedDEK,
    dekIv:           dekIv.toString('hex'),
  };
};

/**
 * Decrypt a file buffer.
 * Returns the original plaintext buffer.
 */
const decryptFile = ({ encryptedBuffer, iv, authTag, encryptedDEK, dekIv }) => {
  // 1. Unwrap the DEK
  const dekRaw    = Buffer.from(encryptedDEK, 'base64');
  const dekCipher = dekRaw.slice(0, dekRaw.length - 16);
  const dekTag    = dekRaw.slice(dekRaw.length - 16);

  const dekDecipher = crypto.createDecipheriv(ALGORITHM, KEK, Buffer.from(dekIv, 'hex'));
  dekDecipher.setAuthTag(dekTag);
  const dek = Buffer.concat([dekDecipher.update(dekCipher), dekDecipher.final()]);

  // 2. Decrypt the file
  const decipher = crypto.createDecipheriv(ALGORITHM, dek, Buffer.from(iv, 'hex'));
  decipher.setAuthTag(Buffer.from(authTag, 'hex'));
  return Buffer.concat([decipher.update(encryptedBuffer), decipher.final()]);
};

module.exports = { encryptFile, decryptFile };
