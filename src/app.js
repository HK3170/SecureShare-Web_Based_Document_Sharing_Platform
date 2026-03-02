const express      = require('express');
const helmet       = require('helmet');
const morgan       = require('morgan');
const cors         = require('cors');
const session      = require('express-session');
const MongoStore   = require('connect-mongo');
const path         = require('path');

const authRoutes   = require('./routes/auth.routes');
const fileRoutes   = require('./routes/file.routes');
const tokenRoutes  = require('./routes/token.routes');
const shareRoutes  = require('./routes/share.routes');
const dashRoutes   = require('./routes/dashboard.routes');

const app = express();

// ─── Security Headers ──────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc:  ["'self'", "'unsafe-inline'", "cdn.jsdelivr.net"],
      styleSrc:   ["'self'", "'unsafe-inline'", "cdn.jsdelivr.net"],
      imgSrc:     ["'self'", "data:"],
    }
  }
}));

// ─── Middleware ────────────────────────────────────────
app.use(morgan('dev'));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

// ─── Session ──────────────────────────────────────────
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI || 'mongodb://localhost:27017/secureshare'
  }),
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000  // 24 hours
  }
}));

// ─── View Engine ──────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

// ─── Make user available in all views ─────────────────
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

// ─── Routes ───────────────────────────────────────────
app.use('/auth',      authRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/tokens',tokenRoutes);
app.use('/share',     shareRoutes);
app.use('/',          dashRoutes);

// ─── 404 ──────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).render('partials/error', {
    title: '404 Not Found',
    message: 'The page you are looking for does not exist.'
  });
});

// ─── Global Error Handler ─────────────────────────────
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  const status = err.status || 500;
  const message = process.env.NODE_ENV === 'production'
    ? 'An internal error occurred.'
    : err.message;
  if (req.xhr || req.headers.accept?.includes('json')) {
    return res.status(status).json({ error: message });
  }
  res.status(status).render('partials/error', { title: 'Error', message });
});

module.exports = app;
