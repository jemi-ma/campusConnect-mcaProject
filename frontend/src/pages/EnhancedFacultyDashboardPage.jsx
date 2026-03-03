import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../App.jsx';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  Users,
  MessageSquare,
  Trophy,
  BarChart3,
  LogOut,
  GraduationCap,
  CheckCircle2,
  Zap,
  FileText,
  Calendar,
  Award,
  TrendingUp,
  Clock,
  X,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Star,
  ChevronRight
} from 'lucide-react';

export default function EnhancedFacultyDashboardPage({ apiBase }) {
  const { token, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const headers = { Authorization: `Bearer ${token}` };

  // Check if current route is active
  const isActive = (path) => location.pathname === path;

  // State management
  const [activeSection, setActiveSection] = useState('dashboard');

  // Update active section based on location
  useEffect(() => {
    if (location.pathname === '/faculty/enhanced-dashboard' || location.pathname === '/faculty/dashboard') {
      setActiveSection('dashboard');
    } else if (location.pathname === '/manage-tasks') {
      setActiveSection('create-task');
    } else if (location.pathname === '/applications') {
      setActiveSection('applications');
    } else if (location.pathname === '/feedback') {
      setActiveSection('feedback');
    }
  }, [location.pathname]);
  const [stats, setStats] = useState({
    totalTasks: 0,
    activeTasks: 0,
    studentApplications: 0,
    completedTasks: 0
  });
  const [tasks, setTasks] = useState([]);
  const [applications, setApplications] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  // Form states
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    requiredSkills: '',
    difficulty: 'medium',
    deadline: '',
    rewardType: 'points',
    rewardValue: 10,
    maxStudents: 1,
    status: 'open'
  });
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [feedbackForm, setFeedbackForm] = useState({
    taskId: '',
    studentId: '',
    rating: 5,
    comments: '',
    rewardType: 'points',
    rewardValue: 10
  });

  // Load all data
  const loadData = async () => {
    try {
      setLoading(true);

      // Load faculty's tasks
      const tasksRes = await axios.get(`${apiBase}/tasks`, { headers });
      const taskData = tasksRes.data.data || tasksRes.data || [];
      const myTasks = taskData.filter(t => t.faculty?._id === user.id);
      setTasks(myTasks);

      // Calculate statistics
      const totalTasks = myTasks.length;
      const activeTasks = myTasks.filter(t => t.status === 'open' || t.status === 'in_progress').length;
      const completedTasks = myTasks.filter(t => t.status === 'completed').length;

      // Load applications for faculty's tasks
      const appsRes = await axios.get(`${apiBase}/applications/faculty/all`, { headers });
      const applications = appsRes.data || [];
      const studentApplications = applications.length;

      setStats({
        totalTasks,
        activeTasks,
        studentApplications,
        completedTasks
      });

      setApplications(applications);

      // Load feedback given
      const feedbackRes = await axios.get(`${apiBase}/feedback/faculty/all`, { headers });
      setFeedbacks(feedbackRes.data || []);

    } catch (err) {
      console.error('Error loading faculty data:', err);
      setMessage('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token, user, apiBase]);

  // Ensure full-page layout
  useEffect(() => {
    // Set body and html to full height
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.height = '100vh';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.height = '100vh';
    document.documentElement.style.overflow = 'hidden';

    // Cleanup on unmount
    return () => {
      document.body.style.margin = '';
      document.body.style.padding = '';
      document.body.style.height = '';
      document.body.style.overflow = '';
      document.documentElement.style.height = '';
      document.documentElement.style.overflow = '';
    };
  }, []);

  // Handle task creation/update
  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    // Frontend validation
    if (taskForm.title.trim().length < 5) {
      setMessage('Title must be at least 5 characters long');
      return;
    }

    if (taskForm.description.trim().length < 20) {
      setMessage('Description must be at least 20 characters long');
      return;
    }

    if (!taskForm.deadline) {
      setMessage('Deadline is required');
      return;
    }

    if (new Date(taskForm.deadline) <= new Date()) {
      setMessage('Deadline must be a future date');
      return;
    }

    if (taskForm.rewardValue < 1 || taskForm.rewardValue > 1000) {
      setMessage('Reward points must be between 1 and 1000');
      return;
    }

    try {
      const payload = {
        ...taskForm,
        rewardPoints: taskForm.rewardValue,
        requiredSkills: taskForm.requiredSkills.split(',').map(s => s.trim()).filter(Boolean)
      };

      if (editingTaskId) {
        await axios.put(`${apiBase}/tasks/${editingTaskId}`, payload, { headers });
        setMessage('Task updated successfully');
        setEditingTaskId(null);
      } else {
        await axios.post(`${apiBase}/tasks`, payload, { headers });
        setMessage('Task created successfully');
      }

      // Reset form
      setTaskForm({
        title: '',
        description: '',
        requiredSkills: '',
        difficulty: 'medium',
        deadline: '',
        rewardType: 'points',
        rewardValue: 10,
        maxStudents: 1,
        status: 'open'
      });

      loadData(); // Refresh data
    } catch (err) {
      setMessage('Failed to save task: ' + (err.response?.data?.message || err.message));
    }
  };

  // Handle task edit
  const handleEditTask = (task) => {
    setTaskForm({
      title: task.title,
      description: task.description,
      requiredSkills: task.requiredSkills?.join(', ') || '',
      difficulty: task.difficulty || 'medium',
      deadline: task.deadline?.substring(0, 10) || '',
      rewardType: 'points',
      rewardValue: task.rewardPoints || 10,
      maxStudents: task.maxStudents || 1,
      status: task.status || 'open'
    });
    setEditingTaskId(task._id);
    setActiveSection('create-task');
  };

  // Handle task delete
  const handleDeleteTask = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      await axios.delete(`${apiBase}/tasks/${taskId}`, { headers });
      setMessage('Task deleted successfully');
      loadData();
    } catch (err) {
      setMessage('Failed to delete task');
    }
  };

  // Handle application status update
  const handleApplicationStatus = async (applicationId, newStatus) => {
    try {
      await axios.put(`${apiBase}/applications/${applicationId}/status`, { status: newStatus }, { headers });
      setMessage(`Application ${newStatus} successfully`);
      loadData(); // Refresh data
    } catch (err) {
      setMessage('Failed to update application status');
    }
  };

  // Handle feedback submission
  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      // Validate required fields
      if (!feedbackForm.taskId || !feedbackForm.studentId || !feedbackForm.comments) {
        setMessage('Please fill in all required fields');
        return;
      }

      const payload = {
        task: feedbackForm.taskId,
        student: feedbackForm.studentId,
        rating: feedbackForm.rating,
        comments: feedbackForm.comments
      };

      await axios.post(`${apiBase}/feedback`, payload, { headers });
      setMessage('Feedback submitted successfully');
      setFeedbackForm({
        taskId: '',
        studentId: '',
        rating: 5,
        comments: '',
        rewardType: 'points',
        rewardValue: 10
      });
      loadData(); // Refresh data
    } catch (err) {
      setMessage('Failed to submit feedback: ' + (err.response?.data?.message || err.message));
    }
  };

  // Render loading state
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
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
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
          <h2 style={{ fontSize: 24, fontWeight: 600 }}>Loading Faculty Dashboard...</h2>
        </motion.div>
      </div>
    );
  }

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

  return (
    <div style={{
      height: '100vh',
      width: '100vw',
      margin: 0,
      padding: 0,
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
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
        /* Custom Scrollbar */
        ::-webkit-scrollbar {
          width: 10px;
          height: 10px;
        }
        ::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(102, 126, 234, 0.5);
          border-radius: 10px;
          transition: background 0.3s ease;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(102, 126, 234, 0.7);
        }
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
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
          style={{ marginBottom: 40, textAlign: 'center', paddingBottom: 24, borderBottom: '2px solid rgba(102, 126, 234, 0.1)' }}
        >
          <motion.div
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: "spring", stiffness: 300 }}
            style={{ display: 'inline-block', marginBottom: 12 }}
          >
            <GraduationCap size={40} color="#667eea" strokeWidth={2} />
          </motion.div>
          <h2 style={{ margin: '0 0 8px 0', color: '#667eea', fontSize: 22, fontWeight: 700 }}>Faculty Panel</h2>
          <p style={{ margin: 0, color: '#764ba2', fontSize: 14, fontWeight: 500 }}>Welcome, Prof. {user?.name}</p>
        </motion.div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <motion.div
            whileHover={{ x: 5 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              to="/faculty/enhanced-dashboard"
              onClick={() => navigate('/faculty/enhanced-dashboard')}
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: activeSection === 'dashboard' || isActive('/faculty/enhanced-dashboard')
                  ? 'linear-gradient(135deg, #667eea, #764ba2)'
                  : 'transparent',
                color: activeSection === 'dashboard' || isActive('/faculty/enhanced-dashboard') ? 'white' : '#667eea',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: activeSection === 'dashboard' || isActive('/faculty/enhanced-dashboard')
                  ? 'none'
                  : '2px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!(activeSection === 'dashboard' || isActive('/faculty/enhanced-dashboard'))) {
                  e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!(activeSection === 'dashboard' || isActive('/faculty/enhanced-dashboard'))) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </Link>
          </motion.div>

          <motion.div
            whileHover={{ x: 5 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              to="/manage-tasks"
              onClick={() => { navigate('/manage-tasks'); setActiveSection('create-task'); }}
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: activeSection === 'create-task' || isActive('/manage-tasks')
                  ? 'linear-gradient(135deg, #667eea, #764ba2)'
                  : 'transparent',
                color: activeSection === 'create-task' || isActive('/manage-tasks') ? 'white' : '#667eea',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: activeSection === 'create-task' || isActive('/manage-tasks')
                  ? 'none'
                  : '2px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!(activeSection === 'create-task' || isActive('/manage-tasks'))) {
                  e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!(activeSection === 'create-task' || isActive('/manage-tasks'))) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <PlusCircle size={20} />
              <span>Create Task</span>
            </Link>
          </motion.div>

          <motion.div
            whileHover={{ x: 5 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              to="/manage-tasks"
              onClick={() => { navigate('/manage-tasks'); setActiveSection('manage-tasks'); }}
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: activeSection === 'manage-tasks' || isActive('/manage-tasks')
                  ? 'linear-gradient(135deg, #667eea, #764ba2)'
                  : 'transparent',
                color: activeSection === 'manage-tasks' || isActive('/manage-tasks') ? 'white' : '#667eea',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: activeSection === 'manage-tasks' || isActive('/manage-tasks')
                  ? 'none'
                  : '2px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!(activeSection === 'manage-tasks' || isActive('/manage-tasks'))) {
                  e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!(activeSection === 'manage-tasks' || isActive('/manage-tasks'))) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <ClipboardList size={20} />
              <span>Manage Tasks</span>
            </Link>
          </motion.div>

          <motion.div
            whileHover={{ x: 5 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              to="/applications"
              onClick={() => { navigate('/applications'); setActiveSection('applications'); }}
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: activeSection === 'applications' || isActive('/applications')
                  ? 'linear-gradient(135deg, #667eea, #764ba2)'
                  : 'transparent',
                color: activeSection === 'applications' || isActive('/applications') ? 'white' : '#667eea',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: activeSection === 'applications' || isActive('/applications')
                  ? 'none'
                  : '2px solid transparent',
                position: 'relative'
              }}
              onMouseEnter={(e) => {
                if (!(activeSection === 'applications' || isActive('/applications'))) {
                  e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!(activeSection === 'applications' || isActive('/applications'))) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <Users size={20} />
              <span>Applications</span>
              {stats.studentApplications > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  style={{
                    marginLeft: 'auto',
                    background: '#f59e0b',
                    color: 'white',
                    borderRadius: '50%',
                    width: 24,
                    height: 24,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    fontWeight: 700
                  }}
                >
                  {stats.studentApplications}
                </motion.span>
              )}
            </Link>
          </motion.div>

          <motion.div
            whileHover={{ x: 5 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              to="/feedback"
              onClick={() => setActiveSection('feedback')}
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: activeSection === 'feedback' || isActive('/feedback')
                  ? 'linear-gradient(135deg, #667eea, #764ba2)'
                  : 'transparent',
                color: activeSection === 'feedback' || isActive('/feedback') ? 'white' : '#667eea',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: activeSection === 'feedback' || isActive('/feedback')
                  ? 'none'
                  : '2px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!(activeSection === 'feedback' || isActive('/feedback'))) {
                  e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!(activeSection === 'feedback' || isActive('/feedback'))) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <MessageSquare size={20} />
              <span>Feedback</span>
            </Link>
          </motion.div>

          <motion.div
            whileHover={{ x: 5 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              to="/leaderboard"
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: isActive('/leaderboard')
                  ? 'linear-gradient(135deg, #667eea, #764ba2)'
                  : 'transparent',
                color: isActive('/leaderboard') ? 'white' : '#667eea',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: isActive('/leaderboard')
                  ? 'none'
                  : '2px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!isActive('/leaderboard')) {
                  e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive('/leaderboard')) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <Trophy size={20} />
              <span>Leaderboard</span>
            </Link>
          </motion.div>

          <motion.div
            whileHover={{ x: 5 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              to="/analytics"
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                background: isActive('/analytics')
                  ? 'linear-gradient(135deg, #667eea, #764ba2)'
                  : 'transparent',
                color: isActive('/analytics') ? 'white' : '#667eea',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: isActive('/analytics')
                  ? 'none'
                  : '2px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!isActive('/analytics')) {
                  e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive('/analytics')) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }
              }}
            >
              <BarChart3 size={20} />
              <span>Analytics</span>
            </Link>
          </motion.div>

          <motion.div
            style={{ marginTop: 'auto', paddingTop: 24, borderTop: '2px solid rgba(102, 126, 234, 0.1)' }}
          >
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
        <AnimatePresence mode="wait">
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              style={{
                background: 'linear-gradient(135deg, #dcfce7, #bbf7d0)',
                color: '#166534',
                padding: 16,
                borderRadius: 12,
                marginBottom: 24,
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                border: '2px solid #86efac'
              }}
            >
              <CheckCircle2 size={20} />
              {message}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dashboard Section */}
        {activeSection === 'dashboard' && (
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
                Faculty Dashboard Overview
              </h1>
              <p style={{
                color: 'rgba(255, 255, 255, 0.9)',
                fontSize: 18,
                marginBottom: 40,
                fontWeight: 400
              }}>
                Welcome back! Here's what's happening with your tasks and applications.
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
                    background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))',
                    borderRadius: '50%',
                    filter: 'blur(20px)'
                  }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                  <div style={{
                    background: 'linear-gradient(135deg, #667eea, #764ba2)',
                    borderRadius: 12,
                    padding: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <FileText size={24} color="white" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 36, fontWeight: 800, color: '#667eea', marginBottom: 4, lineHeight: 1 }}>
                      {stats.totalTasks}
                    </div>
                    <div style={{ fontSize: 14, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      Total Tasks Created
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
                    <Zap size={24} color="white" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 36, fontWeight: 800, color: '#f59e0b', marginBottom: 4, lineHeight: 1 }}>
                      {stats.activeTasks}
                    </div>
                    <div style={{ fontSize: 14, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      Active Tasks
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
                      {stats.studentApplications}
                    </div>
                    <div style={{ fontSize: 14, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      Student Applications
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
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(5, 150, 105, 0.1))',
                    borderRadius: '50%',
                    filter: 'blur(20px)'
                  }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                  <div style={{
                    background: 'linear-gradient(135deg, #10b981, #059669)',
                    borderRadius: 12,
                    padding: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <CheckCircle2 size={24} color="white" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 36, fontWeight: 800, color: '#10b981', marginBottom: 4, lineHeight: 1 }}>
                      {stats.completedTasks}
                    </div>
                    <div style={{ fontSize: 14, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      Completed Tasks
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Recent Tasks Preview */}
            {tasks.length > 0 && (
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
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      background: 'linear-gradient(135deg, #667eea, #764ba2)',
                      borderRadius: 12,
                      padding: 10,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <ClipboardList size={20} color="white" />
                    </div>
                    <h2 style={{ color: '#1e293b', margin: 0, fontSize: 24, fontWeight: 700 }}>Recent Tasks</h2>
                  </div>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Link
                      to="/manage-tasks"
                      onClick={() => { navigate('/manage-tasks'); setActiveSection('manage-tasks'); }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        color: '#667eea',
                        fontWeight: 600,
                        textDecoration: 'none',
                        fontSize: 14
                      }}
                    >
                      View All
                      <ChevronRight size={16} />
                    </Link>
                  </motion.div>
                </div>
                <div style={{ display: 'grid', gap: 16 }}>
                  {tasks.slice(0, 3).map((task, index) => (
                    <motion.div
                      key={task._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ x: 5, boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' }}
                      style={{
                        padding: 20,
                        border: '2px solid #e2e8f0',
                        borderRadius: 16,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: 'white',
                        transition: 'all 0.3s ease',
                        cursor: 'pointer'
                      }}
                      onClick={() => { navigate('/manage-tasks'); setActiveSection('manage-tasks'); }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                          <h3 style={{ margin: 0, color: '#1e293b', fontSize: 18, fontWeight: 700 }}>{task.title}</h3>
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: index * 0.1 + 0.2 }}
                            style={{
                              background: task.status === 'completed'
                                ? 'linear-gradient(135deg, #10b981, #059669)'
                                : task.status === 'in_progress'
                                  ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                                  : 'linear-gradient(135deg, #3b82f6, #2563eb)',
                              color: 'white',
                              padding: '4px 12px',
                              borderRadius: 20,
                              fontWeight: 600,
                              fontSize: 11,
                              textTransform: 'uppercase',
                              letterSpacing: 0.5
                            }}
                          >
                            {task.status?.toUpperCase() || 'OPEN'}
                          </motion.span>
                        </div>
                        <p style={{ margin: '0 0 12px 0', color: '#64748b', fontSize: 14, lineHeight: 1.6 }}>
                          {task.description.substring(0, 100)}...
                        </p>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          {task.requiredSkills?.slice(0, 3).map(skill => (
                            <motion.span
                              key={typeof skill === 'string' ? skill : skill._id || skill.name}
                              whileHover={{ scale: 1.05 }}
                              style={{
                                background: 'linear-gradient(135deg, #ede9fe, #ddd6fe)',
                                color: '#667eea',
                                padding: '6px 12px',
                                borderRadius: 8,
                                fontSize: 12,
                                fontWeight: 600
                              }}
                            >
                              {typeof skill === 'string' ? skill : skill.name}
                            </motion.span>
                          ))}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', marginLeft: 24, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                        <motion.div
                          whileHover={{ scale: 1.1 }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
                            padding: '8px 16px',
                            borderRadius: 12,
                            border: '2px solid #fbbf24'
                          }}
                        >
                          <Award size={18} color="#f59e0b" />
                          <span style={{ fontSize: 16, fontWeight: 700, color: '#92400e' }}>
                            {task.rewardPoints}
                          </span>
                          <span style={{ fontSize: 12, fontWeight: 600, color: '#92400e' }}>pts</span>
                        </motion.div>
                        {task.deadline && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#64748b' }}>
                            <Calendar size={14} />
                            {new Date(task.deadline).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {tasks.length === 0 && (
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
                  <ClipboardList size={64} color="#667eea" />
                </motion.div>
                <h3 style={{ color: '#1e293b', marginBottom: 12, fontSize: 24, fontWeight: 700 }}>No Tasks Yet</h3>
                <p style={{ color: '#64748b', marginBottom: 24 }}>Start creating tasks to engage with students</p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { navigate('/manage-tasks'); setActiveSection('create-task'); }}
                  style={{
                    padding: '14px 28px',
                    background: 'linear-gradient(135deg, #667eea, #764ba2)',
                    color: 'white',
                    border: 'none',
                    borderRadius: 12,
                    fontWeight: 600,
                    fontSize: 16,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)'
                  }}
                >
                  <PlusCircle size={20} />
                  Create Your First Task
                </motion.button>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Create/Edit Task Section */}
        {activeSection === 'create-task' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 style={{ color: 'white', fontSize: 36, fontWeight: 800, marginBottom: 32 }}>
              {editingTaskId ? '✏️ Edit Task' : '➕ Create New Task'}
            </h1>

            <div style={{
              background: 'rgba(255, 255, 255, 0.95)',
              borderRadius: 16,
              padding: 32,
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
              maxWidth: 800
            }}>
              <form onSubmit={handleTaskSubmit} style={{ display: 'grid', gap: 20 }}>
                <div>
                  <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#5b21b6' }}>Task Title *</label>
                  <input
                    type="text"
                    value={taskForm.title}
                    onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: 14,
                      border: '2px solid #e2e8f0',
                      borderRadius: 12,
                      fontSize: 16
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#5b21b6' }}>Description *</label>
                  <textarea
                    value={taskForm.description}
                    onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                    required
                    rows="4"
                    style={{
                      width: '100%',
                      padding: 14,
                      border: '2px solid #e2e8f0',
                      borderRadius: 12,
                      fontSize: 16,
                      fontFamily: 'inherit'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#5b21b6' }}>Required Skills</label>
                    <input
                      type="text"
                      placeholder="JavaScript, React, Node.js"
                      value={taskForm.requiredSkills}
                      onChange={(e) => setTaskForm({ ...taskForm, requiredSkills: e.target.value })}
                      style={{
                        width: '100%',
                        padding: 14,
                        border: '2px solid #e2e8f0',
                        borderRadius: 12,
                        fontSize: 16
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#5b21b6' }}>Difficulty</label>
                    <select
                      value={taskForm.difficulty}
                      onChange={(e) => setTaskForm({ ...taskForm, difficulty: e.target.value })}
                      style={{
                        width: '100%',
                        padding: 14,
                        border: '2px solid #e2e8f0',
                        borderRadius: 12,
                        fontSize: 16
                      }}
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#5b21b6' }}>Deadline *</label>
                    <input
                      type="date"
                      value={taskForm.deadline}
                      onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        padding: 14,
                        border: '2px solid #e2e8f0',
                        borderRadius: 12,
                        fontSize: 16
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#5b21b6' }}>Max Students</label>
                    <input
                      type="number"
                      min="1"
                      value={taskForm.maxStudents}
                      onChange={(e) => setTaskForm({ ...taskForm, maxStudents: parseInt(e.target.value) })}
                      style={{
                        width: '100%',
                        padding: 14,
                        border: '2px solid #e2e8f0',
                        borderRadius: 12,
                        fontSize: 16
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#5b21b6' }}>Reward Points</label>
                    <input
                      type="number"
                      min="1"
                      value={taskForm.rewardValue}
                      onChange={(e) => setTaskForm({ ...taskForm, rewardValue: parseInt(e.target.value) })}
                      style={{
                        width: '100%',
                        padding: 14,
                        border: '2px solid #e2e8f0',
                        borderRadius: 12,
                        fontSize: 16
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#5b21b6' }}>Status</label>
                  <select
                    value={taskForm.status}
                    onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
                    style={{
                      width: '100%',
                      padding: 14,
                      border: '2px solid #e2e8f0',
                      borderRadius: 12,
                      fontSize: 16
                    }}
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div style={{ display: 'flex', gap: 16 }}>
                  <button
                    type="submit"
                    style={{
                      flex: 1,
                      padding: '14px 24px',
                      background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                      color: 'white',
                      border: 'none',
                      borderRadius: 12,
                      fontWeight: 600,
                      fontSize: 16,
                      cursor: 'pointer'
                    }}
                  >
                    {editingTaskId ? '💾 Update Task' : '➕ Create Task'}
                  </button>

                  {editingTaskId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTaskId(null);
                        setTaskForm({
                          title: '',
                          description: '',
                          requiredSkills: '',
                          difficulty: 'medium',
                          deadline: '',
                          rewardType: 'points',
                          rewardValue: 10,
                          maxStudents: 1,
                          status: 'open'
                        });
                      }}
                      style={{
                        flex: 1,
                        padding: '14px 24px',
                        background: '#e2e8f0',
                        color: '#5b21b6',
                        border: 'none',
                        borderRadius: 12,
                        fontWeight: 600,
                        fontSize: 16,
                        cursor: 'pointer'
                      }}
                    >
                      ✕ Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </motion.div>
        )}

        {/* Manage Tasks Section */}
        {activeSection === 'manage-tasks' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 style={{ color: 'white', fontSize: 36, fontWeight: 800, marginBottom: 32 }}>
              📝 Manage Tasks
            </h1>

            <div style={{
              background: 'rgba(255, 255, 255, 0.95)',
              borderRadius: 16,
              padding: 24,
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)'
            }}>
              {tasks.length > 0 ? (
                <div style={{ display: 'grid', gap: 16 }}>
                  {tasks.map((task) => (
                    <div key={task._id} style={{
                      padding: 20,
                      border: '1px solid #e2e8f0',
                      borderRadius: 12,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ margin: '0 0 8px 0', color: '#1e293b' }}>{task.title}</h3>
                        <p style={{ margin: 0, color: '#64748b', fontSize: 14, marginBottom: 12 }}>{task.description.substring(0, 120)}...</p>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          {task.requiredSkills?.map(skill => (
                            <span key={typeof skill === 'string' ? skill : skill._id || skill.name} style={{
                              background: '#ede9fe',
                              color: '#5b21b6',
                              padding: '4px 8px',
                              borderRadius: 6,
                              fontSize: 12
                            }}>
                              {typeof skill === 'string' ? skill : skill.name}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div style={{ textAlign: 'center', minWidth: 120 }}>
                        <div style={{ fontSize: 18, fontWeight: 700, color: '#5b21b6' }}>
                          🎁 {task.rewardPoints} pts
                        </div>
                        <div style={{ fontSize: 12, color: '#64748b', margin: '4px 0' }}>
                          {task.applications?.length || 0} applicants
                        </div>
                        <span style={{
                          background: task.status === 'completed' ? '#dcfce7' : task.status === 'in_progress' ? '#ffedd5' : '#dbeafe',
                          color: task.status === 'completed' ? '#166534' : task.status === 'in_progress' ? '#9a3412' : '#1e40af',
                          padding: '6px 12px',
                          borderRadius: 20,
                          fontWeight: 600,
                          fontSize: 12
                        }}>
                          {task.status?.toUpperCase()}
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          onClick={() => handleEditTask(task)}
                          style={{
                            padding: '8px 16px',
                            background: '#8b5cf6',
                            color: 'white',
                            border: 'none',
                            borderRadius: 8,
                            cursor: 'pointer',
                            fontWeight: 600
                          }}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => handleDeleteTask(task._id)}
                          style={{
                            padding: '8px 16px',
                            background: '#ef4444',
                            color: 'white',
                            border: 'none',
                            borderRadius: 8,
                            cursor: 'pointer',
                            fontWeight: 600
                          }}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: 48 }}>
                  <div style={{ fontSize: 64, marginBottom: 16 }}>📭</div>
                  <h3 style={{ color: '#5b21b6', marginBottom: 8 }}>No Tasks Created Yet</h3>
                  <p style={{ color: '#7e22ce' }}>Start by creating your first task!</p>
                  <button
                    onClick={() => setActiveSection('create-task')}
                    style={{
                      marginTop: 16,
                      padding: '12px 24px',
                      background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                      color: 'white',
                      border: 'none',
                      borderRadius: 12,
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    ➕ Create Task
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Applications Section */}
        {activeSection === 'applications' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 style={{ color: 'white', fontSize: 36, fontWeight: 800, marginBottom: 32 }}>
              👥 Student Applications
            </h1>

            <div style={{
              background: 'rgba(255, 255, 255, 0.95)',
              borderRadius: 16,
              padding: 24,
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)'
            }}>
              {applications.length > 0 ? (
                <div style={{ display: 'grid', gap: 16 }}>
                  {applications.map((app) => (
                    <div key={app._id} style={{
                      padding: 20,
                      border: '1px solid #e2e8f0',
                      borderRadius: 12,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <div>
                        <h3 style={{ margin: '0 0 8px 0', color: '#1e293b' }}>{app.student?.name}</h3>
                        <p style={{ margin: 0, color: '#64748b', fontSize: 14 }}>
                          📧 {app.student?.email} | 🏫 {app.student?.department}
                        </p>
                        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                          {app.student?.skills?.slice(0, 4).map(skill => (
                            <span key={typeof skill === 'string' ? skill : skill._id || skill.name} style={{
                              background: '#ede9fe',
                              color: '#5b21b6',
                              padding: '4px 8px',
                              borderRadius: 6,
                              fontSize: 12
                            }}>
                              {typeof skill === 'string' ? skill : skill.name}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 16, fontWeight: 700, color: '#5b21b6', marginBottom: 8 }}>
                          {app.task?.title}
                        </div>
                        <span style={{
                          background: app.status === 'selected' ? '#dcfce7' :
                            app.status === 'applied' ? '#ffedd5' :
                              app.status === 'rejected' ? '#fee2e2' : '#dbeafe',
                          color: app.status === 'selected' ? '#166534' :
                            app.status === 'applied' ? '#9a3412' :
                              app.status === 'rejected' ? '#7f1d1d' : '#1e40af',
                          padding: '6px 12px',
                          borderRadius: 20,
                          fontWeight: 600,
                          fontSize: 12
                        }}>
                          {app.status?.toUpperCase()}
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: 8 }}>
                        {app.status === 'applied' && (
                          <>
                            <button
                              onClick={() => handleApplicationStatus(app._id, 'selected')}
                              style={{
                                padding: '8px 16px',
                                background: '#10b981',
                                color: 'white',
                                border: 'none',
                                borderRadius: 8,
                                cursor: 'pointer',
                                fontWeight: 600
                              }}
                            >
                              ✅ Accept
                            </button>
                            <button
                              onClick={() => handleApplicationStatus(app._id, 'rejected')}
                              style={{
                                padding: '8px 16px',
                                background: '#ef4444',
                                color: 'white',
                                border: 'none',
                                borderRadius: 8,
                                cursor: 'pointer',
                                fontWeight: 600
                              }}
                            >
                              ❌ Reject
                            </button>
                          </>
                        )}
                        {(app.status === 'selected' || app.status === 'completed') && (
                          <button
                            onClick={() => {
                              setFeedbackForm({
                                taskId: app.task?._id,
                                studentId: app.student?._id,
                                rating: 5,
                                comments: '',
                                rewardType: 'points',
                                rewardValue: app.task?.rewardPoints || 10
                              });
                              setActiveSection('feedback');
                            }}
                            style={{
                              padding: '8px 16px',
                              background: '#8b5cf6',
                              color: 'white',
                              border: 'none',
                              borderRadius: 8,
                              cursor: 'pointer',
                              fontWeight: 600
                            }}
                          >
                            💬 Give Feedback
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: 48 }}>
                  <div style={{ fontSize: 64, marginBottom: 16 }}>📭</div>
                  <h3 style={{ color: '#5b21b6', marginBottom: 8 }}>No Applications Yet</h3>
                  <p style={{ color: '#7e22ce' }}>Students will apply to your tasks soon!</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Feedback Section */}
        {activeSection === 'feedback' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 style={{ color: 'white', fontSize: 36, fontWeight: 800, marginBottom: 32 }}>
              💬 Evaluation & Feedback
            </h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              {/* Feedback Form */}
              <div style={{
                background: 'rgba(255, 255, 255, 0.95)',
                borderRadius: 16,
                padding: 24,
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)'
              }}>
                <h2 style={{ color: '#5b21b6', marginBottom: 20 }}>Submit Feedback</h2>
                <form onSubmit={handleFeedbackSubmit} style={{ display: 'grid', gap: 16 }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#5b21b6' }}>Task *</label>
                    <select
                      value={feedbackForm.taskId}
                      onChange={(e) => setFeedbackForm({ ...feedbackForm, taskId: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        padding: 12,
                        border: '2px solid #e2e8f0',
                        borderRadius: 12,
                        fontSize: 16
                      }}
                    >
                      <option value="">Select a task</option>
                      {tasks.filter(t => t.status === 'in_progress' || t.status === 'completed').map(task => (
                        <option key={task._id} value={task._id}>{task.title} ({task.status})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#5b21b6' }}>Student *</label>
                    <select
                      value={feedbackForm.studentId}
                      onChange={(e) => setFeedbackForm({ ...feedbackForm, studentId: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        padding: 12,
                        border: '2px solid #e2e8f0',
                        borderRadius: 12,
                        fontSize: 16
                      }}
                    >
                      <option value="">Select a student</option>
                      {applications
                        .filter(app => app.status === 'selected' || app.status === 'completed')
                        .filter(app => feedbackForm.taskId ? app.task?._id === feedbackForm.taskId : true)
                        .map(app => (
                          <option key={app._id} value={app.student?._id}>
                            {app.student?.name} ({app.student?.rollNumber || 'N/A'}) - {app.task?.title}
                          </option>
                        ))
                      }
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#5b21b6' }}>Rating (1-5) *</label>
                    <select
                      value={feedbackForm.rating}
                      onChange={(e) => setFeedbackForm({ ...feedbackForm, rating: parseInt(e.target.value) })}
                      required
                      style={{
                        width: '100%',
                        padding: 12,
                        border: '2px solid #e2e8f0',
                        borderRadius: 12,
                        fontSize: 16
                      }}
                    >
                      <option value="1">1 - Poor</option>
                      <option value="2">2 - Fair</option>
                      <option value="3">3 - Good</option>
                      <option value="4">4 - Very Good</option>
                      <option value="5">5 - Excellent</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#5b21b6' }}>Comments *</label>
                    <textarea
                      value={feedbackForm.comments}
                      onChange={(e) => setFeedbackForm({ ...feedbackForm, comments: e.target.value })}
                      required
                      rows="4"
                      placeholder="Provide detailed feedback..."
                      style={{
                        width: '100%',
                        padding: 12,
                        border: '2px solid #e2e8f0',
                        borderRadius: 12,
                        fontSize: 16,
                        fontFamily: 'inherit'
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    style={{
                      padding: '14px 24px',
                      background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                      color: 'white',
                      border: 'none',
                      borderRadius: 12,
                      fontWeight: 600,
                      fontSize: 16,
                      cursor: 'pointer'
                    }}
                  >
                    💾 Submit Feedback
                  </button>
                </form>
              </div>

              {/* Previous Feedback */}
              <div style={{
                background: 'rgba(255, 255, 255, 0.95)',
                borderRadius: 16,
                padding: 24,
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)'
              }}>
                <h2 style={{ color: '#5b21b6', marginBottom: 20 }}>Your Feedback History</h2>
                {feedbacks.length > 0 ? (
                  <div style={{ display: 'grid', gap: 12 }}>
                    {feedbacks.slice(0, 5).map((fb) => (
                      <div key={fb._id} style={{
                        padding: 16,
                        border: '1px solid #e2e8f0',
                        borderRadius: 12
                      }}>
                        <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: 4 }}>
                          {fb.task?.title}
                        </div>
                        <div style={{ fontSize: 14, color: '#64748b', marginBottom: 8 }}>
                          For: {fb.student?.name}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                          <span style={{ color: '#f59e0b' }}>★</span>
                          <span style={{ fontWeight: 600 }}>{fb.rating}/5</span>
                        </div>
                        <p style={{ margin: 0, fontSize: 14, color: '#475569' }}>
                          {fb.comments?.substring(0, 100)}...
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: 32 }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>💬</div>
                    <p style={{ color: '#7e22ce' }}>No feedback given yet</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}