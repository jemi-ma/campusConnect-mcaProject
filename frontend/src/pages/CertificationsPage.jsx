import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';
import StudentLayout from '../components/StudentLayout';
import { FileText, CheckCircle, Calendar, Award, Download } from 'lucide-react';

export default function CertificationsPage({ apiBase }) {
  const { token, user } = useAuth();
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` };
    
    const loadCertifications = async () => {
      try {
        const certsRes = await axios.get(`${apiBase}/certificates/${user._id}`, { headers });
        setCertifications(certsRes.data || []);
      } catch (err) {
        console.error('Error loading certifications:', err);
      } finally {
        setLoading(false);
      }
    };

    loadCertifications();
  }, [token, apiBase, user]);

  if (loading) {
    return (
      <StudentLayout title="My Certifications" subtitle="Loading your certificates...">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          >
            <FileText size={48} color="white" />
          </motion.div>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout title="My Certifications" subtitle="Your earned certificates and credentials">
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
          <FileText size={28} color="#2563eb" />
          <h2 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: '#1e293b' }}>
            Earned Certifications ({certifications.length})
          </h2>
        </div>
        
        {certifications.length > 0 ? (
          <div style={{ display: 'grid', gap: 24 }}>
            {certifications.map((cert, index) => (
              <motion.div
                key={cert._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -5 }}
                style={{
                  border: '2px solid #e2e8f0',
                  borderRadius: 16,
                  padding: 28,
                  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                      <Award size={24} color="#2563eb" />
                      <h3 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#1e293b' }}>
                        {cert.title || cert.task?.title || 'Task Completion Certificate'}
                      </h3>
                    </div>
                    <div style={{ display: 'flex', gap: 20, fontSize: 14, color: '#64748b', marginBottom: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Calendar size={16} />
                        <span>Issued: {new Date(cert.completionDate).toLocaleDateString()}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <CheckCircle size={16} color="#10b981" />
                        <span>Verified</span>
                      </div>
                    </div>
                    {cert.description && (
                      <p style={{ margin: '0 0 16px 0', color: '#475569', lineHeight: 1.6, fontSize: 15 }}>
                        {cert.description}
                      </p>
                    )}
                    
                    {cert.skills && cert.skills.length > 0 && (
                      <div style={{ marginBottom: 16 }}>
                        <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                          Skills Demonstrated
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                          {cert.skills.map((skill, idx) => (
                            <span 
                              key={idx}
                              style={{ 
                                background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)', 
                                color: '#1e40af', 
                                padding: '6px 14px', 
                                borderRadius: 20, 
                                fontSize: 13,
                                fontWeight: 600,
                                border: '1px solid #93c5fd'
                              }}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right', marginLeft: 20 }}>
                    <span style={{
                      background: 'linear-gradient(135deg, #d1fae5, #a7f3d0)',
                      color: '#059669',
                      padding: '8px 16px',
                      borderRadius: 20,
                      fontSize: 12,
                      fontWeight: 700,
                      border: '1px solid #6ee7b7'
                    }}>
                      Valid
                    </span>
                  </div>
                </div>
                
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: 20,
                  borderTop: '2px solid #e2e8f0'
                }}>
                  <div>
                    <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      Certificate ID
                    </div>
                    <div style={{ fontSize: 15, color: '#1e293b', fontWeight: 600, fontFamily: 'monospace' }}>
                      {cert.certificateId || `CERT-${cert._id?.substring(0, 8).toUpperCase()}`}
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    style={{
                      padding: '12px 24px',
                      background: 'linear-gradient(135deg, #2563eb, #1e40af)',
                      color: 'white',
                      border: 'none',
                      borderRadius: 12,
                      cursor: 'pointer',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)'
                    }}
                    onClick={() => {
                      alert('Certificate view functionality would be implemented here');
                    }}
                  >
                    <Download size={18} />
                    View Certificate
                  </motion.button>
                </div>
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
              📄
            </motion.div>
            <h3 style={{ margin: '0 0 8px 0', fontSize: 24, color: 'white' }}>No certifications earned yet</h3>
            <p style={{ margin: 0, fontSize: 16 }}>Complete tasks to earn your first certification!</p>
          </div>
        )}
      </motion.div>
    </StudentLayout>
  );
}
