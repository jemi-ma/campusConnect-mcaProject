import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useAuth } from '../App.jsx';
import StudentLayout from '../components/StudentLayout';
import { User, Award, Target } from 'lucide-react';

export default function StudentProfilePage({ apiBase }) {
  const { token, user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    rollNumber: '',
    course: '',
    bio: '',
    phoneNumber: '',
    github: '',
    linkedin: ''
  });

  const [newSkill, setNewSkill] = useState({ name: '', level: 'Beginner', category: '' });
  const [newAchievement, setNewAchievement] = useState({ title: '', description: '', date: '', issuer: '', document: null });
  const [phoneError, setPhoneError] = useState('');

  useEffect(() => {
    loadProfileData();
  }, [token, apiBase]);

  const loadProfileData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };

      // Load user profile
      const profileRes = await axios.get(`${apiBase}/users/me`, { headers });
      setProfile(profileRes.data);

      // Set form data with existing profile info
      setFormData({
        name: profileRes.data.name || '',
        email: profileRes.data.email || '',
        department: profileRes.data.department || '',
        rollNumber: profileRes.data.rollNumber || '',
        course: profileRes.data.course || '',
        bio: profileRes.data.bio || '',
        phoneNumber: profileRes.data.phoneNumber || '',
        github: profileRes.data.github || '',
        linkedin: profileRes.data.linkedin || ''
      });

      // Load skills
      const skillsRes = await axios.get(`${apiBase}/skills/${profileRes.data._id}`, { headers });
      setSkills(skillsRes.data.skills || []);

      // Load achievements
      const achievementsRes = await axios.get(`${apiBase}/achievements/${profileRes.data._id}`, { headers });
      setAchievements(achievementsRes.data.achievements || []);

    } catch (err) {
      console.error('Error loading profile data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === 'phoneNumber') {
      // Validate phone number format (allowing up to 10 digits during typing)
      const phoneRegex = /^[0-9]{0,10}$/;
      if (value && !phoneRegex.test(value)) {
        setPhoneError('Phone number can only contain digits');
      } else {
        setPhoneError('');
      }
    }

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate phone number before submitting
    if (formData.phoneNumber && formData.phoneNumber.trim() !== '') {
      const phoneRegex = /^[0-9]+$/;
      if (!phoneRegex.test(formData.phoneNumber) || formData.phoneNumber.length !== 10) {
        setPhoneError('Phone number must be exactly 10 digits');
        return;
      }
    }

    // Prepare only allowed fields for update
    const updateData = {};
    if (formData.name) updateData.name = formData.name;
    if (formData.department) updateData.department = formData.department;
    if (formData.rollNumber) updateData.rollNumber = formData.rollNumber;
    if (formData.course) updateData.course = formData.course;
    if (formData.phoneNumber) updateData.phoneNumber = formData.phoneNumber;
    if (formData.bio) updateData.bio = formData.bio;
    if (formData.year) updateData.year = formData.year;
    if (formData.enrollmentYear) updateData.enrollmentYear = formData.enrollmentYear;
    if (formData.cgpa) updateData.cgpa = formData.cgpa;
    if (formData.github) updateData.github = formData.github;
    if (formData.linkedin) updateData.linkedin = formData.linkedin;

    console.log('Sending profile update request with data:', updateData);

    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.put(`${apiBase}/users/me`, updateData, { headers });
      setEditing(false);
      loadProfileData(); // Reload to get updated data
    } catch (err) {
      console.error('Error updating profile:', err);
      if (err.response && err.response.data && err.response.data.errors) {
        console.error('Validation errors:', err.response.data.errors);
        alert('Validation error: ' + err.response.data.errors.map(e => e.msg).join(', '));
      }
    }
  };

  const addSkill = async () => {
    if (!newSkill.name.trim()) return;

    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.post(`${apiBase}/skills`, newSkill, { headers });
      setNewSkill({ name: '', level: 'Beginner', category: '' });
      loadProfileData(); // Reload skills
    } catch (err) {
      console.error('Error adding skill:', err);
    }
  };

  const addAchievement = async () => {
    if (!newAchievement.title.trim()) {
      alert('Title is required');
      return;
    }

    // Validate date format
    if (!newAchievement.date) {
      alert('Date is required');
      return;
    }

    const date = new Date(newAchievement.date);
    if (isNaN(date.getTime())) {
      alert('Invalid date format');
      return;
    }

    // Check if date is in the future
    if (date > new Date()) {
      alert('Date cannot be in the future');
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };

      if (newAchievement.document) {
        // Handle file upload
        const formData = new FormData();
        formData.append('title', newAchievement.title);
        formData.append('description', newAchievement.description);
        formData.append('issuer', newAchievement.issuer);
        formData.append('date', newAchievement.date);
        formData.append('document', newAchievement.document);

        await axios.post(`${apiBase}/achievements`, formData, {
          headers: {
            ...headers,
            'Content-Type': 'multipart/form-data'
          }
        });
      } else {
        // Handle regular submission without file
        await axios.post(`${apiBase}/achievements`, newAchievement, { headers });
      }

      setNewAchievement({ title: '', description: '', date: '', issuer: '', document: null });
      loadProfileData(); // Reload achievements
    } catch (err) {
      console.error('Error adding achievement:', err);
      if (err.response?.data?.error) {
        alert('Error adding achievement: ' + err.response.data.error);
      } else if (err.response?.data?.message) {
        alert('Error adding achievement: ' + err.response.data.message);
      } else {
        alert('Error adding achievement: ' + err.message);
      }
    }
  };

  const deleteSkill = async (skillId) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.delete(`${apiBase}/skills/${skillId}`, { headers });
      loadProfileData(); // Reload skills
    } catch (err) {
      console.error('Error deleting skill:', err);
    }
  };

  const deleteAchievement = async (achievementId) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.delete(`${apiBase}/achievements/${achievementId}`, { headers });
      loadProfileData(); // Reload achievements
    } catch (err) {
      console.error('Error deleting achievement:', err);
    }
  };

  if (loading) {
    return (
      <StudentLayout title="Student Profile" subtitle="Loading your profile...">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          >
            <User size={48} color="white" />
          </motion.div>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout title="Student Profile" subtitle="Manage your profile, skills, and achievements">
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header summary card */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          style={{
            marginBottom: 30,
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: 20,
            padding: 24,
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.15)',
            display: 'flex',
            alignItems: 'center',
            gap: 20
          }}
        >
          <div style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #2563eb, #1e40af)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: 32,
            fontWeight: 700,
          }}>
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: 28, fontWeight: 700, color: '#0f172a', margin: 0 }}>
              {profile?.name || user?.name || 'Your Profile'}
            </h1>
            <p style={{ fontSize: 14, color: '#64748b', marginTop: 4 }}>
              {profile?.department || 'Department not set'} • {profile?.course || 'Course not set'} • {profile?.rollNumber || 'Roll number not set'}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 14, color: '#64748b', marginBottom: 4 }}>CampusConnect status</div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 999,
              background: 'rgba(34, 197, 94, 0.1)',
              color: '#16a34a',
              fontSize: 12,
              fontWeight: 600
            }}>
              <Target size={14} />
              Active learner
            </div>
          </div>
        </motion.div>

        {/* Tab Navigation */}
        <div style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '24px',
          borderBottom: '1px solid rgba(148, 163, 184, 0.4)',
          paddingBottom: '8px'
        }}>
          {[
            { id: 'profile', label: 'Profile', icon: User },
            { id: 'skills', label: 'Skills', icon: Target },
            { id: 'achievements', label: 'Achievements', icon: Award }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '10px 18px',
                background: activeTab === tab.id ? 'rgba(37, 99, 235, 0.15)' : 'transparent',
                color: activeTab === tab.id ? '#1d4ed8' : '#475569',
                border: 'none',
                borderRadius: 999,
                cursor: 'pointer',
                fontWeight: activeTab === tab.id ? 600 : 500,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 14,
                transition: 'all 0.2s ease'
              }}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: activeTab === 'profile' ? 1 : 0, y: activeTab === 'profile' ? 0 : 10 }}
          style={{
            display: activeTab === 'profile' ? 'block' : 'none',
            background: 'rgba(255, 255, 255, 0.96)',
            borderRadius: 20,
            padding: 30,
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
            marginBottom: 24
          }}
        >

          {/* Tab Navigation */}
          <div style={{
            display: 'flex',
            gap: '10px',
            marginBottom: '30px',
            borderBottom: '1px solid #e2e8f0',
            paddingBottom: '10px'
          }}>
            {[
              { id: 'profile', label: 'Profile' },
              { id: 'skills', label: 'Skills' },
              { id: 'achievements', label: 'Achievements' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '10px 20px',
                  background: activeTab === tab.id ? '#3b82f6' : 'transparent',
                  color: activeTab === tab.id ? 'white' : '#475569',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: activeTab === tab.id ? '600' : '400',
                  transition: 'all 0.2s'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ background: 'white', borderRadius: '12px', padding: '30px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: '600', color: '#1e293b', margin: 0 }}>
                  Personal Information
                </h2>
                <button
                  onClick={() => setEditing(!editing)}
                  style={{
                    padding: '8px 16px',
                    background: editing ? '#ef4444' : '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  {editing ? 'Cancel' : 'Edit Profile'}
                </button>
              </div>

              {editing ? (
                <form onSubmit={handleSubmit}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        style={{
                          width: '100%',
                          padding: '10px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                        Email *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        style={{
                          width: '100%',
                          padding: '10px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                        Department *
                      </label>
                      <input
                        type="text"
                        name="department"
                        value={formData.department}
                        onChange={handleInputChange}
                        required
                        style={{
                          width: '100%',
                          padding: '10px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                        Roll Number *
                      </label>
                      <input
                        type="text"
                        name="rollNumber"
                        value={formData.rollNumber}
                        onChange={handleInputChange}
                        required
                        style={{
                          width: '100%',
                          padding: '10px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                        Course *
                      </label>
                      <input
                        type="text"
                        name="course"
                        value={formData.course}
                        onChange={handleInputChange}
                        required
                        style={{
                          width: '100%',
                          padding: '10px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                        Phone
                      </label>
                      <input
                        type="tel"
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={handleInputChange}
                        style={{
                          width: '100%',
                          padding: '10px',
                          border: phoneError ? '2px solid #ef4444' : '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px'
                        }}
                      />
                      {phoneError && (
                        <div style={{
                          color: '#ef4444',
                          fontSize: '12px',
                          marginTop: '4px'
                        }}>
                          {phoneError}
                        </div>
                      )}
                    </div>

                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                        Bio
                      </label>
                      <textarea
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChange}
                        rows="3"
                        style={{
                          width: '100%',
                          padding: '10px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px',
                          resize: 'vertical'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                        GitHub Profile
                      </label>
                      <input
                        type="url"
                        name="github"
                        value={formData.github}
                        onChange={handleInputChange}
                        placeholder="https://github.com/username"
                        style={{
                          width: '100%',
                          padding: '10px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                        LinkedIn Profile
                      </label>
                      <input
                        type="url"
                        name="linkedin"
                        value={formData.linkedin}
                        onChange={handleInputChange}
                        placeholder="https://linkedin.com/in/username"
                        style={{
                          width: '100%',
                          padding: '10px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      style={{
                        padding: '10px 20px',
                        background: '#64748b',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      style={{
                        padding: '10px 20px',
                        background: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: '500'
                      }}
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#94a3b8', marginBottom: '4px' }}>
                      Full Name
                    </label>
                    <div style={{ fontSize: '16px', color: '#1e293b' }}>{profile?.name || 'Not set'}</div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#94a3b8', marginBottom: '4px' }}>
                      Email
                    </label>
                    <div style={{ fontSize: '16px', color: '#1e293b' }}>{profile?.email || 'Not set'}</div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#94a3b8', marginBottom: '4px' }}>
                      Department
                    </label>
                    <div style={{ fontSize: '16px', color: '#1e293b' }}>{profile?.department || 'Not set'}</div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#94a3b8', marginBottom: '4px' }}>
                      Roll Number
                    </label>
                    <div style={{ fontSize: '16px', color: '#1e293b' }}>{profile?.rollNumber || 'Not set'}</div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#94a3b8', marginBottom: '4px' }}>
                      Course
                    </label>
                    <div style={{ fontSize: '16px', color: '#1e293b' }}>{profile?.course || 'Not set'}</div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#94a3b8', marginBottom: '4px' }}>
                      Phone
                    </label>
                    <div style={{ fontSize: '16px', color: '#1e293b' }}>{profile?.phoneNumber || 'Not set'}</div>
                  </div>

                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#94a3b8', marginBottom: '4px' }}>
                      Bio
                    </label>
                    <div style={{ fontSize: '16px', color: '#1e293b' }}>{profile?.bio || 'No bio provided'}</div>
                  </div>

                  {profile?.github && (
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#94a3b8', marginBottom: '4px' }}>
                        GitHub
                      </label>
                      <a href={profile.github} target="_blank" rel="noopener noreferrer" style={{ fontSize: '16px', color: '#3b82f6' }}>
                        {profile.github}
                      </a>
                    </div>
                  )}

                  {profile?.linkedin && (
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#94a3b8', marginBottom: '4px' }}>
                        LinkedIn
                      </label>
                      <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" style={{ fontSize: '16px', color: '#3b82f6' }}>
                        {profile.linkedin}
                      </a>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* Skills Tab */}
          {activeTab === 'skills' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ background: 'white', borderRadius: '12px', padding: '30px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)' }}
            >
              <h2 style={{ fontSize: '24px', fontWeight: '600', color: '#1e293b', marginBottom: '20px' }}>
                Skills Management
              </h2>

              {/* Add New Skill */}
              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '15px' }}>
                  Add New Skill
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '15px', alignItems: 'end' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                      Skill Name *
                    </label>
                    <input
                      type="text"
                      value={newSkill.name}
                      onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                      placeholder="e.g., JavaScript, Python, React"
                      style={{
                        width: '100%',
                        padding: '10px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                      Level
                    </label>
                    <select
                      value={newSkill.level}
                      onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px'
                      }}
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                      <option value="Expert">Expert</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                      Category
                    </label>
                    <input
                      type="text"
                      value={newSkill.category}
                      onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                      placeholder="e.g., Programming, Design, Database"
                      style={{
                        width: '100%',
                        padding: '10px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <button
                    onClick={addSkill}
                    style={{
                      padding: '10px 20px',
                      background: '#10b981',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '500',
                      height: '42px'
                    }}
                  >
                    Add Skill
                  </button>
                </div>
              </div>

              {/* Skills List */}
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '15px' }}>
                  Your Skills ({skills.length})
                </h3>
                {skills.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                    No skills added yet. Start by adding your first skill above.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '15px' }}>
                    {skills.map(skill => (
                      <div key={skill._id} style={{
                        background: '#f1f5f9',
                        padding: '15px',
                        borderRadius: '8px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        <div>
                          <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>
                            {skill.name}
                          </div>
                          <div style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>
                            {skill.level} • {skill.category}
                          </div>
                        </div>
                        <button
                          onClick={() => deleteSkill(skill._id)}
                          style={{
                            padding: '6px 12px',
                            background: '#ef4444',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Achievements Tab */}
          {activeTab === 'achievements' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ background: 'white', borderRadius: '12px', padding: '30px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)' }}
            >
              <h2 style={{ fontSize: '24px', fontWeight: '600', color: '#1e293b', marginBottom: '20px' }}>
                Achievements & Certifications
              </h2>

              {/* Add New Achievement */}
              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '15px' }}>
                  Add New Achievement
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', gap: '15px', alignItems: 'end' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                      Title *
                    </label>
                    <input
                      type="text"
                      value={newAchievement.title}
                      onChange={(e) => setNewAchievement({ ...newAchievement, title: e.target.value })}
                      placeholder="e.g., Hackathon Winner, Certification Name"
                      style={{
                        width: '100%',
                        padding: '10px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                      Issuer/Organization
                    </label>
                    <input
                      type="text"
                      value={newAchievement.issuer}
                      onChange={(e) => setNewAchievement({ ...newAchievement, issuer: e.target.value })}
                      placeholder="e.g., Google, University Name"
                      style={{
                        width: '100%',
                        padding: '10px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                      Date *
                    </label>
                    <input
                      type="date"
                      value={newAchievement.date}
                      onChange={(e) => setNewAchievement({ ...newAchievement, date: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                      Description
                    </label>
                    <textarea
                      value={newAchievement.description}
                      onChange={(e) => setNewAchievement({ ...newAchievement, description: e.target.value })}
                      placeholder="Describe your achievement..."
                      rows="2"
                      style={{
                        width: '100%',
                        padding: '10px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        resize: 'vertical'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>
                      Upload Document
                    </label>
                    <input
                      type="file"
                      accept="application/pdf,image/*,.doc,.docx"
                      onChange={(e) => setNewAchievement({ ...newAchievement, document: e.target.files[0] })}
                      style={{
                        width: '100%',
                        padding: '8px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px'
                      }}
                    />
                    {newAchievement.document && (
                      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                        Selected: {newAchievement.document.name}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={addAchievement}
                    style={{
                      padding: '10px 20px',
                      background: '#10b981',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '500',
                      height: '42px'
                    }}
                  >
                    Add Achievement
                  </button>
                </div>
              </div>

              {/* Achievements List */}
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '15px' }}>
                  Your Achievements ({achievements.length})
                </h3>
                {achievements.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                    No achievements added yet. Start by adding your first achievement above.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gap: '15px' }}>
                    {achievements.map(achievement => (
                      <div key={achievement._id} style={{
                        background: '#f1f5f9',
                        padding: '20px',
                        borderRadius: '8px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start'
                      }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '8px' }}>
                            {achievement.title}
                          </div>
                          <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>
                            <strong>Issuer:</strong> {achievement.issuer}
                          </div>
                          <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>
                            <strong>Date:</strong> {new Date(achievement.date).toLocaleDateString()}
                          </div>
                          {achievement.description && (
                            <div style={{ fontSize: '14px', color: '#475569', fontStyle: 'italic' }}>
                              {achievement.description}
                            </div>
                          )}
                          {achievement.documentUrl && (
                            <div style={{ marginTop: '8px' }}>
                              <a
                                href={`${apiBase.split('/api')[0]}${achievement.documentUrl}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  fontSize: '14px',
                                  color: '#3b82f6',
                                  textDecoration: 'underline'
                                }}
                              >
                                View Document
                              </a>
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => deleteAchievement(achievement._id)}
                          style={{
                            padding: '6px 12px',
                            background: '#ef4444',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            marginLeft: '15px'
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </StudentLayout>
  );
}