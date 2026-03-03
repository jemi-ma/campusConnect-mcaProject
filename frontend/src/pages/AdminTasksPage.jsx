import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';

export default function AdminTasksPage({ apiBase }) {
  const { token } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const headers = { Authorization: `Bearer ${token}` };

  const loadTasks = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${apiBase}/tasks/all`, { headers });
      setTasks(res.data);
    } catch (err) {
      setMessage('Failed to load tasks');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadTasks();
  }, [apiBase, token]);

  const deleteTask = async (taskId) => {
    if (confirm('Are you sure you want to delete this task? This action cannot be undone.')) {
      try {
        await axios.delete(`${apiBase}/tasks/${taskId}`, { headers });
        setMessage('Task deleted successfully');
        loadTasks();
      } catch (err) {
        setMessage('Failed to delete task');
      }
    }
  };

  const filteredTasks = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);

  return (
    <div className="grid" style={{ gap: 24 }}>
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="campus-hero">
        <div className="campus-hero-content">
          <h1 style={{ margin: '0 0 8px 0', fontSize: 32 }}>📋 All Campus Tasks</h1>
          <p style={{ margin: 0, fontSize: 16, opacity: 0.9 }}>Monitor and manage all tasks across campus</p>
        </div>
      </motion.div>

      <motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card">
        {message && (
          <div style={{
            background: message.includes('Failed') ? '#fee2e2' : '#dcfce7',
            color: message.includes('Failed') ? '#7f1d1d' : '#166534',
            padding: 12,
            borderRadius: 8,
            marginBottom: 16,
            fontSize: 14,
            fontWeight: 500
          }}>
            {message.includes('Failed') ? '✕' : '✓'} {message}
          </div>
        )}

        <div style={{ marginBottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            onClick={() => setFilter('all')}
            className="btn"
            style={{
              background: filter === 'all' ? '#dc2626' : '#e2e8f0',
              color: filter === 'all' ? '#fff' : '#0f172a',
              fontWeight: 600
            }}
          >
            All Tasks ({tasks.length})
          </button>
          <button
            onClick={() => setFilter('open')}
            className="btn"
            style={{
              background: filter === 'open' ? '#16a34a' : '#e2e8f0',
              color: filter === 'open' ? '#fff' : '#0f172a',
              fontWeight: 600
            }}
          >
            Open ({tasks.filter(t => t.status === 'open').length})
          </button>
          <button
            onClick={() => setFilter('in_progress')}
            className="btn"
            style={{
              background: filter === 'in_progress' ? '#f59e0b' : '#e2e8f0',
              color: filter === 'in_progress' ? '#fff' : '#0f172a',
              fontWeight: 600
            }}
          >
            In Progress ({tasks.filter(t => t.status === 'in_progress').length})
          </button>
          <button
            onClick={() => setFilter('completed')}
            className="btn"
            style={{
              background: filter === 'completed' ? '#3b82f6' : '#e2e8f0',
              color: filter === 'completed' ? '#fff' : '#0f172a',
              fontWeight: 600
            }}
          >
            Completed ({tasks.filter(t => t.status === 'completed').length})
          </button>
          <button
            onClick={() => setFilter('archived')}
            className="btn"
            style={{
              background: filter === 'archived' ? '#64748b' : '#e2e8f0',
              color: filter === 'archived' ? '#fff' : '#0f172a',
              fontWeight: 600
            }}
          >
            Archived ({tasks.filter(t => t.status === 'archived').length})
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>Loading tasks...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: 14
            }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                  <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Title</th>
                  <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Faculty</th>
                  <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Difficulty</th>
                  <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Points</th>
                  <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Deadline</th>
                  <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Status</th>
                  <th style={{ textAlign: 'center', padding: 12, fontWeight: 700 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task) => (
                  <tr key={task._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: 12, fontWeight: 600, maxWidth: 300 }}>
                      <div>{task.title}</div>
                      {task.tags && task.tags.length > 0 && (
                        <div style={{ marginTop: 4, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {task.tags.slice(0, 3).map(tag => (
                            <span key={tag} style={{ 
                              fontSize: 11, 
                              background: '#f1f5f9', 
                              padding: '2px 6px', 
                              borderRadius: 4,
                              color: '#475569'
                            }}>
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: 12, color: '#64748b' }}>
                      <div>{task.faculty?.name || 'N/A'}</div>
                      <div style={{ fontSize: 12, color: '#94a3b8' }}>{task.faculty?.department || '-'}</div>
                    </td>
                    <td style={{ padding: 12 }}>
                      <span style={{
                        background: task.difficulty === 'easy' ? '#dcfce7' : task.difficulty === 'hard' ? '#fee2e2' : '#fef3c7',
                        color: task.difficulty === 'easy' ? '#166534' : task.difficulty === 'hard' ? '#7f1d1d' : '#92400e',
                        padding: '4px 8px',
                        borderRadius: 4,
                        fontSize: 12,
                        fontWeight: 600,
                        textTransform: 'capitalize'
                      }}>
                        {task.difficulty}
                      </span>
                    </td>
                    <td style={{ padding: 12, color: '#64748b', fontWeight: 600 }}>{task.rewardPoints}</td>
                    <td style={{ padding: 12, color: '#64748b', fontSize: 12 }}>
                      {new Date(task.deadline).toLocaleDateString()}
                    </td>
                    <td style={{ padding: 12 }}>
                      <span style={{
                        background: task.status === 'open' ? '#dcfce7' : task.status === 'completed' ? '#dbeafe' : task.status === 'archived' ? '#f1f5f9' : '#fef3c7',
                        color: task.status === 'open' ? '#166534' : task.status === 'completed' ? '#1e40af' : task.status === 'archived' ? '#475569' : '#92400e',
                        padding: '4px 8px',
                        borderRadius: 4,
                        fontSize: 12,
                        fontWeight: 600,
                        textTransform: 'capitalize'
                      }}>
                        {task.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td style={{ padding: 12, textAlign: 'center' }}>
                      <button
                        onClick={() => deleteTask(task._id)}
                        className="btn btn-secondary"
                        style={{ fontSize: 12, padding: '6px 10px' }}
                      >
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filteredTasks.length === 0 && (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
            <p style={{ color: '#64748b' }}>No tasks found</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
