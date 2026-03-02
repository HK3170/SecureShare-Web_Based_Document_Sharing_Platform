/** Protect routes — redirect to login if not authenticated */
const requireAuth = (req, res, next) => {
  if (req.session && req.session.user) return next();
  if (req.xhr || req.headers.accept?.includes('json')) {
    return res.status(401).json({ error: 'Unauthorised' });
  }
  req.session.returnTo = req.originalUrl;
  res.redirect('/auth/login');
};

module.exports = { requireAuth };
