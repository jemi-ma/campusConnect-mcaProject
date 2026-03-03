import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';

export default function AdminReportsPage({ apiBase }) {
  const { token } = useAuth();
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    fetchReports();
  }, [token, dateRange.startDate, dateRange.endDate, apiBase]);

  const fetchReports = async () => {
    try {
      const params = new URLSearchParams();
      if (dateRange.startDate) params.append('startDate', dateRange.startDate);
      if (dateRange.endDate) params.append('endDate', dateRange.endDate);

      const response = await axios.get(
        `${apiBase}/admin/reports${params.toString() ? '?' + params.toString() : ''}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setReports(response.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (field, value) => {
    setDateRange(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #1e3a8a 0%, #172554 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'white', fontSize: '24px' }}>Loading reports...</div>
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
          <h1 style={{ fontSize: 36, fontWeight: 800, color: '#fff', margin: '0 0 8px 0' }}>📊 Platform Reports 📈</h1>
          <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.9)', margin: 0 }}>
            Analytics and activity reports for the platform
          </p>
        </motion.div>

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
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
                Start Date
              </label>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => handleDateChange('startDate', e.target.value)}
                style={{
                  padding: '10px',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  fontSize: '16px'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
                End Date
              </label>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => handleDateChange('endDate', e.target.value)}
                style={{
                  padding: '10px',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  fontSize: '16px'
                }}
              />
            </div>
          </div>
        </motion.div>

        {reports && (
          <>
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
                Daily Activity Trends
              </h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                <div style={{ padding: '20px', background: '#f8fafc', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 15px 0', color: '#3b82f6', fontSize: '18px' }}>User Registrations</h3>
                  {reports.dailyUserRegistrations && reports.dailyUserRegistrations.length > 0 ? (
                    <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      {reports.dailyUserRegistrations.map((day, index) => (
                        <div key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
                          <span>{day._id}</span>
                          <span style={{ fontWeight: '600' }}>{day.count}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p>No registration data available</p>
                  )}
                </div>
                
                <div style={{ padding: '20px', background: '#f8fafc', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 15px 0', color: '#10b981', fontSize: '18px' }}>Task Creations</h3>
                  {reports.dailyTaskCreations && reports.dailyTaskCreations.length > 0 ? (
                    <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      {reports.dailyTaskCreations.map((day, index) => (
                        <div key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
                          <span>{day._id}</span>
                          <span style={{ fontWeight: '600' }}>{day.count}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p>No task creation data available</p>
                  )}
                </div>
                
                <div style={{ padding: '20px', background: '#f8fafc', borderRadius: '8px' }}>
                  <h3 style={{ margin: '0 0 15px 0', color: '#8b5cf6', fontSize: '18px' }}>Total Activity</h3>
                  {reports.dailyActivityLogs && reports.dailyActivityLogs.length > 0 ? (
                    <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      {reports.dailyActivityLogs.map((day, index) => (
                        <div key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
                          <span>{day._id}</span>
                          <span style={{ fontWeight: '600' }}>{day.count}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p>No activity data available</p>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}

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
          <h2 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b', marginBottom: '16px' }}>Report Summary</h2>
          <ul style={{ color: '#64748b', lineHeight: '1.6', paddingLeft: '20px' }}>
            <li>Daily user registration trends help monitor growth</li>
            <li>Task creation patterns indicate platform engagement</li>
            <li>Total activity logs provide insights into platform usage</li>
            <li>Filter by date range to analyze specific periods</li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
}