const Lead = require('../models/Lead');
const Customer = require('../models/Customer');
const Activity = require('../models/Activity');
const Deal = require('../models/Deal');
const User = require('../models/User');

const getScopedQuery = (req) => {
  if (req.user.role === 'Sales Executive') {
    return { assignedTo: req.user._id };
  }
  return {};
};

// @desc    Get dashboard metrics summary
// @route   GET /api/reports/dashboard
// @access  Private
const getDashboardSummary = async (req, res, next) => {
  try {
    const scope = getScopedQuery(req);

    // 1. Leads counts
    const totalLeads = await Lead.countDocuments(scope);
    const wonLeadsCount = await Lead.countDocuments({ ...scope, status: 'Won' });
    const lostLeadsCount = await Lead.countDocuments({ ...scope, status: 'Lost' });
    const activeLeadsCount = totalLeads - wonLeadsCount - lostLeadsCount;

    // 2. Active Customers
    const activeCustomers = await Customer.countDocuments(scope);

    // 3. Conversion Rate
    const conversionRate = totalLeads > 0 ? ((wonLeadsCount / totalLeads) * 100).toFixed(1) : 0;

    // 4. Revenue statistics (Sum of purchase history)
    let totalRevenue = 0;
    const customers = await Customer.find(scope);
    customers.forEach(c => {
      if (c.purchaseHistory && c.purchaseHistory.length > 0) {
        c.purchaseHistory.forEach(p => {
          totalRevenue += p.amount || 0;
        });
      }
    });

    // 5. Recent Activities
    const recentActivities = await Activity.find(scope)
      .populate('assignedTo', 'name')
      .populate('relatedTo', 'name company')
      .sort({ date: -1 })
      .limit(6);

    // 6. Lead Source Analytics (Group by source)
    const sourceAnalytics = await Lead.aggregate([
      { $match: scope },
      { $group: { _id: '$source', count: { $sum: 1 } } }
    ]);

    // 7. Monthly Sales/Revenue graph data (group won purchases by month)
    // For simplicity, let's extract the last 6 months of purchaseHistory from customers
    const monthlySales = {};
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Initialize last 6 months with 0
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const label = `${months[d.getMonth()]} ${d.getFullYear().toString().substr(-2)}`;
      monthlySales[label] = 0;
    }

    customers.forEach(c => {
      c.purchaseHistory.forEach(p => {
        const pDate = new Date(p.date);
        const label = `${months[pDate.getMonth()]} ${pDate.getFullYear().toString().substr(-2)}`;
        if (monthlySales[label] !== undefined) {
          monthlySales[label] += p.amount || 0;
        }
      });
    });

    const monthlySalesData = Object.keys(monthlySales).map(key => ({
      month: key,
      revenue: monthlySales[key]
    }));

    res.json({
      success: true,
      data: {
        stats: {
          totalLeads,
          activeLeadsCount,
          activeCustomers,
          conversionRate,
          totalRevenue,
          wonLeadsCount
        },
        monthlySales: monthlySalesData,
        leadSources: sourceAnalytics.map(item => ({
          source: item._id || 'Other',
          count: item.count
        })),
        recentActivities
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get custom reports (sales, conversion, performance)
// @route   GET /api/reports/analytics
// @access  Private
const getAnalyticsReport = async (req, res, next) => {
  try {
    const scope = getScopedQuery(req);

    // 1. Sales Report: Deal value sums by stage
    const dealStages = await Deal.aggregate([
      { $match: scope },
      { $group: { _id: '$stage', totalValue: { $sum: '$value' }, count: { $sum: 1 } } }
    ]);

    // 2. Employee Performance Report (only available to Admin and Sales Manager)
    let employeePerformance = [];
    if (req.user.role === 'Admin' || req.user.role === 'Sales Manager') {
      const employees = await User.find({ role: { $ne: 'Admin' } }).select('name email role');
      
      for (const emp of employees) {
        // Count total leads assigned
        const totalEmpLeads = await Lead.countDocuments({ assignedTo: emp._id });
        const wonEmpLeads = await Lead.countDocuments({ assignedTo: emp._id, status: 'Won' });
        
        // Revenue generated
        let revenueGenerated = 0;
        const empCustomers = await Customer.find({ assignedTo: emp._id });
        empCustomers.forEach(c => {
          c.purchaseHistory.forEach(p => {
            revenueGenerated += p.amount || 0;
          });
        });

        // Tasks status
        const completedTasks = await require('../models/Task').countDocuments({ assignedTo: emp._id, status: 'Completed' });
        const pendingTasks = await require('../models/Task').countDocuments({ assignedTo: emp._id, status: { $ne: 'Completed' } });

        employeePerformance.push({
          id: emp._id,
          name: emp.name,
          role: emp.role,
          leadsManaged: totalEmpLeads,
          leadsWon: wonEmpLeads,
          revenueGenerated,
          completedTasks,
          pendingTasks,
          conversionRate: totalEmpLeads > 0 ? ((wonEmpLeads / totalEmpLeads) * 100).toFixed(1) : 0
        });
      }
    }

    // 3. Lead Conversion Report details
    const totalLeads = await Lead.countDocuments(scope);
    const leadsByStatus = await Lead.aggregate([
      { $match: scope },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      data: {
        dealsByStage: dealStages.map(d => ({ stage: d._id, value: d.totalValue, count: d.count })),
        employeePerformance,
        leadsByStatus: leadsByStatus.map(l => ({ status: l._id, count: l.count })),
        totalLeads
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardSummary,
  getAnalyticsReport
};
