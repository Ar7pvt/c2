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

function buildSalesByMonth(transactions) {
  const monthMap = {};
  transactions.forEach((tx) => {
    const month = new Date(tx.createdAt).toLocaleString('en-US', { month: 'short' });
    monthMap[month] = (monthMap[month] || 0) + (Number(tx.credits) || 0);
  });
  return Object.entries(monthMap).map(([month, creditsSold]) => ({ month, creditsSold }));
}

function buildPurchasesByMonth(transactions) {
  const monthMap = {};
  transactions.forEach((tx) => {
    const month = new Date(tx.createdAt).toLocaleString('en-US', { month: 'short' });
    monthMap[month] = (monthMap[month] || 0) + (Number(tx.credits) || 0);
  });
  return Object.entries(monthMap).map(([month, creditsBought]) => ({ month, creditsBought }));
}

async function getDashboardSummary(req, res) {
  try {
    const role = req.user?.role || 'company';
    const userId = req.user?.id;

    let totalEmissions = 0;
    let creditsOwned = 0;
    let creditsSold = 0;
    let revenueFromSales = 0;
    let spentOnPurchases = 0;
    let neutralityProgress = 0;
    let sustainabilityScore = 0;
    let insight = '';

    const txFilters = {};
    if (role === 'company' && userId) txFilters.buyer = userId;
    if (role === 'project-owner' && userId) txFilters.seller = userId;

    const transactions = await Transaction.find(txFilters)
      .sort({ createdAt: -1 })
      .limit(200)
      .populate('buyer', 'name email')
      .populate('seller', 'name email companyName')
      .populate('project', 'name category')
      .lean();

    const lineData = buildMonthlySeries(transactions);
    const salesLineData = buildSalesByMonth(transactions);
    const purchaseLineData = buildPurchasesByMonth(transactions);

    let recentSales = [];
    let recentPurchases = [];

    if (role === 'company') {
      const user = userId ? await User.findById(userId) : null;
      creditsOwned = user?.walletCredits || transactions.reduce((sum, tx) => sum + (tx.credits || 0), 0);
      totalEmissions = Math.max(100, 1200 - creditsOwned * 0.3);
      creditsSold = 0;
      revenueFromSales = 0;
      spentOnPurchases = Number(
        transactions.reduce((sum, tx) => sum + (Number(tx.totalAmount) || 0), 0).toFixed(2)
      );

      recentPurchases = transactions.slice(0, 25).map((tx) => ({
        id: String(tx._id),
        createdAt: tx.createdAt,
        credits: tx.credits,
        totalAmount: tx.totalAmount,
        pricePerCredit: tx.pricePerCredit,
        sellerName: tx.seller?.name || 'Unknown seller',
        sellerEmail: tx.seller?.email || '',
        projectName: tx.project?.name || 'Project',
        txHash: tx.txHash
      }));
    } else if (role === 'project-owner') {
      const projectIds = await Project.find(userId ? { owner: userId } : {}).distinct('_id');
      const ownerTx = userId
        ? transactions
        : await Transaction.find({ project: { $in: projectIds } })
            .sort({ createdAt: -1 })
            .limit(200)
            .populate('buyer', 'name email')
            .populate('seller', 'name email companyName')
            .populate('project', 'name category')
            .lean();

      creditsSold = ownerTx.reduce((sum, tx) => sum + (Number(tx.credits) || 0), 0);
      revenueFromSales = Number(
        ownerTx.reduce((sum, tx) => sum + (Number(tx.totalAmount) || 0), 0).toFixed(2)
      );
      totalEmissions = Math.max(100, 900 - creditsSold * 0.2);
      creditsOwned = 0;

      recentSales = ownerTx.slice(0, 25).map((tx) => ({
        id: String(tx._id),
        createdAt: tx.createdAt,
        credits: tx.credits,
        totalAmount: tx.totalAmount,
        pricePerCredit: tx.pricePerCredit,
        buyerName: tx.buyer?.name || 'Unknown buyer',
        buyerEmail: tx.buyer?.email || '',
        projectName: tx.project?.name || 'Project',
        txHash: tx.txHash
      }));
    } else {
      const allTx = await Transaction.find().sort({ createdAt: -1 }).limit(300).lean();
      const allUsers = await User.find();
      creditsOwned = allUsers.reduce((sum, user) => sum + (user.walletCredits || 0), 0);
      creditsSold = allTx.reduce((sum, tx) => sum + (tx.credits || 0), 0);
      revenueFromSales = Number(allTx.reduce((sum, tx) => sum + (Number(tx.totalAmount) || 0), 0).toFixed(2));
      totalEmissions = Math.max(100, 5000 - creditsSold * 0.15);
    }

    neutralityProgress = Math.min(100, Number(((creditsOwned + creditsSold) / 50).toFixed(1)));
    sustainabilityScore = Math.max(0, Number((100 - totalEmissions / 120).toFixed(1)));
    insight = generateEmissionInsight({ yearlyEmissions: totalEmissions * 12, industry: 'general' });

    const creditsPurchasedLifetime =
      role === 'company' ? transactions.reduce((s, tx) => s + (Number(tx.credits) || 0), 0) : 0;

    const barData =
      role === 'company'
        ? [
            { name: 'Credits in wallet', value: creditsOwned },
            { name: 'Credits purchased (lifetime)', value: creditsPurchasedLifetime }
          ]
        : [
            { name: 'Credits Owned', value: creditsOwned },
            { name: 'Credits Sold', value: creditsSold }
          ];

    const purchaseSeries =
      role === 'company'
        ? purchaseLineData.length
          ? purchaseLineData
          : [{ month: 'Now', creditsBought: 0 }]
        : [{ month: 'Now', creditsBought: 0 }];

    return res.json({
      role,
      metrics: {
        totalEmissions,
        creditsOwned,
        creditsSold,
        revenueFromSales,
        spentOnPurchases,
        neutralityProgress,
        sustainabilityScore
      },
      lineData: lineData.length ? lineData : [{ month: 'Now', emissions: totalEmissions }],
      salesLineData: salesLineData.length ? salesLineData : [{ month: 'Now', creditsSold: 0 }],
      purchaseLineData: purchaseSeries,
      barData,
      recentSales,
      recentPurchases,
      aiInsight: insight
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load dashboard summary', error: error.message });
  }
}

module.exports = { getDashboardSummary };
