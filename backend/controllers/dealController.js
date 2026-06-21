const Deal = require('../models/Deal');
const AuditLog = require('../models/AuditLog');

const getScopedQuery = (req) => {
  if (req.user.role === 'Sales Executive') {
    return { assignedTo: req.user._id };
  }
  return {};
};

// @desc    Get all deals
// @route   GET /api/deals
// @access  Private
const getDeals = async (req, res, next) => {
  try {
    const query = getScopedQuery(req);
    const deals = await Deal.find(query)
      .populate('assignedTo', 'name')
      .populate('leadId', 'name company')
      .populate('customerId', 'name company')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: deals.length,
      data: deals
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a deal
// @route   POST /api/deals
// @access  Private
const createDeal = async (req, res, next) => {
  try {
    const { name, leadId, customerId, value, status, stage, closingProbability, expectedCloseDate, assignedTo } = req.body;

    const deal = await Deal.create({
      name,
      leadId,
      customerId,
      value,
      status: status || 'Pipeline',
      stage: stage || 'Qualification',
      closingProbability: closingProbability || 20,
      expectedCloseDate,
      assignedTo: assignedTo || req.user.id
    });

    await AuditLog.create({
      userId: req.user.id,
      userName: req.user.name,
      action: 'DEAL_CREATE',
      description: `Created deal "${deal.name}" worth $${deal.value}`
    });

    res.status(201).json({
      success: true,
      data: deal
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a deal
// @route   PUT /api/deals/:id
// @access  Private
const updateDeal = async (req, res, next) => {
  try {
    const deal = await Deal.findById(req.params.id);

    if (!deal) {
      res.status(404);
      throw new Error('Deal not found');
    }

    if (req.user.role === 'Sales Executive' && deal.assignedTo.toString() !== req.user.id) {
      res.status(403);
      throw new Error('Not authorized to edit this deal');
    }

    const fields = ['name', 'value', 'status', 'stage', 'closingProbability', 'expectedCloseDate', 'assignedTo'];
    fields.forEach(field => {
      if (req.body[field] !== undefined) {
        deal[field] = req.body[field];
      }
    });

    await deal.save();

    await AuditLog.create({
      userId: req.user.id,
      userName: req.user.name,
      action: 'DEAL_UPDATE',
      description: `Updated deal "${deal.name}" (Status: ${deal.status}, Stage: ${deal.stage})`
    });

    res.json({
      success: true,
      data: deal
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a deal
// @route   DELETE /api/deals/:id
// @access  Private
const deleteDeal = async (req, res, next) => {
  try {
    const deal = await Deal.findById(req.params.id);

    if (!deal) {
      res.status(404);
      throw new Error('Deal not found');
    }

    if (req.user.role === 'Sales Executive') {
      res.status(403);
      throw new Error('Not authorized to delete deals');
    }

    await deal.deleteOne();

    await AuditLog.create({
      userId: req.user.id,
      userName: req.user.name,
      action: 'DEAL_DELETE',
      description: `Deleted deal "${deal.name}"`
    });

    res.json({
      success: true,
      message: 'Deal deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get sales pipeline statistics and forecasts
// @route   GET /api/deals/pipeline-stats
// @access  Private
const getPipelineStats = async (req, res, next) => {
  try {
    const query = getScopedQuery(req);
    const deals = await Deal.find(query);

    // Initial structure
    const pipelineData = {
      totalValue: 0,
      forecastedValue: 0, // value * probability
      countByStage: {
        'Qualification': 0,
        'Proposal': 0,
        'Negotiation': 0,
        'Closed Won': 0,
        'Closed Lost': 0
      },
      valueByStage: {
        'Qualification': 0,
        'Proposal': 0,
        'Negotiation': 0,
        'Closed Won': 0,
        'Closed Lost': 0
      }
    };

    deals.forEach(deal => {
      const val = deal.value || 0;
      const prob = (deal.closingProbability || 0) / 100;

      pipelineData.totalValue += val;
      pipelineData.forecastedValue += (val * prob);

      if (pipelineData.countByStage[deal.stage] !== undefined) {
        pipelineData.countByStage[deal.stage]++;
        pipelineData.valueByStage[deal.stage] += val;
      }
    });

    res.json({
      success: true,
      data: pipelineData
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDeals,
  createDeal,
  updateDeal,
  deleteDeal,
  getPipelineStats
};
