const router = require('express').Router();
const { auth } = require('../middleware/auth');
const { getDashboardSummary } = require('../controllers/dashboardController');

router.get('/summary', auth, getDashboardSummary);

module.exports = router;
