const Lead = require('../models/Lead');
const Customer = require('../models/Customer');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

// Helper to determine query scoping based on role
const getScopedQuery = (req) => {
  if (req.user.role === 'Sales Executive') {
    return { assignedTo: req.user._id };
  }
  return {}; // Admins and Managers can see all
};

// @desc    Get all leads with search, filter, pagination
// @route   GET /api/leads
// @access  Private
const getLeads = async (req, res, next) => {
  try {
    let query = { ...getScopedQuery(req) };

    // Search query (name, company, email)
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query.$or = [
        { name: searchRegex },
        { company: searchRegex },
        { email: searchRegex }
      ];
    }

    // Filter by status
    if (req.query.status) {
      query.status = req.query.status;
    }

    // Filter by source
    if (req.query.source) {
      query.source = req.query.source;
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const total = await Lead.countDocuments(query);

    const leads = await Lead.find(query)
      .populate('assignedTo', 'name email')
      .sort({ updatedAt: -1 })
      .skip(startIndex)
      .limit(limit);

    res.json({
      success: true,
      count: leads.length,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        totalResults: total
      },
      data: leads
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single lead
// @route   GET /api/leads/:id
// @access  Private
const getLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.query.id || req.params.id).populate('assignedTo', 'name email');

    if (!lead) {
      res.status(404);
      throw new Error('Lead not found');
    }

    // Authorization check
    if (req.user.role === 'Sales Executive' && lead.assignedTo?.toString() !== req.user.id) {
      res.status(403);
      throw new Error('Not authorized to access this lead');
    }

    res.json({
      success: true,
      data: lead
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create lead
// @route   POST /api/leads
// @access  Private
const createLead = async (req, res, next) => {
  try {
    const { name, email, phone, company, status, source, value, assignedTo, expectedCloseDate } = req.body;

    const leadData = {
      name,
      email,
      phone,
      company,
      status,
      source,
      value: value || 0,
      assignedTo: assignedTo || req.user.id,
      expectedCloseDate
    };

    const lead = await Lead.create(leadData);

    // Notify assigned user if it's someone else
    if (lead.assignedTo.toString() !== req.user.id) {
      await Notification.create({
        userId: lead.assignedTo,
        message: `New Lead "${lead.name}" (${lead.company}) has been assigned to you by ${req.user.name}`,
        type: 'Lead'
      });
    }

    await AuditLog.create({
      userId: req.user.id,
      userName: req.user.name,
      action: 'LEAD_CREATE',
      description: `Created lead: ${lead.name} (${lead.company})`
    });

    res.status(201).json({
      success: true,
      data: lead
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update lead (including auto conversion to customer on Won)
// @route   PUT /api/leads/:id
// @access  Private
const updateLead = async (req, res, next) => {
  try {
    let lead = await Lead.findById(req.params.id);

    if (!lead) {
      res.status(404);
      throw new Error('Lead not found');
    }

    // Authorization check
    if (req.user.role === 'Sales Executive' && lead.assignedTo?.toString() !== req.user.id) {
      res.status(403);
      throw new Error('Not authorized to update this lead');
    }

    const originalStatus = lead.status;
    
    // Apply changes
    const allowedFields = ['name', 'email', 'phone', 'company', 'status', 'source', 'value', 'assignedTo', 'expectedCloseDate'];
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        lead[field] = req.body[field];
      }
    });

    await lead.save();

    // Auto-convert to Customer if status changed to 'Won'
    if (lead.status === 'Won' && originalStatus !== 'Won') {
      const customerExists = await Customer.findOne({ leadId: lead._id });
      if (!customerExists) {
        const customer = await Customer.create({
          leadId: lead._id,
          name: lead.name,
          email: lead.email || `${lead.name.replace(/\s+/g, '').toLowerCase()}@company.com`,
          phone: lead.phone,
          company: lead.company,
          industry: 'Technology', // default template
          assignedTo: lead.assignedTo || req.user.id,
          purchaseHistory: [{
            item: 'Initial Deal Closure',
            amount: lead.value || 0,
            date: new Date()
          }],
          notes: [{
            text: 'Automatically converted from qualified lead upon status changing to WON.',
            author: 'System'
          }]
        });

        // Notify user about lead won and customer created
        await Notification.create({
          userId: lead.assignedTo || req.user.id,
          message: `Lead "${lead.name}" Won! Customer profile automatically created.`,
          type: 'Lead'
        });

        await AuditLog.create({
          userId: req.user.id,
          userName: req.user.name,
          action: 'LEAD_CONVERT',
          description: `Converted Won Lead "${lead.name}" into Customer "${customer.company}"`
        });
      }
    }

    await AuditLog.create({
      userId: req.user.id,
      userName: req.user.name,
      action: 'LEAD_UPDATE',
      description: `Updated lead: ${lead.name} (${lead.company}). Status: ${originalStatus} -> ${lead.status}`
    });

    res.json({
      success: true,
      data: lead
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete lead
// @route   DELETE /api/leads/:id
// @access  Private
const deleteLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      res.status(404);
      throw new Error('Lead not found');
    }

    // Only Admin & Sales Manager can delete leads
    if (req.user.role === 'Sales Executive') {
      res.status(403);
      throw new Error('Not authorized to delete leads. Managers and Admins only.');
    }

    await lead.deleteOne();

    await AuditLog.create({
      userId: req.user.id,
      userName: req.user.name,
      action: 'LEAD_DELETE',
      description: `Deleted lead: ${lead.name} (${lead.company})`
    });

    res.json({
      success: true,
      message: 'Lead deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add note to a lead
// @route   POST /api/leads/:id/notes
// @access  Private
const addLeadNote = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      res.status(404);
      throw new Error('Lead not found');
    }

    if (req.user.role === 'Sales Executive' && lead.assignedTo?.toString() !== req.user.id) {
      res.status(403);
      throw new Error('Not authorized to add notes to this lead');
    }

    const { text } = req.body;
    if (!text) {
      res.status(400);
      throw new Error('Note text is required');
    }

    lead.notes.push({
      text,
      author: req.user.name
    });

    await lead.save();

    res.json({
      success: true,
      data: lead
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLeads,
  getLead,
  createLead,
  updateLead,
  deleteLead,
  addLeadNote
};
