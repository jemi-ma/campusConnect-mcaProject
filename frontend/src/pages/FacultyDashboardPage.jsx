import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../App.jsx';
import { Link, useLocation } from 'react-router-dom';

export default function FacultyDashboardPage({ apiBase }) {
  const { token, user, logout } = useAuth();
  const location = useLocation();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    totalTasks: 0,
    activeTasks: 0,
    pendingApplications: 0,
    completedTasks: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` };
    const load = async () => {
      try {
        const tasksRes = await axios.get(`${apiBase}/tasks`, { headers });
        const taskData = tasksRes.data.data || tasksRes.data || [];
        const myTasks = taskData.filter((t) => t.faculty?._id === user.id);
        setTasks(myTasks.slice(0, 6));

        const appsRes = await axios.get(`${apiBase}/applications/faculty/all`, { headers });
        const applications = appsRes.data || [];

        const activeTasks = myTasks.filter(t => t.status === 'open' || t.status === 'in_progress').length;
        const completedTasks = myTasks.filter(t => t.status === 'completed').length;
        const pendingApplications = applications.filter(a => a.status === 'applied').length;

        setStats({
          totalTasks: myTasks.length,
          activeTasks,
          pendingApplications,
          completedTasks
        });
      } catch (err) {
        console.error('Faculty dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, user, apiBase]);

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: '/faculty/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/manage-tasks', icon: '➕', label: 'Create Task' },
    { path: '/manage-tasks', icon: '📝', label: 'Manage Tasks' },
    { path: '/applications', icon: '👥', label: 'Applications', badge: stats.pendingApplications },
    { path: '/feedback', icon: '💬', label: 'Feedback' },
    { path: '/leaderboard', icon: '🏆', label: 'Leaderboard' },
    { path: '/analytics', icon: '📈', label: 'Analytics' }
  ];

  const statsCards = [
    {
      icon: '📋',
      value: stats.totalTasks,
      label: 'Total Tasks Created',
      color: '#7c3aed',
      bg: 'linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)'
    },
    {
      icon: '⚡',
      value: stats.activeTasks,
      label: 'Active Tasks',
      color: '#0891b2',
      bg: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)'
    },
    {
      icon: '👥',
      value: stats.pendingApplications,
      label: 'Student Applications',
      color: '#f59e0b',
      bg: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)'
    },
    {
      icon: '✅',
      value: stats.completedTasks,
      label: 'Completed Tasks',
      color: '#10b981',
      bg: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 100 }
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #a78bfa 0%, #7c3aed 50%, #6d28d9 100%)',
      display: 'flex',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated Background Elements */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 90, 0],
          opacity: [0.3, 0.5, 0.3]
        }}
        transition={{ duration: 20, repeat: Infinity }}
        style={{
          position: 'absolute',
          width: 400,
          height: 400,
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, transparent 70%)',
          borderRadius: '50%',
          top: -100,
          right: -100,
          pointerEvents: 'none'
        }}
      />

      {/* Sidebar Navigation */}
      <motion.div
        initial={{ x: -280 }}
        animate={{ x: 0 }}
        transition={{ type: 'spring', stiffness: 100 }}
        style={{
          width: 280,
          background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(249, 250, 251, 0.98) 100%)',
          padding: '32px 20px',
          boxShadow: '4px 0 24px rgba(0, 0, 0, 0.1)',
          backdropFilter: 'blur(10px)',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Header */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={{ marginBottom: 40, textAlign: 'center' }}
        >
          <div style={{
            fontSize: 48,
            marginBottom: 12,
            filter: 'drop-shadow(0 4px 8px rgba(139, 92, 246, 0.3))'
          }}>🎓</div>
          <h2 style={{
            margin: 0,
            color: '#6d28d9',
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: '-0.5px'
          }}>Faculty Panel</h2>
          <p style={{
            margin: '8px 0 0 0',
            color: '#8b5cf6',
            fontSize: 13,
            fontWeight: 500
          }}>Welcome, Prof. {user?.name}</p>
        </motion.div>

        {/* Navigation */}
        <nav style={{ flex: 1 }}>
          {navItems.map((item, idx) => (
            <motion.div
              key={item.path + item.label}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 + idx * 0.05 }}
            >
              <Link
                to={item.path}
                style={{
                  width: '100%',
                  padding: '14px 18px',
                  marginBottom: 8,
                  border: 'none',
                  borderRadius: 12,
                  background: isActive(item.path)
                    ? 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'
                    : 'transparent',
                  color: isActive(item.path) ? 'white' : '#6d28d9',
                  fontWeight: 600,
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  position: 'relative',
                  boxShadow: isActive(item.path) ? '0 4px 12px rgba(139, 92, 246, 0.4)' : 'none'
                }}
                onMouseEnter={(e) => {
                  if (!isActive(item.path)) {
                    e.currentTarget.style.background = 'rgba(139, 92, 246, 0.1)';
                    e.currentTarget.style.transform = 'translateX(4px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive(item.path)) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }
                }}
              >
                <span style={{ fontSize: 18 }}>{item.icon}</span>
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge > 0 && (
                  <span style={{
                    background: '#ef4444',
                    color: 'white',
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 10,
                    minWidth: 20,
                    textAlign: 'center'
                  }}>
                    {item.badge}
                  </span>
                )}
              </Link>
            </motion.div>
          ))}
        </nav>

        {/* Logout Button */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
          onClick={logout}
          style={{
            width: '100%',
            padding: '14px 18px',
            marginTop: 16,
            border: '2px solid #ef4444',
            borderRadius: 12,
            background: 'transparent',
            color: '#ef4444',
            fontWeight: 700,
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#ef4444';
            e.currentTarget.style.color = 'white';
            e.currentTarget.style.transform = 'scale(1.02)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = '#ef4444';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <span style={{ fontSize: 18 }}>🔐</span>
          <span>Logout</span>
        </motion.div>
      </motion.div>

      {/* Main Content Area */}
      <div style={{
        flex: 1,
        padding: '40px 48px',
        overflowY: 'auto',
        overflowX: 'hidden'
      }}>
        {/* Page Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          style={{ marginBottom: 48 }}
        >
          <h1 style={{
            fontSize: 48,
            fontWeight: 900,
            color: '#fff',
            margin: '0 0 12px 0',
            textShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
            letterSpacing: '-1px'
          }}>
            Faculty Dashboard Overview
          </h1>
          <p style={{
            fontSize: 18,
            color: 'rgba(255,255,255,0.95)',
            margin: 0,
            fontWeight: 500
          }}>
            Monitor your tasks, applications, and student progress
          </p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 24,
            marginBottom: 48
          }}
        >
          {statsCards.map((stat, idx) => (
            <motion.div
              key={stat.label}
              variants={itemVariants}
              whileHover={{
                scale: 1.05,
                y: -8,
                transition: { type: 'spring', stiffness: 300 }
              }}
              style={{
                background: 'rgba(255, 255, 255, 0.98)',
                borderRadius: 20,
                padding: 28,
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {/* Decorative gradient */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 4,
                background: stat.bg
              }} />

              <div style={{
                fontSize: 42,
                marginBottom: 16,
                filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1))'
              }}>
                {stat.icon}
              </div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5 + idx * 0.1, type: 'spring' }}
                style={{
                  fontSize: 48,
                  fontWeight: 900,
                  color: stat.color,
                  marginBottom: 8,
                  letterSpacing: '-1px'
                }}
              >
                {stat.value}
              </motion.div>
              <div style={{
                fontSize: 16,
                color: '#1e293b',
                fontWeight: 700,
                marginBottom: 4
              }}>
                {stat.label}
              </div>
              {idx === 1 && (
                <div style={{
                  fontSize: 12,
                  color: '#64748b',
                  fontWeight: 500
                }}>
                  Open & In Progress
                </div>
              )}
            </motion.div>
          ))}
        </motion.div>

        {/* Recent Tasks Section */}
        {tasks.length > 0 && (
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            style={{
              background: 'rgba(255, 255, 255, 0.98)',
              borderRadius: 20,
              padding: 36,
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.3)'
            }}
          >
            <h2 style={{
              fontSize: 28,
              fontWeight: 800,
              color: '#1e293b',
              marginBottom: 28,
              display: 'flex',
              alignItems: 'center',
              gap: 12
            }}>
              <span>📌</span>
              <span>Recent Tasks</span>
            </h2>

            <div style={{ display: 'grid', gap: 16 }}>
              <AnimatePresence>
                {tasks.map((t, idx) => (
                  <motion.div
                    key={t._id}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 20, opacity: 0 }}
                    transition={{ delay: 0.7 + idx * 0.08 }}
                    whileHover={{
                      scale: 1.02,
                      boxShadow: '0 8px 24px rgba(139, 92, 246, 0.25)'
                    }}
                    style={{
                      background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(167, 139, 250, 0.08) 100%)',
                      border: '2px solid rgba(139, 92, 246, 0.2)',
                      borderRadius: 16,
                      padding: 20,
                      display: 'flex',
                      gap: 20,
                      alignItems: 'flex-start',
                      cursor: 'pointer',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}
                  >
                    <div style={{
                      fontSize: 36,
                      filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1))'
                    }}>
                      📚
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontSize: 18,
                        fontWeight: 700,
                        color: '#1e293b',
                        marginBottom: 8
                      }}>
                        {t.title}
                      </div>
                      <div style={{
                        fontSize: 14,
                        color: '#64748b',
                        marginBottom: 12,
                        lineHeight: 1.5
                      }}>
                        {t.description?.substring(0, 100)}...
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {t.requiredSkills?.map((s) => (
                          <span
                            key={typeof s === 'string' ? s : s._id || s.name}
                            style={{
                              background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                              color: '#fff',
                              padding: '6px 12px',
                              borderRadius: 8,
                              fontSize: 12,
                              fontWeight: 600,
                              boxShadow: '0 2px 8px rgba(139, 92, 246, 0.3)'
                            }}
                          >
                            {typeof s === 'string' ? s : s.name}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div style={{
                      background: t.status === 'completed' ? '#10b981' : '#0891b2',
                      color: 'white',
                      padding: '8px 16px',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      {t.status === 'completed' ? 'Done' : 'Open'}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}