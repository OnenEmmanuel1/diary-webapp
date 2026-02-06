const dbmodel = require('../models/dbmodels')
const loadDashboard = async (req, res, next) => {
  try {
    const userDashboard = await dbmodel.userDashboard(req.user.id);
    req.userDashboard = userDashboard || [];
    next();
  } catch (error) {
    console.error('Error loading user dashboard:', error);
    return res.status(500).json({
      message: `Error loading dashboard: ${error.message}`
    });
  }
};
module.exports =loadDashboard