import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';

export default function AdminUsersPage({ apiBase }) {
  const { token, user } = useAuth();
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const headers = { Authorization: `Bearer ${token}` };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${apiBase}/users/all`, { headers });
      setUsers(res.data);
    } catch (err) {
      setMessage('Failed to load users');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadUsers();
  }, [apiBase, token]);

  const deleteUser = async (userId) => {
    if (confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`${apiBase}/admin/users/${userId}`, { headers });
        setMessage('User deleted successfully');
        loadUsers();
      } catch (err) {
        setMessage('Failed to delete user');
      }
    }
  };

  const filteredUsers = filter === 'all' ? users : users.filter(u => u.role === filter);

  return (
    <div className="grid" style={{ gap: 24 }}>
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="campus-hero">
        <div className="campus-hero-content">
          <h1 style={{ margin: '0 0 8px 0', fontSize: 32 }}>👥 User Management</h1>
          <p style={{ margin: 0, fontSize: 16, opacity: 0.9 }}>Manage all campus users and their accounts</p>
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

        <div style={{ marginBottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            onClick={() => setFilter('all')}
            className="btn"
            style={{
              background: filter === 'all' ? '#dc2626' : '#e2e8f0',
              color: filter === 'all' ? '#fff' : '#0f172a',
              fontWeight: 600
            }}
          >
            All Users ({users.length})
          </button>
          <button
            onClick={() => setFilter('student')}
            className="btn"
            style={{
              background: filter === 'student' ? '#2563eb' : '#e2e8f0',
              color: filter === 'student' ? '#fff' : '#0f172a',
              fontWeight: 600
            }}
          >
            Students ({users.filter(u => u.role === 'student').length})
          </button>
          <button
            onClick={() => setFilter('faculty')}
            className="btn"
            style={{
              background: filter === 'faculty' ? '#8b5cf6' : '#e2e8f0',
              color: filter === 'faculty' ? '#fff' : '#0f172a',
              fontWeight: 600
            }}
          >
            Faculty ({users.filter(u => u.role === 'faculty').length})
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>Loading users...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: 14
            }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                  <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Name</th>
                  <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Email</th>
                  <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Role</th>
                  <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Department</th>
                  <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Roll No.</th>
                  <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Year</th>
                  <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>CGPA</th>
                  <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Points</th>
                  <th style={{ textAlign: 'left', padding: 12, fontWeight: 700 }}>Status</th>
                  <th style={{ textAlign: 'center', padding: 12, fontWeight: 700 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: 12, fontWeight: 600 }}>{u.name}</td>
                    <td style={{ padding: 12, color: '#64748b', fontSize: 12 }}>{u.email}</td>
                    <td style={{ padding: 12 }}>
                      <span className={`role-badge role-${u.role}`}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: 12, color: '#64748b' }}>{u.department || '-'}</td>
                    <td style={{ padding: 12, color: '#64748b' }}>{u.role === 'student' ? (u.rollNumber || '-') : '-'}</td>
                    <td style={{ padding: 12, color: '#64748b' }}>{u.role === 'student' ? (u.year || '-') : '-'}</td>
                    <td style={{ padding: 12, color: '#64748b' }}>{u.role === 'student' ? (u.cgpa ? u.cgpa.toFixed(2) : '-') : '-'}</td>
                    <td style={{ padding: 12, color: '#64748b', fontWeight: 600 }}>{u.role === 'student' ? u.points : '-'}</td>
                    <td style={{ padding: 12 }}>
                      {u.role === 'faculty' && !u.isApproved ? (
                        <span style={{
                          background: '#fef3c7',
                          color: '#92400e',
                          padding: '4px 8px',
                          borderRadius: 4,
                          fontSize: 12,
                          fontWeight: 600
                        }}>
                          Pending
                        </span>
                      ) : (
                        <span style={{
                          background: '#dcfce7',
                          color: '#166534',
                          padding: '4px 8px',
                          borderRadius: 4,
                          fontSize: 12,
                          fontWeight: 600
                        }}>
                          Active
                        </span>
                      )}
                    </td>
                    <td style={{ padding: 12, textAlign: 'center' }}>
                      <button
                        onClick={() => deleteUser(u._id)}
                        className="btn btn-secondary"
                        style={{ fontSize: 12, padding: '6px 10px' }}
                      >
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filteredUsers.length === 0 && (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>👤</div>
            <p style={{ color: '#64748b' }}>No users found</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
