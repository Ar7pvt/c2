const User = require('../models/User');
const Project = require('../models/Project');
const Transaction = require('../models/Transaction');
const { detectAnomaly } = require('../services/aiService');

let platformSettings = {
  marketplaceFeePercent: 2,
  listingRulesSummary: 'Projects require verification documents and admin approval before credits are tradable.',
  auditLogRetentionDays: 90
};

let announcements = [];

async function getStats(req, res) {
  try {
    const [usersByRole, projectsByStatus, txSummary, walletSum] = await Promise.all([
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      Project.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Transaction.aggregate([
        { $match: { status: 'completed' } },
        {
          $group: {
            _id: null,
            transactionCount: { $sum: 1 },
            totalVolume: { $sum: { $ifNull: ['$totalAmount', 0] } },
            creditsTraded: { $sum: { $ifNull: ['$credits', 0] } }
          }
        }
      ]),
      User.aggregate([{ $group: { _id: null, walletCredits: { $sum: { $ifNull: ['$walletCredits', 0] } } } }])
    ]);

    const tx = txSummary[0] || { transactionCount: 0, totalVolume: 0, creditsTraded: 0 };
    const wallets = walletSum[0] || { walletCredits: 0 };

    res.json({
      usersByRole,
      projectsByStatus,
      transactions: tx,
      totalWalletCredits: wallets.walletCredits,
      userTotal: await User.countDocuments(),
      projectTotal: await Project.countDocuments()
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load stats', error: error.message });
  }
}

async function listUsers(req, res) {
  try {
    const users = await User.find().sort({ createdAt: -1 }).select('-password').lean();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to list users', error: error.message });
  }
}

async function patchUser(req, res) {
  try {
    const { userId } = req.params;
    if (String(userId) === String(req.user.id)) {
      if (req.body.suspended === true) {
        return res.status(400).json({ message: 'You cannot suspend your own account.' });
      }
      if (req.body.role && req.body.role !== 'admin') {
        return res.status(400).json({ message: 'You cannot remove your own admin role.' });
      }
    }

    const updates = {};
    if (req.body.role !== undefined) {
      if (!['company', 'project-owner', 'admin'].includes(req.body.role)) {
        return res.status(400).json({ message: 'Invalid role' });
      }
      updates.role = req.body.role;
    }
    if (req.body.suspended !== undefined) {
      updates.suspended = Boolean(req.body.suspended);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No updates provided' });
    }

    const user = await User.findByIdAndUpdate(userId, updates, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update user', error: error.message });
  }
}

async function listProjects(req, res) {
  try {
    const projects = await Project.find()
      .sort({ updatedAt: -1 })
      .populate('owner', 'name email role companyName')
      .lean();
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Failed to list projects', error: error.message });
  }
}

async function listTransactions(req, res) {
  try {
    const tx = await Transaction.find()
      .sort({ createdAt: -1 })
      .limit(200)
      .populate('project', 'name category status')
      .populate('buyer', 'name email')
      .populate('seller', 'name email')
      .lean();
    res.json(tx);
  } catch (error) {
    res.status(500).json({ message: 'Failed to list transactions', error: error.message });
  }
}

async function getFraudReport(req, res) {
  try {
    const transactions = await Transaction.find().sort({ createdAt: -1 }).limit(500).lean();
    const report = detectAnomaly(transactions);
    res.json(report);
  } catch (error) {
    res.status(500).json({ message: 'Failed to build fraud report', error: error.message });
  }
}

function getSettings(req, res) {
  res.json(platformSettings);
}

function putSettings(req, res) {
  const { marketplaceFeePercent, listingRulesSummary, auditLogRetentionDays } = req.body;
  if (marketplaceFeePercent !== undefined) {
    const n = Number(marketplaceFeePercent);
    if (!Number.isFinite(n) || n < 0 || n > 100) {
      return res.status(400).json({ message: 'marketplaceFeePercent must be between 0 and 100' });
    }
    platformSettings.marketplaceFeePercent = n;
  }
  if (listingRulesSummary !== undefined) platformSettings.listingRulesSummary = String(listingRulesSummary);
  if (auditLogRetentionDays !== undefined) {
    const d = Number(auditLogRetentionDays);
    if (!Number.isFinite(d) || d < 1) {
      return res.status(400).json({ message: 'auditLogRetentionDays must be a positive number' });
    }
    platformSettings.auditLogRetentionDays = d;
  }
  res.json(platformSettings);
}

function postAnnouncement(req, res) {
  const { title, body, audience } = req.body;
  if (!title || !body) {
    return res.status(400).json({ message: 'title and body are required' });
  }
  const entry = {
    id: String(Date.now()),
    title: String(title),
    body: String(body),
    audience: audience ? String(audience) : 'all',
    createdAt: new Date().toISOString()
  };
  announcements.unshift(entry);
  res.status(201).json(entry);
}

function listAnnouncements(req, res) {
  res.json(announcements);
}

module.exports = {
  getStats,
  listUsers,
  patchUser,
  listProjects,
  listTransactions,
  getFraudReport,
  getSettings,
  putSettings,
  postAnnouncement,
  listAnnouncements
};
