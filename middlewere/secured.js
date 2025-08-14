// middleware/requireAuth.js
module.exports = function secured(req, res, next) {
  if (!req.isAuthenticated()) {
    console.log('User not authenticated');
    return res.redirect('/');
  }
  next();
};
function secured(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }
  res.status(401).send('User not authenticated');
}
