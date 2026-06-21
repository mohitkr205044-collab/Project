const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide the contact name'],
    trim: true,
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
  },
  phone: {
    type: String,
    trim: true,
  },
  company: {
    type: String,
    required: [true, 'Please provide the company name'],
    trim: true,
  },
  status: {
    type: String,
    enum: ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'],
    default: 'New',
  },
  source: {
    type: String,
    enum: ['Website', 'Referral', 'Cold Call', 'Social Media', 'Email Campaign', 'Other'],
    default: 'Other',
  },
  value: {
    type: Number,
    default: 0,
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  closingProbability: {
    type: Number,
    min: 0,
    max: 100,
    default: 10, // Default for 'New'
  },
  expectedCloseDate: {
    type: Date,
  },
  notes: [{
    text: { type: String, required: true },
    author: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

// Pre-save middleware to update closingProbability based on status if not manually set
leadSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    const probabilityMap = {
      'New': 10,
      'Contacted': 25,
      'Qualified': 50,
      'Proposal Sent': 70,
      'Negotiation': 85,
      'Won': 100,
      'Lost': 0
    };
    this.closingProbability = probabilityMap[this.status] || 10;
  }
  next();
});

module.exports = mongoose.model('Lead', leadSchema);
