import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';

export default function ManageTasksPage({ apiBase }) {
  const { token, user } = useAuth();
  const headers = { Authorization: `Bearer ${token}` };
  const [tasks, setTasks] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', deadline: '', rewardPoints: 10, requiredSkills: '' });
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('my-tasks');
  const [feedbackModal, setFeedbackModal] = useState(null);
  const [feedbackForm, setFeedbackForm] = useState({ rating: 5, comments: '' });

  const load = async () => {
    try {
      const res = await axios.get(`${apiBase}/tasks`, { headers });
      const taskData = res.data.data || res.data || [];
      setTasks(taskData);
      const filtered = user.role === 'admin' ? taskData : taskData.filter((t) => t.faculty?._id === user.id);
      setMyTasks(filtered);
    } catch (err) {
      console.error('Load tasks error:', err);
      setMessage('Failed to load tasks');
    }
  };

  useEffect(() => { 
    load().catch(() => {}); 
  }, [apiBase, token]);

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const payload = { ...form, requiredSkills: form.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean) };
      if (editId) {
        await axios.put(`${apiBase}/tasks/${editId}`, payload, { headers });
        setMessage('Task updated successfully');
        setEditId(null);
      } else {
        await axios.post(`${apiBase}/tasks`, payload, { headers });
        setMessage('Task created successfully');
      }
      setForm({ title: '', description: '', deadline: '', rewardPoints: 10, requiredSkills: '' });
      load();
    } catch (err) {
      setMessage('Failed to save task');
    }
  };

  const editTask = (task) => {
    setForm({
      title: task.title,
      description: task.description,
      deadline: task.deadline?.substring(0, 10),
      rewardPoints: task.rewardPoints,
      requiredSkills: task.requiredSkills?.join(', ')
    });
    setEditId(task._id);
    setActiveTab('create-task');
  };

  const remove = async (id) => {
    if (confirm('Are you sure you want to delete this task?')) {
      try {
        await axios.delete(`${apiBase}/tasks/${id}`, { headers });
        setMessage('Task deleted successfully');
        load();
      } catch (err) {
        setMessage('Failed to delete task');
      }
    }
  };

  const cancelEdit = () => {
    setEditId(null);
    setForm({ title: '', description: '', deadline: '', rewardPoints: 10, requiredSkills: '' });
  };

  const submitFeedback = async (e) => {
    e.preventDefault();
    if (!feedbackModal) return;
    setMessage('');
    try {
      await axios.post(`${apiBase}/feedback`, {
        task: feedbackModal.taskId,
        student: feedbackModal.studentId,
        rating: feedbackForm.rating,
        comments: feedbackForm.comments
      }, { headers });
      setMessage('Feedback submitted successfully');
      setFeedbackModal(null);
      setFeedbackForm({ rating: 5, comments: '' });
    } catch (err) {
      setMessage('Failed to submit feedback');
    }
  };

  return (
    <div className="grid" style={{ gap: 24 }}>
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="campus-hero">
        <div className="campus-hero-content">
          <h1 style={{ margin: '0 0 8px 0', fontSize: 32 }}>📝 {user.role === 'admin' ? 'Manage All Tasks' : 'Task Management'}</h1>
          <p style={{ margin: 0, fontSize: 16, opacity: 0.9 }}>
            {user.role === 'admin' ? 'Oversee all campus tasks' : 'Create and manage your tasks'}
          </p>
        </div>
      </motion.div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', borderBottom: '2px solid #e2e8f0', paddingBottom: 16 }}>
        <button
          onClick={() => setActiveTab('my-tasks')}
          className="btn"
          style={{
            background: activeTab === 'my-tasks' ? '#8b5cf6' : '#e2e8f0',
            color: activeTab === 'my-tasks' ? '#fff' : '#0f172a',
            fontWeight: 600
          }}
        >
          📋 My Tasks ({myTasks.length})
        </button>
        <button
          onClick={() => { setActiveTab('create-task'); cancelEdit(); }}
          className="btn"
          style={{
            background: activeTab === 'create-task' ? '#2563eb' : '#e2e8f0',
            color: activeTab === 'create-task' ? '#fff' : '#0f172a',
            fontWeight: 600
          }}
        >
          ➕ {editId ? 'Edit' : 'Create'} Task
        </button>
      </div>

      {message && (
        <div style={{
          background: '#dcfce7',
          color: '#166534',
          padding: 12,
          borderRadius: 8,
          fontSize: 14,
          fontWeight: 500
        }}>
          ✓ {message}
        </div>
      )}

      {activeTab === 'create-task' ? (
        <motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card">
          <h2 style={{ marginBottom: 16 }}>{editId ? '✏️ Edit Task' : '➕ Create New Task'}</h2>
          <form onSubmit={submit} className="grid" style={{ gap: 12, maxWidth: 600 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13, color: '#64748b' }}>Task Title *</label>
              <input
                placeholder="Enter task title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: 10,
                  border: '1px solid #e2e8f0',
                  borderRadius: 8,
                  fontSize: 14,
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13, color: '#64748b' }}>Description *</label>
              <textarea
                placeholder="Describe what needs to be done"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
                rows="4"
                style={{
                  width: '100%',
                  padding: 10,
                  border: '1px solid #e2e8f0',
                  borderRadius: 8,
                  fontSize: 14,
                  fontFamily: 'inherit',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13, color: '#64748b' }}>Deadline *</label>
                <input
                  type="date"
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                  required
                  style={{
                    width: '100%',
                    padding: 10,
                    border: '1px solid #e2e8f0',
                    borderRadius: 8,
                    fontSize: 14,
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13, color: '#64748b' }}>Reward Points</label>
                <input
                  type="number"
                  value={form.rewardPoints}
                  onChange={(e) => setForm({ ...form, rewardPoints: e.target.value })}
                  style={{
                    width: '100%',
                    padding: 10,
                    border: '1px solid #e2e8f0',
                    borderRadius: 8,
                    fontSize: 14,
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13, color: '#64748b' }}>Required Skills (comma separated)</label>
              <input
                placeholder="e.g., JavaScript, React, Node.js"
                value={form.requiredSkills}
                onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
                style={{
                  width: '100%',
                  padding: 10,
                  border: '1px solid #e2e8f0',
                  borderRadius: 8,
                  fontSize: 14,
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-primary" type="submit" style={{ flex: 1 }}>
                {editId ? '💾 Update Task' : '➕ Create Task'}
              </button>
              {editId && (
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={cancelEdit}
                  style={{ flex: 1 }}
                >
                  ✕ Cancel
                </button>
              )}
            </div>
          </form>
        </motion.div>
      ) : (
        <motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card">
          <h2 style={{ marginBottom: 16 }}>📋 My Tasks</h2>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {myTasks.length > 0 ? (
              myTasks.map((t) => (
                <motion.div
                  key={t._id}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="card"
                  style={{ display: 'flex', flexDirection: 'column' }}
                >
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 8, marginBottom: 6 }}>
                      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{t.title}</h3>
                      <span className="pill" style={{ whiteSpace: 'nowrap' }}>{t.status || 'Active'}</span>
                    </div>
                    <div style={{ color: '#64748b', fontSize: 13 }}>📅 {t.deadline?.substring(0, 10)}</div>
                  </div>

                  <p style={{ color: '#475569', fontSize: 14, margin: '0 0 12px 0', flex: 1, lineHeight: 1.5 }}>
                    {t.description}
                  </p>

                  {t.requiredSkills && t.requiredSkills.length > 0 && (
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600, marginBottom: 6 }}>Skills:</div>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {t.requiredSkills.map((s) => (
                          <span className="pill" key={s} style={{ fontSize: 11 }}>{s}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 4, justifyContent: 'space-between' }}>
                    <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>
                      🎁 {t.rewardPoints} pts
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 12, paddingTop: 12, borderTop: '1px solid #e2e8f0', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => editTask(t)}
                      className="btn btn-secondary"
                      style={{ flex: 1, fontSize: 12, minWidth: 60 }}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => setFeedbackModal({ taskId: t._id, studentId: null, taskTitle: t.title })}
                      className="btn btn-secondary"
                      style={{ flex: 1, fontSize: 12, minWidth: 60 }}
                    >
                      💬 Feedback
                    </button>
                    <button
                      onClick={() => remove(t._id)}
                      className="btn btn-secondary"
                      style={{ flex: 1, fontSize: 12, background: '#fee2e2', color: '#7f1d1d', minWidth: 60 }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </motion.div>
              ))
            ) : (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 40 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
                <h3>No tasks yet</h3>
                <p style={{ color: '#64748b' }}>Create your first task to get started!</p>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {feedbackModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card" style={{ maxWidth: 500, width: '90%' }}>
            <h2 style={{ marginBottom: 16 }}>💬 Submit Feedback</h2>
            <form onSubmit={submitFeedback} className="grid" style={{ gap: 12 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13, color: '#64748b' }}>Student Email</label>
                <input
                  type="email"
                  placeholder="student@example.com"
                  onChange={(e) => setFeedbackModal({ ...feedbackModal, studentEmail: e.target.value })}
                  required
                  style={{
                    width: '100%',
                    padding: 10,
                    border: '1px solid #e2e8f0',
                    borderRadius: 8,
                    fontSize: 14,
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13, color: '#64748b' }}>Rating (1-5) *</label>
                <select
                  value={feedbackForm.rating}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, rating: parseInt(e.target.value) })}
                  required
                  style={{
                    width: '100%',
                    padding: 10,
                    border: '1px solid #e2e8f0',
                    borderRadius: 8,
                    fontSize: 14,
                    boxSizing: 'border-box'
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
                <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13, color: '#64748b' }}>Comments</label>
                <textarea
                  placeholder="Share your feedback..."
                  value={feedbackForm.comments}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, comments: e.target.value })}
                  rows="4"
                  style={{
                    width: '100%',
                    padding: 10,
                    border: '1px solid #e2e8f0',
                    borderRadius: 8,
                    fontSize: 14,
                    fontFamily: 'inherit',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary" type="submit" style={{ flex: 1 }}>
                  💾 Submit Feedback
                </button>
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={() => { setFeedbackModal(null); setFeedbackForm({ rating: 5, comments: '' }); }}
                  style={{ flex: 1 }}
                >
                  ✕ Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

