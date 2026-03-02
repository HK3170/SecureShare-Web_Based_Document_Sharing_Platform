const router = require('express').Router();
const ctrl   = require('../controllers/share.controller');
const { accessLimiter } = require('../middleware/rateLimit.middleware');

router.get( '/:token',          accessLimiter, ctrl.accessShare);
router.post('/:token/unlock',   accessLimiter, ctrl.unlockShare);
router.get( '/:token/download', accessLimiter, ctrl.downloadFile);

module.exports = router;
