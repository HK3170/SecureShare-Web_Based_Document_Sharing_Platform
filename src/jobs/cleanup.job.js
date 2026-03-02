const cron     = require('node-cron');
const Token    = require('../models/Token');
const File     = require('../models/File');
const AuditLog = require('../models/AuditLog');
const { deleteFromStorage } = require('../config/storage');

const runCleanup = async () => {
  const now = new Date();
  console.log(`[Cleanup] Running at ${now.toISOString()}`);

  try {
    // Find all expired tokens
    const expiredTokens = await Token.find({
      expiresAt: { $lt: now },
    }).populate('fileId');

    for (const token of expiredTokens) {
      try {
        if (token.fileId) {
          // Delete encrypted file from /uploads folder
          await deleteFromStorage(token.fileId.storageKey);
          console.log(`[Cleanup] Deleted file: ${token.fileId.storageKey}`);
          await File.findByIdAndDelete(token.fileId._id);
        }
        // Delete audit logs older than 30 days
        await AuditLog.deleteMany({
          tokenId: token._id,
          timestamp: { $lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        });
        // Remove the expired token
        await Token.findByIdAndDelete(token._id);
        console.log(`[Cleanup] Removed token: ${token.token.slice(0, 16)}...`);
      } catch (e) {
        console.error(`[Cleanup] Error cleaning token ${token._id}:`, e.message);
      }
    }

    console.log(`[Cleanup] Done — cleaned ${expiredTokens.length} expired token(s)`);
  } catch (err) {
    console.error('[Cleanup] Job error:', err.message);
  }
};

const startCleanupJob = () => {
  const schedule = process.env.CLEANUP_CRON || '0 * * * *';
  cron.schedule(schedule, runCleanup);
  console.log(`⏱️  Cleanup job scheduled: "${schedule}"`);
};

module.exports = { startCleanupJob, runCleanup };
