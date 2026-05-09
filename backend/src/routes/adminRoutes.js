const router = require('express').Router();
const { auth, allowRoles } = require('../middleware/auth');
const Transaction = require('../models/Transaction');
const { detectAnomaly } = require('../services/aiService');

router.get('/fraud', auth, allowRoles('admin'), async (req, res) => {
  const transactions = await Transaction.find().sort({ createdAt: -1 }).limit(500);
  const report = detectAnomaly(transactions);
  res.json(report);
});

module.exports = router;
