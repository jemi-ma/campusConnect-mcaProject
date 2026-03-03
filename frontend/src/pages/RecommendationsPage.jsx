import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';

function computeMatchedSkills(studentSkills, requiredSkills) {
  const names = (studentSkills || []).map((s) => s.name?.toLowerCase().trim());
  return (requiredSkills || [])
    .map((s) => s.toLowerCase().trim())
    .filter((s) => names.includes(s));
}

export default function RecommendationsPage({ apiBase }) {
  const { token, user } = useAuth();
  const [aiRec, setAiRec] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [filterMinMatch, setFilterMinMatch] = useState(0);
  const [onlyWithSkills, setOnlyWithSkills] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [aiRes, taskRes, meRes] = await Promise.all([
          axios.get(`${apiBase}/ai/recommendations`, { headers }),
          axios.get(`${apiBase}/tasks?match=true&scores=true`, { headers }),
          axios.get(`${apiBase}/users/me`, { headers }),
        ]);
        const studentSkills = meRes.data.skills || [];
        const taskData = taskRes.data.data || taskRes.data || [];
        const enrichedTasks = taskData.map((t) => {
          const matchedSkills = computeMatchedSkills(
            studentSkills,
            t.requiredSkills,
          );
          return { ...t, matchedSkills };
        });
        setAiRec(aiRes.data);
        setTasks(enrichedTasks);
      } catch (err) {
        console.error('Recommendations error:', err);
        setError('Could not load recommendations');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [apiBase, token]);

  const visibleTasks = useMemo(
    () =>
      tasks.filter((t) => {
        if (filterMinMatch && (t.matchPercentage || 0) < filterMinMatch) {
          return false;
        }
        if (onlyWithSkills && (!t.matchedSkills || t.matchedSkills.length === 0)) {
          return false;
        }
        return true;
      }),
    [tasks, filterMinMatch, onlyWithSkills],
  );

  return (
    <div className="grid" style={{ gap: 24 }}>
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="campus-hero"
      >
        <div className="campus-hero-content">
          <h1 style={{ margin: '0 0 8px 0', fontSize: 32 }}>
            🔍 Recommended for You
          </h1>
          <p style={{ margin: 0, fontSize: 16, opacity: 0.9 }}>
            Smart suggestions based on your skills, interests, and progress.
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="card"
      >
        {error && (
          <div
            style={{
              background: '#fee2e2',
              color: '#991b1b',
              padding: 12,
              borderRadius: 8,
              marginBottom: 16,
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            {error}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>Loading...</div>
        ) : (
          <>
            {aiRec && (
              <div
                className="grid"
                style={{
                  gap: 16,
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  marginBottom: 24,
                }}
              >
                <div className="card soft">
                  <h3 style={{ margin: '0 0 8px 0' }}>🎯 Next Level</h3>
                  <p style={{ fontSize: 13, color: '#64748b' }}>
                    Points to next badge and how many tasks it may take.
                  </p>
                  {aiRec.nextBadges && (
                    <div style={{ marginTop: 8 }}>
                      <div style={{ fontSize: 24, fontWeight: 700 }}>
                        {aiRec.nextBadges.currentPoints} pts
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: '#64748b',
                          marginBottom: 6,
                        }}
                      >
                        {aiRec.nextBadges.pointsNeeded} pts to next milestone
                      </div>
                      <div
                        style={{
                          width: '100%',
                          height: 6,
                          borderRadius: 999,
                          background: '#e5e7eb',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${Math.min(
                              100,
                              (aiRec.nextBadges.currentPoints /
                                (aiRec.nextBadges.nextThreshold || 1)) *
                                100,
                            ).toFixed(0)}%`,
                            background:
                              'linear-gradient(90deg,#3b82f6,#22c55e)',
                          }}
                        />
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: '#64748b',
                          marginTop: 4,
                        }}
                      >
                        ~{aiRec.nextBadges.estimatedTasksNeeded} tasks at 10
                        pts each
                      </div>
                    </div>
                  )}
                </div>

                {aiRec.skillGaps && aiRec.skillGaps.length > 0 && (
                  <div className="card soft">
                    <h3 style={{ margin: '0 0 8px 0' }}>🧩 Skill Gaps</h3>
                    <p style={{ fontSize: 13, color: '#64748b' }}>
                      Areas to focus on based on your interests.
                    </p>
                    <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {aiRec.skillGaps.map((g) => (
                        <span key={g} className="pill" style={{ fontSize: 12 }}>
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {aiRec.optimalPath && (
                  <div className="card soft">
                    <h3 style={{ margin: '0 0 8px 0' }}>🗺️ Suggested Path</h3>
                    <p style={{ fontSize: 13, color: '#64748b' }}>
                      Recommended next skills to build.
                    </p>
                    <div style={{ marginTop: 8 }}>
                      {aiRec.optimalPath.map((step) => (
                        <div
                          key={step.skill}
                          style={{
                            marginBottom: 6,
                            fontSize: 13,
                            color: '#475569',
                          }}
                        >
                          <strong>{step.skill}</strong> – {step.action}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div
              style={{
                marginBottom: 16,
                display: 'flex',
                gap: 8,
                flexWrap: 'wrap',
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>
                Filters:
              </span>
              <select
                value={filterMinMatch}
                onChange={(e) =>
                  setFilterMinMatch(parseInt(e.target.value, 10) || 0)
                }
                style={{
                  padding: 8,
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: 13,
                }}
              >
                <option value="0">All matches</option>
                <option value="50">50%+</option>
                <option value="75">75%+</option>
                <option value="90">90%+</option>
              </select>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 13,
                  color: '#64748b',
                }}
              >
                <input
                  type="checkbox"
                  checked={onlyWithSkills}
                  onChange={(e) => setOnlyWithSkills(e.target.checked)}
                />
                Show only tasks where your skills match
              </label>
            </div>

            <div
              className="grid"
              style={{
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: 16,
              }}
            >
              {visibleTasks.length > 0 ? (
                visibleTasks.map((t) => (
                  <motion.div
                    key={t._id}
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="card"
                    style={{ display: 'flex', flexDirection: 'column' }}
                  >
                    <div style={{ marginBottom: 12 }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: 8,
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <h3
                            style={{
                              margin: '0 0 4px 0',
                              fontSize: 16,
                              fontWeight: 700,
                            }}
                          >
                            {t.title}
                          </h3>
                          <div
                            style={{
                              color: '#64748b',
                              fontSize: 13,
                            }}
                          >
                            👨‍🏫 {t.faculty?.name}
                          </div>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 4,
                            alignItems: 'flex-end',
                          }}
                        >
                          <span
                            className="pill"
                            style={{ whiteSpace: 'nowrap' }}
                          >
                            +{t.rewardPoints} pts
                          </span>
                          {typeof t.matchPercentage === 'number' && (
                            <span
                              className="pill"
                              style={{
                                background:
                                  t.matchPercentage >= 75
                                    ? '#dcfce7'
                                    : t.matchPercentage >= 50
                                    ? '#fef08a'
                                    : '#fee2e2',
                                color:
                                  t.matchPercentage >= 75
                                    ? '#166534'
                                    : t.matchPercentage >= 50
                                    ? '#78350f'
                                    : '#991b1b',
                                fontSize: 12,
                                whiteSpace: 'nowrap',
                              }}
                            >
                              📊 {t.matchPercentage}% match
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <p
                      style={{
                        color: '#475569',
                        fontSize: 14,
                        margin: '0 0 12px 0',
                        lineHeight: 1.5,
                      }}
                    >
                      {t.description}
                    </p>

                    {t.requiredSkills && t.requiredSkills.length > 0 && (
                      <div style={{ marginBottom: 10 }}>
                        <div
                          style={{
                            fontSize: 12,
                            color: '#64748b',
                            fontWeight: 600,
                            marginBottom: 4,
                          }}
                        >
                          Required skills
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            gap: 6,
                            flexWrap: 'wrap',
                          }}
                        >
                          {t.requiredSkills.map((s) => (
                            <span
                              key={s}
                              className="pill"
                              style={{ fontSize: 12 }}
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {t.matchedSkills && t.matchedSkills.length > 0 && (
                      <div
                        style={{
                          marginTop: 4,
                          paddingTop: 8,
                          borderTop: '1px dashed #e2e8f0',
                        }}
                      >
                        <div
                          style={{
                            fontSize: 12,
                            color: '#16a34a',
                            marginBottom: 4,
                            fontWeight: 600,
                          }}
                        >
                          ✅ Matched on:{' '}
                          {t.matchedSkills.map((s) => s).join(', ')}
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))
              ) : (
                <div
                  style={{
                    gridColumn: '1/-1',
                    textAlign: 'center',
                    padding: 40,
                  }}
                >
                  <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
                  <h3>No matching tasks found</h3>
                  <p style={{ color: '#64748b' }}>
                    Try lowering the match percentage or updating your skill
                    profile.
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}






