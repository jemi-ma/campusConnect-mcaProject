import React, { createContext, useContext, useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import axios from 'axios';

// Import notification popup component
import NotificationPopup from './components/NotificationPopup.jsx';

import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import RoleSelectionPage from './pages/RoleSelectionPage.jsx';
import StudentRegisterPage from './pages/StudentRegisterPage.jsx';
import FacultyRegisterPage from './pages/FacultyRegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import StudentDashboardPage from './pages/StudentDashboardPage.jsx';
import FacultyDashboardPage from './pages/FacultyDashboardPage.jsx';
import EnhancedFacultyDashboardPage from './pages/EnhancedFacultyDashboardPage.jsx';
import AdminFacultyPage from './pages/AdminFacultyPage.jsx';
import AdminUsersPage from './pages/AdminUsersPage.jsx';
import AdminContributionsPage from './pages/AdminContributionsPage.jsx';
import AdminTasksPage from './pages/AdminTasksPage.jsx';
import AdminActivityLogsPage from './pages/AdminActivityLogsPage.jsx';
import AdminManagementPage from './pages/AdminManagementPage.jsx';
import AdminReportsPage from './pages/AdminReportsPage.jsx';
import AdminSettingsPage from './pages/AdminSettingsPage.jsx';
import TasksPage from './pages/TasksPage.jsx';
import ManageTasksPage from './pages/ManageTasksPage.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
import PortfolioPage from './pages/PortfolioPage.jsx';
import FeedbackPage from './pages/FeedbackPage.jsx';
import LandingPage from './pages/LandingPage.jsx';
import TaskHistoryPage from './pages/TaskHistoryPage.jsx';
import SkillProfilePage from './pages/SkillProfilePage.jsx';
import RecommendationsPage from './pages/RecommendationsPage.jsx';
import ChatbotPage from './pages/ChatbotPage.jsx';
import StudentProfilePage from './pages/StudentProfilePage.jsx';
import AdminEventsPage from './pages/AdminEventsPage.jsx';
import StudentEventsPage from './pages/StudentEventsPage.jsx';
import TicketPage from './pages/TicketPage.jsx';
import ProgressPage from './pages/ProgressPage.jsx';
import BadgesPage from './pages/BadgesPage.jsx';
import CertificationsPage from './pages/CertificationsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';


const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });

  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }

    // Apply role-based theming on the <body> element
    const body = document.body;
    body.classList.remove('role-student', 'role-faculty', 'role-admin');
    if (user?.role) {
      body.classList.add(`role-${user.role}`);
    }
  }, [user]);

  const logout = () => {
    setToken(null);
    setUser(null);
    // Remove role classes from body
    document.body.classList.remove('role-student', 'role-faculty', 'role-admin');
    // Redirect to homepage
    navigate('/', { replace: true });
  };

  const value = { token, setToken, user, setUser, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function ProtectedRoute({ children, roles }) {
  const { token, user } = useAuth();
  if (!token || !user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function AppShell() {
  const { token } = useAuth();
  const location = useLocation();
  const [notifications, setNotifications] = useState([]);

  // Fetch notifications periodically
  useEffect(() => {
    if (!token) return;

    const fetchNotifications = async () => {
      try {
        const response = await axios.get(`${API_BASE}/notifications`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setNotifications(response.data);
      } catch (error) {
        console.error('Error fetching notifications:', error);
      }
    };

    fetchNotifications();

    // Refresh notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);

    return () => clearInterval(interval);
  }, [token]);

  // Mark notification as read
  const markNotificationAsRead = async (notificationId) => {
    try {
      await axios.post(`${API_BASE}/notifications/${notificationId}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Update local state
      setNotifications(prev =>
        prev.map(n =>
          n._id === notificationId ? { ...n, isRead: true } : n
        )
      );
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const isLanding = location.pathname === '/';

  return (
    <div className={isLanding ? 'layout layout-landing' : 'layout with-padding'}>
      {/* Notification Popup */}
      <NotificationPopup
        notifications={notifications}
        onClose={markNotificationAsRead}
      />
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          <Routes location={location}>
            <Route path="/" element={<LandingPage />} />

            {/* Role-specific dashboard routes */}
            <Route
              path="/student/dashboard"
              element={
                <ProtectedRoute roles={['student']}>
                  <StudentDashboardPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/faculty/enhanced-dashboard"
              element={
                <ProtectedRoute roles={['faculty']}>
                  <EnhancedFacultyDashboardPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/faculty/dashboard"
              element={
                <ProtectedRoute roles={['faculty']}>
                  <EnhancedFacultyDashboardPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminDashboardPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/faculty"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminFacultyPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminUsersPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/tasks"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminTasksPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/contributions"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminContributionsPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/activity-logs"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminActivityLogsPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/managers"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminManagementPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminReportsPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminSettingsPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/events"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminEventsPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />


            {/* Generic dashboard route (redirects based on role) */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tasks"
              element={
                <ProtectedRoute>
                  <TasksPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/applications"
              element={
                <ProtectedRoute roles={['student', 'faculty']}>
                  <EnhancedFacultyDashboardPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/skills"
              element={
                <ProtectedRoute>
                  <SkillProfilePage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute roles={['student']}>
                  <StudentProfilePage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recommendations"
              element={
                <ProtectedRoute roles={['student']}>
                  <RecommendationsPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/coach"
              element={
                <ProtectedRoute>
                  <ChatbotPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/manage-tasks"
              element={
                <ProtectedRoute roles={['faculty', 'admin']}>
                  <EnhancedFacultyDashboardPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <NotificationsPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portfolio"
              element={
                <ProtectedRoute>
                  <PortfolioPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/feedback"
              element={
                <ProtectedRoute>
                  <FeedbackPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/events"
              element={
                <ProtectedRoute roles={['student']}>
                  <StudentEventsPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ticket/:ticketId"
              element={
                <ProtectedRoute roles={['student', 'admin']}>
                  <TicketPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/progress"
              element={
                <ProtectedRoute roles={['student']}>
                  <ProgressPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/badges"
              element={
                <ProtectedRoute roles={['student']}>
                  <BadgesPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/certifications"
              element={
                <ProtectedRoute roles={['student']}>
                  <CertificationsPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute roles={['student']}>
                  <SettingsPage apiBase={API_BASE} />
                </ProtectedRoute>
              }
            />

            <Route path="/login" element={<LoginPage apiBase={API_BASE} />} />
            <Route path="/register" element={<RoleSelectionPage />} />
            <Route path="/register/student" element={<StudentRegisterPage apiBase={API_BASE} />} />
            <Route path="/register/faculty" element={<FacultyRegisterPage apiBase={API_BASE} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}

export default App;

