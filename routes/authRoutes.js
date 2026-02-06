const express = require('express');
const router = express.Router();
const passport = require('passport');
const upload = require('../middleware/profileupload');
const authController = require('../controllers/authController');

// Routes relative to /auth
router.get('/login', authController.getLoginPage);

router.post('/login', passport.authenticate('local', {
    failureRedirect: '/'
}), authController.login);

router.post('/signup', upload.single('profile'), authController.signup);

router.get('/logout', authController.logout);

module.exports = router;
