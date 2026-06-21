import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import Customers from './pages/Customers';
import SalesPipeline from './pages/SalesPipeline';
import Activities from './pages/Activities';
import Emails from './pages/Emails';
import Reports from './pages/Reports';
import AdminSettings from './pages/AdminSettings';
import Unauthorized from './pages/Unauthorized';

const App = () => {
  return (
    <Router>
      <Routes>
        {/* Public auth screens */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected SaaS Layout routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          {/* General Views */}
          <Route index element={<Dashboard />} />
          <Route path="leads" element={<Leads />} />
          <Route path="customers" element={<Customers />} />
          <Route path="pipeline" element={<SalesPipeline />} />
          <Route path="activities" element={<Activities />} />
          <Route path="emails" element={<Emails />} />

          {/* Manager & Admin Only reports */}
          <Route
            path="reports"
            element={
              <ProtectedRoute allowedRoles={['Admin', 'Sales Manager']}>
                <Reports />
              </ProtectedRoute>
            }
          />

          {/* Admin Only settings */}
          <Route
            path="settings"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminSettings />
              </ProtectedRoute>
            }
          />

          {/* Access restricted fallback */}
          <Route path="unauthorized" element={<Unauthorized />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
