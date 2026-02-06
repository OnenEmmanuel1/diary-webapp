const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const bcrypt = require('bcrypt');
const db = require('./databsaeconfig');
const dbmodels = require('../models/dbmodels');

// Session Handling
passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = (dbmodels.checkUserByUserId) ? await dbmodels.checkUserByUserId(id) : null;
        if (user && user.length > 0) {
            return done(null, user[0]);
        }

        // Fallback for local users
        db.query('SELECT * FROM users WHERE id = ?', [id], (err, results) => {
            if (err) return done(err);
            if (!results || results.length === 0) return done(null, false);
            done(null, results[0]);
        });
    } catch (err) {
        done(err);
    }
});

// Local Strategy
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

// Google Strategy
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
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

            if (!email || !providerId) return done(new Error("Incomplete profile data"), null);

            let user = await dbmodels.checkUserByProviderId(providerId);
            if (user && user.length > 0) return done(null, user[0]);

            let userByEmail = await dbmodels.checkUserByEmail(email);
            if (userByEmail && userByEmail.length > 0) return done(null, userByEmail[0]);

            const newUser = await dbmodels.createUserByProvider(email, name, photo, provider, providerId);
            const fullUser = await dbmodels.checkUserByUserId(newUser.insertId);
            return done(null, fullUser[0]);
        } catch (error) {
            return done(error, null);
        }
    }));
}

// Facebook Strategy
if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
    passport.use(new FacebookStrategy({
        clientID: process.env.FACEBOOK_APP_ID,
        clientSecret: process.env.FACEBOOK_APP_SECRET,
        callbackURL: process.env.FACEBOOK_CALLBACKURL,
        profileFields: ['id', 'displayName', 'photos', 'email']
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            const providerId = profile.id;
            const name = profile.displayName;
            const email = profile.emails?.[0]?.value || null;
            const photo = profile.photos?.[0]?.value || null;
            const provider = profile.provider;

            let user = await dbmodels.checkUserByProviderId(providerId);
            if (user && user.length > 0) return done(null, user[0]);

            let userByEmail = await dbmodels.checkUserByEmail(email);
            if (userByEmail && userByEmail.length > 0) return done(null, userByEmail[0]);

            const newUser = await dbmodels.createUserByProvider(email, name, photo, provider, providerId);
            const fullUser = await dbmodels.checkUserByUserId(newUser.insertId);
            return done(null, fullUser[0]);
        } catch (err) {
            return done(err, null);
        }
    }));
}

module.exports = passport;
