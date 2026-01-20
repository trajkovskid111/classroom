import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Home, BookOpen, Users, LogOut, FileText } from 'lucide-react';
import Button from '../ui/Button';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isProfessor = user?.role === 'professor';
  const dashboardPath = isProfessor ? '/professor/dashboard' : '/student/dashboard';
  const classroomsPath = isProfessor ? '/classrooms' : '/enrolled';
  const assignmentsPath = isProfessor ? '/classrooms' : '/student/assignments';

  return (
    <div className="flex flex-col min-h-screen">
      <header className="bg-blue-600 text-white shadow-md">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-6">
              <Link to={dashboardPath} className="text-xl font-semibold hover:text-blue-100 transition">
                Classroom Management
              </Link>
              {user && (
                <nav className="flex items-center gap-4">
                  <Link
                    to={dashboardPath}
                    className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-blue-700 transition"
                  >
                    <Home className="w-4 h-4" />
                    <span className="text-sm">Dashboard</span>
                  </Link>
                  <Link
                    to={classroomsPath}
                    className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-blue-700 transition"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span className="text-sm">
                      {isProfessor ? 'My Classrooms' : 'Enrolled'}
                    </span>
                  </Link>
                  <Link
                    to={assignmentsPath}
                    className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-blue-700 transition"
                  >
                    <FileText className="w-4 h-4" />
                    <span className="text-sm">Assignments</span>
                  </Link>
                </nav>
              )}
            </div>
            {user && (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-700 rounded-full flex items-center justify-center text-sm font-semibold">
                    {user.firstName?.[0]}{user.lastName?.[0]}
                  </div>
                  <span className="text-sm">
                    {user.firstName} {user.lastName}
                  </span>
                  <span className="text-xs bg-blue-700 px-2 py-1 rounded-full">
                    {user.role}
                  </span>
                </div>
                <Button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 rounded-md transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;