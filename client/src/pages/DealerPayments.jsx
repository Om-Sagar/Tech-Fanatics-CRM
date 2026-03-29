import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { SearchInput, Pagination } from '../components/ui/Common';
import { Link } from 'react-router-dom';
import { AddPaymentModal } from './PaymentsList';

// Dealer-specific Payments Page
const DealerPayments = ({ title = 'My Payments' }) => {
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const filteredPayments = useMemo(() => {
    return payments.filter(payment => {
      const matchesSearch = payment.paymentCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        payment.amount?.toString().includes(searchTerm);
      return matchesSearch;
    });
  }, [payments, searchTerm]);

  const paginatedPayments = filteredPayments.slice((currentPage - 1) * 10, currentPage * 10);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const response = await fetch('/api/payments?dealerId=self');
        if (response.ok) {
          const data = await response.json();
          setPayments(data.data.payments || []);
          setTotalPages(data.data.pagination?.totalPages || 1);
        }
      } catch (error) {
        console.error('Error fetching payments:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPayments();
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
      {showAddModal && <AddPaymentModal onClose={() => setShowAddModal(false)} onSuccess={(p) => { if(p) setPayments([p, ...payments]); else window.location.reload(); }} />}
      <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {payments.length} total payments • {filteredPayments.length} shown
          </p>
        </div>

        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
          <button onClick={() => setShowAddModal(true)} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium shadow w-full sm:w-auto flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg> Log Payment
          </button>
          <SearchInput
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search payments..."
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : filteredPayments.length === 0 ? (
        <div className="text-center py-20">
          <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">No payments found</h3>
          <p className="mt-2 text-sm text-gray-500">No payments recorded yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {paginatedPayments.map((payment) => (
              <motion.div
                key={payment._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="h-full flex flex-col">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">{payment.paymentCode}</span>
                        <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                          {payment.status}
                        </span>
                      </div>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold text-gray-900 dark:text-white">Order #{payment.orderCode}</h3>
                  </CardHeader>
                  <CardBody className="flex-1">
                    <div className="space-y-3">
                      <div className="text-sm text-gray-600 dark:text-gray-300">
                        <span className="font-medium">Amount Paid:</span> {formatCurrency(payment.amount)}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-300">
                        <span className="font-medium">Method:</span> <span className="capitalize">{payment.paymentMethod || 'N/A'}</span>
                      </div>
                      {payment.referenceNumber && (
                        <div className="text-sm text-gray-600 dark:text-gray-300">
                          <span className="font-medium">Reference:</span> {payment.referenceNumber}
                        </div>
                      )}
                    </div>
                  </CardBody>
                  <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center">
                    <div className="text-xs text-gray-500">
                      {new Date(payment.paymentDate).toLocaleDateString()}
                    </div>
                    <Link
                      to={`/payments/${payment._id}`}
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

export default DealerPayments;
