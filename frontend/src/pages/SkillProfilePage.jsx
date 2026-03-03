import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';

const levels = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export default function SkillProfilePage({ apiBase }) {
  const { token } = useAuth();
  const [skills, setSkills] = useState([]);
  const [interests, setInterests] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [newInterest, setNewInterest] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${apiBase}/users/me`, { headers });
        setSkills(res.data.skills || []);
        setInterests(res.data.interests || []);
      } catch {
        setMessage('Could not load profile');
      }
    };
    load();
  }, [apiBase, token]);

  const addSkill = () => {
    if (!newSkill.trim()) return;
    setSkills([
      ...skills,
      { name: newSkill.trim(), level: 'beginner' },
    ]);
    setNewSkill('');
  };

  const removeSkill = (name) => {
    setSkills(skills.filter((s) => s.name !== name));
  };

  const updateSkillLevel = (name, level) => {
    setSkills(
      skills.map((s) =>
        s.name === name ? { ...s, level } : s,
      ),
    );
  };

  const addInterest = () => {
    if (!newInterest.trim()) return;
    if (interests.includes(newInterest.trim())) return;
    setInterests([...interests, newInterest.trim()]);
    setNewInterest('');
  };

  const removeInterest = (i) => {
    setInterests(interests.filter((x) => x !== i));
  };

  const save = async () => {
    setSaving(true);
    setMessage('');
    try {
      await axios.put(
        `${apiBase}/users/me`,
        { skills, interests },
        { headers },
      );
      setMessage('Profile updated successfully');
    } catch {
      setMessage('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid" style={{ gap: 24 }}>
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="campus-hero"
      >
        <div className="campus-hero-content">
          <h1 style={{ margin: '0 0 8px 0', fontSize: 32 }}>
            🧠 Skill Profile
          </h1>
          <p style={{ margin: 0, fontSize: 16, opacity: 0.9 }}>
            Keep your skills and interests up to date for better recommendations.
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="card"
      >
        {message && (
          <div
            style={{
              background: message.startsWith('Failed') ? '#fee2e2' : '#dcfce7',
              color: message.startsWith('Failed') ? '#991b1b' : '#166534',
              padding: 12,
              borderRadius: 8,
              marginBottom: 16,
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            {message}
          </div>
        )}

        <div
          className="grid"
          style={{ gap: 24, gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1.3fr)' }}
        >
          <div>
            <h3 style={{ marginBottom: 12 }}>Skills</h3>
            <p style={{ color: '#64748b', fontSize: 13, marginBottom: 12 }}>
              Add skills with your current level; this powers task matching.
            </p>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="e.g., React, Python"
                style={{
                  flex: 1,
                  padding: 10,
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: 14,
                }}
              />
              <button
                className="btn btn-primary"
                type="button"
                onClick={addSkill}
              >
                ➕ Add
              </button>
            </div>

            <div className="grid" style={{ gap: 8 }}>
              {skills.map((s) => (
                <div
                  key={s.name}
                  className="card"
                  style={{
                    padding: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{s.name}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>
                      Level: {levels.find((l) => l.value === s.level)?.label ?? 'Beginner'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <select
                      value={s.level || 'beginner'}
                      onChange={(e) =>
                        updateSkillLevel(s.name, e.target.value)
                      }
                      style={{
                        padding: 6,
                        borderRadius: 8,
                        border: '1px solid #e2e8f0',
                        fontSize: 12,
                      }}
                    >
                      {levels.map((lvl) => (
                        <option key={lvl.value} value={lvl.value}>
                          {lvl.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{
                        padding: '4px 8px',
                        fontSize: 12,
                      }}
                      onClick={() => removeSkill(s.name)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
              {skills.length === 0 && (
                <p style={{ color: '#64748b', fontSize: 13 }}>
                  No skills added yet.
                </p>
              )}
            </div>
          </div>

          <div>
            <h3 style={{ marginBottom: 12 }}>Interests</h3>
            <p style={{ color: '#64748b', fontSize: 13, marginBottom: 12 }}>
              Topics you want to explore; used for AI recommendations and learning path.
            </p>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                placeholder="e.g., Machine Learning"
                style={{
                  flex: 1,
                  padding: 10,
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: 14,
                }}
              />
              <button
                className="btn btn-secondary"
                type="button"
                onClick={addInterest}
              >
                ➕ Add
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {interests.map((i) => (
                <span
                  key={i}
                  className="pill"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 12,
                  }}
                >
                  {i}
                  <button
                    type="button"
                    onClick={() => removeInterest(i)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      cursor: 'pointer',
                      fontSize: 12,
                    }}
                  >
                    ✕
                  </button>
                </span>
              ))}
              {interests.length === 0 && (
                <p style={{ color: '#64748b', fontSize: 13 }}>
                  No interests added yet.
                </p>
              )}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 20 }}>
          <button
            className="btn btn-primary"
            type="button"
            onClick={save}
            disabled={saving}
            style={{ minWidth: 160 }}
          >
            {saving ? 'Saving...' : '💾 Save Profile'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}






