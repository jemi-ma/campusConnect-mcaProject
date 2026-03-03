import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../App.jsx';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ChatbotWidget from '../components/ChatbotWidget';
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
  Search,
  Filter,
  X,
  CheckCircle2,
  Clock,
  Sparkles
} from 'lucide-react';

export default function StudentDashboardPage({ apiBase }) {
  const { token, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const isActive = (path) => location.pathname === path;
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    search: ''
  });

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` };
    const load = async () => {
      try {
        const [tasksRes, applicationsRes] = await Promise.all([
          axios.get(`${apiBase}/tasks`, { headers }),
          axios.get(`${apiBase}/applications/me`, { headers })
        ]);
        
        let taskData = tasksRes.data.data || tasksRes.data || [];
        taskData.sort((a, b) => new Date(a.endDate) - new Date(b.endDate));
        setTasks(taskData);
        
        const appliedTaskIds = applicationsRes.data.map(app => app.task._id);
        setAppliedTasks(new Set(appliedTaskIds));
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

  const filteredTasks = tasks.filter(task => {
    const matchesStatus = !filters.status || task.status?.toLowerCase().includes(filters.status.toLowerCase());
    const matchesCategory = !filters.category || task.category?.toLowerCase().includes(filters.category.toLowerCase());
    const matchesSearch = !filters.search || task.title?.toLowerCase().includes(filters.search.toLowerCase()) ||
      task.description?.toLowerCase().includes(filters.search.toLowerCase());
    return matchesStatus && matchesCategory && matchesSearch;
  });
  
  const [applicationStatus, setApplicationStatus] = useState({});
  const [appliedTasks, setAppliedTasks] = useState(new Set());
  
  const applyForTask = async (taskId) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.post(`${apiBase}/applications/${taskId}/apply`, {}, { headers });
      setApplicationStatus(prev => ({
        ...prev,
        [taskId]: { success: true, message: 'Successfully applied!' }
      }));
      setAppliedTasks(prev => new Set([...prev, taskId]));
      setTimeout(() => {
        setApplicationStatus(prev => {
          const newStatus = { ...prev };
          delete newStatus[taskId];
          return newStatus;
        });
      }, 3000);
    } catch (err) {
      setApplicationStatus(prev => ({
        ...prev,
        [taskId]: { success: false, message: err.response?.data?.message || 'Failed to apply' }
      }));
      setTimeout(() => {
        setApplicationStatus(prev => {
          const newStatus = { ...prev };
          delete newStatus[taskId];
          return newStatus;
        });
      }, 3000);
    }
  };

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
        background: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)',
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
            <GraduationCap size={48} />
          </motion.div>
          <h2 style={{ fontSize: 24, fontWeight: 600 }}>Loading Student Dashboard...</h2>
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
          {[
            { path: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { path: '/profile', icon: User, label: 'Profile' },
            { path: '/progress', icon: TrendingUp, label: 'Progress' },
            { path: '/badges', icon: Award, label: 'Badges' },
            { path: '/certifications', icon: FileText, label: 'Certifications' },
            { path: '/portfolio', icon: Briefcase, label: 'Portfolio' },
            { path: '/notifications', icon: Bell, label: 'Notifications' },
            { path: '/events', icon: Calendar, label: 'Events' },
            { path: '/settings', icon: Settings, label: 'Settings' }
          ].map((item) => (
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
          zIndex: 1,
          marginLeft: sidebarOpen ? 0 : 0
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
              Welcome, {user?.name}! 👋
            </h1>
            <p style={{
              color: 'rgba(255, 255, 255, 0.9)',
              fontSize: 18,
              marginBottom: 40,
              fontWeight: 400
            }}>
              Discover and apply for exciting tasks to grow your skills
            </p>
          </motion.div>

          {/* Filters */}
          <motion.div
            variants={itemVariants}
            style={{
              background: 'rgba(255, 255, 255, 0.98)',
              backdropFilter: 'blur(10px)',
              borderRadius: 20,
              padding: 24,
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              marginBottom: 32
            }}
          >
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ position: 'relative' }}>
                  <Search size={20} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                  <input
                    type="text"
                    placeholder="Search tasks..."
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px 12px 12px 40px',
                      border: '2px solid #e2e8f0',
                      borderRadius: 12,
                      fontSize: 14,
                      outline: 'none',
                      transition: 'border-color 0.3s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>
              </div>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                style={{
                  padding: '12px 16px',
                  border: '2px solid #e2e8f0',
                  borderRadius: 12,
                  fontSize: 14,
                  outline: 'none',
                  cursor: 'pointer',
                  background: 'white'
                }}
              >
                <option value="">All Statuses</option>
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                style={{
                  padding: '12px 16px',
                  border: '2px solid #e2e8f0',
                  borderRadius: 12,
                  fontSize: 14,
                  outline: 'none',
                  cursor: 'pointer',
                  background: 'white'
                }}
              >
                <option value="">All Categories</option>
                <option value="programming">Programming</option>
                <option value="design">Design</option>
                <option value="research">Research</option>
              </select>
              {(filters.status || filters.category || filters.search) && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setFilters({ status: '', category: '', search: '' })}
                  style={{
                    padding: '12px 20px',
                    background: '#f1f5f9',
                    border: 'none',
                    borderRadius: 12,
                    color: '#475569',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                  }}
                >
                  <X size={16} />
                  Clear
                </motion.button>
              )}
            </div>
          </motion.div>

          {/* Tasks Grid */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: 60, color: 'white' }}>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                style={{ display: 'inline-block', marginBottom: 16 }}
              >
                <GraduationCap size={48} />
              </motion.div>
              <h3 style={{ fontSize: 20, fontWeight: 600 }}>Loading tasks...</h3>
            </div>
          ) : filteredTasks.length > 0 ? (
            <motion.div
              variants={containerVariants}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
                gap: 24
              }}
            >
              {filteredTasks.map((task, index) => (
                <motion.div
                  key={task._id}
                  variants={itemVariants}
                  whileHover={{ y: -8, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  style={{
                    background: 'rgba(255, 255, 255, 0.98)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: 20,
                    padding: 24,
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    position: 'relative',
                    cursor: 'pointer'
                  }}
                >
                  <AnimatePresence>
                    {applicationStatus[task._id] && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        style={{
                          position: 'absolute',
                          top: -10,
                          left: '50%',
                          transform: 'translateX(-50%)',
                          padding: '8px 16px',
                          borderRadius: 20,
                          fontSize: 12,
                          fontWeight: 600,
                          zIndex: 10,
                          background: applicationStatus[task._id].success ? '#dcfce7' : '#fee2e2',
                          color: applicationStatus[task._id].success ? '#166534' : '#dc2626',
                          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                        }}
                      >
                        {applicationStatus[task._id].message}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                    <h3 style={{ fontSize: 20, fontWeight: 700, color: '#1e293b', margin: 0, flex: 1 }}>
                      {task.title}
                    </h3>
                    <span style={{
                      background: task.status === 'completed' ? '#dcfce7' : task.status === 'in_progress' ? '#ffedd5' : '#dbeafe',
                      color: task.status === 'completed' ? '#166534' : task.status === 'in_progress' ? '#9a3412' : '#1e40af',
                      padding: '6px 12px',
                      borderRadius: 20,
                      fontWeight: 600,
                      fontSize: 11,
                      textTransform: 'uppercase',
                      letterSpacing: 0.5
                    }}>
                      {task.status || 'OPEN'}
                    </span>
                  </div>

                  <p style={{ color: '#64748b', fontSize: 14, lineHeight: 1.6, marginBottom: 16 }}>
                    {task.description?.substring(0, 120)}...
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                    {task.requiredSkills?.slice(0, 3).map((skill, idx) => (
                      <motion.span
                        key={idx}
                        whileHover={{ scale: 1.05 }}
                        style={{
                          background: 'linear-gradient(135deg, #eff6ff, #dbeafe)',
                          color: '#2563eb',
                          padding: '6px 12px',
                          borderRadius: 8,
                          fontSize: 12,
                          fontWeight: 600
                        }}
                      >
                        {skill}
                      </motion.span>
                    ))}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, color: '#64748b' }}>
                      <Clock size={16} />
                      {new Date(task.endDate).toLocaleDateString()}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 16, fontWeight: 700, color: '#16a34a' }}>
                      <Sparkles size={18} />
                      {task.rewardPoints || 0} pts
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    {appliedTasks.has(task._id) ? (
                      <motion.button
                        disabled
                        whileHover={{ scale: 1.02 }}
                        style={{
                          flex: 1,
                          padding: '12px',
                          background: '#94a3b8',
                          color: 'white',
                          border: 'none',
                          borderRadius: 12,
                          fontSize: 14,
                          fontWeight: 600,
                          cursor: 'not-allowed',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 8
                        }}
                      >
                        <CheckCircle2 size={18} />
                        Applied
                      </motion.button>
                    ) : (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          applyForTask(task._id);
                        }}
                        style={{
                          flex: 1,
                          padding: '12px',
                          background: 'linear-gradient(135deg, #2563eb, #1e40af)',
                          color: 'white',
                          border: 'none',
                          borderRadius: 12,
                          cursor: 'pointer',
                          fontSize: 14,
                          fontWeight: 600,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 8,
                          boxShadow: '0 4px 12px rgba(37, 99, 235, 0.4)'
                        }}
                      >
                        <Sparkles size={18} />
                        Apply Now
                      </motion.button>
                    )}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              variants={itemVariants}
              style={{
                background: 'rgba(255, 255, 255, 0.98)',
                backdropFilter: 'blur(10px)',
                borderRadius: 20,
                padding: 60,
                textAlign: 'center',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.3)'
              }}
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{ marginBottom: 20 }}
              >
                <Briefcase size={64} color="#2563eb" />
              </motion.div>
              <h3 style={{ color: '#1e293b', marginBottom: 12, fontSize: 24, fontWeight: 700 }}>No Tasks Found</h3>
              <p style={{ color: '#64748b', marginBottom: 24 }}>Try adjusting your filters to see more results</p>
            </motion.div>
          )}
        </motion.div>
      </motion.div>

      {/* Chatbot Widget */}
      <ChatbotWidget apiBase={apiBase} token={token} user={user} />
    </div>
  );
}
