const Notification = require('../models/Notification');

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50); // Cap at 50

    res.json({
      success: true,
      data: notifications
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark notification(s) as read
// @route   PUT /api/notifications/:id
// @access  Private
const markAsRead = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (id === 'all') {
      await Notification.updateMany({ userId: req.user.id }, { isRead: true });
    } else {
      const notification = await Notification.findOne({ _id: id, userId: req.user.id });
      if (!notification) {
        res.status(404);
        throw new Error('Notification not found');
      }
      notification.isRead = true;
      await notification.save();
    }

    res.json({
      success: true,
      message: 'Notification(s) updated'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotifications,
  markAsRead
};
