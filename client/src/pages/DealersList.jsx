import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { showSuccess, showError } from '../services/notification';
import { getJSON } from '../services/fetchWithAuth';

// ─── Add Dealer Modal ────────────────────────────────────────────────────────
const AddDealerModal = ({ onClose, onSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    companyName: '',
    address: '',
    area: '',
    city: '',
    phone: '',
    email: '',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.companyName || !form.phone || !form.email || !form.city) {
      showError('Please complete all required fields');
      return;
    }
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/dealers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (response.ok) {
        showSuccess('Dealer created successfully!');
        onSuccess(data.data?.dealer || data.dealer);
        onClose();
      } else {
        showError(data.message || 'Failed to create dealer');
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
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
        <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-800 flex justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Add New Dealer</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Register a new dealer in the system</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 p-2 rounded-lg"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className={labelClass}>Company Name</label>
            <input name="companyName" value={form.companyName} onChange={handleChange} required className={inputClass} placeholder="Tech Fanatics Inc" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Email Address</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} required className={inputClass} placeholder="contact@example.com" />
            </div>
            <div>
              <label className={labelClass}>Phone Number</label>
              <input name="phone" value={form.phone} onChange={handleChange} required className={inputClass} placeholder="+91 9876543210" />
            </div>
          </div>
          <div>
            <label className={labelClass}>Address</label>
            <input name="address" value={form.address} onChange={handleChange} required className={inputClass} placeholder="Street Address" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Area / Region</label>
              <input name="area" value={form.area} onChange={handleChange} required className={inputClass} placeholder="Downtown" />
            </div>
            <div>
              <label className={labelClass}>City</label>
              <input name="city" value={form.city} onChange={handleChange} required className={inputClass} placeholder="Mumbai" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl font-semibold bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-5 py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700">{isSubmitting ? 'Saving...' : 'Save Dealer'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── View Dealer Modal ───────────────────────────────────────────────────────
const ViewDealerModal = ({ dealer, onClose }) => {
  if (!dealer) return null;
  return (
    <div className="z-50 fixed inset-0 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl relative">
        <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-700">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Dealer Details</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{dealer.dealerCode}</p>
          </div>
          <button onClick={onClose} className="absolute top-5 right-5 h-8 w-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Company Name</span><span className="font-bold text-gray-900 dark:text-white block">{dealer.companyName}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Phone</span><span className="font-bold text-gray-900 dark:text-white block">{dealer.phone}</span></div>
            <div className="min-w-0 break-all"><span className="block text-gray-500 dark:text-gray-400 mb-1">Email</span><span className="font-bold text-gray-900 dark:text-white block">{dealer.email || 'N/A'}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Status</span><span className="font-bold text-indigo-600 dark:text-indigo-400 block">{dealer.isVerified ? 'Verified' : 'Pending'}</span></div>
          </div>
          <div className="pt-2">
            <span className="block text-gray-500 dark:text-gray-400 text-sm mb-1">Full Address</span>
            <p className="text-sm text-gray-800 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg leading-relaxed border border-slate-100 dark:border-slate-700/50">
              {dealer.address ? `${dealer.address}, ` : ''}{dealer.area ? `${dealer.area}, ` : ''}{dealer.city || 'Location not specified'}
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

// Dealers List Page
const DealersList = ({ title = 'Dealers', onDealerClick }) => {
  const { state: authState } = useAuth();
  const isAdmin = authState.user?.role === 'admin';
  const [dealers, setDealers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewingDealer, setViewingDealer] = useState(null);

  // Filtered dealers
  const filteredDealers = useMemo(() => {
    return dealers.filter(dealer => {
      const matchesSearch = (dealer.companyName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (dealer.dealerCode || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (dealer.phone || '').includes(searchTerm) ||
        (dealer.area || '').toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  }, [dealers, searchTerm]);

  const paginatedDealers = filteredDealers.slice((currentPage - 1) * 10, currentPage * 10);

  useEffect(() => {
    const fetchDealers = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/dealers', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setDealers(data.data?.dealers || data.dealers || []);
          setTotalPages(data.data?.pagination?.totalPages || 1);
        }
      } catch (error) {
        console.error('Error fetching dealers:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDealers();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this dealer?')) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`/api/dealers/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      setDealers(dealers.filter(dealer => dealer._id !== id));
    } catch (error) {
      console.error('Error deleting dealer:', error);
    }
  };

  const stats = {
    total: dealers.length,
    verified: dealers.filter(d => d.isVerified).length,
    pending: dealers.filter(d => !d.isVerified).length,
    cities: [...new Set(dealers.map(d => d.city).filter(Boolean))].length,
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      {viewingDealer && <ViewDealerModal dealer={viewingDealer} onClose={() => setViewingDealer(null)} />}
      {showAddModal && <AddDealerModal onClose={() => setShowAddModal(false)} onSuccess={(d) => { if (d) setDealers(prev => [d, ...prev]); else setIsLoading(true); }} />}
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white" style={{ letterSpacing: '-0.02em' }}>{title}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{dealers.length} total dealers • {filteredDealers.length} shown</p>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white whitespace-nowrap transition-all duration-200 hover:scale-[1.02]" style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)', boxShadow: '0 4px 14px rgba(99,102,241,0.35)' }}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg> Add Dealer
            </button>
          )}
          <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search dealers..."
            className="px-4 py-2 border-2 border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-sm focus:outline-none focus:border-indigo-400 dark:text-slate-200 transition-all" />
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Dealers', value: stats.total, icon: '🏢', color: '#6366f1' },
          { label: 'Verified', value: stats.verified, icon: '✅', color: '#10b981' },
          { label: 'Pending', value: stats.pending, icon: '⏳', color: '#f59e0b' },
          { label: 'Cities', value: stats.cities, icon: '🌆', color: '#06b6d4' },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm" style={{ borderTop: `3px solid ${s.color}` }}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{s.label}</span>
              <span>{s.icon}</span>
            </div>
            <p className="text-xl font-black" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="h-14 w-14 rounded-full border-4 border-transparent animate-spin" style={{ borderTopColor: '#6366f1', borderRightColor: '#06b6d4' }} />
        </div>
      ) : filteredDealers.length === 0 ? (
        <div className="text-center py-24 rounded-2xl border-2 border-dashed border-gray-200">
          <h3 className="text-lg font-bold text-gray-900">No dealers found</h3>
          <p className="text-sm text-gray-500 mt-1">Try adjusting your search</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence>
            {paginatedDealers.map((dealer, i) => (
              <motion.div key={dealer._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, delay: i * 0.03 }}>
                <div className="rounded-2xl overflow-hidden h-full flex flex-col transition-all duration-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-0.5"
                >
                  <div className="h-1 w-full" style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }} />
                  <div className="px-5 pt-4 pb-3 border-b border-slate-50 dark:border-slate-800">
                    <div className="flex items-start gap-3">
                      <div className="h-12 w-12 rounded-xl flex items-center justify-center text-white text-sm font-black flex-shrink-0"
                        style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }}>
                        {dealer.companyName?.substring(0, 2).toUpperCase() || 'D'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-bold text-gray-900 dark:text-white truncate">{dealer.companyName}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs font-mono text-gray-400">{dealer.dealerCode}</span>
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                            style={dealer.isVerified ? { background: '#dcfce7', color: '#15803d' } : { background: '#fef9c3', color: '#a16207' }}>
                            {dealer.isVerified ? '✓ Verified' : '⏳ Pending'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="px-5 py-4 flex-1 space-y-2.5">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400">
                      <svg className="w-4 h-4 text-indigo-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                      <span>{dealer.area}, {dealer.city}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400">
                      <svg className="w-4 h-4 text-cyan-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.04 11.04 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                      <span>{dealer.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400">
                      <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                      <span className="truncate">{dealer.email}</span>
                    </div>
                  </div>
                  <div className="px-5 py-3 border-t border-slate-50 dark:border-slate-800 flex justify-end gap-3">
                    <button onClick={() => onDealerClick ? onDealerClick(dealer) : setViewingDealer(dealer)} className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors">View</button>
                    {isAdmin && (
                      <button onClick={() => handleDelete(dealer._id)} className="text-sm font-semibold text-red-500 hover:text-red-700 transition-colors">Delete</button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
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

export default DealersList;
