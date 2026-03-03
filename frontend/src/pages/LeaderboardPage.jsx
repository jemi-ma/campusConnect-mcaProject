import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../App.jsx';
import { motion } from 'framer-motion';

export default function LeaderboardPage({ apiBase }) {
  const { token } = useAuth();
  const [leaderboard, setLeaderboard] = useState([]);
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${apiBase}/contributions/leaderboard?limit=20`, { headers }).then((res) => setLeaderboard(res.data)).catch(() => {});
  }, [apiBase, token]);

  return (
    <div className="grid" style={{ gap: 24 }}>
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="campus-hero">
        <div className="campus-hero-content">
          <h1 style={{ margin: '0 0 8px 0', fontSize: 32 }}>🏆 Top Contributors</h1>
          <p style={{ margin: 0, fontSize: 16, opacity: 0.9 }}>Celebrating the most active students on campus</p>
        </div>
      </motion.div>

      <motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card">
        {leaderboard.length > 0 ? (
          <div className="grid" style={{ gap: 12 }}>
            {leaderboard.map((user, index) => (
              <motion.div 
                key={user._id} 
                initial={{ y: 8, opacity: 0 }} 
                animate={{ y: 0, opacity: 1 }} 
                transition={{ delay: index * 0.05 }}
                className="card" 
                style={{ 
                  padding: 16, 
                  display: 'flex', 
                  alignItems: 'center',
                  gap: 16,
                  background: index < 3 ? (index === 0 ? '#fef3c7' : index === 1 ? '#f3f4f6' : '#fcd34d') : undefined
                }}
              >
                <div style={{ 
                  fontSize: 28,
                  fontWeight: 700,
                  minWidth: 40,
                  textAlign: 'center'
                }}>
                  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}`}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>{user.name}</div>
                  <div style={{ fontSize: 13, color: '#64748b' }}>{user.email}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#f59e0b' }}>⭐ {user.points}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>Points</div>
                </div>
                {user.badges && user.badges.length > 0 && (
                  <div style={{ display: 'flex', gap: 4 }}>
                    {user.badges.slice(0, 3).map((b, i) => (
                      <div key={i} title={b.badge?.name} style={{ fontSize: 16 }}>🏅</div>
                    ))}
                    {user.badges.length > 3 && <span style={{ fontSize: 12, color: '#64748b' }}>+{user.badges.length - 3}</span>}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
            <h3>No contributors yet</h3>
            <p style={{ color: '#64748b' }}>Start completing tasks to appear on the leaderboard!</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
