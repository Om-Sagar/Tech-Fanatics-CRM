import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getJSON } from '../services/fetchWithAuth';
import fetchWithAuth from '../services/fetchWithAuth';
import { showSuccess, showError } from '../services/notification';
import { Card, CardHeader, CardBody } from '../components/ui/Card';

const TrashList = () => {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTrash = async () => {
    try {
      setIsLoading(true);
      const data = await getJSON('/api/trash');
      setItems(data.trash || data || []);
    } catch (error) {
      console.error('Error fetching trash:', error);
      showError('Failed to load trash bin');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTrash();
  }, []);

  const handleRestore = async (id) => {
    if (!window.confirm('Restore this item back to its original tab?')) return;
    try {
      await fetchWithAuth(`/api/trash/${id}/restore`, { method: 'POST' });
      setItems(items.filter(item => item._id !== id));
      showSuccess('Item restored successfully');
    } catch (error) {
      showError('Failed to restore item');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this item? This cannot be undone.')) return;
    try {
      await fetchWithAuth(`/api/trash/${id}`, { method: 'DELETE' });
      setItems(items.filter(item => item._id !== id));
      showSuccess('Item deleted permanently');
    } catch (error) {
      showError('Failed to delete item');
    }
  };

  const renderDataSummary = (item) => {
    const d = item.data;
    if (!d) return 'Unknown logic';
    switch (item.originalCollection) {
      case 'Lead': return `Lead: ${d.fullName} (${d.leadCode || d.email})`;
      case 'Order': return `Order: #${d.orderCode} - Grand Total: ₹${d.grandTotal}`;
      case 'Payment': return `Payment: ${d.paymentCode} for ₹${d.amount}`;
      case 'Ticket': return `Ticket: ${d.subject} - Priority: ${d.priority}`;
      case 'Dealer': return `Dealer: ${d.companyName} (${d.dealerCode})`;
      default: return JSON.stringify(d).substring(0, 50) + '...';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white" style={{ letterSpacing: '-0.02em' }}>
            Trash Bin
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {items.length} records pending deletion
          </p>
        </div>
      </div>

      <Card>
        <CardBody className="p-0">
          {isLoading ? (
            <div className="flex justify-center p-12">
              <div className="animate-spin h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full"></div>
            </div>
          ) : items.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <div className="mx-auto h-20 w-20 text-gray-300 mb-4">
                 <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                 </svg>
              </div>
              <p>The trash bin is currently empty.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
                <thead className="bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-gray-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Type</th>
                    <th className="px-6 py-4 font-semibold">Details</th>
                    <th className="px-6 py-4 font-semibold">Deleted At</th>
                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  <AnimatePresence>
                    {items.map((item) => (
                      <motion.tr 
                        key={item._id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <td className="px-6 py-4"><span className="px-2 py-1 bg-gray-100 dark:bg-slate-700 rounded-md text-xs font-medium">{item.originalCollection}</span></td>
                        <td className="px-6 py-4 font-medium">{renderDataSummary(item)}</td>
                        <td className="px-6 py-4">{new Date(item.deletedAt).toLocaleDateString()}</td>
                        <td className="px-6 py-4 text-right space-x-3">
                          <button onClick={() => handleRestore(item._id)} className="text-indigo-600 hover:text-indigo-800 font-medium">Restore</button>
                          <button onClick={() => handleDelete(item._id)} className="text-red-500 hover:text-red-700 font-medium whitespace-nowrap">Delete Permanently</button>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};

export default TrashList;
