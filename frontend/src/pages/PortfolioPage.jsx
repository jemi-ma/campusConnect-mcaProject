import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../App.jsx';
import { motion } from 'framer-motion';

export default function PortfolioPage({ apiBase }) {
  const { token } = useAuth();
  const [user, setUser] = useState(null);
  const [contributions, setContributions] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userRes = await axios.get(`${apiBase}/users/me`, { headers });
        const userId = userRes.data._id;

        const [contribRes, feedbackRes, certRes, ratingRes, badgesRes] = await Promise.all([
          axios.get(`${apiBase}/contributions/me`, { headers }),
          axios.get(`${apiBase}/feedback/student/${userId}`, { headers }).catch(() => ({ data: [] })),
          axios.get(`${apiBase}/certificates/${userId}`, { headers }).catch(() => ({ data: [] })),
          axios.get(`${apiBase}/ratings/me`, { headers }).catch(() => ({ data: [] })),
          axios.get(`${apiBase}/contributions/badges`, { headers }).catch(() => ({ data: [] }))
        ]);

        setUser(userRes.data);
        setContributions(contribRes.data || []);
        setFeedbacks(feedbackRes.data || []);
        setCertificates(certRes.data || []);
        setRatings(ratingRes.data || []);
        setBadges(badgesRes.data || []);
      } catch (err) {
        console.error('Error fetching portfolio data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [apiBase, token]);

  if (loading) {
    return <div className="card"><p style={{ color: '#64748b' }}>Loading portfolio...</p></div>;
  }

  if (!user) {
    return <div className="card"><p style={{ color: '#64748b' }}>Unable to load portfolio.</p></div>;
  }

  const userBadges = user.badges || [];
  const badgeDetails = userBadges.map(b => badges.find(badge => badge._id === b.badge)).filter(Boolean);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Profile Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="card">
        <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
          {user.avatar && (
            <div style={{ width: 80, height: 80, borderRadius: '50%', overflow: 'hidden', background: '#e2e8f0' }}>
              <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}
          <div style={{ flex: 1 }}>
            <h2 style={{ margin: '0 0 8px 0' }}>{user.name}</h2>
            <p style={{ color: '#64748b', margin: '4px 0' }}>{user.email}</p>
            {user.bio && <p style={{ color: '#64748b', fontSize: 14, margin: '8px 0 0 0' }}>{user.bio}</p>}
            <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: 13, color: '#64748b' }}>
              {user.department && <span>📍 {user.department}</span>}
              {user.year && <span>📚 {user.year} Year</span>}
              {user.cgpa !== undefined && <span>📊 CGPA: {user.cgpa.toFixed(2)}</span>}
            </div>
          </div>
          {user.rating && (
            <div style={{ textAlign: 'center', padding: '12px 20px', background: '#f0f9ff', borderRadius: 8 }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#0284c7' }}>⭐ {user.rating.toFixed(1)}</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>Rating ({user.ratingCount})</div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Statistics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="card" style={{ padding: 16, textAlign: 'center' }}>
          <div style={{ fontSize: 32, fontWeight: 700, color: '#f59e0b' }}>{user.points}</div>
          <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>Total Points</div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="card" style={{ padding: 16, textAlign: 'center' }}>
          <div style={{ fontSize: 32, fontWeight: 700, color: '#8b5cf6' }}>{badgeDetails.length}</div>
          <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>Badges Earned</div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="card" style={{ padding: 16, textAlign: 'center' }}>
          <div style={{ fontSize: 32, fontWeight: 700, color: '#10b981' }}>{contributions.length}</div>
          <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>Tasks Completed</div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="card" style={{ padding: 16, textAlign: 'center' }}>
          <div style={{ fontSize: 32, fontWeight: 700, color: '#ef4444' }}>{user.currentStreak || 0}</div>
          <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>Current Streak</div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="card" style={{ padding: 16, textAlign: 'center' }}>
          <div style={{ fontSize: 32, fontWeight: 700, color: '#06b6d4' }}>{user.longestStreak || 0}</div>
          <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>Longest Streak</div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="card" style={{ padding: 16, textAlign: 'center' }}>
          <div style={{ fontSize: 32, fontWeight: 700, color: '#ec4899' }}>{certificates.length}</div>
          <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>Certificates</div>
        </motion.div>
      </div>

      {/* Skills & Interests */}
      {(user.skills?.length > 0 || user.interests?.length > 0) && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card">
          <h3 style={{ marginTop: 0 }}>Skills & Interests</h3>
          {user.skills?.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, color: '#64748b', marginBottom: 8, fontWeight: 600 }}>Skills</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {user.skills.map((skill, idx) => (
                  <span key={idx} className="pill" style={{ fontSize: 12, background: '#dbeafe', color: '#0284c7' }}>
                    {skill.name} <span style={{ fontSize: 11, opacity: 0.8 }}>({skill.level})</span>
                  </span>
                ))}
              </div>
            </div>
          )}
          {user.interests?.length > 0 && (
            <div>
              <div style={{ fontSize: 13, color: '#64748b', marginBottom: 8, fontWeight: 600 }}>Interests</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {user.interests.map((interest, idx) => (
                  <span key={idx} className="pill" style={{ fontSize: 12, background: '#fce7f3', color: '#be185d' }}>
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Badges Section */}
      {badgeDetails.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card">
          <h3 style={{ marginTop: 0 }}>🏆 Badges</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
            {badgeDetails.map((badge, idx) => (
              <div key={idx} style={{ textAlign: 'center', padding: 12, background: '#fef3c7', borderRadius: 8 }}>
                <div style={{ fontSize: 28, marginBottom: 4 }}>🎖️</div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{badge.name}</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>@ {badge.minPoints} pts</div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Certificates Section */}
      {certificates.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card">
          <h3 style={{ marginTop: 0 }}>📜 Certificates</h3>
          <div style={{ display: 'grid', gap: 12 }}>
            {certificates.map((cert, idx) => (
              <motion.div key={cert._id || idx} initial={{ x: -8, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="card" style={{ padding: 12, background: '#f0fdf4', border: '1px solid #d1fae5' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{cert.task?.title || 'Task Completion'}</div>
                    {cert.skills?.length > 0 && (
                      <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                        Skills: {cert.skills.join(', ')}
                      </div>
                    )}
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                      Issued: {new Date(cert.completionDate).toLocaleDateString()}
                    </div>
                  </div>
                  <span className="pill" style={{ fontSize: 11, background: '#d1fae5', color: '#065f46' }}>Verified</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Completed Tasks / Contributions with Feedback */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card">
        <h3 style={{ marginTop: 0 }}>✅ Completed Tasks</h3>
        {contributions.length > 0 ? (
          <div style={{ display: 'grid', gap: 10 }}>
            {contributions.map((c) => {
              // Find matching feedback for this contribution
              const feedback = feedbacks.find(f => f.task?._id === c.task?._id);
              
              return (
                <motion.div key={c._id} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card" style={{ padding: 12, background: '#f9fafb' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 8 }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{c.task?.title}</div>
                      <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>
                        Verified by <strong>{c.verifiedBy?.name || 'Faculty'}</strong>
                      </div>
                      {c.skillsUsed?.length > 0 && (
                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                          Skills: {c.skillsUsed.join(', ')}
                        </div>
                      )}
                      <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                        {new Date(c.verifiedAt || c.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <span className="pill">+{c.pointsAwarded} pts</span>
                  </div>
                  
                  {/* Show feedback if available */}
                  {feedback && (
                    <div style={{ 
                      marginTop: 12, 
                      paddingTop: 12, 
                      borderTop: '1px solid #e2e8f0',
                      background: '#fef3c7',
                      padding: 12,
                      borderRadius: 6
                    }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                        <div style={{ fontSize: 16 }}>{'⭐'.repeat(feedback.rating)}</div>
                        <div style={{ fontWeight: 600, fontSize: 13, color: '#92400e' }}>
                          {feedback.rating}/5 from {feedback.faculty?.name}
                        </div>
                      </div>
                      {feedback.comments && (
                        <div style={{ fontSize: 13, color: '#78350f', fontStyle: 'italic' }}>
                          "{feedback.comments}"
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        ) : (
          <p style={{ color: '#64748b' }}>No completed tasks yet.</p>
        )}
      </motion.div>

      {/* User Ratings / Reviews */}
      {ratings.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card">
          <h3 style={{ marginTop: 0 }}>⭐ Ratings & Reviews</h3>
          <div style={{ display: 'grid', gap: 12 }}>
            {ratings.map((rating, idx) => (
              <motion.div key={rating._id || idx} initial={{ x: -8, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="card" style={{ padding: 12, background: '#fef3c7', border: '1px solid #fcd34d' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <div style={{ fontSize: 18 }}>{'⭐'.repeat(rating.score)}</div>
                      <div style={{ fontWeight: 600 }}>{rating.score} / 5</div>
                    </div>
                    {rating.comment && (
                      <div style={{ fontSize: 13, color: '#333', marginTop: 8, fontStyle: 'italic' }}>
                        "{rating.comment}"
                      </div>
                    )}
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 8 }}>
                      By: <strong>{rating.rater?.name || 'Anonymous'}</strong>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

