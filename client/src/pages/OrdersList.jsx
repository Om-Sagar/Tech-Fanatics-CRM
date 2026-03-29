import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { showSuccess, showError } from '../services/notification';
import { getJSON } from '../services/fetchWithAuth';

// ─── Add Order Modal ─────────────────────────────────────────────────────────
export const AddOrderModal = ({ onClose, onSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [leads, setLeads] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [form, setForm] = useState({
    leadId: '',
    dealerId: '',
    productName: '',
    amount: '',
    paymentMethod: 'cash',
    deliveryAddress: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [leadsData, dealersData] = await Promise.all([
          getJSON('/api/leads'),
          getJSON('/api/dealers')
        ]);
        setLeads(leadsData.leads || leadsData || []);
        setDealers(dealersData.dealers || dealersData || []);
      } catch (err) {
        console.error('Failed to load ref data for order form');
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.leadId || !form.dealerId || !form.productName || !form.amount || !form.deliveryAddress) {
      showError('Please complete all required fields');
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = {
        leadId: form.leadId,
        dealerId: form.dealerId,
        items: [{ productName: form.productName, quantity: 1, unitPrice: Number(form.amount) }],
        paymentMethod: form.paymentMethod,
        deliveryAddress: form.deliveryAddress,
      };
      const token = localStorage.getItem('token');
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (response.ok) {
        showSuccess('Order created successfully!');
        onSuccess(data.data?.order || data.order);
        onClose();
      } else {
        showError(data.message || 'Failed to create order');
      }
    } catch (err) {
      showError('Something went wrong.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = "block w-full px-4 py-2.5 rounded-xl text-sm border-2 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:bg-slate-800 dark:text-white transition-all";
  const labelClass = "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5";

  return (
    <div className="z-50 fixed inset-0 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl">
        <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-800 flex justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Create New Order</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Add an order to the system</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 p-2 rounded-lg"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Customer (Lead)</label>
              <select name="leadId" value={form.leadId} onChange={handleChange} required className={inputClass}>
                <option value="">Select Lead...</option>
                {leads.map(l => <option key={l._id} value={l._id}>{l.fullName}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Dealer</label>
              <select name="dealerId" value={form.dealerId} onChange={handleChange} required className={inputClass}>
                <option value="">Select Dealer...</option>
                {dealers.map(d => <option key={d._id} value={d._id}>{d.companyName}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Product / Service Name</label>
              <input name="productName" value={form.productName} onChange={handleChange} required className={inputClass} placeholder="e.g. Basic Package" />
            </div>
            <div>
              <label className={labelClass}>Amount (INR)</label>
              <input name="amount" type="number" min="0" value={form.amount} onChange={handleChange} required className={inputClass} placeholder="5000" />
            </div>
          </div>
          <div>
            <label className={labelClass}>Delivery Address</label>
            <textarea name="deliveryAddress" value={form.deliveryAddress} onChange={handleChange} required className={inputClass} placeholder="Full address..." rows={2}></textarea>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl font-semibold bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-5 py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700">{isSubmitting ? 'Creating...' : 'Create Order'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const statusConfig = {
  pending: { bg: '#fef9c3', text: '#a16207', label: 'Pending' },
  confirmed: { bg: '#dbeafe', text: '#1d4ed8', label: 'Confirmed' },
  processing: { bg: '#ede9fe', text: '#6d28d9', label: 'Processing' },
  shipped: { bg: '#fef3c7', text: '#b45309', label: 'Shipped' },
  delivered: { bg: '#dcfce7', text: '#15803d', label: 'Delivered' },
  cancelled: { bg: '#fee2e2', text: '#b91c1c', label: 'Cancelled' },
};

// ─── View Order Modal ────────────────────────────────────────────────────────
const ViewOrderModal = ({ order, onClose }) => {
  if (!order) return null;
  const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

  return (
    <div className="z-50 fixed inset-0 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl relative">
        <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-700">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Order Details</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{order.orderCode}</p>
          </div>
          <button onClick={onClose} className="absolute top-5 right-5 h-8 w-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Customer (Lead)</span><span className="font-bold text-gray-900 dark:text-white block">{order.leadId?.fullName || 'N/A'}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Dealer</span><span className="font-bold text-gray-900 dark:text-white block">{order.dealerId?.companyName || 'N/A'}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Total Amount</span><span className="font-bold text-indigo-600 dark:text-indigo-400 block">{formatCurrency(order.grandTotal)}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Payment Status</span><span className="font-bold text-gray-900 dark:text-white capitalize block">{order.paymentStatus}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Payment Method</span><span className="font-bold text-gray-900 dark:text-white capitalize block">{order.paymentMethod?.replace('_', ' ')}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Order Status</span><span className="font-bold text-cyan-600 dark:text-cyan-400 capitalize block">{order.status}</span></div>
          </div>
          <div className="pt-2">
            <span className="block text-gray-500 dark:text-gray-400 text-sm mb-1">Items</span>
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-700/50 overflow-hidden text-sm">
              <table className="w-full text-left">
                <thead className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="px-3 py-2 font-semibold text-gray-600 dark:text-gray-300">Product</th>
                    <th className="px-3 py-2 font-semibold text-gray-600 dark:text-gray-300 text-center">Qty</th>
                    <th className="px-3 py-2 font-semibold text-gray-600 dark:text-gray-300 text-right">Unit Price</th>
                    <th className="px-3 py-2 font-semibold text-gray-600 dark:text-gray-300 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                  {order.items?.map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2 font-medium text-gray-900 dark:text-white">{item.productName}</td>
                      <td className="px-3 py-2 text-gray-600 dark:text-gray-400 text-center">{item.quantity}</td>
                      <td className="px-3 py-2 text-gray-600 dark:text-gray-400 text-right">{formatCurrency(item.unitPrice)}</td>
                      <td className="px-3 py-2 text-gray-800 dark:text-gray-200 font-semibold text-right">{formatCurrency(item.totalPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="pt-2">
            <span className="block text-gray-500 dark:text-gray-400 text-sm mb-1">Delivery Address</span>
            <p className="text-sm text-gray-800 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg leading-relaxed border border-slate-100 dark:border-slate-700/50">
              {order.deliveryAddress || 'Address not provided'}
            </p>
          </div>
        </div>
        <div className="bg-gray-50 dark:bg-slate-900/50 px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end">
          <button onClick={onClose} className="px-5 py-2.5 bg-white dark:bg-slate-800 text-sm font-semibold text-gray-700 dark:text-slate-200 border-2 border-gray-200 dark:border-slate-600 hover:border-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-xl transition-all">Close</button>
        </div>
      </div>
    </div>
  );
};

const OrdersList = ({ title = 'Orders' }) => {
  const { state } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewingOrder, setViewingOrder] = useState(null);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        (order.orderCode || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (order.dealerId?.companyName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (order.leadId?.fullName || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = !filterStatus || order.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, filterStatus]);

  const ITEMS_PER_PAGE = 9;
  const paginatedOrders = filteredOrders.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  const totalPages = Math.ceil(filteredOrders.length / ITEMS_PER_PAGE);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/orders', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setOrders(data.data?.orders || data.orders || []);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this order?')) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`/api/orders/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(orders.filter((o) => o._id !== id));
    } catch (error) {
      console.error('Error deleting order:', error);
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

  // Quick stats
  const stats = {
    total: orders.length,
    delivered: orders.filter((o) => o.status === 'delivered').length,
    pending: orders.filter((o) => o.status === 'pending').length,
    revenue: orders.reduce((sum, o) => sum + (o.grandTotal || 0), 0),
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      {viewingOrder && <ViewOrderModal order={viewingOrder} onClose={() => setViewingOrder(null)} />}
      {showAddModal && <AddOrderModal onClose={() => setShowAddModal(false)} onSuccess={(o) => { if (o) setOrders(prev => [o, ...prev]); else setIsLoading(true); }} />}
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white" style={{ letterSpacing: '-0.02em' }}>{title}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{orders.length} total orders • {filteredOrders.length} shown</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white whitespace-nowrap transition-all duration-200 hover:scale-[1.02]" style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)', boxShadow: '0 4px 14px rgba(99,102,241,0.35)' }}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg> Add Order
          </button>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search orders..."
            className="px-4 py-2 border-2 border-gray-200 rounded-xl bg-white text-sm focus:outline-none focus:border-indigo-400 transition-all"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 rounded-xl bg-white text-gray-700 text-sm focus:outline-none focus:border-indigo-400"
          >
            <option value="">All Status</option>
            {Object.entries(statusConfig).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders', value: stats.total, icon: '📦', color: '#6366f1' },
          { label: 'Delivered', value: stats.delivered, icon: '✅', color: '#10b981' },
          { label: 'Pending', value: stats.pending, icon: '⏳', color: '#f59e0b' },
          { label: 'Revenue', value: formatCurrency(stats.revenue), icon: '💰', color: '#06b6d4' },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-2xl p-4 transition-all duration-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
            style={{
              borderTop: `3px solid ${s.color}`,
            }}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{s.label}</span>
              <span>{s.icon}</span>
            </div>
            <p className="text-xl font-black text-gray-900 dark:text-white" style={{ letterSpacing: '-0.02em', color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Orders Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="h-14 w-14 rounded-full border-4 border-transparent animate-spin" style={{ borderTopColor: '#6366f1', borderRightColor: '#06b6d4' }} />
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-24 rounded-2xl border-2 border-dashed border-gray-200">
          <div className="mx-auto h-16 w-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(6,182,212,0.08))' }}>
            <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-gray-900">No orders found</h3>
          <p className="text-sm text-gray-500 mt-1">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence>
            {paginatedOrders.map((order, i) => {
              const sc = statusConfig[order.status] || statusConfig.pending;
              return (
                <motion.div key={order._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, delay: i * 0.03 }}>
                  <div
                    className="rounded-2xl overflow-hidden h-full flex flex-col transition-all duration-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:shadow-indigo-500/10 hover:border-indigo-100 dark:hover:border-indigo-900 hover:-translate-y-0.5"
                  >
                    <div className="h-1 w-full" style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }} />
                    <div className="px-5 pt-4 pb-3 border-b border-slate-50 dark:border-slate-800">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-mono font-bold text-gray-400">{order.orderCode}</span>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: sc.bg, color: sc.text }}>{sc.label}</span>
                      </div>
                      <h3 className="text-base font-bold text-gray-900 dark:text-white truncate">{order.dealerId?.companyName || 'Unknown Dealer'}</h3>
                    </div>
                    <div className="px-5 py-4 flex-1 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500 font-medium">Customer</span>
                        <span className="text-sm font-semibold text-gray-700 dark:text-slate-200">{order.leadId?.fullName || '—'}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500 font-medium">Total Amount</span>
                        <span className="text-base font-black" style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                          {formatCurrency(order.grandTotal)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500 font-medium">Payment</span>
                        <span className="text-sm font-semibold capitalize text-gray-700 dark:text-slate-200">{order.paymentStatus || 'N/A'}</span>
                      </div>
                      {order.notes && (
                        <div className="text-sm text-gray-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-lg px-3 py-2 line-clamp-2 border border-slate-100 dark:border-slate-700/50">
                          {order.notes.substring(0, 80)}...
                        </div>
                      )}
                    </div>
                    <div className="px-5 py-3 border-t border-slate-50 dark:border-slate-800 flex justify-between items-center">
                      <span className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</span>
                      <div className="flex gap-3">
                        <button onClick={() => setViewingOrder(order)} className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors">View</button>
                        {state.user?.role === 'admin' && (
                          <button onClick={() => handleDelete(order._id)} className="text-sm font-semibold text-red-500 hover:text-red-700 transition-colors">Delete</button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${currentPage === page ? 'text-white shadow-lg' : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700'}`}
              style={currentPage === page ? { background: 'linear-gradient(135deg, #6366f1, #06b6d4)' } : {}}
            >
              {page}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersList;
