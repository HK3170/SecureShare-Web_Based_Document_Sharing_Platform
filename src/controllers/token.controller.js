const Token    = require('../models/Token');
const AuditLog = require('../models/AuditLog');
const File     = require('../models/File');

const revokeToken = async (req, res) => {
  try {
    const token = await Token.findOne({ _id: req.params.id, userId: req.session.user.id });
    if (!token) return res.status(404).json({ error: 'Token not found.' });
    token.revoked = true;
    await token.save();
    res.json({ success: true, message: 'Token revoked. All future access is now blocked.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getTokenLogs = async (req, res) => {
  try {
    const token = await Token.findOne({ _id: req.params.id, userId: req.session.user.id }).populate('fileId');
    if (!token) return res.status(404).json({ error: 'Token not found.' });
    const logs = await AuditLog.find({ tokenId: token._id }).sort({ timestamp: -1 }).limit(50);
    res.json({ token, logs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { revokeToken, getTokenLogs };
