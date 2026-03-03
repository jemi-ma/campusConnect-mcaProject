import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';
import { validators, getPasswordErrors, getPasswordStrength } from '../utils/validation.js';

export default function StudentRegisterPage({ apiBase }) {
  const { setToken, setUser } = useAuth();
  const [form, setForm] = useState({ 
    name: '', 
    email: '', 
    password: '', 
    role: 'student',
    department: '', 
    rollNumber: '',
    course: ''
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // Clear form fields when component mounts
  useEffect(() => {
    setForm({ 
      name: '', 
      email: '', 
      password: '', 
      role: 'student',
      department: '', 
      rollNumber: '',
      course: ''
    });
    setErrors({});
    setServerError('');
  }, []);

  const validateField = (name, value) => {
    const fieldErrors = {};
    
    switch (name) {
      case 'name':
        if (!value.trim()) fieldErrors[name] = 'Name is required';
        else if (!validators.name(value)) fieldErrors[name] = 'Name must be between 2 and 100 characters';
        break;
      case 'email':
        if (!value) fieldErrors[name] = 'Email is required';
        else if (!validators.email(value)) fieldErrors[name] = 'Invalid email format';
        else if (!value.endsWith('@college.edu')) fieldErrors[name] = 'Must use institutional email (@college.edu)';
        break;
      case 'password':
        if (!value) fieldErrors[name] = 'Password is required';
        else if (value.length < 8) fieldErrors[name] = 'Password must be at least 8 characters';
        else {
          const passErrors = getPasswordErrors(value);
          if (passErrors.length > 0) fieldErrors[name] = passErrors[0];
        }
        break;
      case 'department':
        if (!value || value.trim() === '') fieldErrors[name] = 'Department is required';
        break;
      case 'rollNumber':
        if (!value.trim()) fieldErrors[name] = 'Roll number is required';
        break;
      case 'course':
        if (!value || value.trim() === '') fieldErrors[name] = 'Course/Program is required';
        break;
    }
    
    return fieldErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    const fieldErrors = validateField(name, value);
    if (fieldErrors[name]) {
      setErrors({ ...errors, [name]: fieldErrors[name] });
    } else {
      const newErrors = { ...errors };
      delete newErrors[name];
      setErrors(newErrors);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Validate all required fields
    ['name', 'email', 'password', 'department', 'rollNumber', 'course'].forEach(key => {
      const fieldErrors = validateField(key, form[key]);
      if (fieldErrors[key]) newErrors[key] = fieldErrors[key];
    });
    
    return newErrors;
  };

  const submit = async (e) => {
    e.preventDefault();
    setServerError('');
    const newErrors = validateForm();
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    try {
      const res = await axios.post(`${apiBase}/auth/register`, form);
      setToken(res.data.token);
      setUser(res.data.user);
      navigate('/dashboard');
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors && Array.isArray(data.errors)) {
        setServerError(data.errors.map((e) => e.msg).join(', '));
      } else {
        setServerError(data?.message || 'Registration failed');
      }
    } finally {
      setIsLoading(false);
    }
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
          inset: '12% 15%',
          background:
            'radial-gradient(circle at 0% 0%, rgba(59,130,246,0.45), transparent 60%), radial-gradient(circle at 100% 100%, rgba(56,189,248,0.4), transparent 55%)',
          filter: 'blur(42px)',
          pointerEvents: 'none'
        }}
      />
      <motion.div initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, ease: 'easeOut' }} style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 1fr)',
        width: '100%',
        maxWidth: '1040px',
        borderRadius: '28px',
        overflow: 'hidden',
        boxShadow: '0 28px 90px rgba(15,23,42,1)',
        background: 'rgba(15,23,42,0.97)',
        border: '1px solid rgba(148, 163, 184, 0.65)',
        backdropFilter: 'blur(20px)'
      }}>
        
        <div style={{
          background: 'radial-gradient(circle at 0% 0%, rgba(59,130,246,0.35), transparent 60%), radial-gradient(circle at 100% 100%, rgba(56,189,248,0.32), transparent 55%)',
          padding: '56px 44px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          color: '#fff',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '220px', height: '220px', background: 'rgba(191,219,254,0.16)', borderRadius: '50%' }}></div>
          <div style={{ position: 'absolute', bottom: '-80px', left: '-80px', width: '260px', height: '260px', background: 'rgba(56,189,248,0.18)', borderRadius: '50%' }}></div>
          
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
              <div style={{ width: 32, height: 32, borderRadius: 12, background: 'linear-gradient(135deg,#3b82f6,#0ea5e9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🎓</div>
              <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#e5e7eb' }}>Student signup</span>
            </div>
            <h1 style={{ fontSize: 32, fontWeight: 900, margin: '0 0 14px 0', lineHeight: 1.2 }}>
              Join as a{' '}
              <span style={{
                background: 'linear-gradient(135deg,#3b82f6,#38bdf8)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                CampusConnect student
              </span>
              .
            </h1>
            <p style={{ fontSize: 15, lineHeight: 1.7, margin: 0, opacity: 0.96, maxWidth: 340, color: '#e5e7eb' }}>
              Discover faculty‑verified tasks, complete real work, and build a portfolio that goes far beyond your transcript.
            </p>
            
            <div style={{ marginTop: 28, display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 12 }}>
              {[
                { label: 'Tasks finished by students', value: '5,000+' },
                { label: 'Avg. time to get first task', value: '< 7 days' }
              ].map((item) => (
                <motion.div
                  key={item.label}
                  whileHover={{ y: -3 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                  style={{
                    padding: 10,
                    borderRadius: 16,
                    border: '1px solid rgba(191,219,254,0.8)',
                    background: 'rgba(15,23,42,0.88)'
                  }}
                >
                  <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#bae6fd', marginBottom: 4 }}>{item.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 800 }}>{item.value}</div>
                </motion.div>
              ))}
            </div>
          </div>

          <div style={{ position: 'relative', zIndex: 1, marginTop: 26, display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: '#e5e7eb' }}>
            <span style={{ width: 8, height: 8, borderRadius: '999px', background: 'linear-gradient(135deg,#22c55e,#a3e635)', boxShadow: '0 0 10px rgba(34,197,94,0.9)' }} />
            Verified only with your institutional email – no spam, no noise.
          </div>
        </div>

        <div style={{ padding: '56px 44px', display: 'flex', flexDirection: 'column', justifyContent: 'center', overflowY: 'auto', maxHeight: '100vh', background: 'rgba(15,23,42,0.97)' }}>
          <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
            <h2 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 8px 0', color: '#e5e7eb' }}>Create student account</h2>
            <p style={{ fontSize: 13, color: '#9ca3af', margin: '0 0 28px 0' }}>Use your official college email to unlock all features.</p>
            
            {serverError && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{
                background: 'rgba(239,68,68,0.12)',
                color: '#fecaca',
                padding: '12px 16px',
                borderRadius: '10px',
                marginBottom: '20px',
                fontSize: 13,
                border: '1px solid rgba(248,113,113,0.7)'
              }}>
                {serverError}
              </motion.div>
            )}

            <form onSubmit={submit} style={{ display: 'grid', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#e5e7eb', marginBottom: 8 }}>Full Name *</label>
                <input
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: errors.name ? '1px solid #dc2626' : '1px solid rgba(51,65,85,0.95)',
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
                    e.target.style.boxShadow = '0 0 0 1px rgba(59,130,246,0.7)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = errors.name ? '#dc2626' : 'rgba(51,65,85,0.95)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                {errors.name && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{errors.name}</div>}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#e5e7eb', marginBottom: 8 }}>College Email *</label>
                <input
                  type="email"
                  name="email"
                  placeholder="you@college.edu"
                  value={form.email}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: errors.email ? '1px solid #dc2626' : '1px solid rgba(51,65,85,0.95)',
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
                    e.target.style.boxShadow = '0 0 0 1px rgba(59,130,246,0.7)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = errors.email ? '#dc2626' : 'rgba(51,65,85,0.95)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                {errors.email && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{errors.email}</div>}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#e5e7eb', marginBottom: 8 }}>Password *</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Create a strong password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: errors.password ? '1px solid #dc2626' : '1px solid rgba(51,65,85,0.95)',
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
                    e.target.style.boxShadow = '0 0 0 1px rgba(59,130,246,0.7)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = errors.password ? '#dc2626' : 'rgba(51,65,85,0.95)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                {errors.password && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{errors.password}</div>}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#e5e7eb', marginBottom: 8 }}>Department *</label>
                <select
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: errors.department ? '1px solid #dc2626' : '1px solid rgba(51,65,85,0.95)',
                    borderRadius: '12px',
                    fontSize: 14,
                    boxSizing: 'border-box',
                    transition: 'all 0.25s',
                    outline: 'none',
                    background: 'rgba(15,23,42,0.9)',
                    cursor: 'pointer'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#3b82f6';
                    e.target.style.boxShadow = '0 0 0 1px rgba(59,130,246,0.7)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = errors.department ? '#dc2626' : 'rgba(51,65,85,0.95)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  <option value="" disabled>Select your department</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Electronics & Communication">Electronics & Communication</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                  <option value="Civil Engineering">Civil Engineering</option>
                  <option value="Electrical Engineering">Electrical Engineering</option>
                  <option value="Chemical Engineering">Chemical Engineering</option>
                  <option value="Biotechnology">Biotechnology</option>
                  <option value="Mathematics & Computing">Mathematics & Computing</option>
                  <option value="Other">Other</option>
                </select>
                {errors.department && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{errors.department}</div>}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#e5e7eb', marginBottom: 8 }}>Roll Number *</label>
                <input
                  name="rollNumber"
                  placeholder="e.g., 2021001"
                  value={form.rollNumber}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: errors.rollNumber ? '1px solid #dc2626' : '1px solid rgba(51,65,85,0.95)',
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
                    e.target.style.boxShadow = '0 0 0 1px rgba(59,130,246,0.7)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = errors.rollNumber ? '#dc2626' : 'rgba(51,65,85,0.95)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                {errors.rollNumber && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{errors.rollNumber}</div>}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#e5e7eb', marginBottom: 8 }}>Course/Program *</label>
                <select
                  name="course"
                  value={form.course}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: errors.course ? '1px solid #dc2626' : '1px solid rgba(51,65,85,0.95)',
                    borderRadius: '12px',
                    fontSize: 14,
                    boxSizing: 'border-box',
                    transition: 'all 0.25s',
                    outline: 'none',
                    background: 'rgba(15,23,42,0.9)',
                    cursor: 'pointer'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#3b82f6';
                    e.target.style.boxShadow = '0 0 0 1px rgba(59,130,246,0.7)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = errors.course ? '#dc2626' : 'rgba(51,65,85,0.95)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  <option value="" disabled>Select your course</option>
                  <option value="B.Tech">B.Tech</option>
                  <option value="B.E.">B.E.</option>
                  <option value="M.Tech">M.Tech</option>
                  <option value="M.E.">M.E.</option>
                  <option value="BCA">BCA</option>
                  <option value="MCA">MCA</option>
                  <option value="B.Sc">B.Sc</option>
                  <option value="M.Sc">M.Sc</option>
                  <option value="BBA">BBA</option>
                  <option value="MBA">MBA</option>
                  <option value="Other">Other</option>
                </select>
                {errors.course && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{errors.course}</div>}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                style={{
                  background: isLoading ? '#6b7280' : 'linear-gradient(135deg, #3b82f6 0%, #0ea5e9 100%)',
                  color: '#fff',
                  padding: '12px 16px',
                  border: 'none',
                  borderRadius: '999px',
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s',
                  marginTop: 8,
                  boxShadow: '0 10px 30px rgba(59, 130, 246, 0.55)'
                }}
                onMouseEnter={(e) => {
                  if (!isLoading) {
                    e.target.style.boxShadow = '0 6px 25px rgba(59, 130, 246, 0.4)';
                    e.target.style.transform = 'translateY(-2px)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.target.style.boxShadow = '0 4px 15px rgba(59, 130, 246, 0.3)';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                {isLoading ? 'Creating Account...' : 'Create Student Account'}
              </button>
            </form>

            <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid rgba(51,65,85,0.9)', textAlign: 'center' }}>
              <p style={{ fontSize: 13, color: '#9ca3af', margin: '0 0 10px 0' }}>Already have an account?</p>
              <Link to="/login" style={{
                color: '#60a5fa',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: 13,
                transition: 'all 0.2s'
              }} onMouseEnter={(e) => e.target.style.textDecoration = 'underline'} onMouseLeave={(e) => e.target.style.textDecoration = 'none'}>
                Sign in here →
              </Link>
            </div>

            <Link to="/register" style={{
              display: 'block',
              textAlign: 'center',
              marginTop: 12,
              color: '#6b7280',
              textDecoration: 'none',
              fontSize: 12,
              transition: 'color 0.2s'
            }} onMouseEnter={(e) => e.target.style.color = '#e5e7eb'} onMouseLeave={(e) => e.target.style.color = '#6b7280'}>
              ← Choose different role
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}