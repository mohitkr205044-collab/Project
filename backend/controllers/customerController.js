const Customer = require('../models/Customer');
const AuditLog = require('../models/AuditLog');
const Activity = require('../models/Activity');

// Helper to determine query scoping based on role
const getScopedQuery = (req) => {
  if (req.user.role === 'Sales Executive') {
    return { assignedTo: req.user._id };
  }
  return {};
};

// @desc    Get all customers with search and pagination
// @route   GET /api/customers
// @access  Private
const getCustomers = async (req, res, next) => {
  try {
    let query = { ...getScopedQuery(req) };

    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query.$or = [
        { name: searchRegex },
        { company: searchRegex },
        { email: searchRegex },
        { industry: searchRegex }
      ];
    }

    if (req.query.industry) {
      query.industry = req.query.industry;
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const total = await Customer.countDocuments(query);

    const customers = await Customer.find(query)
      .populate('assignedTo', 'name email')
      .sort({ updatedAt: -1 })
      .skip(startIndex)
      .limit(limit);

    res.json({
      success: true,
      count: customers.length,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        totalResults: total
      },
      data: customers
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get customer details including interaction timeline
// @route   GET /api/customers/:id
// @access  Private
const getCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id).populate('assignedTo', 'name email');

    if (!customer) {
      res.status(404);
      throw new Error('Customer not found');
    }

    // Role check
    if (req.user.role === 'Sales Executive' && customer.assignedTo?.toString() !== req.user.id) {
      res.status(403);
      throw new Error('Not authorized to access this customer');
    }

    // Fetch related activities for the timeline
    const activities = await Activity.find({
      relatedTo: customer._id,
      relatedModel: 'Customer'
    }).populate('assignedTo', 'name').sort({ date: -1 });

    res.json({
      success: true,
      data: customer,
      activities: activities
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create customer
// @route   POST /api/customers
// @access  Private
const createCustomer = async (req, res, next) => {
  try {
    const { name, email, phone, company, industry, address, assignedTo } = req.body;

    const customer = await Customer.create({
      name,
      email,
      phone,
      company,
      industry,
      address,
      assignedTo: assignedTo || req.user.id
    });

    await AuditLog.create({
      userId: req.user.id,
      userName: req.user.name,
      action: 'CUSTOMER_CREATE',
      description: `Created customer profile: ${customer.name} (${customer.company})`
    });

    res.status(201).json({
      success: true,
      data: customer
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private
const updateCustomer = async (req, res, next) => {
  try {
    let customer = await Customer.findById(req.params.id);

    if (!customer) {
      res.status(404);
      throw new Error('Customer not found');
    }

    // Role check
    if (req.user.role === 'Sales Executive' && customer.assignedTo?.toString() !== req.user.id) {
      res.status(403);
      throw new Error('Not authorized to update this customer');
    }

    const allowedFields = ['name', 'email', 'phone', 'company', 'industry', 'address', 'assignedTo'];
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        customer[field] = req.body[field];
      }
    });

    await customer.save();

    await AuditLog.create({
      userId: req.user.id,
      userName: req.user.name,
      action: 'CUSTOMER_UPDATE',
      description: `Updated customer details for: ${customer.name} (${customer.company})`
    });

    res.json({
      success: true,
      data: customer
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private
const deleteCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      res.status(404);
      throw new Error('Customer not found');
    }

    // Only Admin & Manager can delete
    if (req.user.role === 'Sales Executive') {
      res.status(403);
      throw new Error('Not authorized to delete customer records');
    }

    await customer.deleteOne();

    await AuditLog.create({
      userId: req.user.id,
      userName: req.user.name,
      action: 'CUSTOMER_DELETE',
      description: `Deleted customer record: ${customer.name} (${customer.company})`
    });

    res.json({
      success: true,
      message: 'Customer profile deleted'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add note to customer profile
// @route   POST /api/customers/:id/notes
// @access  Private
const addCustomerNote = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      res.status(404);
      throw new Error('Customer not found');
    }

    if (req.user.role === 'Sales Executive' && customer.assignedTo?.toString() !== req.user.id) {
      res.status(403);
      throw new Error('Not authorized to add notes');
    }

    const { text } = req.body;
    if (!text) {
      res.status(400);
      throw new Error('Note text is required');
    }

    customer.notes.push({
      text,
      author: req.user.name
    });

    await customer.save();

    res.json({
      success: true,
      data: customer
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add purchase history log
// @route   POST /api/customers/:id/purchases
// @access  Private
const addCustomerPurchase = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      res.status(404);
      throw new Error('Customer not found');
    }

    if (req.user.role === 'Sales Executive' && customer.assignedTo?.toString() !== req.user.id) {
      res.status(403);
      throw new Error('Not authorized to log transactions');
    }

    const { item, amount } = req.body;
    if (!item || !amount) {
      res.status(400);
      throw new Error('Purchase item and amount are required');
    }

    customer.purchaseHistory.push({
      item,
      amount: Number(amount),
      date: new Date()
    });

    await customer.save();

    await AuditLog.create({
      userId: req.user.id,
      userName: req.user.name,
      action: 'CUSTOMER_PURCHASE',
      description: `Logged sale of "${item}" ($${amount}) for Customer "${customer.company}"`
    });

    res.json({
      success: true,
      data: customer
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  addCustomerNote,
  addCustomerPurchase
};
