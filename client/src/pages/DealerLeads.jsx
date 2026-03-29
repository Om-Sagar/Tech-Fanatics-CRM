import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { StatusBadge, SearchInput, Pagination } from '../components/ui/Common';
import { Link } from 'react-router-dom';

// Dealer-specific Leads Page
const DealerLeads = ({ title = 'My Leads' }) => {
  const [leads, setLeads] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      const matchesSearch = lead.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.phone?.includes(searchTerm) ||
        lead.leadCode?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = !filterStatus || lead.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [leads, searchTerm, filterStatus]);

  const paginatedLeads = filteredLeads.slice((currentPage - 1) * 10, currentPage * 10);

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const response = await fetch('/api/leads?dealerId=self');
        if (response.ok) {
          const data = await response.json();
          setLeads(data.data.leads || []);
          setTotalPages(data.data.pagination?.totalPages || 1);
        }
      } catch (error) {
        console.error('Error fetching leads:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeads();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      const response = await fetch(`/api/leads/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (response.ok) {
        setLeads(leads.map(lead => lead._id === id ? { ...lead, status } : lead));
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {leads.length} total leads • {filteredLeads.length} shown
          </p>
        </div>

        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
          <SearchInput
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search leads..."
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 dark:text-white text-sm"
          >
            <option value="">All Status</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="converted">Converted</option>
            <option value="lost">Lost</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className="text-center py-20">
          <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">No leads found</h3>
          <p className="mt-2 text-sm text-gray-500">You don't have any assigned leads yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {paginatedLeads.map((lead) => (
              <motion.div
                key={lead._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="h-full flex flex-col">
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{lead.leadCode}</span>
                      <StatusBadge status={lead.status} type="lead" />
                    </div>
                    <h3 className="mt-2 text-lg font-semibold text-gray-900 dark:text-white">{lead.fullName}</h3>
                  </CardHeader>
                  <CardBody className="flex-1">
                    <div className="space-y-3">
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                        <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.04 11.04 0 00-1.423 1.423l-1.13 2.257a1 1 0 01-1.21.502l-4.493 1.498A1 1 0 012 14.538V16a2 2 0 01-2 2h11.538zM20.966 13.617l-2.622 5.245a2 2 0 01-1.97 1.367l-2.913.583a2 2 0 01-1.945-1.06l-1.27-2.27a1 1 0 00-1.18-.372l-1.95.876a2 2 0 01-2.722-1.72l-.515-3.866a2 2 0 011.48-2.49l3.77-1.885a2 2 0 012.065 1.04l.913 1.287a1 1 0 001.49.302l3.612-2.07a1 1 0 011.347.68l.722 2.373a1 1 0 01-.734 1.258l-2.51.84a1 1 0 00-.576.69l-.224 1.438" />
                        </svg>
                        {lead.phone}
                      </div>
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                        <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {lead.area}
                      </div>
                    </div>
                  </CardBody>
                  <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 flex flex-col space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">Last updated:</span>
                      <span className="text-xs text-gray-600 dark:text-gray-400">
                        {new Date(lead.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <Link to={`/leads/${lead._id}`} className="flex-1 text-center px-3 py-2 text-sm font-medium text-primary-600 bg-primary-50 dark:bg-primary-900/20 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30">
                        View Details
                      </Link>
                      <select
                        value={lead.status}
                        onChange={(e) => handleUpdateStatus(lead._id, e.target.value)}
                        className="flex-1 px-2 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 dark:text-white text-xs"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="converted">Converted</option>
                        <option value="lost">Lost</option>
                      </select>
                    </div>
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

export default DealerLeads;
