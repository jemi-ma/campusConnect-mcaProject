import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function RoleSelectionPage() {
  const navigate = useNavigate();

  const handleRoleSelect = (role) => {
    navigate(`/register/${role}`);
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'radial-gradient(circle at top left, #1e293b 0, #020617 55%, #000 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      position: 'relative'
    }}>
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.4, 0.9, 0.4], scale: [0.97, 1.02, 0.97] }}
        transition={{ duration: 12, repeat: Infinity }}
        style={{
          position: 'absolute',
          inset: '12% 18%',
          background:
            'radial-gradient(circle at 0% 0%, rgba(59,130,246,0.45), transparent 60%), radial-gradient(circle at 100% 100%, rgba(139,92,246,0.4), transparent 55%)',
          filter: 'blur(42px)',
          pointerEvents: 'none'
        }}
      />
      <motion.div 
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        style={{
          width: '100%',
          maxWidth: '980px',
          background: 'rgba(15,23,42,0.96)',
          borderRadius: '28px',
          overflow: 'hidden',
          boxShadow: '0 26px 90px rgba(15,23,42,1)',
          border: '1px solid rgba(148, 163, 184, 0.6)',
          backdropFilter: 'blur(20px)'
        }}
      >
        {/* Header Section */}
        <div style={{
          padding: '40px 40px 12px',
          borderBottom: '1px solid rgba(30, 64, 175, 0.6)',
          background:
            'radial-gradient(circle at 0% 0%, rgba(59,130,246,0.25), transparent 55%), radial-gradient(circle at 100% 0%, rgba(236,72,153,0.2), transparent 55%)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ width: 32, height: 32, borderRadius: 12, background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🎓</div>
                <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#e5e7eb' }}>CampusConnect signup</span>
              </div>
              <h1 style={{ fontSize: 32, fontWeight: 900, margin: 0, lineHeight: 1.2, color: '#f9fafb', letterSpacing: '-0.04em' }}>
                Choose how you connect to campus.
              </h1>
            </div>
            <div style={{ minWidth: 220, textAlign: 'right', color: '#cbd5e1', fontSize: 12 }}>
              <div style={{ opacity: 0.85 }}>Step 1 of 2</div>
              <div style={{ marginTop: 8, height: 6, borderRadius: 999, background: 'rgba(15,23,42,0.8)', overflow: 'hidden' }}>
                <div style={{ width: '50%', height: '100%', background: 'linear-gradient(90deg,#3b82f6,#8b5cf6)' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div style={{ padding: '40px 40px 32px' }}>
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            style={{ textAlign: 'center' }}
          >
            <h2 style={{ fontSize: 24, fontWeight: 800, color: '#e5e7eb', margin: '0 0 6px 0' }}>
              Choose Your Path
            </h2>
            <p style={{ fontSize: 14, color: '#9ca3af', margin: '0 0 32px 0' }}>
              Select whether you're joining as a student or faculty member
            </p>

            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr', 
              gap: 30,
              marginTop: 24 
            }}>
              {/* Student Card */}
              <motion.div
                whileHover={{ scale: 1.03, y: -6 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleRoleSelect('student')}
                style={{
                  background: 'radial-gradient(circle at 0% 0%, rgba(37,99,235,0.28), rgba(15,23,42,0.95))',
                  border: '1px solid rgba(59,130,246,0.7)',
                  borderRadius: '20px',
                  padding: '32px 24px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 18px 40px rgba(15,23,42,0.9)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '120px', height: '120px', background: 'rgba(59,130,246,0.25)', borderRadius: '50%' }}></div>
                
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{ fontSize: 52, marginBottom: 16 }}>🎓</div>
                  <h3 style={{ fontSize: 22, fontWeight: 800, color: '#e5e7eb', margin: '0 0 8px 0' }}>
                    Student
                  </h3>
                  <p style={{ fontSize: 14, color: '#bfdbfe', lineHeight: 1.5, margin: 0 }}>
                    Join to discover tasks, build skills, earn rewards, and grow your portfolio
                  </p>
                  
                  <div style={{ 
                    marginTop: 20, 
                    padding: '10px 18px', 
                    background: 'rgba(15,23,42,0.92)',
                    color: '#fff',
                    borderRadius: '8px',
                    fontWeight: 600,
                    fontSize: 14,
                    border: '1px solid rgba(191,219,254,0.6)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8
                  }}>
                    <span>Continue as Student</span>
                    <span>→</span>
                  </div>
                </div>
              </motion.div>

              {/* Faculty Card */}
              <motion.div
                whileHover={{ scale: 1.03, y: -6 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleRoleSelect('faculty')}
                style={{
                  background: 'radial-gradient(circle at 0% 0%, rgba(168,85,247,0.3), rgba(15,23,42,0.95))',
                  border: '1px solid rgba(139,92,246,0.7)',
                  borderRadius: '20px',
                  padding: '32px 24px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 18px 40px rgba(15,23,42,0.9)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '120px', height: '120px', background: 'rgba(216,180,254,0.25)', borderRadius: '50%' }}></div>
                
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{ fontSize: 52, marginBottom: 16 }}>👨‍🏫</div>
                  <h3 style={{ fontSize: 22, fontWeight: 800, color: '#f5f3ff', margin: '0 0 8px 0' }}>
                    Faculty
                  </h3>
                  <p style={{ fontSize: 14, color: '#e9d5ff', lineHeight: 1.5, margin: 0 }}>
                    Post tasks, mentor students, review work, and contribute to campus growth
                  </p>
                  
                  <div style={{ 
                    marginTop: 20, 
                    padding: '10px 18px', 
                    background: 'rgba(15,23,42,0.92)',
                    color: '#fff',
                    borderRadius: '8px',
                    fontWeight: 600,
                    fontSize: 14,
                    border: '1px solid rgba(221,214,254,0.7)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8
                  }}>
                    <span>Continue as Faculty</span>
                    <span>→</span>
                  </div>
                </div>
              </motion.div>
            </div>

            <div style={{ 
              marginTop: 32, 
              paddingTop: 24, 
              borderTop: '1px solid rgba(51,65,85,0.85)',
              display: 'flex',
              justifyContent: 'center',
              gap: 20
            }}>
              <button
                onClick={() => navigate('/')}
                style={{
                  background: 'rgba(15,23,42,0.9)',
                  border: '1px solid rgba(148,163,184,0.9)',
                  color: '#e5e7eb',
                  padding: '10px 20px',
                  borderRadius: '999px',
                  fontSize: 13,
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'rgba(15,23,42,0.6)';
                  e.target.style.borderColor = '#e5e7eb';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(15,23,42,0.9)';
                  e.target.style.borderColor = 'rgba(148,163,184,0.9)';
                }}
              >
                ← Back to Home
              </button>
              
              <button
                onClick={() => navigate('/login')}
                style={{
                  background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)',
                  border: 'none',
                  color: '#fff',
                  padding: '10px 22px',
                  borderRadius: '999px',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.boxShadow = '0 12px 30px rgba(59,130,246,0.6)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.boxShadow = 'none';
                }}
              >
                Already have an account? Login
              </button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}