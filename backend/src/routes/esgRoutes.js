const router = require('express').Router();
const { auth } = require('../middleware/auth');
const { exportEsgPdf } = require('../controllers/esgController');

router.get('/export', auth, exportEsgPdf);

module.exports = router;
