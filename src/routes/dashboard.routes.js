const router = require('express').Router();
const ctrl   = require('../controllers/dashboard.controller');
const { requireAuth } = require('../middleware/auth.middleware');

router.get('/',                    (req, res) => res.render('home', { title: 'SecureShare' }));
router.get('/dashboard',           requireAuth, ctrl.showDashboard);
router.get('/dashboard/share/:id', requireAuth, ctrl.showShareDetail);

module.exports = router;
