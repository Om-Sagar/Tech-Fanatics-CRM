import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { StatusBadge, SearchInput, Pagination } from '../components/ui/Common';
import { Link } from 'react-router-dom';
import { AddOrderModal } from './OrdersList';

// Dealer-specific Orders Page
const DealerOrders = ({ title = 'My Orders' }) => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = order.orderCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerName?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = !filterStatus || order.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, filterStatus]);

  const paginatedOrders = filteredOrders.slice((currentPage - 1) * 10, currentPage * 10);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch('/api/orders?dealerId=self');
        if (response.ok) {
          const data = await response.json();
          setOrders(data.data.orders || []);
          setTotalPages(data.data.pagination?.totalPages || 1);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6 relative">
      {showAddModal && <AddOrderModal onClose={() => setShowAddModal(false)} onSuccess={(o) => { if(o) setOrders([o, ...orders]); else window.location.reload(); }} />}
      <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {orders.length} total orders • {filteredOrders.length} shown
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-2">
          <button onClick={() => setShowAddModal(true)} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium shadow w-full sm:w-auto flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg> Add Order
          </button>
          <SearchInput
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search orders..."
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 dark:text-white text-sm"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-20">
          <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">No orders found</h3>
          <p className="mt-2 text-sm text-gray-500">You don't have any orders yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {paginatedOrders.map((order) => (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="h-full flex flex-col">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">{order.orderCode}</span>
                        <StatusBadge status={order.status} type="order" />
                      </div>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold text-gray-900 dark:text-white">{order.customerName}</h3>
                  </CardHeader>
                  <CardBody className="flex-1">
                    <div className="space-y-3">
                      <div className="text-sm text-gray-600 dark:text-gray-300">
                        <span className="font-medium">Total Amount:</span> {formatCurrency(order.totalAmount || 0)}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-300">
                        <span className="font-medium">Payment Status:</span> <span className="capitalize">{order.paymentStatus || 'N/A'}</span>
                      </div>
                      {order.productDetails && (
                        <div className="text-sm text-gray-600 dark:text-gray-300">
                          <span className="font-medium">Product:</span> {order.productDetails.substring(0, 40)}...
                        </div>
                      )}
                    </div>
                  </CardBody>
                  <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center">
                    <div className="text-xs text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </div>
                    <Link
                      to={`/orders/${order._id}`}
                      className="text-sm text-primary-600 hover:text-primary-800 font-medium"
                    >
                      View Details
                    </Link>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
};

export default DealerOrders;
