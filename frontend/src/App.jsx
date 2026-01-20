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

// Classroom pages
import ClassroomList from './pages/professor/ClassroomList';
import CreateClassroom from './pages/professor/CreateClassroom';
import EnrolledClassrooms from './pages/student/EnrolledClassrooms';
import JoinClassroom from './pages/student/JoinClassroom';
import ClassroomView from './pages/classroom/ClassroomView';

// Assignment pages
import AssignmentList from './pages/professor/AssignmentList';
import CreateAssignment from './pages/professor/CreateAssignment';
import AssignmentDetail from './pages/professor/AssignmentDetail';
import StudentAssignmentList from './pages/student/AssignmentList';
import StudentAssignmentDetail from './pages/student/AssignmentDetail';
import SubmitAssignment from './pages/student/SubmitAssignment';

// Submission components
import SubmissionForm from './components/submission/SubmissionForm';
import MySubmissions from './components/submission/MySubmissions';
import GradingView from './components/submission/GradingView';

// Legal pages
import TermsOfService from './pages/legal/TermsOfService';
import PrivacyPolicy from './pages/legal/PrivacyPolicy';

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
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* Professor routes */}
            <Route element={<ProtectedRoute requiredRole="professor" />}>
              <Route path="/professor/dashboard" element={<Layout><ProfessorDashboard /></Layout>} />
              <Route path="/classrooms" element={<Layout><ClassroomList /></Layout>} />
              <Route path="/classrooms/create" element={<Layout><CreateClassroom /></Layout>} />
              <Route path="/classrooms/:classroomId/assignments" element={<Layout><AssignmentList /></Layout>} />
              <Route path="/classrooms/:classroomId/assignments/create" element={<Layout><CreateAssignment /></Layout>} />
              <Route path="/assignments/:id" element={<Layout><AssignmentDetail /></Layout>} />
              <Route path="/submissions/:id/grade" element={<Layout><GradingView /></Layout>} />
            </Route>

            {/* Student routes */}
            <Route element={<ProtectedRoute requiredRole="student" />}>
              <Route path="/student/dashboard" element={<Layout><StudentDashboard /></Layout>} />
              <Route path="/enrolled" element={<Layout><EnrolledClassrooms /></Layout>} />
              <Route path="/classrooms/join" element={<Layout><JoinClassroom /></Layout>} />
              <Route path="/student/assignments" element={<Layout><StudentAssignmentList /></Layout>} />
              <Route path="/student/assignments/:id" element={<Layout><StudentAssignmentDetail /></Layout>} />
              <Route path="/student/assignments/:id/submit" element={<Layout><SubmitAssignment /></Layout>} />
              <Route path="/submissions/my" element={<Layout><MySubmissions /></Layout>} />
            </Route>

            {/* Shared classroom routes */}
            <Route path="/classrooms/:id" element={<Layout><ClassroomView /></Layout>} />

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
