import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { StatusBadge, SearchInput, Pagination } from '../components/ui/Common';
import { useAuth } from '../context/AuthContext';

// Admin Dashboard Page
const Dashboard = ({ title = 'Dashboard' }) => {
  const { state } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalLeads: 0,
    totalDealers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    revenueChart: { data: [], labels: [] },
    conversionRate: 0,
    pendingTickets: 0,
  });
  const [recentLeads, setRecentLeads] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [activityLog, setActivityLog] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/dashboard/admin', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const json = await response.json();
          // successResponse wraps payload in json.data
          const data = json.data || json;
          setStats(data.stats || {
            totalLeads: 0,
            totalDealers: 0,
            totalOrders: 0,
            totalRevenue: 0,
            revenueChart: { data: [], labels: [] },
            conversionRate: 0,
            pendingTickets: 0,
          });
          setRecentLeads(data.recentLeads || []);
          setRecentOrders(data.recentOrders || []);
          setActivityLog(data.activityLog || []);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const StatCard = ({ title, value, icon, color, trend }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="h-full">
        <CardBody className="flex items-center justify-between p-6">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
            <h3 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{value}</h3>
            {trend && (
              <p className={`mt-2 text-sm ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {trend > 0 ? '+' : ''}{trend}% from last month
              </p>
            )}
          </div>
          <div className={`h-12 w-12 rounded-xl ${color} flex items-center justify-center`}>
            {icon}
          </div>
        </CardBody>
      </Card>
    </motion.div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Welcome back, {state.user?.name}! Here's what's happening today.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Leads"
          value={stats.totalLeads}
          icon={
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          }
          color="bg-blue-600"
          trend={12}
        />
        <StatCard
          title="Dealers"
          value={stats.totalDealers}
          icon={
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 4h1m-1 4h1m-5 4h1m-1 4h1" />
            </svg>
          }
          color="bg-indigo-600"
          trend={8}
        />
        <StatCard
          title="Total Orders"
          value={stats.totalOrders}
          icon={
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          }
          color="bg-purple-600"
          trend={5}
        />
        <StatCard
          title="Revenue"
          value={formatCurrency(stats.totalRevenue)}
          icon={
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          color="bg-green-600"
          trend={15}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lead Status Distribution */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Lead Status Distribution</h3>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              {[
                { label: 'New', count: 45, color: 'bg-blue-500' },
                { label: 'Contacted', count: 32, color: 'bg-yellow-500' },
                { label: 'Converted', count: 18, color: 'bg-green-500' },
                { label: 'Lost', count: 5, color: 'bg-red-500' },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600 dark:text-gray-400">{item.label}</span>
                    <span className="font-medium text-gray-900 dark:text-white">{item.count}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2.5">
                    <div
                      className={`h-2.5 rounded-full ${item.color}`}
                      style={{ width: `${(item.count / 100) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Revenue Overview</h3>
          </CardHeader>
          <CardBody>
            <div className="h-56 flex items-end space-x-1 sm:space-x-4 pt-8 pb-2">
              {stats.revenueChart?.data?.map((amount, i) => {
                const maxAmount = Math.max(...(stats.revenueChart.data || [1]), 1); // Avoid division by 0
                const height = Math.max((amount / maxAmount) * 100, 2); // At least 2% height if there's any data
                const label = stats.revenueChart.labels?.[i] || `M${i+1}`;
                
                return (
                  <div key={i} className="flex-1 h-full relative group min-w-0">
                    {/* Bar Container */}
                    <div className="absolute bottom-6 w-full flex flex-col justify-end items-center" style={{ height: 'calc(100% - 24px)' }}>
                      <div
                        className="w-full bg-gradient-to-t from-indigo-600 to-blue-500 rounded-t-md transition-all duration-300 hover:from-indigo-500 hover:to-blue-400 opacity-90 relative"
                        style={{ height: `${height}%` }}
                      >
                         {/* Tooltip */}
                         <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-slate-900 border border-slate-700 shadow-xl text-white text-[10px] sm:text-xs font-bold py-1.5 px-2.5 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap pointer-events-none">
                           {formatCurrency(amount)}
                         </div>
                      </div>
                    </div>
                    {/* Label */}
                    <span className="absolute bottom-0 w-full text-center text-[10px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 truncate">{label}</span>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Leads */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Leads</h3>
          </CardHeader>
          <CardBody className="p-0">
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {recentLeads.length > 0 ? (
                recentLeads.slice(0, 5).map((lead) => (
                  <div key={lead._id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 rounded-full bg-primary-100 dark:bg-slate-800 flex items-center justify-center text-primary-600 dark:text-primary-400 font-medium text-sm">
                          {lead.fullName?.charAt(0) || 'L'}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{lead.fullName}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{lead.phone} • {lead.area}</p>
                        </div>
                      </div>
                      <StatusBadge status={lead.status} type="lead" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  No recent leads
                </div>
              )}
            </div>
          </CardBody>
        </Card>

        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Orders</h3>
          </CardHeader>
          <CardBody className="p-0">
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {recentOrders.length > 0 ? (
                recentOrders.slice(0, 5).map((order) => (
                  <div key={order._id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">Order #{order.orderCode}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{order.dealerName} • {order.totalAmount > 0 ? formatCurrency(order.totalAmount) : 'Pending'}</p>
                      </div>
                      <StatusBadge status={order.status} type="order" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  No recent orders
                </div>
              )}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
