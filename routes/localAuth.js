const express = require('express');
const router = express.Router();
const db = require('../config/databsaeconfig');
const bcrypt = require('bcrypt');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const upload = require('../middlewere/profileupload');
const dbmodels = require('../models/dbmodels');

passport.use(new LocalStrategy({ usernameField: 'identifier' }, async (identifier, password, done) => {
  try {
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
    const user = isEmail
      ? await dbmodels.getUserByEmail(identifier)
      : await dbmodels.getUserByUsername(identifier);

    if (!user) {
      return done(null, false, { message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return done(null, false, { message: 'Incorrect password' });
    }

    return done(null, user);
  } catch (err) {
    return done(err);
  }
}));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser((id, done) => {
  db.query('SELECT * FROM users WHERE id = ?', [id], (err, results) => {
    if (err) return done(err);
    if (!results || results.length === 0) return done(null, false);
    done(null, results[0]);
  });
});


// GET Login Page
router.get('/login', (req, res) => {
  res.render('home', { layout: false });
});

// POST Login
router.post('/login', passport.authenticate('local', {
  successRedirect: '/dashboard',
  failureRedirect: '/',
}));

// Signup Route
router.post('/diary/signup', upload.single('profile'), async (req, res) => {
  const { username, email, password } = req.body;
  const profilePic = req.file ? `/uploads/${req.file.filename}` : null;

  if (!username || !password || !email || !profilePic) {
    return res.status(400).send('All input fields are required.');
  }

  try {
    const existingUserByUsername = await dbmodels.getUserByUsername(username);
    const existingUserByEmail = await dbmodels.getUserByEmail(email);

    if (existingUserByUsername || existingUserByEmail) {
      return res.redirect('/?error=User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const createUser = await dbmodels.registerUser(username, email, hashedPassword, profilePic);

    const user = {
      id: createUser.insertId,
      username,
      email,
      profilePic
    };

    req.login(user, (err) => {
      if (err) {
        console.error("Auto-login failed after signup:", err);
        return res.redirect('/');
      }
      return res.redirect('/dashboard');
    });

  } catch (error) {
    console.error('Error registering user:', error);
    return res.status(500).json({ message: `Error registering user: ${error.message}` });
  }
});

// Logout Route
router.get('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect('/');
  });
});

module.exports = router;
