import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { StatusBadge, PriorityBadge, SearchInput, Pagination } from '../components/ui/Common';
import { getJSON } from '../services/fetchWithAuth';
import fetchWithAuth from '../services/fetchWithAuth';
import { showSuccess, showError } from '../services/notification';
import { useAuth } from '../context/AuthContext';

// ─── Add Lead Modal ─────────────────────────────────────────────────────────
export const AddLeadModal = ({ onClose, onSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    alternatePhone: '',
    email: '',
    area: '',
    city: '',
    requirement: '',
    source: 'website',
    priority: 'medium',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName || !form.phone || !form.area || !form.city || !form.requirement) {
      showError('Please fill in all required fields');
      return;
    }
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (response.ok) {
        showSuccess('Lead created successfully!');
        onSuccess(data.data?.lead || data.lead);
        onClose();
      } else {
        showError(data.message || 'Failed to create lead');
      }
    } catch (err) {
      console.error('Create lead error:', err);
      showError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = `
    block w-full px-4 py-2.5 rounded-xl text-sm transition-all duration-200
    border-2 border-gray-200 hover:border-indigo-300
    focus:outline-none focus:border-indigo-500 focus:ring-0
    bg-gray-50 text-gray-900 placeholder-gray-400
  `;

  const labelClass = 'block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5';

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel">
        {/* Header */}
        <div
          className="px-6 py-5 border-b border-gray-100 flex items-center justify-between"
          style={{
            background: 'linear-gradient(135deg, rgba(99,102,241,0.06), rgba(6,182,212,0.04))',
          }}
        >
          <div>
            <h2 className="text-lg font-bold text-gray-900" style={{ letterSpacing: '-0.02em' }}>
              Add New Lead
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">Fill in the details to create a lead in the database</p>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Row 1: Full Name + Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Full Name <span className="text-red-500">*</span></label>
              <input name="fullName" type="text" value={form.fullName} onChange={handleChange}
                className={inputClass} placeholder="John Doe" required />
            </div>
            <div>
              <label className={labelClass}>Phone <span className="text-red-500">*</span></label>
              <input name="phone" type="tel" value={form.phone} onChange={handleChange}
                className={inputClass} placeholder="+1-555-000-0000" required />
            </div>
          </div>

          {/* Row 2: Alternate Phone + Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Alternate Phone</label>
              <input name="alternatePhone" type="tel" value={form.alternatePhone} onChange={handleChange}
                className={inputClass} placeholder="+1-555-000-0001" />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange}
                className={inputClass} placeholder="john@example.com" />
            </div>
          </div>

          {/* Row 3: Area + City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Area <span className="text-red-500">*</span></label>
              <input name="area" type="text" value={form.area} onChange={handleChange}
                className={inputClass} placeholder="Downtown" required />
            </div>
            <div>
              <label className={labelClass}>City <span className="text-red-500">*</span></label>
              <input name="city" type="text" value={form.city} onChange={handleChange}
                className={inputClass} placeholder="New York" required />
            </div>
          </div>

          {/* Row 4: Source + Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Source</label>
              <select name="source" value={form.source} onChange={handleChange} className={inputClass}>
                <option value="website">Website</option>
                <option value="referral">Referral</option>
                <option value="social_media">Social Media</option>
                <option value="event">Event</option>
                <option value="offline">Offline</option>
                <option value="other">Other</option>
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

          {/* Requirement */}
          <div>
            <label className={labelClass}>Requirement <span className="text-red-500">*</span></label>
            <textarea
              name="requirement"
              value={form.requirement}
              onChange={handleChange}
              rows={3}
              className={inputClass}
              placeholder="Describe what the customer is looking for..."
              required
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-700 border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-lead-btn"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl text-sm font-bold text-white transition-all duration-200 disabled:opacity-50"
              style={{
                background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
                boxShadow: '0 4px 14px rgba(99,102,241,0.35)',
              }}
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Creating...
                </span>
              ) : (
                'Create Lead'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── View Lead Modal ─────────────────────────────────────────────────────────
const ViewLeadModal = ({ lead, onClose }) => {
  if (!lead) return null;
  return (
    <div className="z-50 fixed inset-0 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl relative">
        <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-700">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Lead Details</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{lead.leadCode}</p>
          </div>
          <button onClick={onClose} className="absolute top-5 right-5 h-8 w-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Full Name</span><span className="font-bold text-gray-900 dark:text-white block">{lead.fullName}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Phone</span><span className="font-bold text-gray-900 dark:text-white block">{lead.phone}</span></div>
            <div className="min-w-0 break-all"><span className="block text-gray-500 dark:text-gray-400 mb-1">Email</span><span className="font-bold text-gray-900 dark:text-white block">{lead.email || 'N/A'}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Source</span><span className="font-bold text-gray-900 dark:text-white capitalize block">{lead.source?.replace('_',' ')}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Location</span><span className="font-bold text-gray-900 dark:text-white block">{lead.area}, {lead.city}</span></div>
            <div className="min-w-0 break-words"><span className="block text-gray-500 dark:text-gray-400 mb-1">Status</span><span className="font-bold text-indigo-600 dark:text-indigo-400 capitalize block">{lead.status?.replace('_',' ')}</span></div>
          </div>
          <div className="pt-2">
            <span className="block text-gray-500 dark:text-gray-400 text-sm mb-1">Requirement</span>
            <p className="text-sm text-gray-800 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg leading-relaxed border border-slate-100 dark:border-slate-700/50">{lead.requirement || 'No details provided.'}</p>
          </div>
        </div>
        <div className="bg-gray-50 dark:bg-slate-900/50 px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex justify-end">
          <button onClick={onClose} className="px-5 py-2.5 bg-white dark:bg-slate-800 text-sm font-semibold text-gray-700 dark:text-slate-200 border-2 border-gray-200 dark:border-slate-600 hover:border-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-xl transition-all">Close</button>
        </div>
      </div>
    </div>
  );
};

// ─── Leads List Page ─────────────────────────────────────────────────────────
const LeadsList = ({ title = 'Leads', userRole = 'admin', onLeadClick }) => {
  const { state: authState } = useAuth();
  const isAdmin = (authState.user?.role || userRole) === 'admin';

  const [leads, setLeads] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewingLead, setViewingLead] = useState(null);

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const matchesSearch =
        (lead.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (lead.phone || '').includes(searchTerm) ||
        (lead.leadCode || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = !filterStatus || lead.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [leads, searchTerm, filterStatus]);

  const paginatedLeads = filteredLeads.slice((currentPage - 1) * 10, currentPage * 10);

  const fetchLeads = async () => {
    try {
      const data = await getJSON('/api/leads');
      setLeads(data.leads || data || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchLeads(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this lead?')) return;
    try {
      await fetchWithAuth(`/api/leads/${id}`, { method: 'DELETE' });
      setLeads(leads.filter((lead) => lead._id !== id));
      showSuccess('Lead deleted');
    } catch (error) {
      console.error('Error deleting lead:', error);
      showError('Failed to delete lead');
    }
  };

  const handleLeadAdded = (newLead) => {
    if (newLead) setLeads((prev) => [newLead, ...prev]);
    else fetchLeads();
  };

  const priorityColors = {
    low: { bg: '#dbeafe', text: '#1d4ed8', label: 'Low' },
    medium: { bg: '#fef9c3', text: '#a16207', label: 'Medium' },
    high: { bg: '#fee2e2', text: '#b91c1c', label: 'High' },
    urgent: { bg: '#fce7f3', text: '#9d174d', label: 'Urgent' },
  };

  const statusColors = {
    new: { bg: '#dbeafe', text: '#1d4ed8' },
    contacted: { bg: '#fef9c3', text: '#a16207' },
    converted: { bg: '#dcfce7', text: '#15803d' },
    lost: { bg: '#fee2e2', text: '#b91c1c' },
    follow_up: { bg: '#ede9fe', text: '#6d28d9' },
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* View Lead Modal */}
      {viewingLead && (
        <ViewLeadModal lead={viewingLead} onClose={() => setViewingLead(null)} />
      )}

      {/* Add Lead Modal */}
      {showAddModal && (
        <AddLeadModal onClose={() => setShowAddModal(false)} onSuccess={handleLeadAdded} />
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900" style={{ letterSpacing: '-0.02em' }}>
            {title}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {leads.length} total leads • {filteredLeads.length} shown
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
          <SearchInput value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search leads..." />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 rounded-xl bg-white text-gray-700 text-sm focus:outline-none focus:border-indigo-400 transition-all"
          >
            <option value="">All Status</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="converted">Converted</option>
            <option value="lost">Lost</option>
            <option value="follow_up">Follow Up</option>
          </select>
          {isAdmin && (
            <button
              id="add-lead-btn"
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white whitespace-nowrap transition-all duration-200"
              style={{
                background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
                boxShadow: '0 4px 14px rgba(99,102,241,0.35)',
              }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = '0 6px 20px rgba(99,102,241,0.5)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 14px rgba(99,102,241,0.35)'}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Add New Lead
            </button>
          )}
        </div>
      </div>

      {/* Leads Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div
              className="h-14 w-14 rounded-full border-4 border-transparent animate-spin"
              style={{ borderTopColor: '#6366f1', borderRightColor: '#06b6d4' }}
            />
            <p className="text-sm text-gray-500">Loading leads...</p>
          </div>
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className="text-center py-24 rounded-2xl border-2 border-dashed border-gray-200">
          <div
            className="mx-auto h-16 w-16 rounded-2xl flex items-center justify-center mb-4"
            style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(6,182,212,0.08))' }}
          >
            <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-gray-900">No leads found</h3>
          <p className="text-sm text-gray-500 mt-1 mb-5">Try adjusting your search or filters</p>
          {isAdmin && (
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white"
              style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Add Your First Lead
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence>
            {paginatedLeads.map((lead, i) => {
              const priority = priorityColors[lead.priority] || priorityColors.medium;
              const status = statusColors[lead.status] || statusColors.new;
              return (
                <motion.div
                  key={lead._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2, delay: i * 0.03 }}
                >
                  <div
                    className="rounded-2xl overflow-hidden h-full flex flex-col transition-all duration-200 group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:shadow-indigo-500/10 hover:border-indigo-100 dark:hover:border-indigo-900 hover:-translate-y-0.5"
                  >
                    {/* Card Top Accent */}
                    <div
                      className="h-1 w-full"
                      style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }}
                    />

                    {/* Card Header */}
                    <div className="px-5 pt-4 pb-3 border-b border-slate-50 dark:border-slate-800">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-xs font-mono font-bold text-gray-400 dark:text-gray-500">{lead.leadCode}</span>
                            <span
                              className="text-xs font-bold px-2 py-0.5 rounded-full"
                              style={{ background: priority.bg, color: priority.text }}
                            >
                              {priority.label}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-gray-900 dark:text-white truncate">{lead.fullName}</h3>
                        </div>
                        <div
                          className="h-10 w-10 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                          style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }}
                        >
                          {lead.fullName?.charAt(0)?.toUpperCase() || 'L'}
                        </div>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="px-5 py-4 flex-1 space-y-2.5">
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400">
                        <svg className="w-4 h-4 text-indigo-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.04 11.04 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <span className="font-medium">{lead.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400">
                        <svg className="w-4 h-4 text-cyan-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span>{lead.area}, {lead.city}</span>
                      </div>
                      {lead.requirement && (
                        <div className="text-sm text-gray-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-lg px-3 py-2 line-clamp-2 border border-slate-100 dark:border-slate-700/50">
                          {lead.requirement.substring(0, 90)}...
                        </div>
                      )}
                      {lead.dealerId && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400">
                          <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" />
                          </svg>
                          <span className="truncate">{lead.dealerId?.companyName || lead.dealerId}</span>
                        </div>
                      )}
                    </div>

                    {/* Card Footer */}
                    <div className="px-5 py-4 border-t border-slate-50 dark:border-slate-800 flex justify-between items-center">
                      <span
                        className="text-xs font-bold px-3 py-1 rounded-full"
                        style={{ background: status.bg, color: status.text }}
                      >
                        {lead.status?.replace('_', ' ').toUpperCase()}
                      </span>
                      <div className="flex gap-3">
                        <button
                          onClick={() => setViewingLead(lead)}
                          className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 transition-colors"
                        >
                          View
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => handleDelete(lead._id)}
                            className="text-sm font-semibold text-red-500 hover:text-red-700 transition-colors"
                          >
                            Delete
                          </button>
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
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      )}
    </div>
  );
};

export default LeadsList;
