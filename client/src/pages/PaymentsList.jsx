import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { showSuccess, showError } from '../services/notification';
import { getJSON } from '../services/fetchWithAuth';

// ─── Add Payment Modal ───────────────────────────────────────────────────────
export const AddPaymentModal = ({ onClose, onSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({
    orderId: '',
    amount: '',
    paymentMethod: 'online',
    transactionId: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getJSON('/api/orders');
        // getJSON unwraps json.data → { orders: [...], pagination: {...} }
        const list = Array.isArray(data) ? data : (data.orders || []);
        setOrders(list);
      } catch (err) {
        console.error('Failed to load orders for payment form', err);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.orderId || !form.amount) {
      showError('Please complete all required fields');
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = {
        orderId: form.orderId,
        amount: Number(form.amount),
        paymentMethod: form.paymentMethod,
        transactionId: form.transactionId,
        paymentDate: new Date()
      };
      const token = localStorage.getItem('token');
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (response.ok) {
        showSuccess('Payment logged successfully!');
        onSuccess(data.data?.payment || data.payment);
        onClose();
      } else {
        showError(data.message || 'Failed to log payment');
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
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-800 flex justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Log Payment</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Record an order payment</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 p-2 rounded-lg"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className={labelClass}>Order Link</label>
            <select name="orderId" value={form.orderId} onChange={handleChange} required className={inputClass}>
              <option value="">Select Order...</option>
              {orders.map(o => <option key={o._id} value={o._id}>{o.orderCode} - {o.dealerId?.companyName}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Amount (INR)</label>
              <input name="amount" type="number" min="1" value={form.amount} onChange={handleChange} required className={inputClass} placeholder="5000" />
            </div>
            <div>
              <label className={labelClass}>Method</label>
              <select name="paymentMethod" value={form.paymentMethod} onChange={handleChange} required className={inputClass}>
                <option value="cash">Cash</option>
                <option value="online">Online</option>
                <option value="card">Card</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="upi">UPI</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Transaction ID / Ref #</label>
            <input name="transactionId" value={form.transactionId} onChange={handleChange} className={inputClass} placeholder="e.g. TXN1234567" />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl font-semibold bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-5 py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700">{isSubmitting ? 'Logging...' : 'Log Payment'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const statusConfig = {
  pending: { bg: '#fef9c3', text: '#a16207', label: 'Pending' },
  completed: { bg: '#dcfce7', text: '#15803d', label: 'Completed' },
  failed: { bg: '#fee2e2', text: '#b91c1c', label: 'Failed' },
  refunded: { bg: '#ede9fe', text: '#6d28d9', label: 'Refunded' },
};

const methodIcons = {
  cash: '💵',
  bank_transfer: '🏦',
  card: '💳',
  cheque: '📄',
  online: '🌐',
};

// ─── View Payment Modal ──────────────────────────────────────────────────────
const ViewPaymentModal = ({ payment, onClose }) => {
  if (!payment) return null;
  const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);
  
  return (
    <div className="z-50 fixed inset-0 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl relative">
        <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-700">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Payment Details</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{payment.paymentCode}</p>
          </div>
          <button onClick={onClose} className="absolute top-5 right-5 h-8 w-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Dealer</span><span className="font-bold text-gray-900 dark:text-white block">{payment.dealerId?.companyName || 'N/A'}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Order</span><span className="font-bold text-gray-900 dark:text-white block">{payment.orderId?.orderCode || 'N/A'}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Amount</span><span className="font-bold text-indigo-600 dark:text-indigo-400 block">{formatCurrency(payment.amount)}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Method</span><span className="font-bold text-gray-900 dark:text-white capitalize block">{payment.paymentMethod?.replace('_', ' ')}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Status</span><span className="font-bold text-gray-900 dark:text-white capitalize block">{payment.status}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Date</span><span className="font-bold text-gray-900 dark:text-white block">{new Date(payment.paymentDate).toLocaleDateString()}</span></div>
          </div>
          <div className="pt-2">
            <span className="block text-gray-500 dark:text-gray-400 text-sm mb-1">Transaction ID / Reference</span>
            <p className="text-sm text-gray-800 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg leading-relaxed border border-slate-100 dark:border-slate-700/50 font-mono">
              {payment.transactionId || payment.referenceNumber || 'N/A'}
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

const PaymentsList = ({ title = 'Payments' }) => {
  const { state } = useAuth();
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewingPayment, setViewingPayment] = useState(null);

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const matchesSearch =
        (payment.paymentCode || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (payment.dealerId?.companyName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (payment.amount?.toString() || '').includes(searchTerm);
      const matchesStatus = !filterStatus || payment.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [payments, searchTerm, filterStatus]);

  const ITEMS_PER_PAGE = 9;
  const paginatedPayments = filteredPayments.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  const totalPages = Math.ceil(filteredPayments.length / ITEMS_PER_PAGE);

  useEffect(() => {
    const fetch_ = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/payments', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setPayments(data.data?.payments || data.payments || []);
        }
      } catch (error) {
        console.error('Error fetching payments:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetch_();
  }, []);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

  const stats = {
    total: payments.length,
    collected: payments.filter((p) => p.status === 'completed').reduce((s, p) => s + (p.amount || 0), 0),
    pending: payments.filter((p) => p.status === 'pending').length,
    refunded: payments.filter((p) => p.status === 'refunded').reduce((s, p) => s + (p.amount || 0), 0),
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      {viewingPayment && <ViewPaymentModal payment={viewingPayment} onClose={() => setViewingPayment(null)} />}
      {showAddModal && <AddPaymentModal onClose={() => setShowAddModal(false)} onSuccess={(p) => { if (p) setPayments(prev => [p, ...prev]); else setIsLoading(true); }} />}
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white" style={{ letterSpacing: '-0.02em' }}>{title}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{payments.length} total payments • {filteredPayments.length} shown</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white whitespace-nowrap transition-all duration-200 hover:scale-[1.02]" style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)', boxShadow: '0 4px 14px rgba(99,102,241,0.35)' }}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg> Log Payment
          </button>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search payments..."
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
          { label: 'Total Payments', value: stats.total, icon: '📊', color: '#6366f1' },
          { label: 'Collected', value: formatCurrency(stats.collected), icon: '✅', color: '#10b981' },
          { label: 'Awaiting', value: stats.pending, icon: '⏳', color: '#f59e0b' },
          { label: 'Refunded', value: formatCurrency(stats.refunded), icon: '↩️', color: '#ef4444' },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-2xl p-4 transition-all duration-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
            style={{ borderTop: `3px solid ${s.color}` }}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{s.label}</span>
              <span>{s.icon}</span>
            </div>
            <p className="text-xl font-black" style={{ letterSpacing: '-0.02em', color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Payments Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="h-14 w-14 rounded-full border-4 border-transparent animate-spin" style={{ borderTopColor: '#6366f1', borderRightColor: '#06b6d4' }} />
        </div>
      ) : filteredPayments.length === 0 ? (
        <div className="text-center py-24 rounded-2xl border-2 border-dashed border-gray-200">
          <div className="mx-auto h-16 w-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(6,182,212,0.08))' }}>
            <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-gray-900">No payments found</h3>
          <p className="text-sm text-gray-500 mt-1">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence>
            {paginatedPayments.map((payment, i) => {
              const sc = statusConfig[payment.status] || statusConfig.pending;
              return (
                <motion.div key={payment._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, delay: i * 0.03 }}>
                  <div
                    className="rounded-2xl overflow-hidden h-full flex flex-col transition-all duration-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-0.5"
                  >
                    <div className="h-1 w-full" style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)' }} />
                    <div className="px-5 pt-4 pb-3 border-b border-slate-50 dark:border-slate-800">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-mono font-bold text-gray-400">{payment.paymentCode}</span>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: sc.bg, color: sc.text }}>{sc.label}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-bold text-gray-900 dark:text-white truncate">{payment.dealerId?.companyName || 'Unknown'}</h3>
                        <span className="text-lg font-black" style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                          {formatCurrency(payment.amount)}
                        </span>
                      </div>
                    </div>
                    <div className="px-5 py-4 flex-1 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500 font-medium">Order</span>
                        <span className="text-sm font-semibold text-gray-700 dark:text-slate-200">{payment.orderId?.orderCode || '—'}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500 font-medium">Method</span>
                        <span className="text-sm font-semibold text-gray-700 dark:text-slate-200 capitalize flex items-center gap-1">
                          {methodIcons[payment.paymentMethod] || '💳'} {payment.paymentMethod || 'N/A'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500 font-medium">Reference</span>
                        <span className="text-sm text-gray-600 dark:text-slate-400 font-mono">{payment.referenceNumber || '—'}</span>
                      </div>
                    </div>
                    <div className="px-5 py-3 border-t border-slate-50 dark:border-slate-800 flex justify-between items-center">
                      <span className="text-xs text-gray-400">{new Date(payment.paymentDate).toLocaleDateString()}</span>
                      <div className="flex gap-3">
                        <button onClick={() => setViewingPayment(payment)} className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors">View</button>
                        {state.user?.role === 'admin' && (
                          <button onClick={async () => {
                            if (!confirm('Delete this payment?')) return;
                            const token = localStorage.getItem('token');
                            await fetch(`/api/payments/${payment._id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
                            setPayments(payments.filter((p) => p._id !== payment._id));
                          }} className="text-sm font-semibold text-red-500 hover:text-red-700 transition-colors">Delete</button>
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

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button key={page} onClick={() => setCurrentPage(page)} 
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${currentPage === page ? 'text-white shadow-lg' : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700'}`}
              style={currentPage === page ? { background: 'linear-gradient(135deg, #6366f1, #06b6d4)' } : {}}>
              {page}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default PaymentsList;
