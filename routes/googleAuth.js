const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const dbModels = require('../models/dbmodels');
const router = require('express').Router();


// Google OAuth Strategy
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_CALLBACKURL
}, async (accessToken, refreshToken, profile, done) => {
  try {
    const providerId = profile.id;
    const name = profile.displayName;
    const email = profile.emails?.[0]?.value || null;
    const photo = profile.photos?.[0]?.value || null;
    const provider = profile.provider;

    if (!email || !providerId) {
      return done(new Error("Incomplete profile data"), null);
    }

    // First check by provider ID
    let user = await dbModels.checkUserByProviderId(providerId);
    if (user && user.length > 0) {
      return done(null, user[0]);
    }

    // Then check if email already exists
    let userByEmail = await dbModels.checkUserByEmail(email);
    if (userByEmail && userByEmail.length > 0) {
      return done(null, userByEmail[0]); // skip creating a new one
    }

    // Else, create new user
    const newUser = await dbModels.createUserByProvider(email, name, photo, provider, providerId);
    const fullUser = await dbModels.checkUserByUserId(newUser.insertId);
    return done(null, fullUser[0]);

  } catch (error) {
    return done(error, null);
  }
}
));

// Passport Session Handling
passport.serializeUser((user, done) => {
  // Store user ID in session
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await dbModels.checkUserByUserId(id);
    if (user && user.length > 0) {
      return done(null, user[0]);
    } else {
      return done(new Error("User not found during deserialization"), null);
    }
  } catch (err) {
    return done(err, null);
  }
});

// Auth Routes
router.get('/auth/google',passport.authenticate('google', { 
  scope: ['profile', 'email'] }));

router.get('/auth/google/callback',passport.authenticate('google', {
  successRedirect: '/dashboard',
  failureRedirect: '/',
}));

module.exports = router;
