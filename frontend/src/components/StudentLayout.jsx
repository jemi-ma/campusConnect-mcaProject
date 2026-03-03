import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import {
  LayoutDashboard,
  User,
  TrendingUp,
  Award,
  FileText,
  Briefcase,
  Bell,
  Calendar,
  Settings,
  LogOut,
  GraduationCap,
  X
} from 'lucide-react';

export default function StudentLayout({ children, title, subtitle }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const isActive = (path) => location.pathname === path;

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

  const navItems = [
    { path: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/profile', icon: User, label: 'Profile' },
    { path: '/progress', icon: TrendingUp, label: 'Progress' },
    { path: '/badges', icon: Award, label: 'Badges' },
    { path: '/certifications', icon: FileText, label: 'Certifications' },
    { path: '/portfolio', icon: Briefcase, label: 'Portfolio' },
    { path: '/notifications', icon: Bell, label: 'Notifications' },
    { path: '/events', icon: Calendar, label: 'Events' },
    { path: '/settings', icon: Settings, label: 'Settings' }
  ];

  return (
    <div style={{
      height: '100vh',
      width: '100vw',
      margin: 0,
      padding: 0,
      background: 'linear-gradient(135deg, #2563eb 0%, #1e40af 50%, #1e3a8a 100%)',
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
          background: rgba(37, 99, 235, 0.5);
          border-radius: 10px;
          transition: background 0.3s ease;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(37, 99, 235, 0.7);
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

      {/* Sidebar Navigation */}
      <motion.aside
        initial={{ x: -300 }}
        animate={{ x: sidebarOpen ? 0 : -300 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        style={{
          width: 300,
          height: '100%',
          background: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(10px)',
          padding: '32px 20px',
          boxShadow: '4px 0 30px rgba(0, 0, 0, 0.15)',
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          overflowX: 'hidden',
          position: 'relative'
        }}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={{ marginBottom: 40, textAlign: 'center', paddingBottom: 24, borderBottom: '2px solid rgba(37, 99, 235, 0.1)' }}
        >
          <motion.div
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: "spring", stiffness: 300 }}
            style={{ display: 'inline-block', marginBottom: 12 }}
          >
            <GraduationCap size={40} color="#2563eb" strokeWidth={2} />
          </motion.div>
          <h2 style={{ margin: '0 0 8px 0', color: '#2563eb', fontSize: 22, fontWeight: 700 }}>Student Panel</h2>
          <p style={{ margin: 0, color: '#1e40af', fontSize: 14, fontWeight: 500 }}>Welcome, {user?.name}</p>
        </motion.div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {navItems.map((item) => (
            <motion.div key={item.path} whileHover={{ x: 5 }} whileTap={{ scale: 0.98 }}>
              <Link
                to={item.path}
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  borderRadius: 12,
                  background: isActive(item.path) ? 'linear-gradient(135deg, #2563eb, #1e40af)' : 'transparent',
                  color: isActive(item.path) ? 'white' : '#2563eb',
                  fontWeight: 600,
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  border: isActive(item.path) ? 'none' : '2px solid transparent'
                }}
                onMouseEnter={(e) => {
                  if (!isActive(item.path)) {
                    e.currentTarget.style.background = 'rgba(37, 99, 235, 0.1)';
                    e.currentTarget.style.borderColor = 'rgba(37, 99, 235, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive(item.path)) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.borderColor = 'transparent';
                  }
                }}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </Link>
            </motion.div>
          ))}

          <motion.div style={{ marginTop: 'auto', paddingTop: 24, borderTop: '2px solid rgba(37, 99, 235, 0.1)' }}>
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
      </motion.aside>

      {/* Sidebar Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setSidebarOpen(!sidebarOpen)}
        style={{
          position: 'fixed',
          top: 20,
          left: sidebarOpen ? 320 : 20,
          zIndex: 101,
          background: 'rgba(255, 255, 255, 0.98)',
          border: 'none',
          borderRadius: 12,
          width: 48,
          height: 48,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          transition: 'left 0.3s ease'
        }}
      >
        <X size={20} color="#2563eb" style={{ transform: sidebarOpen ? 'rotate(0deg)' : 'rotate(90deg)', transition: 'transform 0.3s' }} />
      </motion.button>

      {/* Overlay when sidebar is open */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.3)',
              zIndex: 99,
              cursor: 'pointer'
            }}
          />
        )}
      </AnimatePresence>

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
        {title && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ marginBottom: 40 }}
          >
            <h1 style={{
              color: 'white',
              fontSize: 42,
              fontWeight: 800,
              marginBottom: 12,
              textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)'
            }}>
              {title}
            </h1>
            {subtitle && (
              <p style={{
                color: 'rgba(255, 255, 255, 0.9)',
                fontSize: 18,
                fontWeight: 400
              }}>
                {subtitle}
              </p>
            )}
          </motion.div>
        )}
        {children}
      </motion.div>
    </div>
  );
}


