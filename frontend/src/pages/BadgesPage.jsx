import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';
import StudentLayout from '../components/StudentLayout';
import { Award, Trophy, Sparkles } from 'lucide-react';

export default function BadgesPage({ apiBase }) {
  const { token } = useAuth();
  const [badges, setBadges] = useState([]);
  const [allBadges, setAllBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` };
    
    const loadBadges = async () => {
      try {
        const userRes = await axios.get(`${apiBase}/users/me`, { headers });
        const userBadges = userRes.data.badges || [];
        
        const badgeDetailsPromises = userBadges.map(async (userBadge) => {
          const badgeRes = await axios.get(`${apiBase}/contributions/badges`, { headers });
          return badgeRes.data.find(badge => badge._id === userBadge.badge);
        });
        
        const badgeDetails = await Promise.all(badgeDetailsPromises);
        const validBadges = badgeDetails.filter(Boolean);
        
        setBadges(validBadges);
        
        const allBadgesRes = await axios.get(`${apiBase}/contributions/badges`, { headers });
        setAllBadges(allBadgesRes.data);
      } catch (err) {
        console.error('Error loading badges:', err);
      } finally {
        setLoading(false);
      }
    };

    loadBadges();
  }, [token, apiBase]);

  if (loading) {
    return (
      <StudentLayout title="My Badges" subtitle="Loading your achievements...">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          >
            <Award size={48} color="white" />
          </motion.div>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout title="My Badges" subtitle="Your earned achievements and recognitions">
      {/* Earned Badges Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          borderRadius: 20,
          padding: 40,
          marginBottom: 30,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 30 }}>
          <Trophy size={28} color="#f59e0b" />
          <h2 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: '#1e293b' }}>
            Earned Badges ({badges.length})
          </h2>
        </div>
        
        {badges.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 24 }}>
            {badges.map((badge, index) => (
              <motion.div
                key={badge._id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                style={{
                  background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                  padding: 24,
                  borderRadius: 16,
                  textAlign: 'center',
                  border: '2px solid #fbbf24',
                  boxShadow: '0 4px 12px rgba(245, 158, 11, 0.2)'
                }}
              >
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                  style={{ fontSize: 56, marginBottom: 12 }}
                >
                  🏆
                </motion.div>
                <h3 style={{ margin: '0 0 8px 0', fontSize: 18, fontWeight: 700, color: '#92400e' }}>
                  {badge.name}
                </h3>
                <p style={{ margin: '0 0 12px 0', fontSize: 14, color: '#78350f', lineHeight: 1.5 }}>
                  {badge.description}
                </p>
                <div style={{
                  background: 'rgba(255, 255, 255, 0.8)',
                  padding: '8px 16px',
                  borderRadius: 20,
                  fontSize: 12,
                  color: '#92400e',
                  fontWeight: 600,
                  display: 'inline-block'
                }}>
                  {badge.minPoints} pts earned
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'rgba(255, 255, 255, 0.8)' }}>
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ fontSize: 64, marginBottom: 16 }}
            >
              📭
            </motion.div>
            <h3 style={{ margin: '0 0 8px 0', fontSize: 24, color: 'white' }}>No badges earned yet</h3>
            <p style={{ margin: 0, fontSize: 16 }}>Complete tasks to earn your first badge!</p>
          </div>
        )}
      </motion.div>

      {/* Available Badges Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          borderRadius: 20,
          padding: 40,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 30 }}>
          <Sparkles size={28} color="#2563eb" />
          <h2 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: '#1e293b' }}>
            Available Badges ({allBadges.length})
          </h2>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
          {allBadges.map((badge, index) => {
            const isEarned = badges.some(b => b._id === badge._id);
            return (
              <motion.div
                key={badge._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.03, y: -5 }}
                style={{
                  background: isEarned 
                    ? 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)' 
                    : 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
                  border: isEarned ? '2px solid #10b981' : '2px solid #cbd5e1',
                  borderRadius: 16,
                  padding: 24,
                  boxShadow: isEarned ? '0 4px 12px rgba(16, 185, 129, 0.2)' : '0 2px 8px rgba(0, 0, 0, 0.05)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                  <div style={{ fontSize: 40 }}>🎖️</div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ margin: '0 0 4px 0', fontSize: 20, fontWeight: 700, color: '#1e293b' }}>
                      {badge.name}
                    </h3>
                    <div style={{
                      fontSize: 13,
                      color: isEarned ? '#059669' : '#475569',
                      fontWeight: 600
                    }}>
                      {isEarned ? '✅ Earned' : `Need ${badge.minPoints} pts`}
                    </div>
                  </div>
                </div>
                <p style={{ margin: '0 0 16px 0', fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>
                  {badge.description}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{
                    background: isEarned ? 'rgba(16, 185, 129, 0.1)' : 'rgba(37, 99, 235, 0.1)',
                    color: isEarned ? '#059669' : '#2563eb',
                    padding: '6px 14px',
                    borderRadius: 20,
                    fontSize: 13,
                    fontWeight: 600
                  }}>
                    {badge.minPoints} pts
                  </span>
                  {isEarned && (
                    <span style={{
                      background: '#10b981',
                      color: 'white',
                      padding: '6px 14px',
                      borderRadius: 20,
                      fontSize: 13,
                      fontWeight: 600
                    }}>
                      Earned!
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </StudentLayout>
  );
}
