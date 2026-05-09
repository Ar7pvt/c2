const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    credits: Number,
    pricePerCredit: Number,
    totalAmount: Number,
    txHash: String,
    status: { type: String, enum: ['completed', 'failed'], default: 'completed' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
