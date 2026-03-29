import Dealer from '../models/Dealer.js';
import Lead from '../models/Lead.js';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import User from '../models/User.js';
import { successResponse, errorResponse } from '../utils/response.js';

/**
 * Get admin dashboard statistics
 */
export const getAdminDashboard = async (req, res) => {
  try {
    // Get total counts
    const [totalDealers, totalLeads, newLeads, convertedLeads, totalOrders, totalPayments, totalUsers] = await Promise.all([
      Dealer.countDocuments(),
      Lead.countDocuments(),
      Lead.countDocuments({ status: 'new' }),
      Lead.countDocuments({ status: 'converted' }),
      Order.countDocuments(),
      Payment.countDocuments({ status: 'completed' }),
      User.countDocuments()
    ]);

    // Get revenue (sum of completed payments)
    const revenueResult = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Get revenue chart data (last 12 months)
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);

    const revenueChartData = await Payment.aggregate([
      { 
        $match: { 
          status: 'completed',
          paymentDate: { $gte: twelveMonthsAgo }
        } 
      },
      {
        $group: {
          _id: {
            year: { $year: '$paymentDate' },
            month: { $month: '$paymentDate' }
          },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const MONTH_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const chartMonths = [];
    const chartLabels = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      const year = d.getFullYear();
      const month = d.getMonth() + 1; // 1-12
      
      const found = revenueChartData.find(r => r._id.year === year && r._id.month === month);
      chartMonths.push(found ? found.total : 0);
      // Show year suffix only when wrapping across Jan (i.e. month is Jan or it's the first month shown)
      const label = (month === 1 || i === 11)
        ? `${MONTH_SHORT[month - 1]} '${String(year).slice(2)}`
        : MONTH_SHORT[month - 1];
      chartLabels.push(label);
    }

    // Get conversion rate
    const conversionRate = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0;

    // Get recent orders
    const recentOrders = await Order.find({})
      .populate('leadId', 'fullName phone')
      .populate('dealerId', 'companyName')
      .limit(10)
      .sort({ createdAt: -1 });

    // Get recent leads
    const recentLeads = await Lead.find({})
      .populate('dealerId', 'companyName dealerCode area')
      .limit(10)
      .sort({ createdAt: -1 });

    // Get dealer performance
    const dealerPerformance = await Dealer.aggregate([
      { $addFields: { dealerIdStr: { $toString: '$_id' } } },
      { $lookup: {
        from: 'leads',
        localField: 'dealerIdStr',
        foreignField: 'dealerId',
        as: 'leads'
      }},
      { $addFields: {
        totalLeads: { $size: '$leads' },
        convertedLeads: {
          $size: {
            $filter: {
              input: '$leads',
              as: 'lead',
              cond: { $eq: ['$$lead.status', 'converted'] }
            }
          }
        }
      }},
      { $project: {
        dealerCode: 1,
        companyName: 1,
        area: 1,
        totalLeads: 1,
        convertedLeads: 1,
        conversionRate: {
          $cond: [
            { $eq: ['$totalLeads', 0] },
            0,
            { $multiply: [{ $divide: ['$convertedLeads', '$totalLeads'] }, 100] }
          ]
        }
      }}
    ]);

    successResponse(res, 200, 'Admin dashboard fetched successfully', {
      stats: {
        totalDealers,
        totalLeads,
        newLeads,
        convertedLeads,
        totalOrders,
        totalPayments,
        totalRevenue: revenueResult[0]?.total || 0,
        revenueChart: { data: chartMonths, labels: chartLabels },
        conversionRate,
        totalUsers
      },
      recentOrders,
      recentLeads,
      dealerPerformance
    });
  } catch (error) {
    console.error('Get admin dashboard error:', error);
    errorResponse(res, 500, 'Failed to fetch dashboard', error.message);
  }
};

/**
 * Get dealer dashboard statistics
 */
export const getDealerDashboard = async (req, res) => {
  try {
    // Find dealer by user
    const dealer = await Dealer.findOne({ userId: req.user.id });

    if (!dealer) {
      return errorResponse(res, 404, 'Dealer profile not found');
    }

    // Get stats
    const [totalLeads, newLeads, contactedLeads, convertedLeads, lostLeads] = await Promise.all([
      Lead.countDocuments({ dealerId: dealer._id }),
      Lead.countDocuments({ dealerId: dealer._id, status: 'new' }),
      Lead.countDocuments({ dealerId: dealer._id, status: 'contacted' }),
      Lead.countDocuments({ dealerId: dealer._id, status: 'converted' }),
      Lead.countDocuments({ dealerId: dealer._id, status: 'lost' })
    ]);

    // Get orders for this dealer
    const [orders, totalRevenue] = await Promise.all([
      Order.countDocuments({ dealerId: dealer._id }),
      Payment.aggregate([
        { $match: { dealerId: dealer._id, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    ]);

    // Get conversion rate
    const conversionRate = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0;

    successResponse(res, 200, 'Dealer dashboard fetched successfully', {
      dealer: {
        id: dealer._id,
        dealerCode: dealer.dealerCode,
        companyName: dealer.companyName,
        area: dealer.area,
        city: dealer.city,
        isVerified: dealer.isVerified
      },
      stats: {
        totalLeads,
        newLeads,
        contactedLeads,
        convertedLeads,
        lostLeads,
        orders: orders,
        totalRevenue: totalRevenue[0]?.total || 0,
        conversionRate
      }
    });
  } catch (error) {
    console.error('Get dealer dashboard error:', error);
    errorResponse(res, 500, 'Failed to fetch dashboard', error.message);
  }
};

/**
 * Get sales team dashboard statistics
 */
export const getSalesDashboard = async (req, res) => {
  try {
    const { dealerId, period = 'month' } = req.query;

    // If not admin, filter by assigned dealer
    let query = {};
    if (req.user.role === 'sales' && req.user.dealerId) {
      query.dealerId = req.user.dealerId;
    } else if (dealerId) {
      query.dealerId = dealerId;
    }

    // Get stats based on period
    const periodFilter = getPeriodFilter(period);

    // Aggregate lead stats
    const leadStats = await Lead.aggregate([
      { $match: { ...query, ...periodFilter } },
      { $group: {
        _id: '$status',
        count: { $sum: 1 }
      }}
    ]);

    // Get orders count
    const ordersCount = await Order.countDocuments({ ...query, ...periodFilter });

    // Get payments count
    const paymentsResult = await Payment.aggregate([
      { $match: { ...query, status: 'completed', ...periodFilter } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Convert lead stats to object
    const leadStatsMap = {
      new: 0,
      contacted: 0,
      converted: 0,
      lost: 0
    };
    leadStats.forEach(stat => {
      if (leadStatsMap.hasOwnProperty(stat._id)) {
        leadStatsMap[stat._id] = stat.count;
      }
    });

    successResponse(res, 200, 'Sales dashboard fetched successfully', {
      stats: {
        ...leadStatsMap,
        orders: ordersCount,
        totalRevenue: paymentsResult[0]?.total || 0
      },
      period
    });
  } catch (error) {
    console.error('Get sales dashboard error:', error);
    errorResponse(res, 500, 'Failed to fetch dashboard', error.message);
  }
};

/**
 * Get period filter for date range
 */
function getPeriodFilter(period) {
  const now = new Date();
  const filter = {};

  switch (period) {
    case 'week':
      filter.createdAt = { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) };
      break;
    case 'month':
      filter.createdAt = { $gte: new Date(now.getFullYear(), now.getMonth(), 1) };
      break;
    case 'year':
      filter.createdAt = { $gte: new Date(now.getFullYear(), 0, 1) };
      break;
    default:
      filter.createdAt = { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) };
  }

  return filter;
}

export default {
  getAdminDashboard,
  getDealerDashboard,
  getSalesDashboard
};
