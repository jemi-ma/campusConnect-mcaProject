import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../App.jsx';
import { motion } from 'framer-motion';

export default function FeedbackPage({ apiBase }) {
  const { token, user } = useAuth();
  const [items, setItems] = useState([]);
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (user.role === 'student') {
      axios.get(`${apiBase}/feedback/student/${user.id || user._id || user.id}`, { headers })
        .then((res) => setItems(res.data))
        .catch(() => {});
    }
  }, [apiBase, token, user]);

  return (
    <div className="card">
      <h2>Feedback</h2>
      {user.role !== 'student' && <p style={{ color: '#64748b' }}>Faculty can add feedback via the API or admin tools.</p>}
      <div className="grid" style={{ gap: 10 }}>
        {items.map((f) => (
          <motion.div key={f._id} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card" style={{ padding: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 700 }}>{f.task?.title}</div>
                <div style={{ color: '#64748b', fontSize: 13 }}>By {f.faculty?.name}</div>
              </div>
              <span className="pill">{'⭐'.repeat(f.rating || 0)}</span>
            </div>
            <p style={{ color: '#475569', fontSize: 14 }}>{f.comments}</p>
          </motion.div>
        ))}
        {!items.length && <p style={{ color: '#64748b' }}>No feedback yet.</p>}
      </div>
    </div>
  );
}

