import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../utils/firebase.js';

export default function LoginPage({ apiBase }) {
  const { setToken, setUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Clear form fields when component mounts (after logout)
  useEffect(() => {
    setEmail('');
    setPassword('');
    setError('');
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await axios.post(`${apiBase}/auth/login`, { email, password });
      setToken(res.data.token);
      setUser(res.data.user);

      // Role-based redirect
      const role = res.data.user.role;
      if (role === 'admin') {
        navigate('/admin/dashboard');
      } else if (role === 'faculty') {
        navigate('/faculty/dashboard');
      } else if (role === 'student') {
        navigate('/student/dashboard');
      } else {
        navigate('/dashboard'); // Fallback
      }
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors && Array.isArray(data.errors)) {
        setError(data.errors.map((e) => e.msg).join(', '));
      } else {
        setError(data?.message || 'Login failed');
      }
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    try {
      // Sign in with Google popup
      const result = await signInWithPopup(auth, googleProvider);

      // Get the Firebase ID token
      const idToken = await result.user.getIdToken();

      // Send token to backend for verification
      const res = await axios.post(`${apiBase}/auth/google`, { idToken });

      setToken(res.data.token);
      setUser(res.data.user);

      // Role-based redirect
      const role = res.data.user.role;
      if (role === 'admin') {
        navigate('/admin/dashboard');
      } else if (role === 'faculty') {
        navigate('/faculty/dashboard');
      } else if (role === 'student') {
        navigate('/student/dashboard');
      } else {
        navigate('/dashboard'); // Fallback
      }
    } catch (err) {
      console.error('Google Sign-In Error:', err);
      if (err.code === 'auth/popup-closed-by-user') {
        setError('Sign-in cancelled');
      } else if (err.response?.data) {
        const data = err.response.data;
        setError(data?.message || 'Google sign-in failed');
      } else {
        setError('Failed to sign in with Google. Please try again.');
      }
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        background:
          'radial-gradient(circle at top left, #1e293b 0, #020617 55%, #000 100%)'
      }}
    >
      {/* Soft moving glow behind card */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.5, 1, 0.5], scale: [0.98, 1.02, 0.98] }}
        transition={{ duration: 10, repeat: Infinity }}
        style={{
          position: 'absolute',
          inset: '10% 15%',
          background:
            'radial-gradient(circle at 0% 0%, rgba(59,130,246,0.4), transparent 60%), radial-gradient(circle at 100% 100%, rgba(139,92,246,0.35), transparent 55%)',
          filter: 'blur(40px)',
          pointerEvents: 'none'
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 1fr)',
          width: '100%',
          maxWidth: 1040,
          borderRadius: 28,
          overflow: 'hidden',
          border: '1px solid rgba(148, 163, 184, 0.5)',
          background:
            'linear-gradient(135deg, rgba(15,23,42,0.9), rgba(15,23,42,0.97))',
          boxShadow:
            '0 24px 80px rgba(15,23,42,0.9), 0 0 0 1px rgba(15,23,42,0.9)',
          position: 'relative',
          backdropFilter: 'blur(18px)'
        }}
      >
        {/* Left panel – brand & highlights */}
        <div
          style={{
            padding: '56px 48px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background:
              'radial-gradient(circle at 0% 0%, rgba(59,130,246,0.25), transparent 60%), radial-gradient(circle at 100% 100%, rgba(236,72,153,0.25), transparent 55%)'
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                marginBottom: 28
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 14,
                  background:
                    'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  boxShadow: '0 10px 30px rgba(59,130,246,0.6)'
                }}
              >
                🎓
              </div>
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: '#e5e7eb'
                }}
              >
                CampusConnect
              </span>
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              style={{
                fontSize: 36,
                fontWeight: 900,
                lineHeight: 1.2,
                margin: '0 0 16px 0',
                color: '#f9fafb',
                letterSpacing: '-0.04em'
              }}
            >
              Sign back in to your{' '}
              <span
                style={{
                  background:
                    'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 45%, #ec4899 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}
              >
                campus hub
              </span>
              .
            </motion.h1>

            <p
              style={{
                fontSize: 15,
                color: '#cbd5e1',
                maxWidth: 380,
                lineHeight: 1.6,
                margin: 0
              }}
            >
              Access your tasks, track applications, and continue building a
              verified portfolio of real campus work.
            </p>

            <div
              style={{
                marginTop: 32,
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 14
              }}
            >
              {[
                { label: 'On‑time task completion', value: '92%' },
                { label: 'Avg. feedback score', value: '4.8/5' }
              ].map((item) => (
                <motion.div
                  key={item.label}
                  whileHover={{ y: -3 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                  style={{
                    padding: 12,
                    borderRadius: 16,
                    border: '1px solid rgba(148,163,184,0.6)',
                    background: 'rgba(15,23,42,0.85)',
                    color: '#e5e7eb'
                  }}
                >
                  <div
                    style={{
                      fontSize: 12,
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                      color: '#94a3b8',
                      marginBottom: 4
                    }}
                  >
                    {item.label}
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 800 }}>
                    {item.value}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div
            style={{
              marginTop: 32,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              color: '#94a3b8',
              fontSize: 12
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '999px',
                background:
                  'linear-gradient(135deg, #22c55e 0%, #a3e635 100%)',
                boxShadow: '0 0 10px rgba(34,197,94,0.8)'
              }}
            />
            Secure, role‑based access for students, faculty, and admins.
          </div>
        </div>

        {/* Right panel – form */}
        <div
          style={{
            padding: '56px 44px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            background: 'rgba(15,23,42,0.96)'
          }}
        >
          <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
            <h2
              style={{
                fontSize: 26,
                fontWeight: 800,
                margin: '0 0 8px 0',
                color: '#e5e7eb'
              }}
            >
              Sign in
            </h2>
            <p
              style={{
                fontSize: 14,
                color: '#9ca3af',
                margin: '0 0 28px 0'
              }}
            >
              Use your institutional email to continue.
            </p>

            {error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{
                background: 'rgba(239,68,68,0.1)',
                color: '#fecaca',
                padding: '12px 16px',
                borderRadius: '10px',
                marginBottom: '20px',
                fontSize: 13,
                border: '1px solid rgba(248,113,113,0.6)'
              }}>
                {error}
              </motion.div>
            )}

            <form onSubmit={submit} style={{ display: 'grid', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#e5e7eb', marginBottom: 8 }}>Email</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid rgba(51,65,85,0.9)',
                    borderRadius: '12px',
                    fontSize: 14,
                    boxSizing: 'border-box',
                    transition: 'all 0.25s',
                    outline: 'none',
                    background: 'rgba(15,23,42,0.9)',
                    color: '#e5e7eb'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#3b82f6';
                    e.target.style.boxShadow =
                      '0 0 0 1px rgba(59,130,246,0.7)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(51,65,85,0.9)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#e5e7eb', marginBottom: 8 }}>Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid rgba(51,65,85,0.9)',
                    borderRadius: '12px',
                    fontSize: 14,
                    boxSizing: 'border-box',
                    transition: 'all 0.25s',
                    outline: 'none',
                    background: 'rgba(15,23,42,0.9)',
                    color: '#e5e7eb'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#3b82f6';
                    e.target.style.boxShadow =
                      '0 0 0 1px rgba(59,130,246,0.7)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(51,65,85,0.9)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              <button
                type="submit"
                style={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                  color: '#fff',
                  padding: '12px 16px',
                  border: 'none',
                  borderRadius: '999px',
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  marginTop: 8,
                  boxShadow: '0 10px 30px rgba(59, 130, 246, 0.55)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.boxShadow = '0 6px 25px rgba(59, 130, 246, 0.4)';
                  e.target.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.boxShadow = '0 4px 15px rgba(59, 130, 246, 0.3)';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                Sign In
              </button>
            </form>

            <div style={{ marginTop: 24, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ flex: 1, height: 1, background: 'rgba(51,65,85,0.9)' }}></div>
              <span style={{ fontSize: 12, color: '#64748b', fontWeight: 500, letterSpacing: '0.08em' }}>OR CONTINUE WITH</span>
              <div style={{ flex: 1, height: 1, background: 'rgba(51,65,85,0.9)' }}></div>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                padding: '12px 16px',
                border: '1px solid rgba(51,65,85,0.9)',
                borderRadius: '999px',
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.3s',
                background: 'rgba(15,23,42,0.9)',
                color: '#e5e7eb',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)'
              }}
              onMouseEnter={(e) => {
                e.target.style.boxShadow = '0 8px 20px rgba(15,23,42,0.9)';
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.borderColor = '#e5e7eb';
              }}
              onMouseLeave={(e) => {
                e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.05)';
                e.target.style.transform = 'translateY(0)';
                e.target.style.borderColor = 'rgba(51,65,85,0.9)';
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Sign in with Google
            </button>

            <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid rgba(51,65,85,0.9)', textAlign: 'center' }}>
              <p style={{ fontSize: 13, color: '#9ca3af', margin: '0 0 10px 0' }}>Don't have an account?</p>
              <Link to="/register" style={{
                color: '#60a5fa',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: 13,
                transition: 'all 0.2s'
              }} onMouseEnter={(e) => e.target.style.textDecoration = 'underline'} onMouseLeave={(e) => e.target.style.textDecoration = 'none'}>
                Sign up here →
              </Link>
            </div>

            <Link to="/" style={{
              display: 'block',
              textAlign: 'center',
              marginTop: 12,
              color: '#6b7280',
              textDecoration: 'none',
              fontSize: 12,
              transition: 'color 0.2s'
            }} onMouseEnter={(e) => e.target.style.color = '#e5e7eb'} onMouseLeave={(e) => e.target.style.color = '#6b7280'}>
              ← Back to home
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

