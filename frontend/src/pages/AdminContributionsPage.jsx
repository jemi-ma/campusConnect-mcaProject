import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';

export default function AdminContributionsPage({ apiBase }) {
  const { token } = useAuth();
  const [contributions, setContributions] = useState([]);
  const [students, setStudents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [message, setMessage] = useState('');
  const [awardForm, setAwardForm] = useState({ studentId: '', taskId: '', pointsAwarded: 0, skillsUsed: '' });
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    loadContributions();
    loadStudents();
    loadTasks();
  }, [apiBase, token]);

  const loadStudents = async () => {
    try {
      const res = await axios.get(`${apiBase}/users/students`, { headers });
      setStudents(res.data);
    } catch (err) {
      console.error('Failed to load students');
    }
  };

  const loadTasks = async () => {
    try {
      const res = await axios.get(`${apiBase}/tasks/all`, { headers });
      setTasks(res.data);
    } catch (err) {
      console.error('Failed to load tasks');
    }
  };

  const loadContributions = async () => {
    try {
      const res = await axios.get(`${apiBase}/contributions/all`, { headers });
      setContributions(res.data);
    } catch (err) {
      setMessage('Failed to load contributions');
    }
  };

  const awardPoints = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const skillsArray = awardForm.skillsUsed.split(',').map((s) => s.trim()).filter(Boolean);
      await axios.post(`${apiBase}/contributions/award`, {
        studentId: awardForm.studentId,
        taskId: awardForm.taskId,
        pointsAwarded: parseInt(awardForm.pointsAwarded),
        skillsUsed: skillsArray
      }, { headers });
      setMessage('Points awarded successfully!');
      setAwardForm({ studentId: '', taskId: '', pointsAwarded: 0, skillsUsed: '' });
      loadContributions();
    } catch (err) {
      setMessage('Failed to award points');
    }
  };

  return (
    <div className="grid" style={{ gap: 24 }}>
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="campus-hero">
        <div className="campus-hero-content">
          <h1 style={{ margin: '0 0 8px 0', fontSize: 32 }}>✅ Contributions & Rewards</h1>
          <p style={{ margin: 0, fontSize: 16, opacity: 0.9 }}>Validate completed tasks and award points</p>
        </div>
      </motion.div>

      {message && (
        <div style={{
          background: message.includes('Failed') ? '#fee2e2' : '#dcfce7',
          color: message.includes('Failed') ? '#7f1d1d' : '#166534',
          padding: 12,
          borderRadius: 8,
          fontSize: 14,
          fontWeight: 500
        }}>
          {message.includes('Failed') ? '✕' : '✓'} {message}
        </div>
      )}

      <motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card">
        <h2 style={{ marginBottom: 16 }}>🎁 Award Points to Student</h2>
        <form onSubmit={awardPoints} className="grid" style={{ gap: 12, maxWidth: 600 }}>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13, color: '#64748b' }}>Select Student *</label>
            <select
              value={awardForm.studentId}
              onChange={(e) => setAwardForm({ ...awardForm, studentId: e.target.value })}
              required
              style={{
                width: '100%',
                padding: 10,
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                fontSize: 14,
                boxSizing: 'border-box',
                background: '#fff'
              }}
            >
              <option value="">-- Select a Student --</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.rollNumber || 'N/A'}) - {s.department} - {s.year || 'N/A'}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13, color: '#64748b' }}>Select Task *</label>
            <select
              value={awardForm.taskId}
              onChange={(e) => setAwardForm({ ...awardForm, taskId: e.target.value })}
              required
              style={{
                width: '100%',
                padding: 10,
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                fontSize: 14,
                boxSizing: 'border-box',
                background: '#fff'
              }}
            >
              <option value="">-- Select a Task --</option>
              {tasks.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.title} - By {t.faculty?.name} - {t.rewardPoints} pts
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13, color: '#64748b' }}>Points to Award *</label>
            <input
              type="number"
              value={awardForm.pointsAwarded}
              onChange={(e) => setAwardForm({ ...awardForm, pointsAwarded: e.target.value })}
              required
              min="0"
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
            <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13, color: '#64748b' }}>Skills Used (comma separated)</label>
            <input
              placeholder="e.g., JavaScript, React, Problem Solving"
              value={awardForm.skillsUsed}
              onChange={(e) => setAwardForm({ ...awardForm, skillsUsed: e.target.value })}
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
          <button className="btn btn-primary" type="submit" style={{ marginTop: 8 }}>
            🎁 Award Points
          </button>
        </form>
      </motion.div>

      <motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card">
        <h2 style={{ marginBottom: 16 }}>📋 Recent Contributions</h2>
        <div className="grid" style={{ gap: 10 }}>
          {contributions.length > 0 ? (
            contributions.map((c) => (
              <motion.div key={c._id} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card" style={{ padding: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{c.task?.title}</div>
                    <div style={{ color: '#64748b', fontSize: 13, marginBottom: 4 }}>Student: {c.student?.name} • Verified by {c.verifiedBy?.name || 'Pending'}</div>
                    {c.skillsUsed && c.skillsUsed.length > 0 && (
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {c.skillsUsed.map((skill) => (
                          <span key={skill} className="pill" style={{ fontSize: 11, padding: '2px 8px' }}>{skill}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className="pill">+{c.pointsAwarded} pts</span>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                      {new Date(c.verifiedAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <p style={{ color: '#64748b' }}>No contributions yet.</p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
