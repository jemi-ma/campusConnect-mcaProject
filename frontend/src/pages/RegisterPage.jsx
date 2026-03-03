import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';
import { validators, getPasswordErrors, getPasswordStrength } from '../utils/validation.js';

export default function RegisterPage({ apiBase }) {
  const { setToken, setUser } = useAuth();
  const [form, setForm] = useState({ 
    name: '', 
    email: '', 
    password: '', 
    role: 'student', 
    department: '', 
    rollNumber: '', // Student only
    course: '', // Student only (e.g., B.Tech, M.Tech, BCA)
    facultyId: '' // Faculty only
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
      course: '',
      facultyId: ''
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
        if (!value.trim()) fieldErrors[name] = 'Department is required';
        break;
      case 'rollNumber':
        if (form.role === 'student' && !value.trim()) fieldErrors[name] = 'Roll number is required';
        break;
      case 'course':
        if (form.role === 'student' && !value.trim()) fieldErrors[name] = 'Course/Program is required';
        break;
      case 'facultyId':
        if (form.role === 'faculty' && !value.trim()) fieldErrors[name] = 'Faculty ID is required';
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
    
    // Validate required fields for all users
    ['name', 'email', 'password', 'department'].forEach(key => {
      const fieldErrors = validateField(key, form[key]);
      if (fieldErrors[key]) newErrors[key] = fieldErrors[key];
    });
    
    // Validate role-specific fields
    if (form.role === 'student') {
      ['rollNumber', 'course'].forEach(key => {
        const fieldErrors = validateField(key, form[key]);
        if (fieldErrors[key]) newErrors[key] = fieldErrors[key];
      });
    } else if (form.role === 'faculty') {
      const fieldErrors = validateField('facultyId', form.facultyId);
      if (fieldErrors.facultyId) newErrors.facultyId = fieldErrors.facultyId;
    }
    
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
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        width: '100%',
        maxWidth: '900px',
        borderRadius: '20px',
        overflow: 'hidden',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.4)',
        background: '#fff'
      }}>
        
        <div style={{
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          padding: '60px 40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          color: '#fff',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '200px', height: '200px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '50%' }}></div>
          <div style={{ position: 'absolute', bottom: '-60px', left: '-60px', width: '250px', height: '250px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '50%' }}></div>
          
          <div style={{ position: 'relative', zIndex: 1 }}>
            <h1 style={{ fontSize: 36, fontWeight: 800, margin: '0 0 16px 0', lineHeight: 1.2 }}>
              🌟 Join Us
            </h1>
            <p style={{ fontSize: 16, lineHeight: 1.6, margin: 0, opacity: 0.95, maxWidth: 300 }}>
              Create your account and start building valuable skills. Connect with tasks, earn rewards, and grow your professional portfolio.
            </p>
            
            <div style={{ marginTop: 40, display: 'flex', gap: 12 }}>
              <div style={{ width: 8, height: 8, background: '#fff', borderRadius: '50%', opacity: 0.8 }}></div>
              <div style={{ width: 8, height: 8, background: '#fff', borderRadius: '50%', opacity: 0.5 }}></div>
              <div style={{ width: 8, height: 8, background: '#fff', borderRadius: '50%', opacity: 0.3 }}></div>
            </div>
          </div>
        </div>

        <div style={{ padding: '60px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'center', overflowY: 'auto', maxHeight: '100vh' }}>
          <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
            <h2 style={{ fontSize: 28, fontWeight: 700, margin: '0 0 8px 0', color: '#1e293b' }}>Create Account</h2>
            <p style={{ fontSize: 14, color: '#64748b', margin: '0 0 32px 0' }}>Join as a student or faculty member</p>
            
            {serverError && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{
                background: '#fee2e2',
                color: '#dc2626',
                padding: '12px 16px',
                borderRadius: '8px',
                marginBottom: '20px',
                fontSize: 14,
                border: '1px solid #fecaca'
              }}>
                {serverError}
              </motion.div>
            )}

            <form onSubmit={submit} style={{ display: 'grid', gap: 16 }} noValidate>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 8 }}>Full Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="John Doe"
                  value={form.name}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: errors.name ? '1px solid #dc2626' : '1px solid #e2e8f0',
                    borderRadius: '10px',
                    fontSize: 14,
                    boxSizing: 'border-box',
                    transition: 'all 0.3s',
                    outline: 'none'
                  }}
                  onFocus={(e) => e.target.style.borderColor = errors.name ? '#dc2626' : '#10b981'}
                  onBlur={(e) => e.target.style.borderColor = errors.name ? '#dc2626' : '#e2e8f0'}
                />
                {errors.name && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>✗ {errors.name}</div>}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 8 }}>Email (Institutional)</label>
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
                    border: errors.email ? '1px solid #dc2626' : '1px solid #e2e8f0',
                    borderRadius: '10px',
                    fontSize: 14,
                    boxSizing: 'border-box',
                    transition: 'all 0.3s',
                    outline: 'none'
                  }}
                  onFocus={(e) => e.target.style.borderColor = errors.email ? '#dc2626' : '#10b981'}
                  onBlur={(e) => e.target.style.borderColor = errors.email ? '#dc2626' : '#e2e8f0'}
                />
                {errors.email && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>✗ {errors.email}</div>}
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>Use your official college email address</div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 8 }}>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: errors.password ? '1px solid #dc2626' : '1px solid #e2e8f0',
                    borderRadius: '10px',
                    fontSize: 14,
                    boxSizing: 'border-box',
                    transition: 'all 0.3s',
                    outline: 'none'
                  }}
                  onFocus={(e) => e.target.style.borderColor = errors.password ? '#dc2626' : '#10b981'}
                  onBlur={(e) => e.target.style.borderColor = errors.password ? '#dc2626' : '#e2e8f0'}
                />
                {form.password && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ fontSize: 12, color: form.password ? '#6b7280' : '#9ca3af', marginBottom: 4 }}>
                      Strength: <strong style={{ color: getPasswordStrength(form.password) === 'weak' ? '#ef4444' : getPasswordStrength(form.password) === 'fair' ? '#f97316' : getPasswordStrength(form.password) === 'good' ? '#eab308' : '#22c55e' }}>{getPasswordStrength(form.password).toUpperCase()}</strong>
                    </div>
                    {getPasswordErrors(form.password).length > 0 && (
                      <div style={{ fontSize: 11, color: '#666', maxHeight: '60px', overflow: 'auto' }}>
                        {getPasswordErrors(form.password).map((err, i) => (
                          <div key={i}>• {err.split(': ')[1]}</div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {errors.password && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>✗ {errors.password}</div>}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 8 }}>Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    fontSize: 14,
                    boxSizing: 'border-box',
                    transition: 'all 0.3s',
                    outline: 'none',
                    background: '#fff'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#10b981'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                >
                  <option value="student">👨‍🎓 Student</option>
                  <option value="faculty">👨‍🏫 Faculty</option>
                </select>
              </div>

              {form.role === 'faculty' && (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 8 }}>Faculty ID</label>
                    <input
                      type="text"
                      name="facultyId"
                      placeholder="e.g., FAC12345"
                      value={form.facultyId}
                      onChange={handleChange}
                      required
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: errors.facultyId ? '1px solid #dc2626' : '1px solid #e2e8f0',
                        borderRadius: '10px',
                        fontSize: 14,
                        boxSizing: 'border-box',
                        transition: 'all 0.3s',
                        outline: 'none'
                      }}
                      onFocus={(e) => e.target.style.borderColor = errors.facultyId ? '#dc2626' : '#10b981'}
                      onBlur={(e) => e.target.style.borderColor = errors.facultyId ? '#dc2626' : '#e2e8f0'}
                    />
                    {errors.facultyId && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>✗ {errors.facultyId}</div>}
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 8 }}>Department</label>
                    <input
                      type="text"
                      name="department"
                      placeholder="e.g., Computer Science"
                      value={form.department}
                      onChange={handleChange}
                      required
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: errors.department ? '1px solid #dc2626' : '1px solid #e2e8f0',
                        borderRadius: '10px',
                        fontSize: 14,
                        boxSizing: 'border-box',
                        transition: 'all 0.3s',
                        outline: 'none'
                      }}
                      onFocus={(e) => e.target.style.borderColor = errors.department ? '#dc2626' : '#10b981'}
                      onBlur={(e) => e.target.style.borderColor = errors.department ? '#dc2626' : '#e2e8f0'}
                    />
                    {errors.department && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>✗ {errors.department}</div>}
                  </div>

                  <div style={{ background: '#fef3c7', padding: 12, borderRadius: 8, fontSize: 13, color: '#92400e' }}>
                    ⚠️ Your account will require admin approval before you can create tasks.
                  </div>
                </>
              )}

              {form.role === 'student' && (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 8 }}>Department</label>
                    <input
                      type="text"
                      name="department"
                      placeholder="e.g., Computer Science"
                      value={form.department}
                      onChange={handleChange}
                      required
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: errors.department ? '1px solid #dc2626' : '1px solid #e2e8f0',
                        borderRadius: '10px',
                        fontSize: 14,
                        boxSizing: 'border-box',
                        transition: 'all 0.3s',
                        outline: 'none'
                      }}
                      onFocus={(e) => e.target.style.borderColor = errors.department ? '#dc2626' : '#10b981'}
                      onBlur={(e) => e.target.style.borderColor = errors.department ? '#dc2626' : '#e2e8f0'}
                    />
                    {errors.department && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>✗ {errors.department}</div>}
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 8 }}>Roll Number</label>
                    <input
                      type="text"
                      name="rollNumber"
                      placeholder="e.g., 2021001"
                      value={form.rollNumber}
                      onChange={handleChange}
                      required
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: errors.rollNumber ? '1px solid #dc2626' : '1px solid #e2e8f0',
                        borderRadius: '10px',
                        fontSize: 14,
                        boxSizing: 'border-box',
                        transition: 'all 0.3s',
                        outline: 'none'
                      }}
                      onFocus={(e) => e.target.style.borderColor = errors.rollNumber ? '#dc2626' : '#10b981'}
                      onBlur={(e) => e.target.style.borderColor = errors.rollNumber ? '#dc2626' : '#e2e8f0'}
                    />
                    {errors.rollNumber && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>✗ {errors.rollNumber}</div>}
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 8 }}>Course / Program</label>
                    <input
                      type="text"
                      name="course"
                      placeholder="e.g., B.Tech, M.Tech, BCA"
                      value={form.course}
                      onChange={handleChange}
                      required
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: errors.course ? '1px solid #dc2626' : '1px solid #e2e8f0',
                        borderRadius: '10px',
                        fontSize: 14,
                        boxSizing: 'border-box',
                        transition: 'all 0.3s',
                        outline: 'none'
                      }}
                      onFocus={(e) => e.target.style.borderColor = errors.course ? '#dc2626' : '#10b981'}
                      onBlur={(e) => e.target.style.borderColor = errors.course ? '#dc2626' : '#e2e8f0'}
                    />
                    {errors.course && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>✗ {errors.course}</div>}
                  </div>

                  <div style={{ background: '#dbeafe', padding: 12, borderRadius: 8, fontSize: 13, color: '#1e40af' }}>
                    💡 You can complete your profile (skills, bio, portfolio) after registration
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={isLoading}
                style={{
                  background: isLoading ? '#cbd5e1' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: '#fff',
                  padding: '12px 16px',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s',
                  marginTop: 8,
                  boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)'
                }}
                onMouseEnter={(e) => {
                  if (!isLoading) {
                    e.target.style.boxShadow = '0 6px 25px rgba(16, 185, 129, 0.4)';
                    e.target.style.transform = 'translateY(-2px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isLoading) {
                    e.target.style.boxShadow = '0 4px 15px rgba(16, 185, 129, 0.3)';
                    e.target.style.transform = 'translateY(0)';
                  }
                }}
              >
                {isLoading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>

            <div style={{ marginTop: 24, paddingTop: 24, borderTop: '1px solid #e2e8f0', textAlign: 'center' }}>
              <p style={{ fontSize: 14, color: '#64748b', margin: '0 0 12px 0' }}>Already have an account?</p>
              <Link to="/login" style={{
                color: '#10b981',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: 14,
                transition: 'all 0.2s'
              }} onMouseEnter={(e) => e.target.style.textDecoration = 'underline'} onMouseLeave={(e) => e.target.style.textDecoration = 'none'}>
                Sign in here →
              </Link>
            </div>

            <Link to="/" style={{
              display: 'block',
              textAlign: 'center',
              marginTop: 16,
              color: '#94a3b8',
              textDecoration: 'none',
              fontSize: 13,
              transition: 'color 0.2s'
            }} onMouseEnter={(e) => e.target.style.color = '#475569'} onMouseLeave={(e) => e.target.style.color = '#94a3b8'}>
              ← Back to home
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

