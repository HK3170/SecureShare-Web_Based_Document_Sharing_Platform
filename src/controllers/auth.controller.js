const { validationResult } = require('express-validator');
const User = require('../models/User');

const showLogin = (req, res) => {
  res.render('auth/login', { title: 'Sign In', error: null });
};

const showRegister = (req, res) => {
  res.render('auth/register', { title: 'Register', error: null });
};

const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('auth/register', { title: 'Register', error: errors.array()[0].msg });
  }
  const { name, email, password } = req.body;
  try {
    const exists = await User.findOne({ email });
    if (exists) return res.render('auth/register', { title: 'Register', error: 'Email already registered.' });

    const user = await User.create({ name, email, passwordHash: password });
    req.session.user = { id: user._id, name: user.name, email: user.email };
    res.redirect('/dashboard');
  } catch (err) {
    res.render('auth/register', { title: 'Register', error: 'Registration failed. Please try again.' });
  }
};

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('auth/login', { title: 'Sign In', error: errors.array()[0].msg });
  }
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !(await user.verifyPassword(password))) {
      return res.render('auth/login', { title: 'Sign In', error: 'Invalid email or password.' });
    }
    req.session.user = { id: user._id, name: user.name, email: user.email };
    const returnTo = req.session.returnTo || '/dashboard';
    delete req.session.returnTo;
    res.redirect(returnTo);
  } catch (err) {
    res.render('auth/login', { title: 'Sign In', error: 'Login failed. Please try again.' });
  }
};

const logout = (req, res) => {
  req.session.destroy(() => res.redirect('/'));
};

module.exports = { showLogin, showRegister, register, login, logout };
