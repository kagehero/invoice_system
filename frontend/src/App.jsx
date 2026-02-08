import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import VendorList from './pages/vendor/VendorList';
import VendorDetail from './pages/vendor/VendorDetail';
import InvoiceList from './pages/invoice/InvoiceList';
import InvoiceCreate from './pages/invoice/InvoiceCreate';
import InvoiceDetail from './pages/invoice/InvoiceDetail';
import InvoiceEdit from './pages/invoice/InvoiceEdit';
import ApprovalList from './pages/approval/ApprovalList';
import ApprovalDetail from './pages/approval/ApprovalDetail';
import Accounting from './pages/accounting/Accounting';
import UserList from './pages/admin/UserList';
import SiteList from './pages/admin/SiteList';
import ProjectList from './pages/admin/ProjectList';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="container mt-2">読み込み中...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="vendors" element={<VendorList />} />
        <Route path="vendors/:id" element={<VendorDetail />} />
        <Route path="invoices" element={<InvoiceList />} />
        <Route path="invoices/new" element={<InvoiceCreate />} />
        <Route path="invoices/:id" element={<InvoiceDetail />} />
        <Route path="invoices/:id/edit" element={<InvoiceEdit />} />
        <Route path="approvals" element={<ApprovalList />} />
        <Route path="approvals/:id" element={<ApprovalDetail />} />
        <Route path="accounting" element={<ProtectedRoute roles={['admin', 'accounting', 'executive']}><Accounting /></ProtectedRoute>} />
        <Route path="admin/users" element={<ProtectedRoute roles={['admin']}><UserList /></ProtectedRoute>} />
        <Route path="admin/sites" element={<ProtectedRoute roles={['admin']}><SiteList /></ProtectedRoute>} />
        <Route path="admin/projects" element={<ProtectedRoute roles={['admin']}><ProjectList /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
