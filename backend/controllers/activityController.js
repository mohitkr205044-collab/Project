const Activity = require('../models/Activity');
const AuditLog = require('../models/AuditLog');

// Helper to determine query scoping based on role
const getScopedQuery = (req) => {
  if (req.user.role === 'Sales Executive') {
    return { assignedTo: req.user._id };
  }
  return {};
};

// @desc    Get all activities (scoped)
// @route   GET /api/activities
// @access  Private
const getActivities = async (req, res, next) => {
  try {
    let query = { ...getScopedQuery(req) };

    if (req.query.type) {
      query.type = req.query.type;
    }

    if (req.query.relatedTo) {
      query.relatedTo = req.query.relatedTo;
    }

    const activities = await Activity.find(query)
      .populate('assignedTo', 'name')
      .populate('relatedTo', 'name company')
      .sort({ date: -1 });

    res.json({
      success: true,
      count: activities.length,
      data: activities
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create/log a new activity (Call, Meeting, Email, etc.)
// @route   POST /api/activities
// @access  Private
const logActivity = async (req, res, next) => {
  try {
    const { type, subject, description, outcome, relatedTo, relatedModel, date } = req.body;

    if (!type || !subject || !relatedTo || !relatedModel) {
      res.status(400);
      throw new Error('Type, subject, relatedTo (ID), and relatedModel are required fields.');
    }

    const activity = await Activity.create({
      type,
      subject,
      description,
      outcome,
      relatedTo,
      relatedModel,
      assignedTo: req.user.id,
      date: date || new Date()
    });

    await AuditLog.create({
      userId: req.user.id,
      userName: req.user.name,
      action: 'ACTIVITY_LOG',
      description: `Logged a ${type}: "${subject}" related to ${relatedModel} ID ${relatedTo}`
    });

    res.status(201).json({
      success: true,
      data: activity
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getActivities,
  logActivity
};
