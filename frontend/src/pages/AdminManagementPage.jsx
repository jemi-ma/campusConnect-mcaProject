import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';

export default function AdminManagementPage({ apiBase }) {
  const { token, user } = useAuth();
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchAdmins();
  }, [token, apiBase]);

  const fetchAdmins = async () => {
    try {
      const response = await axios.get(`${apiBase}/admin/admins`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAdmins(response.data);
    } catch (error) {
      console.error('Error fetching admins:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    try {
      const response = await axios.post(`${apiBase}/admin/admins`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setAdmins([response.data, ...admins]);
      setFormData({ name: '', email: '', password: '' });
      setShowCreateForm(false);
      setSuccessMessage('Admin created successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error creating admin:', error);
      setErrors({ submit: error.response?.data?.message || 'Failed to create admin' });
    }
  };

  const handleDelete = async (adminId) => {
    if (adminId === user._id) {
      alert('You cannot delete your own account!');
      return;
    }
    
    if (!window.confirm('Are you sure you want to delete this admin?')) {
      return;
    }
    
    setDeletingId(adminId);
    
    try {
      await axios.delete(`${apiBase}/admin/admins/${adminId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setAdmins(admins.filter(admin => admin._id !== adminId));
      setSuccessMessage('Admin deleted successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error deleting admin:', error);
      alert('Failed to delete admin: ' + (error.response?.data?.message || 'Unknown error'));
    } finally {
      setDeletingId(null);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #1e3a8a 0%, #172554 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'white', fontSize: '24px' }}>Loading...</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #1e3a8a 0%, #172554 100%)', padding: '40px 24px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <motion.div 
          initial={{ y: 20, opacity: 0 }} 
          animate={{ y: 0, opacity: 1 }} 
          style={{ marginBottom: 30 }}
        >
          <h1 style={{ fontSize: 36, fontWeight: 800, color: '#fff', margin: '0 0 8px 0' }}>Admin Management 👑</h1>
          <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.9)', margin: 0 }}>
            Manage administrator accounts and permissions
          </p>
        </motion.div>

        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: '#10b981',
              color: 'white',
              padding: '12px 20px',
              borderRadius: '8px',
              marginBottom: '20px',
              fontWeight: '500'
            }}
          >
            {successMessage}
          </motion.div>
        )}

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          style={{
            background: 'rgba(255,255,255,0.95)',
            borderRadius: '12px',
            padding: '24px',
            marginBottom: '30px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', margin: 0 }}>
              Administrator Accounts ({admins.length})
            </h2>
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              style={{
                background: showCreateForm ? '#ef4444' : '#3b82f6',
                color: 'white',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '6px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.background = showCreateForm ? '#dc2626' : '#2563eb'}
              onMouseLeave={(e) => e.target.style.background = showCreateForm ? '#ef4444' : '#3b82f6'}
            >
              {showCreateForm ? 'Cancel' : '➕ Add New Admin'}
            </button>
          </div>

          {showCreateForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              style={{
                background: '#f8fafc',
                padding: '20px',
                borderRadius: '8px',
                marginBottom: '20px',
                border: '2px solid #e2e8f0'
              }}
            >
              <h3 style={{ margin: '0 0 20px 0', color: '#1e293b' }}>Create New Administrator</h3>
              <form onSubmit={handleSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter full name"
                      style={{
                        width: '100%',
                        padding: '12px',
                        borderRadius: '6px',
                        border: errors.name ? '2px solid #ef4444' : '2px solid #d1d5db',
                        fontSize: '16px',
                        boxSizing: 'border-box'
                      }}
                    />
                    {errors.name && (
                      <div style={{ color: '#ef4444', fontSize: '14px', marginTop: '4px' }}>{errors.name}</div>
                    )}
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="admin@campus.edu"
                      style={{
                        width: '100%',
                        padding: '12px',
                        borderRadius: '6px',
                        border: errors.email ? '2px solid #ef4444' : '2px solid #d1d5db',
                        fontSize: '16px',
                        boxSizing: 'border-box'
                      }}
                    />
                    {errors.email && (
                      <div style={{ color: '#ef4444', fontSize: '14px', marginTop: '4px' }}>{errors.email}</div>
                    )}
                  </div>
                </div>
                
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
                    Password *
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 characters"
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '6px',
                      border: errors.password ? '2px solid #ef4444' : '2px solid #d1d5db',
                      fontSize: '16px',
                      boxSizing: 'border-box'
                    }}
                  />
                  {errors.password && (
                    <div style={{ color: '#ef4444', fontSize: '14px', marginTop: '4px' }}>{errors.password}</div>
                  )}
                </div>
                
                {errors.submit && (
                  <div style={{ 
                    background: '#fee2e2', 
                    color: '#dc2626', 
                    padding: '12px', 
                    borderRadius: '6px', 
                    marginBottom: '16px',
                    border: '1px solid #fecaca'
                  }}>
                    {errors.submit}
                  </div>
                )}
                
                <button
                  type="submit"
                  style={{
                    background: '#10b981',
                    color: 'white',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '6px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    fontSize: '16px',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.target.style.background = '#059669'}
                  onMouseLeave={(e) => e.target.style.background = '#10b981'}
                >
                  Create Admin Account
                </button>
              </form>
            </motion.div>
          )}

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f1f5f9' }}>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#374151', borderBottom: '2px solid #e2e8f0' }}>Name</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#374151', borderBottom: '2px solid #e2e8f0' }}>Email</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#374151', borderBottom: '2px solid #e2e8f0' }}>Department</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#374151', borderBottom: '2px solid #e2e8f0' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#374151', borderBottom: '2px solid #e2e8f0' }}>Created</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#374151', borderBottom: '2px solid #e2e8f0' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {admins.map((admin, index) => (
                  <motion.tr
                    key={admin._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    style={{ borderBottom: '1px solid #e2e8f0' }}
                  >
                    <td style={{ padding: '16px 12px' }}>
                      <div style={{ fontWeight: '600', color: '#1e293b' }}>{admin.name}</div>
                      {admin._id === user._id && (
                        <span style={{ 
                          background: '#3b82f6', 
                          color: 'white', 
                          padding: '2px 8px', 
                          borderRadius: '12px', 
                          fontSize: '12px',
                          marginLeft: '8px'
                        }}>You</span>
                      )}
                    </td>
                    <td style={{ padding: '16px 12px', color: '#64748b' }}>{admin.email}</td>
                    <td style={{ padding: '16px 12px', color: '#64748b' }}>{admin.department || 'Administration'}</td>
                    <td style={{ padding: '16px 12px' }}>
                      <span style={{ 
                        background: admin.isActive ? '#10b981' : '#ef4444', 
                        color: 'white', 
                        padding: '4px 12px', 
                        borderRadius: '16px', 
                        fontSize: '12px',
                        fontWeight: '600'
                      }}>
                        {admin.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ padding: '16px 12px', color: '#64748b' }}>
                      {new Date(admin.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '16px 12px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => handleDelete(admin._id)}
                          disabled={deletingId === admin._id || admin._id === user._id}
                          style={{
                            background: '#ef4444',
                            color: 'white',
                            border: 'none',
                            padding: '6px 12px',
                            borderRadius: '4px',
                            cursor: (deletingId === admin._id || admin._id === user._id) ? 'not-allowed' : 'pointer',
                            opacity: (deletingId === admin._id || admin._id === user._id) ? 0.5 : 1,
                            fontSize: '14px',
                            fontWeight: '500'
                          }}
                        >
                          {deletingId === admin._id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            
            {admins.length === 0 && (
              <div style={{ 
                textAlign: 'center', 
                padding: '40px', 
                color: '#64748b',
                fontStyle: 'italic'
              }}>
                No administrators found. Create your first admin account.
              </div>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={{
            background: 'rgba(255,255,255,0.95)',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}
        >
          <h2 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', margin: '0 0 16px 0' }}>Security Guidelines</h2>
          <ul style={{ color: '#64748b', lineHeight: '1.6', paddingLeft: '20px' }}>
            <li>Use strong passwords with at least 12 characters including uppercase, lowercase, numbers, and symbols</li>
            <li>Enable two-factor authentication when available</li>
            <li>Regularly review admin access and remove unused accounts</li>
            <li>Never share admin credentials with unauthorized personnel</li>
            <li>Change default passwords immediately after account creation</li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
}