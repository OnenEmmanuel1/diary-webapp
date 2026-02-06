const dbmodel = require('../models/dbmodels');

exports.getUpdateUserPage = (req, res) => {
    res.render('settings', { user: req.user });
};

exports.getDeleteAccountPage = (req, res) => {
    res.render('settings', { user: req.user });
};

exports.updateUser = async (req, res) => {
    const id = req.user.id;
    const { username, email } = req.body;
    const profilePic = req.file ? '/uploads/' + req.file.filename : req.user.profile_pic;

    try {
        const updateUser = await dbmodel.updateUser(username, email, profilePic, id);

        if (updateUser) {
            return res.redirect('/diary/settings/updateUser?success=1');
        }

        return res.redirect('/diary/settings/updateUser?error=1');
    } catch (err) {
        console.error('Update error:', err);
        return res.status(500).send('Something went wrong');
    }
};

exports.deleteAccount = async (req, res) => {
    try {
        const delete_user = await dbmodel.deleteAccount(req.user.id);

        if (delete_user) {
            req.logout((err) => {
                if (err) console.error('Logout error during deletion:', err);
                return res.redirect('/');
            });
        } else {
            return res.redirect('/diary/settings/delete-account?delete_error=1');
        }
    } catch (err) {
        console.error('Account deletion failed:', err);
        return res.status(500).send('Something went wrong');
    }
};
