import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../App.jsx';
import StudentLayout from '../components/StudentLayout';
import { TrendingUp, CheckCircle, X, Clock, Award, Star } from 'lucide-react';

export default function ProgressPage({ apiBase }) {
  const { token, user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    totalApplied: 0,
    inProgress: 0,
    accepted: 0,
    rejected: 0,
    completed: 0
  });
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [applicationFeedback, setApplicationFeedback] = useState({});
  const [feedbackLoading, setFeedbackLoading] = useState({});
  const [filter, setFilter] = useState('all');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` };
    
    const loadApplications = async () => {
      try {
        const res = await axios.get(`${apiBase}/applications/me`, { headers });
        const apps = res.data;

        // Calculate stats
        const stats = {
          totalApplied: apps.length,
          inProgress: apps.filter(app => app.status === 'selected' || app.status === 'shortlisted').length,
          accepted: apps.filter(app => app.status === 'selected').length,
          rejected: apps.filter(app => app.status === 'rejected').length,
          completed: apps.filter(app => app.status === 'completed').length
        };

        setApplications(apps);
        setStats(stats);
      } catch (err) {
        console.error('Error loading applications:', err);
      } finally {
        setLoading(false);
      }
    };

    loadApplications();
  }, [token, apiBase, refreshTrigger]);

  // Filter applications based on selected filter
  const filteredApplications = applications.filter(app => {
    if (filter === 'all') return true;
    if (filter === 'applied') return app.status === 'applied';
    if (filter === 'in-progress') return app.status === 'selected' || app.status === 'shortlisted';
    if (filter === 'completed') return app.status === 'completed';
    if (filter === 'rejected') return app.status === 'rejected';
    return true;
  });

  // Status badge styling
  const getStatusStyle = (status) => {
    const styles = {
      applied: { bg: '#fef3c7', text: '#d97706', border: '#fbbf24' },
      shortlisted: { bg: '#dbeafe', text: '#1d4ed8', border: '#93c5fd' },
      selected: { bg: '#d1fae5', text: '#059669', border: '#6ee7b7' },
      rejected: { bg: '#fee2e2', text: '#dc2626', border: '#fca5a5' },
      completed: { bg: '#ede9fe', text: '#7c3aed', border: '#c4b5fd' }
    };
    return styles[status] || styles.applied;
  };

  // Handle opening application details
  const openApplicationDetails = async (application) => {
    setSelectedApplication(application);
    
    // If the application is completed, try to fetch feedback and contributions
    if (application.status === 'completed') {
      const appId = application._id;
      
      // Check if feedback is already loaded
      if (!applicationFeedback[appId]) {
        setFeedbackLoading(prev => ({...prev, [appId]: true}));
        
        try {
          const headers = { Authorization: `Bearer ${token}` };
          // Fetch feedback for the student
          const feedbackResponse = await axios.get(`${apiBase}/feedback/student/${user._id}`, { headers });
          
          // Find feedback related to this specific task
          const taskFeedback = feedbackResponse.data.find(fb => fb.task._id === application.task._id);
          
          setApplicationFeedback(prev => ({
            ...prev,
            [appId]: taskFeedback || null
          }));
        } catch (err) {
          console.error('Error fetching feedback:', err);
          setApplicationFeedback(prev => ({
            ...prev,
            [appId]: null
          }));
        } finally {
          setFeedbackLoading(prev => ({...prev, [appId]: false}));
        }
      }
    }
  };

  // Handle closing application details
  const closeApplicationDetails = () => {
    setSelectedApplication(null);
  };

  // Refresh data
  const refreshData = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  if (loading) {
    return (
      <StudentLayout title="Your Progress Dashboard" subtitle="Loading your progress...">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          >
            <TrendingUp size={48} color="white" />
          </motion.div>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout title="Your Progress Dashboard" subtitle="Track all your task applications and progress">
      {/* Stats Summary */}
      <div style={{ marginBottom: 30 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 30 }}>
          {[
            { value: stats.totalApplied, label: 'Total Applied', color: '#3b82f6', icon: '📊' },
            { value: stats.inProgress, label: 'In Progress', color: '#10b981', icon: '⏳' },
            { value: stats.accepted, label: 'Accepted', color: '#059669', icon: '✅' },
            { value: stats.rejected, label: 'Rejected', color: '#ef4444', icon: '❌' },
            { value: stats.completed, label: 'Completed', color: '#8b5cf6', icon: '🎉' }
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
              style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                padding: 24,
                borderRadius: 16,
                textAlign: 'center',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                border: `2px solid ${stat.color}20`
              }}
            >
              <div style={{ fontSize: 32, marginBottom: 8 }}>{stat.icon}</div>
              <div style={{ fontSize: 36, fontWeight: 700, color: stat.color, marginBottom: 8 }}>
                {stat.value}
              </div>
              <div style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: 14, fontWeight: 500 }}>
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Filters/Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            borderRadius: 16,
            padding: 20,
            marginBottom: 30,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
          }}
        >
          <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 10 }}>
            {[
              { key: 'all', label: 'All' },
              { key: 'applied', label: 'Applied' },
              { key: 'in-progress', label: 'In Progress' },
              { key: 'completed', label: 'Completed' },
              { key: 'rejected', label: 'Rejected' }
            ].map(({ key, label }) => (
              <motion.button
                key={key}
                onClick={() => setFilter(key)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                style={{
                  padding: '12px 24px',
                  borderRadius: 25,
                  border: 'none',
                  background: filter === key ? 'linear-gradient(135deg, #2563eb, #1e40af)' : 'rgba(255, 255, 255, 0.5)',
                  color: filter === key ? 'white' : 'rgba(255, 255, 255, 0.8)',
                  fontWeight: filter === key ? 700 : 500,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s',
                  boxShadow: filter === key ? '0 4px 12px rgba(37, 99, 235, 0.3)' : 'none'
                }}
              >
                {label}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Task List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            borderRadius: 20,
            padding: 30,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
          }}
        >
          <h2 style={{ margin: '0 0 20px 0', fontSize: '24px', color: '#1e293b' }}>
            {filter === 'all' ? 'All Applications' : `${filter.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')} Applications`}
            <span style={{ fontSize: '16px', color: '#64748b', marginLeft: '10px' }}>
              ({filteredApplications.length})
            </span>
          </h2>

          <h2 style={{ margin: '0 0 24px 0', fontSize: 24, fontWeight: 700, color: '#1e293b' }}>
            {filter === 'all' ? 'All Applications' : `${filter.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')} Applications`}
            <span style={{ fontSize: 16, color: '#64748b', marginLeft: 10, fontWeight: 400 }}>
              ({filteredApplications.length})
            </span>
          </h2>

          {filteredApplications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 20px', color: 'rgba(255, 255, 255, 0.8)' }}>
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{ fontSize: 64, marginBottom: 16 }}
              >
                📭
              </motion.div>
              <h3 style={{ margin: '0 0 8px 0', fontSize: 24, color: 'white' }}>No applications found</h3>
              <p style={{ margin: 0, fontSize: 16 }}>
                {filter === 'all' 
                  ? "You haven't applied to any tasks yet." 
                  : `You don't have any ${filter.split('-').join(' ')} applications.`}
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '16px' }}>
              {filteredApplications.map((application, index) => {
                const task = application.task;
                const faculty = task?.faculty || {};
                const statusStyle = getStatusStyle(application.status);
                
                return (
                  <motion.div
                    key={application._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => openApplicationDetails(application)}
                    style={{
                      border: `2px solid ${statusStyle.border}`,
                      borderRadius: '12px',
                      padding: '20px',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      background: 'white'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.05)';
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', color: '#1e293b', fontWeight: '600' }}>
                          {task?.title || 'Untitled Task'}
                        </h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '16px' }}>👨‍🏫</span>
                            <span style={{ color: '#64748b', fontSize: '14px' }}>
                              {faculty.name || 'Unknown Faculty'}
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '16px' }}>📅</span>
                            <span style={{ color: '#64748b', fontSize: '14px' }}>
                              Applied: {new Date(application.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                        <span style={{
                          background: statusStyle.bg,
                          color: statusStyle.text,
                          padding: '6px 12px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: '600',
                          border: `1px solid ${statusStyle.border}`
                        }}>
                          {application.status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openApplicationDetails(application);
                          }}
                          style={{
                            marginTop: '8px',
                            padding: '6px 12px',
                            background: '#f1f5f9',
                            border: 'none',
                            borderRadius: '6px',
                            color: '#475569',
                            fontSize: '12px',
                            cursor: 'pointer',
                            transition: 'background 0.2s'
                          }}
                          onMouseEnter={(e) => e.target.style.background = '#e2e8f0'}
                          onMouseLeave={(e) => e.target.style.background = '#f1f5f9'}
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                      {task?.requiredSkills?.slice(0, 3).map((skill, idx) => (
                        <span 
                          key={idx}
                          style={{ 
                            background: '#eff6ff', 
                            color: '#2563eb', 
                            padding: '4px 10px', 
                            borderRadius: '20px', 
                            fontSize: '12px' 
                          }}
                        >
                          {skill}
                        </span>
                      ))}
                      {task?.requiredSkills && task.requiredSkills.length > 3 && (
                        <span style={{ background: '#f1f5f9', color: '#64748b', padding: '4px 10px', borderRadius: '20px', fontSize: '12px' }}>
                          +{task.requiredSkills.length - 3} more
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>

      {/* Application Detail Modal */}
      <AnimatePresence>
        {selectedApplication && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
              padding: 20,
              backdropFilter: 'blur(4px)'
            }}
            onClick={closeApplicationDetails}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              style={{
                background: 'white',
                borderRadius: 20,
                maxWidth: 800,
                width: '100%',
                maxHeight: '90vh',
                overflowY: 'auto',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ padding: 40 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                  <h2 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: '#1e293b' }}>
                    {selectedApplication.task?.title || 'Task Details'}
                  </h2>
                  <motion.button
                    onClick={closeApplicationDetails}
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    style={{
                      background: '#f1f5f9',
                      border: 'none',
                      borderRadius: 12,
                      width: 40,
                      height: 40,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    <X size={20} color="#64748b" />
                  </motion.button>
                </div>
              
              <div style={{ marginBottom: '20px' }}>
                <span style={{
                  background: getStatusStyle(selectedApplication.status).bg,
                  color: getStatusStyle(selectedApplication.status).text,
                  padding: '8px 16px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  border: `1px solid ${getStatusStyle(selectedApplication.status).border}`
                }}>
                  Status: {selectedApplication.status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                </span>
              </div>
              
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#1e293b' }}>Task Description</h3>
                <p style={{ margin: '0', lineHeight: '1.6', color: '#334155' }}>
                  {selectedApplication.task?.description || 'No description available.'}
                </p>
              </div>
              
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#1e293b' }}>Faculty Information</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
                    👨‍🏫
                  </div>
                  <div>
                    <div style={{ fontWeight: '600', color: '#1e293b' }}>{selectedApplication.task?.faculty?.name || 'Unknown Faculty'}</div>
                    <div style={{ color: '#64748b', fontSize: '14px' }}>{selectedApplication.task?.faculty?.department || 'Department not specified'}</div>
                  </div>
                </div>
              </div>
              
              {selectedApplication.note && (
                <div style={{ marginBottom: '20px' }}>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#1e293b' }}>Your Application Note</h3>
                  <p style={{ margin: '0', lineHeight: '1.6', color: '#334155' }}>
                    {selectedApplication.note}
                  </p>
                </div>
              )}
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', marginBottom: '20px' }}>
                <div>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', color: '#1e293b' }}>Applied Date</h3>
                  <p style={{ margin: '0', color: '#334155' }}>
                    {new Date(selectedApplication.createdAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', color: '#1e293b' }}>Last Updated</h3>
                  <p style={{ margin: '0', color: '#334155' }}>
                    {new Date(selectedApplication.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>
              
              {/* Work Details */}
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#1e293b' }}>Work Details</h3>
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
                  <p style={{ margin: '0', color: '#334155', lineHeight: '1.6' }}>
                    {selectedApplication.task?.description || 'Task description not available.'}
                  </p>
                </div>
              </div>
              
              {/* Status Updates Timeline */}
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#1e293b' }}>Status Updates</h3>
                <div style={{ borderLeft: '3px solid #e2e8f0', paddingLeft: '20px' }}>
                  <div style={{ marginBottom: '15px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#94a3b8' }}></div>
                      <div>
                        <div style={{ fontWeight: '600', color: '#1e293b' }}>Application Submitted</div>
                        <div style={{ fontSize: '14px', color: '#64748b' }}>
                          {new Date(selectedApplication.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                  {selectedApplication.status !== 'applied' && (
                    <div style={{ marginBottom: '15px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: getStatusStyle(selectedApplication.status).text }}></div>
                        <div>
                          <div style={{ fontWeight: '600', color: '#1e293b' }}>
                            Status Changed to {selectedApplication.status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                          </div>
                          <div style={{ fontSize: '14px', color: '#64748b' }}>
                            {new Date(selectedApplication.updatedAt).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Rewards Information (if completed) */}
              {selectedApplication.status === 'completed' && (
                <div style={{ 
                  background: '#f0fdf4', 
                  border: '1px solid #bbf7d0', 
                  borderRadius: '8px', 
                  padding: '16px',
                  marginBottom: '20px'
                }}>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#16a34a' }}>🎉 Completed Task Rewards</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '10px' }}>
                    <div style={{ flex: 1, minWidth: '200px' }}>
                      <div style={{ fontWeight: '600', color: '#1e293b', marginBottom: '5px' }}>Points Earned:</div>
                      <div style={{ color: '#16a34a', fontSize: '16px' }}>{selectedApplication.task?.rewardPoints || 0} pts</div>
                    </div>
                    <div style={{ flex: 1, minWidth: '200px' }}>
                      <div style={{ fontWeight: '600', color: '#1e293b', marginBottom: '5px' }}>Badges & Certificates:</div>
                      <div style={{ color: '#64748b' }}>
                        <div style={{ marginBottom: '8px' }}>
                          <div style={{ fontWeight: '500', color: '#1e293b', marginBottom: '4px' }}>Badges:</div>
                          <div>
                            {selectedApplication.task?.rewardPoints > 0 ? 
                              <span style={{ display: 'inline-block', marginRight: '8px', background: '#ede9fe', color: '#7c3aed', padding: '4px 10px', borderRadius: '20px', fontSize: '12px' }}>
                                Completed Task
                              </span>
                              : 
                              'No badges awarded yet'
                            }
                          </div>
                        </div>
                        <div>
                          <div style={{ fontWeight: '500', color: '#1e293b', marginBottom: '4px' }}>Certificates:</div>
                          <div>
                            {applicationFeedback[selectedApplication._id] && applicationFeedback[selectedApplication._id].certificate ? 
                              <span style={{ display: 'inline-block', marginRight: '8px', background: '#f0f9ff', color: '#0ea5e9', padding: '4px 10px', borderRadius: '20px', fontSize: '12px' }}>
                                {applicationFeedback[selectedApplication._id].certificate.title || 'Completion Certificate'}
                              </span>
                              : 
                              'No certificates earned yet'
                            }
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Faculty Feedback (if available) */}
              {selectedApplication.status === 'completed' && (
                <div style={{ 
                  background: '#fef7e6', 
                  border: '1px solid #fde68a', 
                  borderRadius: '8px', 
                  padding: '16px',
                  marginBottom: '20px'
                }}>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#d97706' }}>💬 Faculty Feedback</h3>
                  {feedbackLoading[selectedApplication._id] ? (
                    <div style={{ textAlign: 'center', padding: '20px' }}>
                      <div>Loading feedback...</div>
                    </div>
                  ) : applicationFeedback[selectedApplication._id] ? (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#fde68a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
                        👨‍🏫
                      </div>
                      <div>
                        <div style={{ fontWeight: '600', color: '#1e293b', marginBottom: '5px' }}>
                          {applicationFeedback[selectedApplication._id].faculty?.name || 'Faculty'}
                        </div>
                        <div style={{ color: '#334155', lineHeight: '1.6' }}>
                          "{applicationFeedback[selectedApplication._id].comments || 'No comments provided.'}"
                        </div>
                        <div style={{ fontSize: '14px', color: '#64748b', marginTop: '8px' }}>
                          Rating: {'★'.repeat(applicationFeedback[selectedApplication._id].rating || 0)}{'☆'.repeat(5 - (applicationFeedback[selectedApplication._id].rating || 0))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ color: '#64748b', fontStyle: 'italic', textAlign: 'center', padding: '16px' }}>
                      No feedback provided yet for this completed task.
                    </div>
                  )}
                </div>
              )}
              
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  onClick={closeApplicationDetails}
                  style={{
                    padding: '10px 20px',
                    border: '1px solid #e2e8f0',
                    background: 'white',
                    borderRadius: '6px',
                    color: '#64748b',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  Close
                </button>
              </div>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </StudentLayout>
  );
}