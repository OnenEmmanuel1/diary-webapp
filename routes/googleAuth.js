const passport = require('passport');
const router = require('express').Router();

// Auth Routes
router.get('/google', passport.authenticate('google', {
  scope: ['profile', 'email']
}));

router.get('/google/callback', passport.authenticate('google', {
  successRedirect: '/diary/dashboard',
  failureRedirect: '/',
}));

module.exports = router;
