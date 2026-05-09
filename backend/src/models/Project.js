const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    description: String,
    location: String,
    verificationDocs: [
      {
        url: String,
        publicId: String,
        originalName: String
      }
    ],
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    creditsAvailable: { type: Number, default: 0 },
    pricePerCredit: { type: Number, default: 0 },
    esgScore: { type: Number, default: 70 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
