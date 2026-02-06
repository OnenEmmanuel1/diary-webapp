const bcrypt = require('bcrypt');
const dbmodels = require('../models/dbmodels');
const userEvent = require('../config/events').userEvent;

exports.getLoginPage = (req, res) => {
    res.render('home', { layout: false });
};

exports.login = (req, res) => {
    userEvent.emit('userlogin', req.user);
    res.redirect('/diary/dashboard');
};

exports.signup = async (req, res) => {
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
            userEvent.emit('userlogin', req.user);
            return res.redirect('/diary/dashboard');
        });

    } catch (error) {
        console.error('Error registering user:', error);
        return res.status(500).json({ message: `Error registering user: ${error.message}` });
    }
};

exports.logout = (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);
        res.redirect('/');
    });
};
