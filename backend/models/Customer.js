const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  leadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead',
  },
  name: {
    type: String,
    required: [true, 'Please provide the customer name'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Please provide the customer email'],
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
  industry: {
    type: String,
    trim: true,
    default: 'Technology',
  },
  address: {
    type: String,
    trim: true,
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  purchaseHistory: [{
    item: { type: String, required: true },
    amount: { type: Number, required: true },
    date: { type: Date, default: Date.now }
  }],
  notes: [{
    text: { type: String, required: true },
    author: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Customer', customerSchema);
