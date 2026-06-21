const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  userName: {
    type: String,
    default: 'System',
  },
  action: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  ipAddress: {
    type: String,
  }
}, {
  timestamps: { createdAt: true, updatedAt: false } // Only need creation time
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
