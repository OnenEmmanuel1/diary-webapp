const passport = require('passport');
const router = require('express').Router();

// Facebook login route
router.get('/facebook',
  passport.authenticate('facebook', { scope: ['email'] })
);

// Facebook callback
router.get('/facebook/callback',
  passport.authenticate('facebook', {
    failureRedirect: '/',
    successRedirect: '/diary/dashboard'
  })
);

module.exports = router;
