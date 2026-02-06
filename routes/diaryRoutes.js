const router = require('express').Router();
const secured = require('../middleware/secured');
const loadDashboard = require('../middleware/loaddashboard');
const upload = require('../middleware/profileupload');
const diaryController = require('../controllers/diaryController');
const userController = require('../controllers/userController');

// Diary Routes
router.get('/dashboard', secured, loadDashboard, diaryController.getDashboard);
router.get('/entries/search', secured, loadDashboard, diaryController.searchEntries);
router.get('/entries', secured, loadDashboard, diaryController.getAllEntries);
router.get('/new-entry', secured, loadDashboard, diaryController.getNewEntryPage);
router.post('/new-entry', secured, loadDashboard, diaryController.createEntry);
router.post('/delete-entry/:id', secured, loadDashboard, diaryController.deleteEntry);
router.get('/entries/:id', secured, loadDashboard, diaryController.getEntryById);
router.get('/moods', secured, loadDashboard, diaryController.getMoods);
router.get('/goals', secured, loadDashboard, diaryController.getGoals);
router.get('/reminders', secured, loadDashboard, diaryController.getReminders);

// User/Settings Routes
router.get('/settings/updateUser', secured, loadDashboard, userController.getUpdateUserPage);
router.get('/settings/delete-account', secured, loadDashboard, userController.getDeleteAccountPage);
router.post('/settings/updateUser', secured, upload.single('profile_pic'), loadDashboard, userController.updateUser);
router.post('/settings/delete-account', secured, loadDashboard, userController.deleteAccount);

module.exports = router;