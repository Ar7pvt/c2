const crypto = require('crypto');
const Project = require('../models/Project');
const Transaction = require('../models/Transaction');
const User = require('../models/User');

async function buyCredits(req, res) {
  const { projectId, credits } = req.body;
  const n = Number(credits);
  if (!Number.isFinite(n) || n < 1 || !Number.isInteger(n)) {
    return res.status(400).json({ message: 'credits must be a positive whole number' });
  }
  const project = await Project.findById(projectId).populate('owner');
  if (!project || project.status !== 'approved') return res.status(400).json({ message: 'Project unavailable' });
  if (project.creditsAvailable < n) return res.status(400).json({ message: 'Not enough credits' });

  const totalAmount = n * project.pricePerCredit;
  project.creditsAvailable -= n;
  await project.save();

  await User.findByIdAndUpdate(req.user.id, { $inc: { walletCredits: n } });

  const tx = await Transaction.create({
    buyer: req.user.id,
    seller: project.owner._id,
    project: project._id,
    credits: n,
    pricePerCredit: project.pricePerCredit,
    totalAmount,
    txHash: crypto.randomBytes(16).toString('hex')
  });

  return res.status(201).json(tx);
}

async function transactions(req, res) {
  const tx = await Transaction.find().sort({ createdAt: -1 }).limit(100).populate('project', 'name category').populate('buyer', 'name').populate('seller', 'name');
  res.json(tx);
}

module.exports = { buyCredits, transactions };
