const crypto   = require('crypto');
const bcrypt   = require('bcryptjs');
const Token    = require('../models/Token');
const AuditLog = require('../models/AuditLog');

/** Generate a 256-bit cryptographically random token */
const generateRawToken = () => crypto.randomBytes(32).toString('hex');

/** SHA-256 hash a string (for GDPR-compliant IP/UA logging) */
const hashValue = (val) => crypto.createHash('sha256').update(String(val)).digest('hex').slice(0, 16) + '...';

/**
 * Create a new token document in MongoDB.
 */
const createToken = async ({ fileId, userId, durationMs, maxViews, password, ipBind, userAgentBind }) => {
  const rawToken = generateRawToken();
  const tokenDoc = await Token.create({
    token:         rawToken,
    fileId,
    userId,
    expiresAt:     new Date(Date.now() + durationMs),
    maxViews:      maxViews || 0,
    viewsUsed:     0,
    passwordHash:  password ? await bcrypt.hash(password, 12) : null,
    revoked:       false,
    ipBind:        ipBind        || null,
    userAgentBind: userAgentBind || null,
  });
  return { rawToken, tokenDoc };
};

/**
 * Validate a token through ALL security checks.
 * Logs every attempt to AuditLog.
 * Returns { valid, tokenDoc } or { valid: false, reason }
 */
const validateToken = async (rawToken, clientIp, userAgent, providedPassword) => {
  const ipHash = hashValue(clientIp);
  const uaHash = hashValue(userAgent);

  const log = async (tokenId, outcome) => {
    try {
      await AuditLog.create({
        tokenId:       tokenId || new (require('mongoose').Types.ObjectId)(),
        ipHash:        ipHash,
        userAgentHash: uaHash,   // field name must match AuditLog schema
        outcome,
      });
    } catch (logErr) {
      // Never let audit log failure crash the main request
      console.error('[AuditLog] Failed to write log:', logErr.message);
    }
  };

  // 1. Token exists?
  const tokenDoc = await Token.findOne({ token: rawToken }).populate('fileId');
  console.log('[DEBUG] Looking for token:', rawToken.slice(0,16) + '...');
  console.log('[DEBUG] Found:', tokenDoc ? 'YES' : 'NO');
  console.log('[DEBUG] Total tokens in DB:', await Token.countDocuments());
    if (!tokenDoc) { await log(null, 'NOT_FOUND'); return { valid: false, reason: 'NOT_FOUND' }; }

  // 2. Revoked?
  if (tokenDoc.revoked) { await log(tokenDoc._id, 'REVOKED'); return { valid: false, reason: 'REVOKED' }; }

  // 3. Expired?
  if (new Date() > tokenDoc.expiresAt) { await log(tokenDoc._id, 'EXPIRED'); return { valid: false, reason: 'EXPIRED' }; }

  // 4. View limit reached?
  if (tokenDoc.maxViews > 0 && tokenDoc.viewsUsed >= tokenDoc.maxViews) {
    await log(tokenDoc._id, 'VIEW_LIMIT'); return { valid: false, reason: 'VIEW_LIMIT' };
  }

  // 5. IP binding?
  if (tokenDoc.ipBind && tokenDoc.ipBind !== clientIp) {
    await log(tokenDoc._id, 'IP_MISMATCH'); return { valid: false, reason: 'IP_MISMATCH' };
  }

  // 6. Password?
  if (tokenDoc.passwordHash) {
    if (!providedPassword) return { valid: false, reason: 'NEEDS_PASSWORD', tokenDoc };
    const ok = await bcrypt.compare(providedPassword, tokenDoc.passwordHash);
    if (!ok) { await log(tokenDoc._id, 'WRONG_PASSWORD'); return { valid: false, reason: 'WRONG_PASSWORD' }; }
  }

  // ✅ All passed — atomically increment viewsUsed
  await Token.findByIdAndUpdate(tokenDoc._id, { $inc: { viewsUsed: 1 } });
  await log(tokenDoc._id, 'SUCCESS');
  return { valid: true, tokenDoc };
};

module.exports = { createToken, validateToken, hashValue };
