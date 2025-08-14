const route = require('express').Router()
const secured = require('../middlewere/secured')
const dbmodel = require('../models/dbmodels')
const loadDashboard = require('../middlewere/loaddashboard');
const upload = require('../middlewere/profileupload')

// for the database
route.get('/dashboard', secured, loadDashboard, async (req, res) => {
  const id = req.user.id
  try {
    const entries = await dbmodel.getTotalEntries(id)
    const mood = await dbmodel.getMood(id)
    const entryChartData = await dbmodel.getEntryFrequency(id)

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
    console.error('Search Error:', err);
    res.status(500).send('Search failed.');
  }
});

// GET /entries/search
route.get('/entries/search', secured, loadDashboard, async (req, res) => {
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
});

// route for all entries
route.get('/entries', secured, loadDashboard, async (req, res) => {
  try {
    const userId = req.user.id;
    const entries = await dbmodel.getAllEntries(userId);


    res.render('entries', {
      entries: entries,
      user: req.user
    });
  } catch (err) {
    console.error('Dashboard Error:', err);
    res.status(500).send('Could not load dashboard.');
  }
});

// route to add entries
route.get('/new-entry', secured, loadDashboard, (req, res) => {
  res.render('new-entry', {
    user: req.user
  });
});
route.post('/new-entry', secured, loadDashboard, async (req, res) => {
  try {
    const { title, content, date, mood } = req.body
    const user = req.user.id

    if (!title || !date || !content || !mood) {
      return res.status(400).send('All input fields are required.');
    }


    const creatEntry = await dbmodel.makeNewEntries(user, title, content, date, mood)
    if (creatEntry) {
      // req.flash('success_msg', 'Entry added successfully');
      return res.redirect('/entries');
    } else {
      return res.status(500).send('Failed to create entry.');
    }

  } catch (error) {
    console.error('Error Entry:', error);
    return res.status(500).json({ message: `Error entry: ${error.message}` });
  }

});

// route to delete entry
route.post('/delete-entry/:id', secured, loadDashboard, async (req, res) => {
  try {
    const entryId = req.params.id;
    const userId = req.user.id;

    const result = await dbmodel.deleteEntryById(entryId, userId);
    res.redirect('/entries');
  } catch (error) {
    console.error('Delete Error:', error);
    res.status(500).send('Could not delete entry.');
  }
});

// route to read the full details of an entry
route.get('/entries/:id', secured, loadDashboard, async (req, res) => {
  try {
    const entryId = req.params.id;
    const userId = req.user.id;

    const entry = await dbmodel.getEntryById(entryId, userId); // secure: must belong to logged-in user

    if (!entry) {
      return res.status(404).send('Entry not found or unauthorized.');
    }

    res.render('readentry', { entry, user: req.user });
  } catch (err) {
    console.error('Read Entry Error:', err);
    res.status(500).send('Error loading entry.');
  }
});


route.get('/moods', secured, loadDashboard, (req, res) => {
  res.render('moods', { user: req.user })

});
route.get('/goals', secured, loadDashboard, (req, res) => { res.render('goals', { user: req.user }) });
route.get('/reminders', secured, loadDashboard, (req, res) => { res.render('reminders', { user: req.user }) });
route.get('/settings/updateUser', secured, loadDashboard,(req, res) => {
 
  res.render('settings', { user: req.user })
});
route.get('/settings/delete-account', secured, loadDashboard,(req, res) => {
 
  res.render('settings', { user: req.user })
});
route.post('/settings/updateUser', secured, upload.single('profile_pic'), loadDashboard, async (req, res) => {
  const id = req.user.id;
  const { username, email } = req.body;
  const profilePic = req.file ? '/uploads/' + req.file.filename : req.user.profile_pic;

  try {
    const updateUser = await dbmodel.updateUser(username, email, profilePic, id);
    
    if (updateUser) {
      return res.redirect('/settings/updateUser?success=1'); 
    }

    return res.redirect('/settings/updateUser?error=1'); 
  } catch (err) {
    console.error('Update error:', err);
    return res.status(500).send('Something went wrong'); 
  }
});
route.post('/settings/delete-account', secured, loadDashboard, async (req, res) => {
  try {
    const delete_user = await dbmodel.deleteAccount(req.user.id); 

    if (delete_user) {
      req.logout(() => {
        return res.redirect('/'); 
      });
    } else {
      return res.redirect('/settings/delete-account?delete_error=1');
    }
  } catch (err) {
    console.error('Account deletion failed:', err);
    return res.status(500).send('Something went wrong');
  }
});

module.exports = route