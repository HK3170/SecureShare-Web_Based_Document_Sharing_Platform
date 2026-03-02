const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { error: 'Too many login attempts. Try again in 1 minute.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: { error: 'Upload limit reached. Try again later.' },
});

const accessLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: 'Too many access attempts. Please slow down.',
});

module.exports = { loginLimiter, uploadLimiter, accessLimiter };
