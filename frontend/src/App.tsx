import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './utils/auth';
import { AdminProvider, useAdmin } from './utils/adminAuth';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Cases from './pages/Cases';
import CaseDetail from './pages/CaseDetail';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Wallet from './pages/Wallet';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminLogin from './admin/AdminLogin';
import AdminLayout from './admin/AdminLayout';
import AdminDashboard from './admin/AdminDashboard';
import AdminCases from './admin/AdminCases';
import AdminUsers from './admin/AdminUsers';
import AdminTransactions from './admin/AdminTransactions';
import AdminInventory from './admin/AdminInventory';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-zen-green border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AdminProtected({ children }: { children: React.ReactNode }) {
  const { isAuth, loading } = useAdmin();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zen-dark">
        <div className="w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!isAuth) return <Navigate to="/admin-panel-zenluck/login" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Landing />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <Register />} />
      <Route path="/cases" element={<Cases />} />
      <Route path="/cases/:slug" element={<CaseDetail />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/inventory" element={<ProtectedRoute><Inventory /></ProtectedRoute>} />
      <Route path="/wallet" element={<ProtectedRoute><Wallet /></ProtectedRoute>} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AdminProvider>
        <Routes>
          <Route path="/admin-panel-zenluck/login" element={<AdminLogin />} />
          <Route path="/admin-panel-zenluck" element={<AdminProtected><AdminLayout /></AdminProtected>}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="cases" element={<AdminCases />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="transactions" element={<AdminTransactions />} />
            <Route path="inventory" element={<AdminInventory />} />
          </Route>
          <Route path="*" element={
            <Layout>
              <AppRoutes />
            </Layout>
          } />
        </Routes>
      </AdminProvider>
    </AuthProvider>
  );
}
