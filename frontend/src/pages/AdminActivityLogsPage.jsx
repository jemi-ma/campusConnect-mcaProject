import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';

export default function AdminActivityLogsPage({ apiBase }) {
  const { token } = useAuth();
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState({ actionType: '', page: 1, limit: 20 });
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(false);

  const headers = { Authorization: `Bearer ${token}` };

  const loadLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter.actionType) params.append('actionType', filter.actionType);
      params.append('page', filter.page);
      params.append('limit', filter.limit);
      
      const res = await axios.get(`${apiBase}/admin/activity-logs?${params.toString()}`, { headers });
      setLogs(res.data.data);
      setPagination({ 
        total: res.data.total, 
        page: res.data.page, 
        totalPages: res.data.totalPages 
      });
    } catch (err) {
      console.error('Failed to load activity logs', err);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadLogs();
  }, [filter]);

  const actionTypes = [
    { value: '', label: 'All Actions' },
    { value: 'account_created', label: 'Account Created' },
    { value: 'login', label: 'Login' },
    { value: 'task_created', label: 'Task Created' },
    { value: 'task_applied', label: 'Task Applied' },
    { value: 'task_completed', label: 'Task Completed' },
    { value: 'task_updated', label: 'Task Updated' },
    { value: 'feedback_given', label: 'Feedback Given' },
    { value: 'points_earned', label: 'Points Earned' }
  ];

  const getActionIcon = (actionType) => {
    const icons = {
      account_created: '👤',
      login: '🔐',
      task_created: '📝',
      task_applied: '✋',
      task_completed: '✅',
      task_updated: '📝',
      feedback_given: '💬',
      points_earned: '⭐',
      logout: '🚪'
    };
    return icons[actionType] || '📌';
  };

  return (
    <div className="grid" style={{ gap: 24 }}>
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="campus-hero">
        <div className="campus-hero-content">
          <h1 style={{ margin: '0 0 8px 0', fontSize: 32 }}>📜 Activity Logs</h1>
          <p style={{ margin: 0, fontSize: 16, opacity: 0.9 }}>Monitor all user activities across the platform</p>
        </div>
      </motion.div>

      <motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card">
        <div style={{ marginBottom: 20, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <label style={{ fontWeight: 600, fontSize: 14, color: '#64748b' }}>Filter by Action:</label>
          <select
            value={filter.actionType}
            onChange={(e) => setFilter({ ...filter, actionType: e.target.value, page: 1 })}
            style={{
              padding: '8px 12px',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              fontSize: 14,
              background: '#fff',
              cursor: 'pointer'
            }}
          >
            {actionTypes.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>

          <div style={{ marginLeft: 'auto', fontSize: 14, color: '#64748b' }}>
            Total: <strong>{pagination.total}</strong> logs
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>Loading activity logs...</div>
        ) : (
          <>
            <div style={{ display: 'grid', gap: 10 }}>
              {logs.map((log) => (
                <motion.div
                  key={log._id}
                  initial={{ y: 8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  style={{
                    background: '#f8fafc',
                    borderRadius: 8,
                    padding: 16,
                    borderLeft: '4px solid #3b82f6',
                    display: 'flex',
                    gap: 12,
                    alignItems: 'start'
                  }}
                >
                  <div style={{ fontSize: 24 }}>{getActionIcon(log.actionType)}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: 4 }}>
                      {log.action}
                    </div>
                    <div style={{ fontSize: 13, color: '#64748b', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                      <span>
                        <strong>{log.user?.name || 'Unknown'}</strong>
                        <span className="role-badge" style={{ 
                          marginLeft: 6, 
                          fontSize: 11, 
                          padding: '2px 6px',
                          background: log.user?.role === 'admin' ? '#dc2626' : log.user?.role === 'faculty' ? '#8b5cf6' : '#3b82f6'
                        }}>
                          {log.user?.role || 'N/A'}
                        </span>
                      </span>
                      <span>•</span>
                      <span>{log.user?.email || 'N/A'}</span>
                      <span>•</span>
                      <span>{new Date(log.createdAt).toLocaleString()}</span>
                    </div>
                    {log.details && (
                      <div style={{ 
                        marginTop: 8, 
                        fontSize: 12, 
                        color: '#475569', 
                        background: '#e2e8f0', 
                        padding: '6px 10px', 
                        borderRadius: 4 
                      }}>
                        {log.details}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {logs.length === 0 && (
              <div style={{ textAlign: 'center', padding: 40 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📜</div>
                <p style={{ color: '#64748b' }}>No activity logs found</p>
              </div>
            )}

            {pagination.totalPages > 1 && (
              <div style={{ 
                marginTop: 24, 
                display: 'flex', 
                gap: 8, 
                justifyContent: 'center', 
                alignItems: 'center' 
              }}>
                <button
                  onClick={() => setFilter({ ...filter, page: Math.max(1, filter.page - 1) })}
                  disabled={filter.page === 1}
                  className="btn"
                  style={{
                    background: filter.page === 1 ? '#e2e8f0' : '#3b82f6',
                    color: filter.page === 1 ? '#94a3b8' : '#fff',
                    cursor: filter.page === 1 ? 'not-allowed' : 'pointer'
                  }}
                >
                  ← Previous
                </button>
                
                <span style={{ fontSize: 14, color: '#64748b', padding: '0 12px' }}>
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                
                <button
                  onClick={() => setFilter({ ...filter, page: Math.min(pagination.totalPages, filter.page + 1) })}
                  disabled={filter.page === pagination.totalPages}
                  className="btn"
                  style={{
                    background: filter.page === pagination.totalPages ? '#e2e8f0' : '#3b82f6',
                    color: filter.page === pagination.totalPages ? '#94a3b8' : '#fff',
                    cursor: filter.page === pagination.totalPages ? 'not-allowed' : 'pointer'
                  }}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}
