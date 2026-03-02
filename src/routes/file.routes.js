const router = require('express').Router();
const ctrl   = require('../controllers/file.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const upload  = require('../middleware/upload.middleware');
const { uploadLimiter } = require('../middleware/rateLimit.middleware');

router.get('/upload',  requireAuth, ctrl.showUpload);
router.post('/upload', requireAuth, uploadLimiter, upload.single('file'), ctrl.uploadFile);
router.delete('/:id',  requireAuth, ctrl.deleteFile);

module.exports = router;
