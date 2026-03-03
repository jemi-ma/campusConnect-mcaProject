import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const NotificationPopup = ({ notifications = [], onClose }) => {
  const [visibleNotifications, setVisibleNotifications] = useState([]);

  useEffect(() => {
    // Only show unread notifications that haven't been shown yet
    const newNotifications = notifications.filter(
      notification => !notification.isRead && 
      !visibleNotifications.some(vn => vn._id === notification._id)
    );
    
    if (newNotifications.length > 0) {
      // Add new notifications to visible list with timeout
      const notificationsWithTimeout = newNotifications.map(notification => ({
        ...notification,
        id: Date.now() + Math.random(), // Unique ID for the popup
        timeout: setTimeout(() => {
          setVisibleNotifications(prev => prev.filter(n => n.id !== notification.id));
        }, 5000) // Auto-hide after 5 seconds
      }));
      
      setVisibleNotifications(prev => [...notificationsWithTimeout, ...prev]);
    }
  }, [notifications]);

  const closeNotification = (notification) => {
    // Clear the timeout if it exists
    if (notification.timeout) {
      clearTimeout(notification.timeout);
    }
    
    // Remove from visible notifications
    setVisibleNotifications(prev => prev.filter(n => n.id !== notification.id));
    
    // Optionally mark as read on the backend
    if (onClose && typeof onClose === 'function') {
      onClose(notification._id);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: '20px',
      right: '20px',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      minWidth: '300px'
    }}>
      <AnimatePresence>
        {visibleNotifications.map((notification) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, x: 100, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.8 }}
            transition={{ duration: 0.3 }}
            style={{
              background: notification.isRead ? '#f8fafc' : '#e0f2fe',
              borderLeft: notification.isRead ? '4px solid #cbd5e1' : '4px solid #3b82f6',
              borderRadius: '8px',
              padding: '16px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              maxWidth: '350px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px'
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ 
                fontSize: '14px', 
                fontWeight: notification.isRead === false ? '600' : '400',
                color: '#1e293b',
                lineHeight: '1.4'
              }}>
                {notification.message || 'New notification'}
              </div>
              {notification.createdAt && (
                <div style={{ 
                  fontSize: '11px', 
                  color: '#64748b', 
                  marginTop: '4px' 
                }}>
                  {new Date(notification.createdAt).toLocaleString()}
                </div>
              )}
            </div>
            <button
              onClick={() => closeNotification(notification)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '18px',
                cursor: 'pointer',
                color: '#64748b',
                padding: '0',
                minWidth: 'auto',
                width: '20px',
                height: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              ×
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default NotificationPopup;