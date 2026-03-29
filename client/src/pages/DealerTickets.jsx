import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { StatusBadge, SearchInput, Pagination } from '../components/ui/Common';
import { Link } from 'react-router-dom';

// Dealer-specific Tickets Page
const DealerTickets = ({ title = 'My Tickets' }) => {
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const filteredTickets = useMemo(() => {
    return tickets.filter(ticket => {
      const matchesSearch = ticket.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = !filterStatus || ticket.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [tickets, searchTerm, filterStatus]);

  const paginatedTickets = filteredTickets.slice((currentPage - 1) * 10, currentPage * 10);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const response = await fetch('/api/tickets?dealerId=self');
        if (response.ok) {
          const data = await response.json();
          setTickets(data.data.tickets || []);
          setTotalPages(data.data.pagination?.totalPages || 1);
        }
      } catch (error) {
        console.error('Error fetching tickets:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTickets();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {tickets.length} total tickets • {filteredTickets.length} shown
          </p>
        </div>

        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
          <SearchInput
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search tickets..."
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 dark:text-white text-sm"
          >
            <option value="">All Status</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className="text-center py-20">
          <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">No tickets found</h3>
          <p className="mt-2 text-sm text-gray-500">You don't have any tickets yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {paginatedTickets.map((ticket) => (
              <motion.div
                key={ticket._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="h-full flex flex-col">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">{ticket.ticketCode}</span>
                        <StatusBadge status={ticket.status} type="ticket" />
                      </div>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold text-gray-900 dark:text-white">{ticket.subject}</h3>
                  </CardHeader>
                  <CardBody className="flex-1">
                    <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                      <p className="line-clamp-2">{ticket.description}</p>
                      <p>Type: <span className="capitalize">{ticket.type || 'General'}</span></p>
                    </div>
                  </CardBody>
                  <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center">
                    <div className="text-xs text-gray-500">
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </div>
                    <Link
                      to={`/tickets/${ticket._id}`}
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

export default DealerTickets;
