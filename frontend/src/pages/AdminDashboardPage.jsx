import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../App.jsx';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  ClipboardList,
  FileText,
  Activity,
  Shield,
  BarChart3,
  Settings,
  Calendar,
  LogOut,
  Building2,
  CheckCircle2,
  Clock,
  TrendingUp,
  ChevronRight
} from 'lucide-react';

export default function AdminDashboardPage({ apiBase }) {
  const { token, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` };
    const load = async () => {
      try {
        const res = await axios.get(`${apiBase}/admin/stats`, { headers });
        setStats(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, apiBase]);

  // Ensure full-page layout
  useEffect(() => {
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.height = '100vh';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.height = '100vh';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.body.style.margin = '';
      document.body.style.padding = '';
      document.body.style.height = '';
      document.body.style.overflow = '';
      document.documentElement.style.height = '';
      document.documentElement.style.overflow = '';
    };
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 10
      }
    }
  };

  if (loading) {
    return (
      <div style={{
        height: '100vh',
        width: '100vw',
        margin: 0,
        padding: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0
      }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          style={{ textAlign: 'center', color: 'white' }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            style={{ fontSize: 48, marginBottom: 16, display: 'inline-block' }}
          >
            <Shield size={48} />
          </motion.div>
          <h2 style={{ fontSize: 24, fontWeight: 600 }}>Loading Admin Dashboard...</h2>
        </motion.div>
      </div>
    );
  }

  return (
    <div style={{
      height: '100vh',
      width: '100vw',
      margin: 0,
      padding: 0,
      background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 50%, #7f1d1d 100%)',
      backgroundSize: '400% 400%',
      animation: 'gradientShift 15s ease infinite',
      display: 'flex',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      overflow: 'hidden',
      zIndex: 1
    }}>
      <style>{`
        * {
          box-sizing: border-box;
        }
        body {
          margin: 0;
          padding: 0;
          overflow: hidden;
        }
        ::-webkit-scrollbar {
          width: 10px;
          height: 10px;
        }
        ::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(220, 38, 38, 0.5);
          border-radius: 10px;
          transition: background 0.3s ease;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(220, 38, 38, 0.7);
        }
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>

      {/* Animated background elements */}
      <motion.div
        animate={{
          y: [0, -20, 0],
          rotate: [0, 5, 0],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        style={{
          position: 'absolute',
          top: '10%',
          right: '5%',
          width: 200,
          height: 200,
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          filter: 'blur(40px)',
          pointerEvents: 'none'
        }}
      />
      <motion.div
        animate={{
          y: [0, 20, 0],
          rotate: [0, -5, 0],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        style={{
          position: 'absolute',
          bottom: '10%',
          left: '5%',
          width: 150,
          height: 150,
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          filter: 'blur(40px)',
          pointerEvents: 'none'
        }}
      />

      {/* Sidebar Navigation */}
      <motion.div
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        style={{
          width: 300,
          height: '100%',
          background: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(10px)',
          padding: '32px 20px',
          boxShadow: '4px 0 30px rgba(0, 0, 0, 0.15)',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          overflowX: 'hidden'
        }}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={{ marginBottom: 40, textAlign: 'center', paddingBottom: 24, borderBottom: '2px solid rgba(220, 38, 38, 0.1)' }}
        >
          <motion.div
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: "spring", stiffness: 300 }}
            style={{ display: 'inline-block', marginBottom: 12 }}
          >
            <Shield size={40} color="#dc2626" strokeWidth={2} />
          </motion.div>
          <h2 style={{ margin: '0 0 8px 0', color: '#dc2626', fontSize: 22, fontWeight: 700 }}>Admin Panel</h2>
          <p style={{ margin: 0, color: '#991b1b', fontSize: 14, fontWeight: 500 }}>Welcome, {user?.name}</p>
        </motion.div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <motion.div whileHover={{ x: 5 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/admin/dashboard"
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: isActive('/admin/dashboard') ? 'linear-gradient(135deg, #dc2626, #991b1b)' : 'transparent',
                color: isActive('/admin/dashboard') ? 'white' : '#dc2626',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: isActive('/admin/dashboard') ? 'none' : '2px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!isActive('/admin/dashboard')) {
                  e.currentTarget.style.background = 'rgba(220, 38, 38, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(220, 38, 38, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive('/admin/dashboard')) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </Link>
          </motion.div>

          <motion.div whileHover={{ x: 5 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/admin/users"
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: isActive('/admin/users') ? 'linear-gradient(135deg, #dc2626, #991b1b)' : 'transparent',
                color: isActive('/admin/users') ? 'white' : '#dc2626',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: isActive('/admin/users') ? 'none' : '2px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!isActive('/admin/users')) {
                  e.currentTarget.style.background = 'rgba(220, 38, 38, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(220, 38, 38, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive('/admin/users')) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <Users size={20} />
              <span>Manage Users</span>
            </Link>
          </motion.div>

          <motion.div whileHover={{ x: 5 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/admin/faculty"
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: isActive('/admin/faculty') ? 'linear-gradient(135deg, #dc2626, #991b1b)' : 'transparent',
                color: isActive('/admin/faculty') ? 'white' : '#dc2626',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: isActive('/admin/faculty') ? 'none' : '2px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!isActive('/admin/faculty')) {
                  e.currentTarget.style.background = 'rgba(220, 38, 38, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(220, 38, 38, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive('/admin/faculty')) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <GraduationCap size={20} />
              <span>Faculty Management</span>
            </Link>
          </motion.div>

          <motion.div whileHover={{ x: 5 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/admin/tasks"
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: isActive('/admin/tasks') ? 'linear-gradient(135deg, #dc2626, #991b1b)' : 'transparent',
                color: isActive('/admin/tasks') ? 'white' : '#dc2626',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: isActive('/admin/tasks') ? 'none' : '2px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!isActive('/admin/tasks')) {
                  e.currentTarget.style.background = 'rgba(220, 38, 38, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(220, 38, 38, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive('/admin/tasks')) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <ClipboardList size={20} />
              <span>All Tasks</span>
            </Link>
          </motion.div>

          <motion.div whileHover={{ x: 5 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/admin/contributions"
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: isActive('/admin/contributions') ? 'linear-gradient(135deg, #dc2626, #991b1b)' : 'transparent',
                color: isActive('/admin/contributions') ? 'white' : '#dc2626',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: isActive('/admin/contributions') ? 'none' : '2px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!isActive('/admin/contributions')) {
                  e.currentTarget.style.background = 'rgba(220, 38, 38, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(220, 38, 38, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive('/admin/contributions')) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <FileText size={20} />
              <span>Contributions</span>
            </Link>
          </motion.div>

          <motion.div whileHover={{ x: 5 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/admin/activity-logs"
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: isActive('/admin/activity-logs') ? 'linear-gradient(135deg, #dc2626, #991b1b)' : 'transparent',
                color: isActive('/admin/activity-logs') ? 'white' : '#dc2626',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: isActive('/admin/activity-logs') ? 'none' : '2px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!isActive('/admin/activity-logs')) {
                  e.currentTarget.style.background = 'rgba(220, 38, 38, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(220, 38, 38, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive('/admin/activity-logs')) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <Activity size={20} />
              <span>Activity Logs</span>
            </Link>
          </motion.div>

          <motion.div whileHover={{ x: 5 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/admin/managers"
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: isActive('/admin/managers') ? 'linear-gradient(135deg, #dc2626, #991b1b)' : 'transparent',
                color: isActive('/admin/managers') ? 'white' : '#dc2626',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: isActive('/admin/managers') ? 'none' : '2px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!isActive('/admin/managers')) {
                  e.currentTarget.style.background = 'rgba(220, 38, 38, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(220, 38, 38, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive('/admin/managers')) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <Shield size={20} />
              <span>Admin Management</span>
            </Link>
          </motion.div>

          <motion.div whileHover={{ x: 5 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/admin/reports"
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: isActive('/admin/reports') ? 'linear-gradient(135deg, #dc2626, #991b1b)' : 'transparent',
                color: isActive('/admin/reports') ? 'white' : '#dc2626',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: isActive('/admin/reports') ? 'none' : '2px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!isActive('/admin/reports')) {
                  e.currentTarget.style.background = 'rgba(220, 38, 38, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(220, 38, 38, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive('/admin/reports')) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <BarChart3 size={20} />
              <span>Reports</span>
            </Link>
          </motion.div>

          <motion.div whileHover={{ x: 5 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/admin/events"
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: isActive('/admin/events') ? 'linear-gradient(135deg, #dc2626, #991b1b)' : 'transparent',
                color: isActive('/admin/events') ? 'white' : '#dc2626',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: isActive('/admin/events') ? 'none' : '2px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!isActive('/admin/events')) {
                  e.currentTarget.style.background = 'rgba(220, 38, 38, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(220, 38, 38, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive('/admin/events')) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <Calendar size={20} />
              <span>Manage Events</span>
            </Link>
          </motion.div>

          <motion.div whileHover={{ x: 5 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/admin/settings"
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: isActive('/admin/settings') ? 'linear-gradient(135deg, #dc2626, #991b1b)' : 'transparent',
                color: isActive('/admin/settings') ? 'white' : '#dc2626',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: isActive('/admin/settings') ? 'none' : '2px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!isActive('/admin/settings')) {
                  e.currentTarget.style.background = 'rgba(220, 38, 38, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(220, 38, 38, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive('/admin/settings')) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <Settings size={20} />
              <span>Settings</span>
            </Link>
          </motion.div>

          <motion.div style={{ marginTop: 'auto', paddingTop: 24, borderTop: '2px solid rgba(220, 38, 38, 0.1)' }}>
            <motion.div
              whileHover={{ x: 5, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={logout}
              style={{
                width: '100%',
                padding: '14px 16px',
                border: '2px solid #ef4444',
                borderRadius: 12,
                background: 'transparent',
                color: '#ef4444',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                gap: 12
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#ef4444';
                e.currentTarget.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#ef4444';
              }}
            >
              <LogOut size={20} />
              <span>Logout</span>
            </motion.div>
          </motion.div>
        </nav>
      </motion.div>

      {/* Main Content Area */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        style={{
          flex: 1,
          height: '100%',
          padding: 40,
          overflowY: 'auto',
          overflowX: 'hidden',
          position: 'relative',
          zIndex: 1
        }}
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants}>
            <h1 style={{
              color: 'white',
              fontSize: 42,
              fontWeight: 800,
              marginBottom: 12,
              textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)'
            }}>
              Admin Dashboard
            </h1>
            <p style={{
              color: 'rgba(255, 255, 255, 0.9)',
              fontSize: 18,
              marginBottom: 40,
              fontWeight: 400
            }}>
              Campus-wide management and analytics
            </p>
          </motion.div>

          {/* Statistics Cards */}
          <motion.div
            variants={containerVariants}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 24,
              marginBottom: 40
            }}
          >
            <motion.div
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              style={{
                background: 'rgba(255, 255, 255, 0.98)',
                backdropFilter: 'blur(10px)',
                borderRadius: 20,
                padding: 28,
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                style={{
                  position: 'absolute',
                  top: -20,
                  right: -20,
                  width: 100,
                  height: 100,
                  background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(37, 99, 235, 0.1))',
                  borderRadius: '50%',
                  filter: 'blur(20px)'
                }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                <div style={{
                  background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                  borderRadius: 12,
                  padding: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Users size={24} color="white" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 36, fontWeight: 800, color: '#3b82f6', marginBottom: 4, lineHeight: 1 }}>
                    {stats.users ?? 0}
                  </div>
                  <div style={{ fontSize: 14, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    Active Users
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              style={{
                background: 'rgba(255, 255, 255, 0.98)',
                backdropFilter: 'blur(10px)',
                borderRadius: 20,
                padding: 28,
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <motion.div
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                style={{
                  position: 'absolute',
                  top: -20,
                  right: -20,
                  width: 100,
                  height: 100,
                  background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(124, 58, 237, 0.1))',
                  borderRadius: '50%',
                  filter: 'blur(20px)'
                }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                <div style={{
                  background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                  borderRadius: 12,
                  padding: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <ClipboardList size={24} color="white" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 36, fontWeight: 800, color: '#8b5cf6', marginBottom: 4, lineHeight: 1 }}>
                    {stats.tasks ?? 0}
                  </div>
                  <div style={{ fontSize: 14, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    Total Tasks
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              style={{
                background: 'rgba(255, 255, 255, 0.98)',
                backdropFilter: 'blur(10px)',
                borderRadius: 20,
                padding: 28,
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                style={{
                  position: 'absolute',
                  top: -20,
                  right: -20,
                  width: 100,
                  height: 100,
                  background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.1), rgba(8, 145, 178, 0.1))',
                  borderRadius: '50%',
                  filter: 'blur(20px)'
                }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                <div style={{
                  background: 'linear-gradient(135deg, #06b6d4, #0891b2)',
                  borderRadius: 12,
                  padding: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <FileText size={24} color="white" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 36, fontWeight: 800, color: '#06b6d4', marginBottom: 4, lineHeight: 1 }}>
                    {stats.contributions ?? 0}
                  </div>
                  <div style={{ fontSize: 14, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    Contributions
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              style={{
                background: 'rgba(255, 255, 255, 0.98)',
                backdropFilter: 'blur(10px)',
                borderRadius: 20,
                padding: 28,
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <motion.div
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                style={{
                  position: 'absolute',
                  top: -20,
                  right: -20,
                  width: 100,
                  height: 100,
                  background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(217, 119, 6, 0.1))',
                  borderRadius: '50%',
                  filter: 'blur(20px)'
                }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                <div style={{
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                  borderRadius: 12,
                  padding: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Clock size={24} color="white" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 36, fontWeight: 800, color: '#f59e0b', marginBottom: 4, lineHeight: 1 }}>
                    {stats.pendingFaculty ?? 0}
                  </div>
                  <div style={{ fontSize: 14, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    Pending Faculty
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* System Health Section */}
          <motion.div
            variants={itemVariants}
            style={{
              background: 'rgba(255, 255, 255, 0.98)',
              backdropFilter: 'blur(10px)',
              borderRadius: 20,
              padding: 32,
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              marginBottom: 40
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <div style={{
                background: 'linear-gradient(135deg, #dc2626, #991b1b)',
                borderRadius: 12,
                padding: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Building2 size={20} color="white" />
              </div>
              <h2 style={{ color: '#1e293b', margin: 0, fontSize: 24, fontWeight: 700 }}>System Health</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
              <motion.div
                whileHover={{ scale: 1.05 }}
                style={{
                  background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(5, 150, 105, 0.1))',
                  border: '2px solid #22c55e',
                  borderRadius: 12,
                  padding: 20,
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: 32, marginBottom: 8 }}>🟢</div>
                <div style={{ fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>Database</div>
                <div style={{ fontSize: 13, color: '#16a34a', fontWeight: 600 }}>Connected</div>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                style={{
                  background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(5, 150, 105, 0.1))',
                  border: '2px solid #22c55e',
                  borderRadius: 12,
                  padding: 20,
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: 32, marginBottom: 8 }}>🟢</div>
                <div style={{ fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>API Server</div>
                <div style={{ fontSize: 13, color: '#16a34a', fontWeight: 600 }}>Running</div>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                style={{
                  background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(5, 150, 105, 0.1))',
                  border: '2px solid #22c55e',
                  borderRadius: 12,
                  padding: 20,
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: 32, marginBottom: 8 }}>🟢</div>
                <div style={{ fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>Frontend</div>
                <div style={{ fontSize: 13, color: '#16a34a', fontWeight: 600 }}>Deployed</div>
              </motion.div>
            </div>
          </motion.div>

          {/* Recent Activity */}
          {stats.recentActivity && stats.recentActivity.length > 0 && (
            <motion.div
              variants={itemVariants}
              style={{
                background: 'rgba(255, 255, 255, 0.98)',
                backdropFilter: 'blur(10px)',
                borderRadius: 20,
                padding: 32,
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.3)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <div style={{
                  background: 'linear-gradient(135deg, #dc2626, #991b1b)',
                  borderRadius: 12,
                  padding: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Activity size={20} color="white" />
                </div>
                <h2 style={{ color: '#1e293b', margin: 0, fontSize: 24, fontWeight: 700 }}>Recent Activity</h2>
              </div>
              <div style={{ display: 'grid', gap: 12 }}>
                {stats.recentActivity.map((log, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    style={{
                      padding: 16,
                      background: '#f8fafc',
                      borderRadius: 12,
                      borderLeft: '4px solid #dc2626'
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: 14, color: '#1e293b', marginBottom: 4 }}>
                      {log.action}
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>
                      {log.user?.name} ({log.user?.role}) • {new Date(log.createdAt).toLocaleString()}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
