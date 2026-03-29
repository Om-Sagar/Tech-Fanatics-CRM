import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { showSuccess, showError } from '../services/notification';
import { getJSON } from '../services/fetchWithAuth';

// ─── Add Ticket Modal ────────────────────────────────────────────────────────
export const AddTicketModal = ({ onClose, onSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    subject: '',
    description: '',
    type: 'general',
    priority: 'medium',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject || !form.description) {
      showError('Please complete all required fields');
      return;
    }
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (response.ok) {
        showSuccess('Ticket created successfully!');
        onSuccess(data.data?.ticket || data.ticket);
        onClose();
      } else {
        showError(data.message || 'Failed to create ticket');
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
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Create New Ticket</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Submit a support or inquiry ticket</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 p-2 rounded-lg"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className={labelClass}>Subject</label>
            <input name="subject" value={form.subject} onChange={handleChange} required className={inputClass} placeholder="Short summary..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Type</label>
              <select name="type" value={form.type} onChange={handleChange} className={inputClass}>
                <option value="general">General</option>
                <option value="technical">Technical</option>
                <option value="billing">Billing</option>
                <option value="order">Order Support</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Priority</label>
              <select name="priority" value={form.priority} onChange={handleChange} className={inputClass}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} required className={inputClass} placeholder="Detailed explanation..." rows={3}></textarea>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl font-semibold bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-5 py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700">{isSubmitting ? 'Submitting...' : 'Submit Ticket'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const statusConfig = {
  open: { bg: '#dbeafe', text: '#1d4ed8', label: 'Open', dot: '#3b82f6' },
  in_progress: { bg: '#ede9fe', text: '#6d28d9', label: 'In Progress', dot: '#8b5cf6' },
  on_hold: { bg: '#fef9c3', text: '#a16207', label: 'On Hold', dot: '#f59e0b' },
  resolved: { bg: '#dcfce7', text: '#15803d', label: 'Resolved', dot: '#10b981' },
  closed: { bg: '#f1f5f9', text: '#475569', label: 'Closed', dot: '#64748b' },
};

