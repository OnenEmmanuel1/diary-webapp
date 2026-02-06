const dbmodel = require('../models/dbmodels');

exports.getDashboard = async (req, res) => {
    const id = req.user.id;
    try {
        const entries = await dbmodel.getTotalEntries(id);
        const mood = await dbmodel.getMood(id);
        const entryChartData = await dbmodel.getEntryFrequency(id);

        const prompts = [
            "What made you smile today?",
            "What’s something you’re looking forward to?",
            "Describe a recent win or achievement.",
            "How do you define happiness?",
            "What's something you wish you could say to someone?",
            "How was your day today?"
        ];
        const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];

        res.render('diarypage', {
            entry: entries,
            mood: mood,
            user: req.user,
            prompt: randomPrompt,
            entryChartData
        });
    } catch (err) {
        console.error('Dashboard Error:', err);
        res.status(500).send('Load failed.');
    }
};

exports.searchEntries = async (req, res) => {
    try {
        const userId = req.user.id;
        const searchQuery = req.query.q;
        const results = await dbmodel.searchEntries(userId, searchQuery);

        res.render('entries', {
            entries: results,
            user: req.user
        });
    } catch (err) {
        console.error('Search Error:', err);
        res.status(500).send('Search failed.');
    }
};

exports.getAllEntries = async (req, res) => {
    try {
        const userId = req.user.id;
        const entries = await dbmodel.getAllEntries(userId);

        res.render('entries', {
            entries: entries,
            user: req.user
        });
    } catch (err) {
        console.error('Entries Error:', err);
        res.status(500).send('Could not load entries.');
    }
};

exports.getNewEntryPage = (req, res) => {
    res.render('new-entry', {
        user: req.user
    });
};

exports.createEntry = async (req, res) => {
    try {
        const { title, content, date, mood } = req.body;
        const user = req.user.id;

        if (!title || !date || !content || !mood) {
            return res.status(400).json({
                success: false,
                message: 'All input fields are required.'
            });
        }

        const createEntry = await dbmodel.makeNewEntries(user, title, content, date, mood);
        if (createEntry) {
            return res.json({
                success: true,
                message: 'Entry added successfully!'
            });
        } else {
            return res.status(500).json({
                success: false,
                message: 'Failed to create entry.'
            });
        }
    } catch (error) {
        console.error('Error Entry:', error);
        return res.status(500).json({
            success: false,
            message: `Error entry: ${error.message}`
        });
    }
};

exports.deleteEntry = async (req, res) => {
    try {
        const entryId = req.params.id;
        const userId = req.user.id;

        await dbmodel.deleteEntryById(entryId, userId);
        res.redirect('/diary/entries');
    } catch (error) {
        console.error('Delete Error:', error);
        res.status(500).send('Could not delete entry.');
    }
};

exports.getEntryById = async (req, res) => {
    try {
        const entryId = req.params.id;
        const userId = req.user.id;

        const entry = await dbmodel.getEntryById(entryId, userId);

        if (!entry) {
            return res.status(404).send('Entry not found or unauthorized.');
        }

        res.render('readentry', { entry, user: req.user });
    } catch (err) {
        console.error('Read Entry Error:', err);
        res.status(500).send('Error loading entry.');
    }
};

exports.getMoods = (req, res) => {
    res.render('moods', { user: req.user });
};

exports.getGoals = (req, res) => {
    res.render('goals', { user: req.user });
};

exports.getReminders = (req, res) => {
    res.render('reminders', { user: req.user });
};
