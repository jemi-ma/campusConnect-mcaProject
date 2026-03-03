import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';
import StudentLayout from '../components/StudentLayout';
import { Settings, Save, Bell, Moon, Sun, LogOut } from 'lucide-react';

export default function SettingsPage({ apiBase }) {
  const { token, user, logout } = useAuth();
  const [userData, setUserData] = useState({ ...user });
  const [notificationSettings, setNotificationSettings] = useState({
    email: true,
    push: true,
    taskUpdates: true,
    deadlineReminders: true
  });
  const [theme, setTheme] = useState('light');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const userRes = await axios.get(`${apiBase}/users/me`, { headers });
        setUserData(userRes.data);
        
        const savedNotificationSettings = localStorage.getItem('notificationSettings');
        if (savedNotificationSettings) {
          setNotificationSettings(JSON.parse(savedNotificationSettings));
        }
        
        const savedTheme = localStorage.getItem('theme') || 'light';
        setTheme(savedTheme);
      } catch (err) {
        console.error('Error loading settings:', err);
      }
    };

    loadSettings();
  }, [token, apiBase]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData(prev => ({ ...prev, [name]: value }));
  };

  const handleNotificationChange = (setting) => {
    setNotificationSettings(prev => {
      const newState = { ...prev, [setting]: !prev[setting] };
      localStorage.setItem('notificationSettings', JSON.stringify(newState));
      return newState;
    });
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage('');
    
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const updateData = {};
      if (userData.name) updateData.name = userData.name;
      if (userData.department) updateData.department = userData.department;
      if (userData.rollNumber) updateData.rollNumber = userData.rollNumber;
      if (userData.course) updateData.course = userData.course;
      if (userData.phoneNumber) updateData.phoneNumber = userData.phoneNumber;
      if (userData.bio) updateData.bio = userData.bio;
      if (userData.github) updateData.github = userData.github;
      if (userData.linkedin) updateData.linkedin = userData.linkedin;
      
      await axios.put(`${apiBase}/users/me`, updateData, { headers });
      setSaveMessage('Settings saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (err) {
      console.error('Error saving settings:', err);
      setSaveMessage('Error saving settings: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  return (
    <StudentLayout title="Account Settings" subtitle="Customize your account preferences and privacy settings">
      {saveMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          style={{
            padding: '16px 20px',
            marginBottom: 24,
            borderRadius: 12,
            backgroundColor: saveMessage.includes('Error') ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
            color: saveMessage.includes('Error') ? '#dc2626' : '#059669',
            border: `2px solid ${saveMessage.includes('Error') ? '#fecaca' : '#a7f3d0'}`,
            fontWeight: 600
          }}
        >
          {saveMessage}
        </motion.div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 30 }}>
        {/* Account Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            borderRadius: 20,
            padding: 40,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 30 }}>
            <Settings size={28} color="#2563eb" />
            <h2 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: '#1e293b' }}>
              Account Settings
            </h2>
          </div>
          
          <form onSubmit={handleSave}>
            {[
              { name: 'name', label: 'Full Name', type: 'text' },
              { name: 'email', label: 'Email Address', type: 'email', disabled: true },
              { name: 'department', label: 'Department', type: 'text' },
              { name: 'rollNumber', label: 'Roll Number', type: 'text' },
              { name: 'course', label: 'Course', type: 'text' },
              { name: 'phoneNumber', label: 'Phone Number', type: 'tel' },
              { name: 'bio', label: 'Bio', type: 'textarea' },
              { name: 'github', label: 'GitHub Profile', type: 'url', placeholder: 'https://github.com/username' },
              { name: 'linkedin', label: 'LinkedIn Profile', type: 'url', placeholder: 'https://linkedin.com/in/username' }
            ].map((field) => (
              <div key={field.name} style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: '#475569', marginBottom: 8 }}>
                  {field.label}
                </label>
                {field.type === 'textarea' ? (
                  <textarea
                    name={field.name}
                    value={userData[field.name] || ''}
                    onChange={handleInputChange}
                    rows={3}
                    style={{
                      width: '100%',
                      padding: 12,
                      border: '2px solid #e2e8f0',
                      borderRadius: 12,
                      fontSize: 14,
                      resize: 'vertical',
                      fontFamily: 'inherit',
                      backgroundColor: field.disabled ? '#f8fafc' : 'white'
                    }}
                  />
                ) : (
                  <input
                    type={field.type}
                    name={field.name}
                    value={userData[field.name] || ''}
                    onChange={handleInputChange}
                    disabled={field.disabled}
                    placeholder={field.placeholder}
                    style={{
                      width: '100%',
                      padding: 12,
                      border: '2px solid #e2e8f0',
                      borderRadius: 12,
                      fontSize: 14,
                      backgroundColor: field.disabled ? '#f8fafc' : 'white',
                      color: field.disabled ? '#64748b' : '#1e293b'
                    }}
                  />
                )}
                {field.name === 'email' && (
                  <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                    Email cannot be changed. Contact admin for assistance.
                  </div>
                )}
              </div>
            ))}
            
            <motion.button
              type="submit"
              disabled={saving}
              whileHover={{ scale: saving ? 1 : 1.02 }}
              whileTap={{ scale: saving ? 1 : 0.98 }}
              style={{
                width: '100%',
                padding: 14,
                background: saving ? '#94a3b8' : 'linear-gradient(135deg, #2563eb, #1e40af)',
                color: 'white',
                border: 'none',
                borderRadius: 12,
                fontSize: 16,
                fontWeight: 600,
                cursor: saving ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                boxShadow: saving ? 'none' : '0 4px 12px rgba(37, 99, 235, 0.3)'
              }}
            >
              <Save size={18} />
              {saving ? 'Saving...' : 'Save Changes'}
            </motion.button>
          </form>
        </motion.div>

        {/* Privacy & Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            borderRadius: 20,
            padding: 40,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 30 }}>
            <Bell size={28} color="#2563eb" />
            <h2 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: '#1e293b' }}>
              Privacy & Notifications
            </h2>
          </div>
          
          {[
            { key: 'email', label: 'Email Notifications', desc: 'Receive email updates' },
            { key: 'push', label: 'Push Notifications', desc: 'Receive push notifications' },
            { key: 'taskUpdates', label: 'Task Updates', desc: 'Get notified about task status changes' },
            { key: 'deadlineReminders', label: 'Deadline Reminders', desc: 'Get reminders before task deadlines' }
          ].map((setting) => (
            <div key={setting.key} style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: 4 }}>{setting.label}</div>
                  <div style={{ fontSize: 13, color: '#64748b' }}>{setting.desc}</div>
                </div>
                <motion.button
                  onClick={() => handleNotificationChange(setting.key)}
                  whileTap={{ scale: 0.9 }}
                  style={{
                    width: 48,
                    height: 28,
                    borderRadius: 14,
                    background: notificationSettings[setting.key] ? 'linear-gradient(135deg, #2563eb, #1e40af)' : '#cbd5e1',
                    border: 'none',
                    cursor: 'pointer',
                    position: 'relative',
                    transition: 'background 0.3s'
                  }}
                >
                  <motion.div
                    animate={{ x: notificationSettings[setting.key] ? 20 : 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: 'white',
                      position: 'absolute',
                      top: 2,
                      left: 2,
                      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
                    }}
                  />
                </motion.button>
              </div>
            </div>
          ))}
          
          <div style={{ marginTop: 32, paddingTop: 32, borderTop: '2px solid #e2e8f0' }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: '#1e293b', marginBottom: 20 }}>
              Appearance
            </h3>
            <div style={{ display: 'flex', gap: 12 }}>
              {['light', 'dark'].map((t) => (
                <motion.button
                  key={t}
                  onClick={() => handleThemeChange(t)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    flex: 1,
                    padding: 14,
                    background: theme === t ? 'linear-gradient(135deg, #2563eb, #1e40af)' : '#f1f5f9',
                    color: theme === t ? 'white' : '#64748b',
                    border: `2px solid ${theme === t ? '#2563eb' : '#cbd5e1'}`,
                    borderRadius: 12,
                    cursor: 'pointer',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8
                  }}
                >
                  {t === 'light' ? <Sun size={18} /> : <Moon size={18} />}
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </motion.button>
              ))}
            </div>
          </div>
          
          <div style={{ marginTop: 32, paddingTop: 32, borderTop: '2px solid #fee2e2' }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: '#dc2626', marginBottom: 16 }}>
              Danger Zone
            </h3>
            <motion.button
              onClick={logout}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              style={{
                width: '100%',
                padding: 14,
                background: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: 12,
                fontSize: 16,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
              }}
            >
              <LogOut size={18} />
              Log Out
            </motion.button>
          </div>
        </motion.div>
      </div>
    </StudentLayout>
  );
}
