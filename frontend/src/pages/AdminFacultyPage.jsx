import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';

export default function AdminFacultyPage({ apiBase }) {
  const { token } = useAuth();
  const [allFaculty, setAllFaculty] = useState([]);
  const [pendingFaculty, setPendingFaculty] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const headers = { Authorization: `Bearer ${token}` };

  const loadFaculty = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${apiBase}/admin/faculty/pending`, { headers });
      setPendingFaculty(res.data);
      
      const allRes = await axios.get(`${apiBase}/admin/users`, { headers });
      setAllFaculty(allRes.data.filter(u => u.role === 'faculty'));
    } catch (err) {
      setMessage('Failed to load faculty');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadFaculty();
  }, [apiBase, token]);

  const approveFaculty = async (facultyId) => {
    try {
      await axios.post(`${apiBase}/admin/faculty/${facultyId}/approve`, {}, { headers });
      setMessage('Faculty approved successfully');
      loadFaculty();
    } catch (err) {
      setMessage('Failed to approve faculty');
    }
  };

  const deleteFaculty = async (facultyId) => {
    if (confirm('Are you sure you want to delete this faculty member?')) {
      try {
        await axios.delete(`${apiBase}/admin/faculty/${facultyId}`, { headers });
        setMessage('Faculty deleted successfully');
        loadFaculty();
      } catch (err) {
        setMessage('Failed to delete faculty');
      }
    }
  };

  const approvedFaculty = allFaculty.filter(f => f.isApproved);

  return (
    <div className="grid" style={{ gap: 24 }}>
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="campus-hero">
        <div className="campus-hero-content">
          <h1 style={{ margin: '0 0 8px 0', fontSize: 32 }}>👨‍🏫 Faculty Management</h1>
          <p style={{ margin: 0, fontSize: 16, opacity: 0.9 }}>Approve and manage faculty accounts</p>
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

        <div style={{ marginBottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap', borderBottom: '2px solid #e2e8f0', paddingBottom: 16 }}>
          <button
            onClick={() => setActiveTab('pending')}
            className="btn"
            style={{
              background: activeTab === 'pending' ? '#ef4444' : '#e2e8f0',
              color: activeTab === 'pending' ? '#fff' : '#0f172a',
              fontWeight: 600,
              borderRadius: 8
            }}
          >
            ⏳ Pending ({pendingFaculty.length})
          </button>
          <button
            onClick={() => setActiveTab('approved')}
            className="btn"
            style={{
              background: activeTab === 'approved' ? '#16a34a' : '#e2e8f0',
              color: activeTab === 'approved' ? '#fff' : '#0f172a',
              fontWeight: 600,
              borderRadius: 8
            }}
          >
            ✓ Approved ({approvedFaculty.length})
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>Loading faculty...</div>
        ) : activeTab === 'pending' ? (
          <div className="grid" style={{ gap: 16 }}>
            {pendingFaculty.length > 0 ? (
              pendingFaculty.map((f) => (
                <motion.div
                  key={f._id}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="campus-feature"
                  style={{ flexDirection: 'column', alignItems: 'flex-start' }}
                >
                  <div style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
                      <div>
                        <h3 style={{ margin: '0 0 4px 0', fontSize: 16, fontWeight: 700 }}>{f.name}</h3>
                        <div style={{ color: '#64748b', fontSize: 13 }}>📧 {f.email}</div>
                        {f.department && (
                          <div style={{ color: '#64748b', fontSize: 13 }}>🏢 {f.department}</div>
                        )}
                      </div>
                      <span style={{
                        background: '#fef3c7',
                        color: '#92400e',
                        padding: '4px 8px',
                        borderRadius: 4,
                        fontSize: 12,
                        fontWeight: 600
                      }}>
                        Pending Approval
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                      <button
                        onClick={() => approveFaculty(f._id)}
                        className="btn btn-primary"
                        style={{ flex: 1, background: '#16a34a' }}
                      >
                        ✓ Approve
                      </button>
                      <button
                        onClick={() => deleteFaculty(f._id)}
                        className="btn btn-secondary"
                        style={{ flex: 1 }}
                      >
                        🗑️ Reject
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: 40 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>✓</div>
                <p style={{ color: '#64748b' }}>No pending faculty approvals</p>
              </div>
            )}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            {approvedFaculty.length > 0 ? (
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: 14
              }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Name</th>
                    <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Email</th>
                    <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Department</th>
                    <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Approved</th>
                    <th style={{ textAlign: 'center', padding: 12, fontWeight: 700 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {approvedFaculty.map((f) => (
                    <tr key={f._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: 12, fontWeight: 600 }}>{f.name}</td>
                      <td style={{ padding: 12, color: '#64748b' }}>{f.email}</td>
                      <td style={{ padding: 12, color: '#64748b' }}>{f.department || '-'}</td>
                      <td style={{ padding: 12 }}>
                        <span style={{
                          background: '#dcfce7',
                          color: '#166534',
                          padding: '4px 8px',
                          borderRadius: 4,
                          fontSize: 12,
                          fontWeight: 600
                        }}>
                          {new Date(f.updatedAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td style={{ padding: 12, textAlign: 'center' }}>
                        <button
                          onClick={() => deleteFaculty(f._id)}
                          className="btn btn-secondary"
                          style={{ fontSize: 12, padding: '6px 10px' }}
                        >
                          🗑️ Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ textAlign: 'center', padding: 40 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>👨‍🏫</div>
                <p style={{ color: '#64748b' }}>No approved faculty members yet</p>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
