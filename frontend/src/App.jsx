import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import './index.css'; // Tailwind CSS imports

// Components
import ProtectedRoute from './components/common/ProtectedRoute';
import RoleBasedRedirect from './components/common/RoleBasedRedirect';
import Layout from './components/layout/Layout';

// Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import ProfessorDashboard from './pages/dashboard/ProfessorDashboard';
import StudentDashboard from './pages/dashboard/StudentDashboard';
import NotFound from './pages/NotFound';

function App() {

  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* Professor routes */}
            <Route element={<ProtectedRoute requiredRole="professor" />}>
              <Route path="/professor/dashboard" element={<Layout><ProfessorDashboard /></Layout>} />
            </Route>

            {/* Student routes */}
            <Route element={<ProtectedRoute requiredRole="student" />}>
              <Route path="/student/dashboard" element={<Layout><StudentDashboard /></Layout>} />
            </Route>

            {/* Redirect based on role */}
            <Route path="/dashboard" element={<RoleBasedRedirect />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
