const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide the deal name'],
    trim: true,
  },
  leadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead',
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
  },
  value: {
    type: Number,
    required: [true, 'Please specify the deal value'],
    min: [0, 'Value cannot be negative'],
  },
  status: {
    type: String,
    enum: ['Pipeline', 'Won', 'Lost'],
    default: 'Pipeline',
  },
  stage: {
    type: String,
    enum: ['Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'],
    default: 'Qualification',
  },
  closingProbability: {
    type: Number,
    min: 0,
    max: 100,
    default: 20,
  },
  expectedCloseDate: {
    type: Date,
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Deal', dealSchema);
