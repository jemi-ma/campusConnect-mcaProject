import React, { useEffect } from 'react';
import { useAuth } from '../App.jsx';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (user.role === 'student') {
      navigate('/student/dashboard');
    } else if (user.role === 'faculty') {
      navigate('/faculty/dashboard');
    } else if (user.role === 'admin') {
      navigate('/admin/dashboard');
    }
  }, [user, navigate]);

  return null; // This component will redirect based on user role
}

