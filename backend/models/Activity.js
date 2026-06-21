const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['Call', 'Meeting', 'Email', 'TaskLog'],
    required: [true, 'Please specify activity type (Call, Meeting, Email, TaskLog)'],
  },
  subject: {
    type: String,
    required: [true, 'Please provide activity subject'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  outcome: {
    type: String,
    trim: true,
  },
  relatedTo: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'relatedModel',
  },
  relatedModel: {
    type: String,
    required: true,
    enum: ['Lead', 'Customer'],
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Activity', activitySchema);
