const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const fs = require('fs');
const path = require('path');

const settingsFilePath = path.join(__dirname, '../config/crmSettings.json');

// @desc    Get all users (Admin only)
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user details, roles, permissions, status (Admin only)
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    // Prevent admin from deactivating themselves or changing their own admin role
    if (req.user.id === user._id.toString()) {
      if (req.body.status === 'Inactive' || (req.body.role && req.body.role !== 'Admin')) {
        res.status(400);
        throw new Error('You cannot deactivate yourself or change your own Admin role');
      }
    }

    const { role, status, permissions, name } = req.body;

    if (name) user.name = name;
    if (status) user.status = status;
    if (role) {
      user.role = role;
      // Re-trigger default permissions assignment based on new role
      if (!permissions) {
        if (role === 'Admin') {
          user.permissions = ['manage_users', 'manage_settings', 'view_logs', 'view_reports', 'manage_leads', 'manage_customers', 'manage_activities', 'manage_deals', 'manage_tasks'];
        } else if (role === 'Sales Manager') {
          user.permissions = ['view_reports', 'manage_leads', 'manage_customers', 'manage_activities', 'manage_deals', 'manage_tasks'];
        } else {
          user.permissions = ['manage_leads', 'manage_customers', 'manage_activities', 'manage_tasks'];
        }
      }
    }
    if (permissions) {
      user.permissions = permissions;
    }

    await user.save();

    await AuditLog.create({
      userId: req.user.id,
      userName: req.user.name,
      action: 'USER_UPDATE_ADMIN',
      description: `Admin updated user profile for ${user.email} (Role: ${user.role}, Status: ${user.status})`
    });

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get system audit logs (Admin only)
// @route   GET /api/users/audit-logs
// @access  Private/Admin
const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find({})
      .sort({ createdAt: -1 })
      .limit(100); // return last 100 entries

    res.json({
      success: true,
      count: logs.length,
      data: logs
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get CRM Settings
// @route   GET /api/users/settings
// @access  Private
const getCRMSettings = async (req, res, next) => {
  try {
    if (fs.existsSync(settingsFilePath)) {
      const settingsData = fs.readFileSync(settingsFilePath, 'utf8');
      const settings = JSON.parse(settingsData);
      return res.json({
        success: true,
        data: settings
      });
    } else {
      res.status(404);
      throw new Error('Settings file not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update CRM Settings (Admin only)
// @route   PUT /api/users/settings
// @access  Private/Admin
const updateCRMSettings = async (req, res, next) => {
  try {
    const { systemName, companyName, currency, allowUserRegistration, leadAutoAssignment, themeColor } = req.body;

    const newSettings = {
      systemName: systemName || "ApexCRM Enterprise",
      companyName: companyName || "Apex Solutions Corp",
      currency: currency || "USD",
      allowUserRegistration: allowUserRegistration !== undefined ? allowUserRegistration : true,
      leadAutoAssignment: leadAutoAssignment !== undefined ? leadAutoAssignment : false,
      themeColor: themeColor || "indigo"
    };

    fs.writeFileSync(settingsFilePath, JSON.stringify(newSettings, null, 2), 'utf8');

    await AuditLog.create({
      userId: req.user.id,
      userName: req.user.name,
      action: 'SETTINGS_UPDATE',
      description: `Admin updated system CRM settings: ${newSettings.systemName}`
    });

    res.json({
      success: true,
      data: newSettings
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  updateUser,
  getAuditLogs,
  getCRMSettings,
  updateCRMSettings
};
