const Task = require('../models/Task');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

const getScopedQuery = (req) => {
  if (req.user.role === 'Sales Executive') {
    return { assignedTo: req.user._id };
  }
  return {};
};

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    const query = getScopedQuery(req);
    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email')
      .populate('assignedBy', 'name')
      .populate('relatedTo', 'name company')
      .sort({ dueDate: 1 });

    res.json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, dueDate, assignedTo, relatedTo, relatedModel } = req.body;

    if (!title || !assignedTo) {
      res.status(400);
      throw new Error('Title and assignedTo fields are required.');
    }

    const task = await Task.create({
      title,
      description,
      priority: priority || 'Medium',
      dueDate,
      assignedTo,
      assignedBy: req.user.id,
      relatedTo,
      relatedModel
    });

    // Notify assigned user if it's someone else
    if (task.assignedTo.toString() !== req.user.id) {
      await Notification.create({
        userId: task.assignedTo,
        message: `Task assigned: "${task.title}" by ${req.user.name}`,
        type: 'Task'
      });
    }

    res.status(201).json({
      success: true,
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a task status/details
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    // Auth check
    if (req.user.role === 'Sales Executive' && task.assignedTo.toString() !== req.user.id && task.assignedBy.toString() !== req.user.id) {
      res.status(403);
      throw new Error('Not authorized to modify this task');
    }

    const originalStatus = task.status;

    const fields = ['title', 'description', 'status', 'priority', 'dueDate', 'assignedTo'];
    fields.forEach(field => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    await task.save();

    // Trigger notification if status is updated to completed
    if (task.status === 'Completed' && originalStatus !== 'Completed') {
      await Notification.create({
        userId: task.assignedBy, // Notify task creator
        message: `Task completed: "${task.title}" has been completed by ${req.user.name}`,
        type: 'Task'
      });
    }

    res.json({
      success: true,
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    if (req.user.role === 'Sales Executive' && task.assignedBy.toString() !== req.user.id) {
      res.status(403);
      throw new Error('Not authorized to delete this task');
    }

    await task.deleteOne();

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask
};
