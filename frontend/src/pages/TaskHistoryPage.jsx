import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';

const statusOrder = ['applied', 'shortlisted', 'selected', 'completed', 'rejected'];

function statusMeta(status) {
  switch (status) {
    case 'selected':
      return { label: 'Selected', color: '#16a34a', bg: '#dcfce7' };
    case 'shortlisted':
      return { label: 'Shortlisted', color: '#854d0e', bg: '#fef9c3' };
    case 'completed':
      return { label: 'Completed', color: '#2563eb', bg: '#dbeafe' };
    case 'rejected':
      return { label: 'Rejected', color: '#991b1b', bg: '#fee2e2' };
    default:
      return { label: 'Applied', color: '#075985', bg: '#e0f2fe' };
  }
}

export default function TaskHistoryPage({ apiBase }) {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await axios.get(`${apiBase}/applications/me`, { headers });
        const sorted = res.data
          .slice()
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setItems(sorted);
      } catch (err) {
        setError('Could not load application history');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [apiBase, token]);

  const visible =
    filter === 'all' ? items : items.filter((a) => a.status === filter);

  return (
    <div className="grid" style={{ gap: 24 }}>
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="campus-hero"
      >
        <div className="campus-hero-content">
          <h1 style={{ margin: '0 0 8px 0', fontSize: 32 }}>
            📖 Application History
          </h1>
          <p style={{ margin: 0, fontSize: 16, opacity: 0.9 }}>
            Track all tasks you&apos;ve applied to, with statuses and dates.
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

        <div
          style={{
            marginBottom: 16,
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <button
            className="btn"
            style={{
              background: filter === 'all' ? '#2563eb' : '#e2e8f0',
              color: filter === 'all' ? '#fff' : '#0f172a',
              fontSize: 13,
              fontWeight: 600,
            }}
            onClick={() => setFilter('all')}
          >
            All ({items.length})
          </button>
          {statusOrder.map((s) => {
            const meta = statusMeta(s);
            const count = items.filter((a) => a.status === s).length;
            return (
              <button
                key={s}
                className="btn"
                style={{
                  background: filter === s ? meta.color : '#e2e8f0',
                  color: filter === s ? '#fff' : '#0f172a',
                  fontSize: 13,
                  fontWeight: 600,
                }}
                onClick={() => setFilter(s)}
              >
                {meta.label} ({count})
              </button>
            );
          })}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            Loading history...
          </div>
        ) : visible.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
            <h3>No applications yet</h3>
            <p style={{ color: '#64748b' }}>
              Apply to tasks to see them appear here.
            </p>
          </div>
        ) : (
          <div className="timeline">
            {visible.map((a) => {
              const meta = statusMeta(a.status);
              return (
                <div key={a._id} className="timeline-item">
                  <div className="timeline-dot" />
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontWeight: 700,
                            marginBottom: 2,
                          }}
                        >
                          {a.task?.title || 'Task'}
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: '#64748b',
                            marginBottom: 4,
                          }}
                        >
                          Applied on{' '}
                          {new Date(a.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <span
                        className="pill"
                        style={{
                          background: meta.bg,
                          color: meta.color,
                          fontSize: 11,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {meta.label}
                      </span>
                    </div>
                    {a.note && (
                      <p
                        style={{
                          marginTop: 6,
                          fontSize: 13,
                          color: '#475569',
                        }}
                      >
                        Faculty note: {a.note}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}






