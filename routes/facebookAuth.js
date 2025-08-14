// routes/facebookAuth.js

const express = require('express');
const passport = require('passport');
const FacebookStrategy = require('passport-facebook').Strategy;
const dbModels = require('../models/dbmodels'); // your database logic

const router = express.Router();

// Facebook Strategy
passport.use(new FacebookStrategy({
    clientID: process.env.FACEBOOK_APP_ID, // from Facebook Developer dashboard
    clientSecret: process.env.FACEBOOK_APP_SECRET,
    callbackURL: process.env.FACEBOOK_CALLBACK_URL,
    profileFields: ['id', 'displayName', 'emails', 'photos']
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      const providerId = profile.id;
      const name = profile.displayName;
      const email = profile.emails?.[0]?.value || null;
      const photo = profile.photos?.[0]?.value || null;
      const provider = profile.provider;

      // Check if user exists by providerId
      let user = await dbModels.checkUserByProviderId(providerId);

      if (user.length > 0) {
        return done(null, user[0]);
      }

      // If email exists, prevent duplicate entry
      if (email) {
        const emailUser = await dbModels.checkUserByEmail(email);
        if (emailUser.length > 0) {
          return done(null, emailUser[0]); // Return existing user by email
        }
      }

      // Else, create a new user
      const newUser = await dbModels.createUserByProvider(email, name, photo, provider, providerId);
      const fullUser = await dbModels.checkUserByUserId(newUser.insertId);
      return done(null, fullUser[0]);

    } catch (error) {
      return done(error, null);
    }
  }
));

// Serialize / Deserialize
passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await dbModels.checkUserByUserId(id);
    done(null, user[0]);
  } catch (err) {
    done(err, null);
  }
});

// Facebook login route
router.get('/auth/facebook',
  passport.authenticate('facebook', { scope: ['email'] })
);

// Facebook callback
router.get('/auth/facebook/callback',
  passport.authenticate('facebook', {
    failureRedirect: '/',
    successRedirect: '/dashboard'
  })
);

module.exports = router;