const typeIcons = {
  technical: '🔧',
  billing: '💳',
  general: '💬',
  complaint: '⚠️',
  inquiry: '❓',
};
// ─── View Ticket Modal ───────────────────────────────────────────────────────
const ViewTicketModal = ({ ticket, onClose }) => {
  if (!ticket) return null;
  return (
    <div className="z-50 fixed inset-0 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl relative">
        <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-700">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Ticket Details</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{ticket.ticketCode}</p>
          </div>
          <button onClick={onClose} className="absolute top-5 right-5 h-8 w-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Subject</span><span className="font-bold text-gray-900 dark:text-white block">{ticket.subject}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Status</span><span className="font-bold text-gray-900 dark:text-white capitalize block">{ticket.status}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Priority</span><span className="font-bold text-gray-900 dark:text-white capitalize block">{ticket.priority}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Type</span><span className="font-bold text-indigo-600 dark:text-indigo-400 capitalize block">{ticket.type?.replace('_', ' ') || 'General'}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Related To</span><span className="font-bold text-gray-900 dark:text-white block">{ticket.relatedTo?.fullName || ticket.relatedTo?.companyName || 'N/A'}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Assigned To</span><span className="font-bold text-gray-900 dark:text-white block">{ticket.assignedTo?.name || 'Unassigned'}</span></div>
          </div>
          <div className="pt-2">
            <span className="block text-gray-500 dark:text-gray-400 text-sm mb-1">Description</span>
            <p className="text-sm text-gray-800 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg leading-relaxed border border-slate-100 dark:border-slate-700/50 whitespace-pre-wrap">
              {ticket.description || 'No description provided.'}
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

const TicketsList = ({ title = 'Support Tickets' }) => {
  const { state } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewingTicket, setViewingTicket] = useState(null);

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const matchesSearch =
        (ticket.ticketCode || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (ticket.subject || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (ticket.relatedTo?.fullName || ticket.relatedTo?.companyName || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = !filterStatus || ticket.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [tickets, searchTerm, filterStatus]);

  const ITEMS_PER_PAGE = 9;
  const paginatedTickets = filteredTickets.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  const totalPages = Math.ceil(filteredTickets.length / ITEMS_PER_PAGE);

  useEffect(() => {
    const fetch_ = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/tickets', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setTickets(data.data?.tickets || data.tickets || []);
        }
      } catch (error) {
        console.error('Error fetching tickets:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetch_();
  }, []);

  const stats = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === 'open').length,
    inProgress: tickets.filter((t) => t.status === 'in_progress').length,
    resolved: tickets.filter((t) => t.status === 'resolved' || t.status === 'closed').length,
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      {viewingTicket && <ViewTicketModal ticket={viewingTicket} onClose={() => setViewingTicket(null)} />}
      {showAddModal && <AddTicketModal onClose={() => setShowAddModal(false)} onSuccess={(t) => { if (t) setTickets(prev => [t, ...prev]); else setIsLoading(true); }} />}
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white" style={{ letterSpacing: '-0.02em' }}>{title}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{tickets.length} total tickets • {filteredTickets.length} shown</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white whitespace-nowrap transition-all duration-200 hover:scale-[1.02]" style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)', boxShadow: '0 4px 14px rgba(99,102,241,0.35)' }}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg> Add Ticket
          </button>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search tickets..."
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
          { label: 'Total Tickets', value: stats.total, icon: '🎫', color: '#6366f1' },
          { label: 'Open', value: stats.open, icon: '📬', color: '#3b82f6' },
          { label: 'In Progress', value: stats.inProgress, icon: '⚙️', color: '#8b5cf6' },
          { label: 'Resolved', value: stats.resolved, icon: '✅', color: '#10b981' },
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

      {/* Tickets Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="h-14 w-14 rounded-full border-4 border-transparent animate-spin" style={{ borderTopColor: '#6366f1', borderRightColor: '#06b6d4' }} />
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className="text-center py-24 rounded-2xl border-2 border-dashed border-gray-200">
          <div className="mx-auto h-16 w-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(6,182,212,0.08))' }}>
            <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-gray-900">No tickets found</h3>
          <p className="text-sm text-gray-500 mt-1">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence>
            {paginatedTickets.map((ticket, i) => {
              const sc = statusConfig[ticket.status] || statusConfig.open;
              return (
                <motion.div key={ticket._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, delay: i * 0.03 }}>
                  <div
                    className="rounded-2xl overflow-hidden h-full flex flex-col transition-all duration-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-0.5"
                  >
                    <div className="h-1 w-full" style={{ background: `linear-gradient(135deg, ${sc.dot}, #06b6d4)` }} />
                    <div className="px-5 pt-4 pb-3 border-b border-slate-50 dark:border-slate-800">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono font-bold text-gray-400">{ticket.ticketCode}</span>
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full" style={{ background: sc.dot }} />
                          <span className="text-xs font-bold" style={{ color: sc.text }}>{sc.label}</span>
                        </div>
                      </div>
                      <h3 className="text-base font-bold text-gray-900 dark:text-white line-clamp-1">{ticket.subject}</h3>
                    </div>
                    <div className="px-5 py-4 flex-1 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500 font-medium">Customer</span>
                        <span className="text-sm font-semibold text-gray-700 dark:text-slate-200">{ticket.relatedTo?.fullName || '—'}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500 font-medium">Type</span>
                        <span className="text-sm font-semibold text-gray-700 dark:text-slate-200 capitalize flex items-center gap-1">
                          {typeIcons[ticket.type] || '💬'} {ticket.type || 'General'}
                        </span>
                      </div>
                      {ticket.description && (
                        <div className="text-sm text-gray-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-lg px-3 py-2 line-clamp-2 border border-slate-100 dark:border-slate-700/50">
                          {ticket.description.substring(0, 80)}...
                        </div>
                      )}
                      {ticket.assignedTo && (
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500 font-medium">Assigned to</span>
                          <span className="text-sm font-semibold text-gray-700 dark:text-slate-200">{ticket.assignedTo?.name || '—'}</span>
                        </div>
                      )}
                    </div>
                    <div className="px-5 py-3 border-t border-slate-50 dark:border-slate-800 flex justify-between items-center">
                      <span className="text-xs text-gray-400">{new Date(ticket.createdAt).toLocaleDateString()}</span>
                      <div className="flex gap-3">
                        <button onClick={() => setViewingTicket(ticket)} className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors">View</button>
                        {state.user?.role === 'admin' && (
                          <button onClick={async () => {
                            if (!confirm('Delete this ticket?')) return;
                            const token = localStorage.getItem('token');
                            await fetch(`/api/tickets/${ticket._id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
                            setTickets(tickets.filter((t) => t._id !== ticket._id));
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

export default TicketsList;
