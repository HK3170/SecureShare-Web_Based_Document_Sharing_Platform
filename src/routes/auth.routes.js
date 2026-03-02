const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/auth.controller');
const { loginLimiter } = require('../middleware/rateLimit.middleware');

router.get('/login',    ctrl.showLogin);
router.get('/register', ctrl.showRegister);
router.get('/logout',   ctrl.logout);

router.post('/register',
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ctrl.register
);

router.post('/login',
  loginLimiter,
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
  ctrl.login
);

module.exports = router;
