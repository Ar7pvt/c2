const router = require('express').Router();
const { auth } = require('../middleware/auth');
const { calculate } = require('../controllers/calculatorController');

router.post('/', auth, calculate);

module.exports = router;
