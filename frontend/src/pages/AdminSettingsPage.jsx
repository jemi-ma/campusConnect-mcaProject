import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';

export default function AdminSettingsPage({ apiBase }) {
  const { token } = useAuth();
  const [settings, setSettings] = useState({
    maxTaskLimit: 100,
    maxDailyTasks: 10,
    taskApprovalRequired: true,
    rewardMultiplier: 1.0,
    systemMaintenance: false
  });
  const [categories, setCategories] = useState(['Programming', 'Design', 'Marketing', 'Research']);
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchSettings();
  }, [token, apiBase]);

  const fetchSettings = async () => {
    try {
      const settingsResponse = await axios.get(`${apiBase}/admin/settings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSettings(settingsResponse.data);

      const categoriesResponse = await axios.get(`${apiBase}/admin/categories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCategories(categoriesResponse.data);
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSettingChange = (field, value) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      await axios.put(`${apiBase}/admin/settings`, { settings }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setSuccessMessage('Settings saved successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Error saving settings: ' + (error.response?.data?.message || 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;

    try {
      // In a real implementation, you would add this to the backend
      setCategories(prev => [...prev, newCategory.trim()]);
      setNewCategory('');
    } catch (error) {
      console.error('Error adding category:', error);
      alert('Error adding category: ' + (error.response?.data?.message || 'Unknown error'));
    }
  };

  const handleDeleteCategory = (index) => {
    setCategories(prev => prev.filter((_, i) => i !== index));
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #1e3a8a 0%, #172554 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'white', fontSize: '24px' }}>Loading settings...</div>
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
          <h1 style={{ fontSize: 36, fontWeight: 800, color: '#fff', margin: '0 0 8px 0' }}>⚙️ Platform Settings ⚙️</h1>
          <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.9)', margin: 0 }}>
            Configure system settings and platform controls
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
          <h2 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', marginBottom: '20px' }}>
            System Settings
          </h2>
          
          <div style={{ display: 'grid', gap: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#374151' }}>
                  Max Task Limit per User
                </label>
                <input
                  type="number"
                  value={settings.maxTaskLimit}
                  onChange={(e) => handleSettingChange('maxTaskLimit', parseInt(e.target.value))}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    fontSize: '16px'
                  }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#374151' }}>
                  Max Daily Tasks
                </label>
                <input
                  type="number"
                  value={settings.maxDailyTasks}
                  onChange={(e) => handleSettingChange('maxDailyTasks', parseInt(e.target.value))}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    fontSize: '16px'
                  }}
                />
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#374151' }}>
                  Reward Multiplier
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={settings.rewardMultiplier}
                  onChange={(e) => handleSettingChange('rewardMultiplier', parseFloat(e.target.value))}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    fontSize: '16px'
                  }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#374151' }}>
                  Task Approval Required
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={settings.taskApprovalRequired}
                    onChange={(e) => handleSettingChange('taskApprovalRequired', e.target.checked)}
                    style={{ marginRight: '8px', transform: 'scale(1.2)' }}
                  />
                  <span style={{ color: '#64748b' }}>
                    {settings.taskApprovalRequired ? 'Enabled' : 'Disabled'}
                  </span>
                </label>
              </div>
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#374151' }}>
                System Maintenance Mode
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={settings.systemMaintenance}
                  onChange={(e) => handleSettingChange('systemMaintenance', e.target.checked)}
                  style={{ marginRight: '8px', transform: 'scale(1.2)' }}
                />
                <span style={{ color: settings.systemMaintenance ? '#ef4444' : '#64748b' }}>
                  {settings.systemMaintenance ? 'Maintenance Mode ON' : 'Maintenance Mode OFF'}
                </span>
              </label>
            </div>
          </div>
          
          <div style={{ marginTop: '20px', display: 'flex', gap: '12px' }}>
            <button
              onClick={handleSaveSettings}
              disabled={saving}
              style={{
                background: '#3b82f6',
                color: 'white',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '6px',
                fontWeight: '600',
                cursor: saving ? 'not-allowed' : 'pointer',
                opacity: saving ? 0.7 : 1,
                fontSize: '16px',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => !saving && (e.target.style.background = '#2563eb')}
              onMouseLeave={(e) => !saving && (e.target.style.background = '#3b82f6')}
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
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
            marginBottom: '30px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}
        >
          <h2 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', marginBottom: '20px' }}>
            Task Categories
          </h2>
          
          <div style={{ marginBottom: '20px' }}>
            <form onSubmit={handleAddCategory} style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Enter new category"
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  fontSize: '16px'
                }}
              />
              <button
                type="submit"
                style={{
                  background: '#10b981',
                  color: 'white',
                  border: 'none',
                  padding: '12px 20px',
                  borderRadius: '6px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '16px',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.background = '#059669'}
                onMouseLeave={(e) => e.target.style.background = '#10b981'}
              >
                Add Category
              </button>
            </form>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              {categories.map((category, index) => (
                <div
                  key={index}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    background: '#e0f2fe',
                    color: '#0369a1',
                    padding: '8px 12px',
                    borderRadius: '20px',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                >
                  {category}
                  <button
                    onClick={() => handleDeleteCategory(index)}
                    style={{
                      background: '#f87171',
                      color: 'white',
                      border: 'none',
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      marginLeft: '8px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          style={{
            background: 'rgba(255,255,255,0.95)',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}
        >
          <h2 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', marginBottom: '16px' }}>Platform Controls</h2>
          <ul style={{ color: '#64748b', lineHeight: '1.6', paddingLeft: '20px' }}>
            <li>Adjust system settings to control platform behavior</li>
            <li>Manage task categories to organize different types of work</li>
            <li>Use maintenance mode to temporarily restrict platform access</li>
            <li>Configure reward multipliers to adjust incentive structures</li>
            <li>Control approval workflows for tasks and contributions</li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
}