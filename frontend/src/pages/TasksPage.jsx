import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';

export default function TasksPage({ apiBase }) {
  const { token, user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [message, setMessage] = useState('');
  const [showMatched, setShowMatched] = useState(true);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const url = user?.role === 'student' && showMatched 
      ? `${apiBase}/tasks?match=true&scores=true`
      : `${apiBase}/tasks`;
    axios.get(url, { headers })
      .then((res) => {
        const taskData = res.data.data || res.data || [];
        setTasks(taskData);
      })
      .catch((err) => {
        console.error('Tasks error:', err);
      });
  }, [apiBase, token, user, showMatched]);

  const apply = async (taskId) => {
    setMessage('');
    try {
      await axios.post(`${apiBase}/applications/${taskId}/apply`, {}, { headers });
      setMessage('Applied successfully');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not apply');
    }
  };

  return (
    <div className="grid" style={{ gap: 24 }}>
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="campus-hero">
        <div className="campus-hero-content">
          <h1 style={{ margin: '0 0 8px 0', fontSize: 32 }}>📚 Browse Tasks</h1>
          <p style={{ margin: 0, fontSize: 16, opacity: 0.9 }}>
            {user.role === 'student' ? 'Find and apply to campus projects' : 'Manage and review student applications'}
          </p>
        </div>
      </motion.div>

      <motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card">
        {message && (
          <div style={{ 
            background: '#dcfce7', 
            color: '#166534', 
            padding: 12, 
            borderRadius: 8, 
            marginBottom: 16,
            fontSize: 14,
            fontWeight: 500
          }}>
            ✓ {message}
          </div>
        )}

        {user?.role === 'student' && (
          <div style={{ marginBottom: 16, display: 'flex', gap: 8 }}>
            <button 
              className={`btn ${showMatched ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setShowMatched(true)}
            >
              {showMatched ? '✓' : ''} Recommended for Me
            </button>
            <button 
              className={`btn ${!showMatched ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setShowMatched(false)}
            >
              {!showMatched ? '✓' : ''} All Tasks
            </button>
          </div>
        )}
        
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
          {tasks.length > 0 ? (
            tasks.map((t) => (
              <motion.div 
                key={t._id} 
                initial={{ y: 10, opacity: 0 }} 
                animate={{ y: 0, opacity: 1 }} 
                className="card"
                style={{ display: 'flex', flexDirection: 'column' }}
              >
                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ margin: '0 0 4px 0', fontSize: 16, fontWeight: 700 }}>{t.title}</h3>
                      <div style={{ color: '#64748b', fontSize: 13 }}>👨‍🏫 {t.faculty?.name}</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}>
                      <span className="pill" style={{ whiteSpace: 'nowrap' }}>+{t.rewardPoints} pts</span>
                      {t.matchPercentage !== undefined && (
                        <span className="pill" style={{ background: t.matchPercentage >= 75 ? '#dcfce7' : t.matchPercentage >= 50 ? '#fef08a' : '#fee2e2', color: t.matchPercentage >= 75 ? '#166534' : t.matchPercentage >= 50 ? '#78350f' : '#991b1b', whiteSpace: 'nowrap', fontSize: 12 }}>
                          📊 {t.matchPercentage}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <p style={{ color: '#475569', fontSize: 14, margin: '0 0 12px 0', lineHeight: 1.5 }}>
                  {t.description}
                </p>

                {t.requiredSkills && t.requiredSkills.length > 0 && (
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600, marginBottom: 6 }}>Required Skills:</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {t.requiredSkills.map((s) => (
                        <span className="pill" key={s} style={{ fontSize: 12 }}>{s}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid #e2e8f0' }}>
                  {user.role === 'student' && (
                    <button 
                      className="btn btn-primary" 
                      style={{ width: '100%' }} 
                      onClick={() => apply(t._id)}
                    >
                      ✨ Apply for Task
                    </button>
                  )}
                  {user.role === 'faculty' && (
                    <button 
                      className="btn btn-primary" 
                      style={{ width: '100%' }}
                    >
                      📋 View Applications
                    </button>
                  )}
                  {user.role === 'admin' && (
                    <button 
                      className="btn btn-primary" 
                      style={{ width: '100%' }}
                    >
                      🔍 Review
                    </button>
                  )}
                </div>
              </motion.div>
            ))
          ) : (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 40 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
              <h3>No tasks available yet</h3>
              <p style={{ color: '#64748b' }}>Check back soon for new opportunities!</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

