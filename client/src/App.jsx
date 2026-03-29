import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useTheme } from './context/ThemeContext';
import Navbar from './components/ui/Navbar';
import Sidebar from './components/ui/Sidebar';
import Dashboard from './pages/Dashboard';
import DealerDashboard from './pages/DealerDashboard';
import SalesDashboard from './pages/SalesDashboard';
import LeadsList from './pages/LeadsList';
import DealerLeads from './pages/DealerLeads';
import SalesLeads from './pages/SalesLeads';
import DealersList from './pages/DealersList';
import OrdersList from './pages/OrdersList';
import DealerOrders from './pages/DealerOrders';
import SalesOrders from './pages/SalesOrders';
import PaymentsList from './pages/PaymentsList';
import DealerPayments from './pages/DealerPayments';
import SalesPayments from './pages/SalesPayments';
import TicketsList from './pages/TicketsList';
import DealerTickets from './pages/DealerTickets';
import SalesTickets from './pages/SalesTickets';
import Settings from './pages/Settings';
import TrashList from './pages/TrashList';
import Login from './pages/Login';
import Register from './pages/Register';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles = ['admin', 'dealer', 'sales'] }) => {
  const { state } = useAuth();
  const { state: themeState } = useTheme();

  if (!state.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(state.user?.role)) {
    // Redirect based on role
    if (state.user?.role === 'admin') {
      return <Navigate to="/" replace />;
    }
    return <Navigate to={`/${state.user?.role}`} replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <div className="flex h-screen overflow-hidden">
        <Sidebar userRole={state.user?.role} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Navbar />
          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

const App = () => {
  const { state } = useAuth();

  if (!state.isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  const userRole = state.user?.role;

  return (
    <Routes>
      {/* Admin Routes */}
      <Route path="/" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <Dashboard />
        </ProtectedRoute>
      } />
      <Route path="/leads" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <LeadsList />
        </ProtectedRoute>
      } />
      <Route path="/dealers" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <DealersList />
        </ProtectedRoute>
      } />
      <Route path="/orders" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <OrdersList />
        </ProtectedRoute>
      } />
      <Route path="/payments" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <PaymentsList />
        </ProtectedRoute>
      } />
      <Route path="/tickets" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <TicketsList />
        </ProtectedRoute>
      } />
      <Route path="/trash" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <TrashList />
        </ProtectedRoute>
      } />
      <Route path="/settings" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <Settings />
        </ProtectedRoute>
      } />

      {/* Dealer Routes */}
      <Route path="/dealer" element={
        <ProtectedRoute allowedRoles={['dealer']}>
          <DealerDashboard />
        </ProtectedRoute>
      } />
      <Route path="/dealer/leads" element={
        <ProtectedRoute allowedRoles={['dealer']}>
          <DealerLeads />
        </ProtectedRoute>
      } />
      <Route path="/dealer/orders" element={
        <ProtectedRoute allowedRoles={['dealer']}>
          <DealerOrders />
        </ProtectedRoute>
      } />
      <Route path="/dealer/payments" element={
        <ProtectedRoute allowedRoles={['dealer']}>
          <DealerPayments />
        </ProtectedRoute>
      } />
      <Route path="/dealer/tickets" element={
        <ProtectedRoute allowedRoles={['dealer']}>
          <DealerTickets />
        </ProtectedRoute>
      } />

      {/* Sales Routes */}
      <Route path="/sales" element={
        <ProtectedRoute allowedRoles={['sales']}>
          <SalesDashboard />
        </ProtectedRoute>
      } />
      <Route path="/sales/leads" element={
        <ProtectedRoute allowedRoles={['sales']}>
          <SalesLeads />
        </ProtectedRoute>
      } />
      <Route path="/sales/orders" element={
        <ProtectedRoute allowedRoles={['sales']}>
          <SalesOrders />
        </ProtectedRoute>
      } />
      <Route path="/sales/tickets" element={
        <ProtectedRoute allowedRoles={['sales']}>
          <SalesTickets />
        </ProtectedRoute>
      } />

      {/* Default Redirect */}
      <Route path="*" element={<Navigate to={userRole === 'admin' ? '/' : `/${userRole}`} replace />} />
    </Routes>
  );
};

export default App;
