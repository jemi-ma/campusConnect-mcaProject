import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../App.jsx';
import { motion } from 'framer-motion';
import StudentLayout from '../components/StudentLayout';
import { Bell, Check, Clock, AlertCircle, Info } from 'lucide-react';

export default function NotificationsPage({ apiBase }) {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${apiBase}/notifications`, { headers })
      .then((res) => {
        setItems(res.data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [apiBase, token]);

  const markRead = async (id) => {
    await axios.post(`${apiBase}/notifications/${id}/read`, {}, { headers });
    setItems((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
  };

  const markAllRead = async () => {
    const unreadIds = items.filter(n => !n.isRead).map(n => n._id);
    await Promise.all(unreadIds.map(id => axios.post(`${apiBase}/notifications/${id}/read`, {}, { headers })));
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  if (loading) {
    return (
      <StudentLayout title="Notifications" subtitle="Loading your notifications...">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          >
            <Bell size={48} color="white" />
          </motion.div>
        </div>
      </StudentLayout>
    );
  }

  const unreadCount = items.filter(n => !n.isRead).length;

  return (
    <StudentLayout title="Notifications" subtitle={`You have ${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}`}>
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
        {items.length > 0 && unreadCount > 0 && (
          <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'flex-end' }}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={markAllRead}
              style={{
                padding: '10px 20px',
                background: 'linear-gradient(135deg, #2563eb, #1e40af)',
                color: 'white',
                border: 'none',
                borderRadius: 12,
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: 14,
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <Check size={16} />
              Mark All Read
            </motion.button>
          </div>
        )}

        {items.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {items.map((n, index) => (
              <motion.div
                key={n._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.01, x: 5 }}
                style={{
                  background: n.isRead 
                    ? 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)' 
                    : 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                  padding: 20,
                  borderRadius: 16,
                  border: n.isRead ? '2px solid #e2e8f0' : '2px solid #93c5fd',
                  boxShadow: n.isRead ? '0 2px 8px rgba(0, 0, 0, 0.05)' : '0 4px 12px rgba(37, 99, 235, 0.15)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 16
                }}
              >
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: n.isRead ? 'rgba(148, 163, 184, 0.2)' : 'rgba(37, 99, 235, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {n.type === 'error' ? (
                      <AlertCircle size={24} color={n.isRead ? "#64748b" : "#2563eb"} />
                    ) : n.type === 'warning' ? (
                      <Clock size={24} color={n.isRead ? "#64748b" : "#f59e0b"} />
                    ) : (
                      <Info size={24} color={n.isRead ? "#64748b" : "#2563eb"} />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{
                      margin: 0,
                      fontSize: 15,
                      color: n.isRead ? '#64748b' : '#1e293b',
                      fontWeight: n.isRead ? 400 : 600,
                      lineHeight: 1.5
                    }}>
                      {n.message}
                    </p>
                    {n.createdAt && (
                      <p style={{
                        margin: '8px 0 0 0',
                        fontSize: 12,
                        color: '#94a3b8'
                      }}>
                        {new Date(n.createdAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
                {!n.isRead && (
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => markRead(n._id)}
                    style={{
                      padding: '8px 16px',
                      background: 'linear-gradient(135deg, #10b981, #059669)',
                      color: 'white',
                      border: 'none',
                      borderRadius: 8,
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: 13,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6
                    }}
                  >
                    <Check size={14} />
                    Mark Read
                  </motion.button>
                )}
              </motion.div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '80px 20px', color: 'rgba(255, 255, 255, 0.8)' }}>
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ fontSize: 64, marginBottom: 16 }}
            >
              🔔
            </motion.div>
            <h3 style={{ margin: '0 0 8px 0', fontSize: 24, color: 'white' }}>No notifications yet</h3>
            <p style={{ margin: 0, fontSize: 16 }}>You're all caught up! Check back later for updates.</p>
          </div>
        )}
      </motion.div>
    </StudentLayout>
  );
}
