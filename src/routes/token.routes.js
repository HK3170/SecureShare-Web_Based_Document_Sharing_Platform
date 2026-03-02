const router = require('express').Router();
const ctrl   = require('../controllers/token.controller');
const { requireAuth } = require('../middleware/auth.middleware');

router.post('/:id/revoke', requireAuth, ctrl.revokeToken);
router.get('/:id/logs',    requireAuth, ctrl.getTokenLogs);

module.exports = router;
