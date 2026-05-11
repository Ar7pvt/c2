const router = require('express').Router();
const { auth, allowRoles } = require('../middleware/auth');
const { buyCredits, transactions } = require('../controllers/marketController');

router.post('/buy', auth, allowRoles('company', 'project-owner', 'admin'), buyCredits);
router.get('/transactions', auth, transactions);

module.exports = router;
