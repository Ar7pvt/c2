const User = require('../models/User');
const Project = require('../models/Project');
const Transaction = require('../models/Transaction');
const { generateEmissionInsight } = require('../services/aiService');

function buildMonthlySeries(transactions) {
  const monthMap = {};
  transactions.forEach((tx) => {
    const month = new Date(tx.createdAt).toLocaleString('en-US', { month: 'short' });
    monthMap[month] = (monthMap[month] || 0) + tx.credits;
  });

  return Object.entries(monthMap).map(([month, credits]) => ({
    month,
    emissions: Math.max(80, 800 - credits * 0.5)
  }));
}

async function getDashboardSummary(req, res) {
  try {
    const role = req.query.role || req.user?.role || 'company';
    const userId = req.user?.id;

    let totalEmissions = 0;
    let creditsOwned = 0;
    let creditsSold = 0;
    let neutralityProgress = 0;
    let sustainabilityScore = 0;
    let insight = '';

    const txFilters = {};
    if (role === 'company' && userId) txFilters.buyer = userId;
    if (role === 'project-owner' && userId) txFilters.seller = userId;

    const transactions = await Transaction.find(txFilters).sort({ createdAt: -1 }).limit(200);
    const lineData = buildMonthlySeries(transactions);

    if (role === 'company') {
      const user = userId ? await User.findById(userId) : null;
      creditsOwned = user?.walletCredits || transactions.reduce((sum, tx) => sum + tx.credits, 0);
      totalEmissions = Math.max(100, 1200 - creditsOwned * 0.3);
      creditsSold = 0;
    } else if (role === 'project-owner') {
      const projectIds = await Project.find(userId ? { owner: userId } : {}).distinct('_id');
      const ownerTx = userId
        ? transactions
        : await Transaction.find({ project: { $in: projectIds } }).sort({ createdAt: -1 }).limit(200);
      creditsSold = ownerTx.reduce((sum, tx) => sum + tx.credits, 0);
      totalEmissions = Math.max(100, 900 - creditsSold * 0.2);
      creditsOwned = 0;
    } else {
      const allTx = await Transaction.find().sort({ createdAt: -1 }).limit(300);
      const allUsers = await User.find();
      creditsOwned = allUsers.reduce((sum, user) => sum + (user.walletCredits || 0), 0);
      creditsSold = allTx.reduce((sum, tx) => sum + tx.credits, 0);
      totalEmissions = Math.max(100, 5000 - creditsSold * 0.15);
    }

    neutralityProgress = Math.min(100, Number(((creditsOwned + creditsSold) / 50).toFixed(1)));
    sustainabilityScore = Math.max(0, Number((100 - totalEmissions / 120).toFixed(1)));
    insight = generateEmissionInsight({ yearlyEmissions: totalEmissions * 12, industry: 'general' });

    return res.json({
      role,
      metrics: { totalEmissions, creditsOwned, creditsSold, neutralityProgress, sustainabilityScore },
      lineData: lineData.length ? lineData : [{ month: 'Now', emissions: totalEmissions }],
      barData: [
        { name: 'Credits Owned', value: creditsOwned },
        { name: 'Credits Sold', value: creditsSold }
      ],
      aiInsight: insight
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load dashboard summary', error: error.message });
  }
}

module.exports = { getDashboardSummary };
