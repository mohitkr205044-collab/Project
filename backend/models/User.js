const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 6,
    select: false,
  },
  role: {
    type: String,
    enum: ['Admin', 'Sales Manager', 'Sales Executive'],
    default: 'Sales Executive',
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active',
  },
  permissions: {
    type: [String],
    default: function() {
      if (this.role === 'Admin') {
        return ['manage_users', 'manage_settings', 'view_logs', 'view_reports', 'manage_leads', 'manage_customers', 'manage_activities', 'manage_deals', 'manage_tasks'];
      } else if (this.role === 'Sales Manager') {
        return ['view_reports', 'manage_leads', 'manage_customers', 'manage_activities', 'manage_deals', 'manage_tasks'];
      } else {
        return ['manage_leads', 'manage_customers', 'manage_activities', 'manage_tasks'];
      }
    }
  }
}, {
  timestamps: true
});

// Encrypt password using bcrypt
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
