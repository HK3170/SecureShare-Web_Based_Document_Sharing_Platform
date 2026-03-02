const Token    = require('../models/Token');
const AuditLog = require('../models/AuditLog');
const File     = require('../models/File');

const showDashboard = async (req, res) => {
  try {
    const tokens = await Token.find({ userId: req.session.user.id })
      .populate('fileId')
      .sort({ createdAt: -1 });

    // Attach status to each token
    const now = new Date();
    const enriched = tokens.map(t => {
      let status = 'active';
      if (t.revoked) status = 'revoked';
      else if (now > t.expiresAt) status = 'expired';
      else if (t.maxViews > 0 && t.viewsUsed >= t.maxViews) status = 'limit';
      return { ...t.toObject(), status };
    });

    const stats = {
      total:   enriched.length,
      active:  enriched.filter(t => t.status === 'active').length,
      revoked: enriched.filter(t => t.status === 'revoked').length,
      expired: enriched.filter(t => t.status === 'expired').length,
    };

    // Recent audit logs across all user tokens
    const tokenIds = tokens.map(t => t._id);
    const recentLogs = await AuditLog.find({ tokenId: { $in: tokenIds } })
      .sort({ timestamp: -1 }).limit(10).populate('tokenId');

    res.render('dashboard/index', {
      title: 'Dashboard',
      tokens: enriched,
      stats,
      recentLogs,
    });
  } catch (err) {
    res.render('partials/error', { title: 'Error', message: err.message });
  }
};

const showShareDetail = async (req, res) => {
  try {
    const token = await Token.findOne({ _id: req.params.id, userId: req.session.user.id }).populate('fileId');
    if (!token) return res.status(404).render('partials/error', { title: '404', message: 'Share not found.' });

    const logs = await AuditLog.find({ tokenId: token._id }).sort({ timestamp: -1 });
    const now = new Date();
    let status = 'active';
    if (token.revoked) status = 'revoked';
    else if (now > token.expiresAt) status = 'expired';
    else if (token.maxViews > 0 && token.viewsUsed >= token.maxViews) status = 'limit';

    const shareUrl = `${process.env.BASE_URL || 'http://localhost:3000'}/share/${token.token}`;
    const QRCode   = require('qrcode');
    const qrDataUrl = await QRCode.toDataURL(shareUrl);

    res.render('dashboard/share-detail', {
      title: 'Share Detail',
      token: { ...token.toObject(), status },
      logs,
      shareUrl,
      qrDataUrl,
    });
  } catch (err) {
    res.render('partials/error', { title: 'Error', message: err.message });
  }
};

module.exports = { showDashboard, showShareDetail };
