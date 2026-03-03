import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';

const features = [
  {
    title: 'Smart Task Management',
    description: 'Faculty create skill-tagged tasks with rewards. Students discover opportunities matched to their abilities and interests.',
    icon: '📋',
    color: '#3b82f6',
    gradient: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
  },
  {
    title: 'AI-Powered Matching',
    description: 'Intelligent algorithms connect students with perfect-fit tasks based on skills, past performance, and learning goals.',
    icon: '🎯',
    color: '#8b5cf6',
    gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'
  },
  {
    title: 'Real-time Tracking',
    description: 'Monitor application status, deadlines, and progress. Get instant notifications for task updates and selections.',
    icon: '📊',
    color: '#ec4899',
    gradient: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)'
  },
  {
    title: 'Rewards & Recognition',
    description: 'Earn points and badges for completed work. Build credibility with faculty endorsements and peer ratings.',
    icon: '⭐',
    color: '#f59e0b',
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
  },
  {
    title: 'Verified Portfolio',
    description: 'Auto-generated portfolios showcase completed tasks, skills earned, and faculty feedback for recruiters.',
    icon: '📖',
    color: '#10b981',
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
  },
  {
    title: 'Smart Feedback',
    description: 'Faculty provide ratings and constructive feedback. Students track improvement and identify growth areas.',
    icon: '💬',
    color: '#06b6d4',
    gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)'
  }
];

const stats = [
  { value: '1000+', label: 'Active Students', icon: '👨‍🎓' },
  { value: '100+', label: 'Faculty Members', icon: '👨‍🏫' },
  { value: '5000+', label: 'Tasks Completed', icon: '✅' },
  { value: '98%', label: 'Satisfaction Rate', icon: '⭐' }
];

const benefits = [
  {
    title: 'For Students',
    icon: '🎓',
    points: [
      'Discover opportunities matched to your skills and interests',
      'Build a verified portfolio of real-world work and projects',
      'Earn recognition through points, badges, and faculty endorsements',
      'Track your skill development and career readiness',
      'Get instant notifications for new opportunities and selections',
      'Receive constructive feedback to improve continuously'
    ],
    color: '#3b82f6',
    buttonText: 'Start as Student',
    link: '/register/student'
  },
  {
    title: 'For Faculty',
    icon: '👨‍🏫',
    points: [
      'Create and manage skill-tagged tasks with ease',
      'Review student applications and select top candidates',
      'Provide ratings and feedback to guide student growth',
      'Track task completion and student engagement',
      'Build a network of skilled, motivated students',
      'Streamline administrative workflows with automation'
    ],
    color: '#8b5cf6',
    buttonText: 'Join as Faculty',
    link: '/register/faculty'
  }
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.2], [0, -50]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      background: '#0f172a',
      overflow: 'hidden',
      position: 'relative'
    }}>
      {/* Animated Background Gradient */}
      <motion.div
        animate={{
          background: [
            'radial-gradient(circle at 20% 20%, rgba(59, 130, 246, 0.15) 0%, transparent 50%)',
            'radial-gradient(circle at 80% 80%, rgba(139, 92, 246, 0.15) 0%, transparent 50%)',
            'radial-gradient(circle at 20% 80%, rgba(236, 72, 153, 0.15) 0%, transparent 50%)',
            'radial-gradient(circle at 80% 20%, rgba(59, 130, 246, 0.15) 0%, transparent 50%)'
          ]
        }}
        transition={{ duration: 20, repeat: Infinity }}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 0,
          pointerEvents: 'none'
        }}
      />

      {/* Navigation Bar */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          background: scrolled ? 'rgba(15, 23, 42, 0.98)' : 'transparent',
          backdropFilter: scrolled ? 'blur(20px)' : 'none',
          borderBottom: scrolled ? '1px solid rgba(255, 255, 255, 0.1)' : 'none',
          transition: 'all 0.3s ease',
          padding: '20px 0'
        }}
      >
        <div style={{
          maxWidth: 1400,
          margin: '0 auto',
          padding: '0 40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <motion.div
            whileHover={{ scale: 1.05 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              cursor: 'pointer'
            }}
          >
            <div style={{
              width: 48,
              height: 48,
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
              boxShadow: '0 8px 24px rgba(59, 130, 246, 0.4)'
            }}>
              🎓
            </div>
            <span style={{
              fontSize: 28,
              fontWeight: 900,
              color: '#fff',
              letterSpacing: '-0.5px'
            }}>
              CampusConnect
            </span>
          </motion.div>

          <div style={{
            display: 'flex',
            gap: 40,
            alignItems: 'center'
          }}>
            <motion.a
              href="#features"
              whileHover={{ scale: 1.05, color: '#3b82f6' }}
              style={{
                color: '#cbd5e1',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: 16,
                transition: 'color 0.2s'
              }}
            >
              Features
            </motion.a>
            <motion.a
              href="#benefits"
              whileHover={{ scale: 1.05, color: '#3b82f6' }}
              style={{
                color: '#cbd5e1',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: 16,
                transition: 'color 0.2s'
              }}
            >
              Benefits
            </motion.a>
            <Link to="/login">
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: '0 10px 30px rgba(59, 130, 246, 0.5)' }}
                whileTap={{ scale: 0.95 }}
                style={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                  color: '#fff',
                  border: 'none',
                  padding: '12px 28px',
                  borderRadius: '12px',
                  fontSize: 16,
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)',
                  transition: 'all 0.3s'
                }}
              >
                Login
              </motion.button>
            </Link>
            <Link to="/register">
              <motion.button
                whileHover={{ scale: 1.05, background: '#fff', color: '#0f172a' }}
                whileTap={{ scale: 0.95 }}
                style={{
                  background: 'transparent',
                  color: '#fff',
                  border: '2px solid #fff',
                  padding: '12px 28px',
                  borderRadius: '12px',
                  fontSize: 16,
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.3s'
                }}
              >
                Get Started
              </motion.button>
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* About CampusConnect Section */}
      <section
        id="about"
        style={{
          position: 'relative',
          padding: '120px 40px',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(18px)',
          zIndex: 1
        }}
      >
        <div
          style={{
            maxWidth: 1400,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)',
            gap: 60,
            alignItems: 'center',
            flexWrap: 'wrap'
          }}
        >
          {/* Left – Textual story about CampusConnect */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8 }}
          >
            <span
              style={{
                background:
                  'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(236, 72, 153, 0.2) 100%)',
                border: '1px solid rgba(59, 130, 246, 0.4)',
                color: '#60a5fa',
                fontSize: 14,
                padding: '8px 20px',
                borderRadius: '999px',
                fontWeight: 700,
                display: 'inline-block',
                backdropFilter: 'blur(10px)',
                marginBottom: 24,
                letterSpacing: '0.12em'
              }}
            >
              ABOUT CAMPUSCONNECT
            </span>
            <h2
              style={{
                fontSize: 50,
                fontWeight: 900,
                color: '#fff',
                marginBottom: 24,
                letterSpacing: '-2px',
                lineHeight: 1.1
              }}
            >
              The digital bridge between{' '}
              <span
                style={{
                  background:
                    'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #ec4899 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}
              >
                classrooms and real work
              </span>
              .
            </h2>
            <p
              style={{
                fontSize: 18,
                color: '#cbd5e1',
                marginBottom: 24,
                lineHeight: 1.8
              }}
            >
              CampusConnect is a task and opportunity hub designed specifically for
              universities and colleges. Faculty post skill-based tasks, research
              work, and micro‑projects, while students discover and apply to the
              ones that perfectly match their strengths and career goals.
            </p>
            <p
              style={{
                fontSize: 17,
                color: '#94a3b8',
                marginBottom: 32,
                lineHeight: 1.8
              }}
            >
              Every completed task feeds into a verified portfolio that highlights
              real contributions, feedback from mentors, and measurable impact.
              Instead of just grades on a transcript, students build a living
              profile of skills that can be showcased to recruiters, startup
              founders, and academic committees.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 20,
                marginBottom: 32
              }}
            >
              <motion.div
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                style={{
                  padding: 20,
                  borderRadius: 18,
                  border: '1px solid rgba(56, 189, 248, 0.4)',
                  background: 'radial-gradient(circle at 0% 0%, rgba(56, 189, 248, 0.2), transparent)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6
                }}
              >
                <span style={{ fontSize: 24 }}>🧭</span>
                <span
                  style={{
                    fontWeight: 700,
                    color: '#e5e7eb',
                    fontSize: 16
                  }}
                >
                  Guided student journeys
                </span>
                <span
                  style={{
                    fontSize: 14,
                    color: '#9ca3af'
                  }}
                >
                  Paths that move students from campus tasks to industry‑ready experience.
                </span>
              </motion.div>

              <motion.div
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                style={{
                  padding: 20,
                  borderRadius: 18,
                  border: '1px solid rgba(147, 197, 253, 0.4)',
                  background:
                    'radial-gradient(circle at 100% 0%, rgba(147, 197, 253, 0.18), transparent)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6
                }}
              >
                <span style={{ fontSize: 24 }}>🏛️</span>
                <span
                  style={{
                    fontWeight: 700,
                    color: '#e5e7eb',
                    fontSize: 16
                  }}
                >
                  Designed for campuses
                </span>
                <span
                  style={{
                    fontSize: 14,
                    color: '#9ca3af'
                  }}
                >
                  Built with faculty workflows, department needs, and student life in mind.
                </span>
              </motion.div>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 16,
                alignItems: 'center'
              }}
            >
              <Link to="/register">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.96 }}
                  style={{
                    background:
                      'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #ec4899 100%)',
                    color: '#fff',
                    border: 'none',
                    padding: '14px 32px',
                    borderRadius: 999,
                    fontSize: 16,
                    fontWeight: 800,
                    cursor: 'pointer',
                    boxShadow: '0 12px 35px rgba(59, 130, 246, 0.55)'
                  }}
                >
                  Create your CampusConnect account
                </motion.button>
              </Link>
              <span
                style={{
                  fontSize: 14,
                  color: '#64748b',
                  maxWidth: 260,
                  lineHeight: 1.6
                }}
              >
                No long setup. Start connecting students and faculty in minutes.
              </span>
            </div>
          </motion.div>

          {/* Right – Visual campus themed preview */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9 }}
            style={{ position: 'relative' }}
          >
            {/* Glowing back panel */}
            <motion.div
              animate={{ opacity: [0.6, 1, 0.6], scale: [0.98, 1.02, 0.98] }}
              transition={{ duration: 6, repeat: Infinity }}
              style={{
                position: 'absolute',
                inset: -30,
                background:
                  'radial-gradient(circle at 10% 0%, rgba(59,130,246,0.45), transparent 60%), radial-gradient(circle at 100% 100%, rgba(236,72,153,0.4), transparent 55%)',
                filter: 'blur(18px)',
                opacity: 0.7
              }}
            />

            <div
              style={{
                position: 'relative',
                borderRadius: 28,
                padding: 26,
                background: 'rgba(15, 23, 42, 0.92)',
                border: '1px solid rgba(148, 163, 184, 0.35)',
                boxShadow:
                  '0 25px 60px rgba(15, 23, 42, 0.85), 0 0 0 1px rgba(15, 23, 42, 0.8)'
              }}
            >
              {/* Top status bar */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 16
                }}
              >
                <div style={{ display: 'flex', gap: 6 }}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '999px',
                      background: '#ef4444'
                    }}
                  />
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '999px',
                      background: '#f97316'
                    }}
                  />
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '999px',
                      background: '#22c55e'
                    }}
                  />
                </div>
                <span
                  style={{
                    fontSize: 12,
                    color: '#64748b',
                    fontWeight: 500
                  }}
                >
                  CampusConnect · Live view
                </span>
              </div>

              {/* Mock cards representing dashboard */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.2fr 1fr',
                  gap: 18,
                  marginTop: 12
                }}
              >
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                  style={{
                    padding: 16,
                    borderRadius: 18,
                    background:
                      'linear-gradient(145deg, rgba(30,64,175,0.9), rgba(30,64,175,0.2))',
                    border: '1px solid rgba(59, 130, 246, 0.6)',
                    color: '#e5e7eb',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6
                  }}
                >
                  <span style={{ fontSize: 13, opacity: 0.9 }}>Student snapshot</span>
                  <span style={{ fontSize: 22, fontWeight: 800 }}>Your active tasks</span>
                  <span style={{ fontSize: 13, opacity: 0.8 }}>
                    3 tasks in progress · 2 applications pending review
                  </span>
                </motion.div>

                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                  style={{
                    padding: 16,
                    borderRadius: 18,
                    background:
                      'linear-gradient(145deg, rgba(88,28,135,0.9), rgba(30,64,175,0.15))',
                    border: '1px solid rgba(147, 51, 234, 0.6)',
                    color: '#f9fafb',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6
                  }}
                >
                  <span style={{ fontSize: 12, opacity: 0.9 }}>Faculty insights</span>
                  <span style={{ fontSize: 20, fontWeight: 800 }}>Top students</span>
                  <span style={{ fontSize: 12, opacity: 0.8 }}>
                    View consistent performers across your tasks.
                  </span>
                </motion.div>
              </div>

              <div
                style={{
                  marginTop: 18,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: 14
                }}
              >
                {[
                  { label: 'Active students', value: '1,248' },
                  { label: 'Live tasks', value: '87' },
                  { label: 'Avg. rating', value: '4.8/5' }
                ].map((item) => (
                  <motion.div
                    key={item.label}
                    whileHover={{ y: -3 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                    style={{
                      padding: 12,
                      borderRadius: 14,
                      background: 'rgba(15, 23, 42, 0.9)',
                      border: '1px solid rgba(148, 163, 184, 0.5)'
                    }}
                  >
                    <div
                      style={{
                        fontSize: 11,
                        color: '#9ca3af',
                        marginBottom: 4
                      }}
                    >
                      {item.label}
                    </div>
                    <div
                      style={{
                        fontSize: 18,
                        fontWeight: 800,
                        color: '#e5e7eb'
                      }}
                    >
                      {item.value}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Hero Section – now follows the About section, still full-width visual */}
      <motion.section
        style={{
          opacity: heroOpacity,
          y: heroY,
          position: 'relative',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          zIndex: 1,
          paddingTop: 100
        }}
      >
        {/* Animated Particles */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: 'hidden',
          pointerEvents: 'none'
        }}>
          {[...Array(30)].map((_, i) => (
            <motion.div
              key={i}
              initial={{
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                opacity: 0
              }}
              animate={{
                y: [null, Math.random() * -800],
                opacity: [0, 0.6, 0]
              }}
              transition={{
                duration: Math.random() * 15 + 10,
                repeat: Infinity,
                delay: Math.random() * 5
              }}
              style={{
                position: 'absolute',
                width: Math.random() * 6 + 2,
                height: Math.random() * 6 + 2,
                background: ['#3b82f6', '#8b5cf6', '#ec4899'][Math.floor(Math.random() * 3)],
                borderRadius: '50%',
                boxShadow: `0 0 ${Math.random() * 20 + 10}px currentColor`
              }}
            />
          ))}
        </div>

        <div style={{
          maxWidth: 1400,
          margin: '0 auto',
          padding: '0 40px',
          position: 'relative',
          zIndex: 2
        }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            style={{ textAlign: 'center', marginBottom: 60 }}
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              style={{ marginBottom: 32 }}
            >
              <span style={{
                background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(139, 92, 246, 0.2) 100%)',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                color: '#60a5fa',
                fontSize: 15,
                padding: '10px 24px',
                borderRadius: '30px',
                fontWeight: 700,
                display: 'inline-block',
                backdropFilter: 'blur(10px)'
              }}>
                🚀 Where Skills Meet Opportunities
              </span>
            </motion.div>

            {/* Main Heading */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              style={{
                fontSize: 88,
                fontWeight: 900,
                margin: '0 0 32px 0',
                lineHeight: 1.1,
                color: '#fff',
                letterSpacing: '-3px',
                textShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
              }}
            >
              Transform Your
              <br />
              <span style={{
                background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #ec4899 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                Campus Experience
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              style={{
                fontSize: 24,
                color: '#cbd5e1',
                margin: '0 auto 48px',
                maxWidth: 900,
                lineHeight: 1.7,
                fontWeight: 400
              }}
            >
              CampusConnect bridges the gap between academic learning and real-world skill development.
              Connect students with meaningful opportunities, track progress, and build verified portfolios.
            </motion.p>

            {/* Key Points */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              style={{
                display: 'flex',
                gap: 40,
                justifyContent: 'center',
                alignItems: 'center',
                margin: '0 auto 50px',
                flexWrap: 'wrap'
              }}
            >
              {[
                { icon: '🎯', title: 'AI Matching', desc: 'Smart task recommendations' },
                { icon: '⭐', title: 'Gamification', desc: 'Earn points & badges' },
                { icon: '📊', title: 'Analytics', desc: 'Track your growth' }
              ].map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7 + i * 0.1 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    padding: '20px 28px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '16px',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    cursor: 'pointer'
                  }}
                >
                  <span style={{ fontSize: 36 }}>{item.icon}</span>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: 16, color: '#fff', fontWeight: 700 }}>{item.title}</div>
                    <div style={{ fontSize: 13, color: '#94a3b8', fontWeight: 500 }}>{item.desc}</div>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              style={{
                display: 'flex',
                gap: 20,
                justifyContent: 'center',
                flexWrap: 'wrap',
                marginBottom: 80
              }}
            >
              <Link to="/register">
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: '0 20px 50px rgba(59, 130, 246, 0.6)' }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                    color: '#fff',
                    border: 'none',
                    padding: '18px 48px',
                    borderRadius: '14px',
                    fontSize: 20,
                    fontWeight: 800,
                    cursor: 'pointer',
                    boxShadow: '0 10px 30px rgba(59, 130, 246, 0.5)',
                    transition: 'all 0.3s'
                  }}
                >
                  ✨ Get Started Free
                </motion.button>
              </Link>
              <motion.a
                href="#features"
                whileHover={{ scale: 1.05, background: 'rgba(255, 255, 255, 0.15)' }}
                whileTap={{ scale: 0.95 }}
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  backdropFilter: 'blur(10px)',
                  color: '#fff',
                  border: '2px solid rgba(255, 255, 255, 0.2)',
                  padding: '18px 48px',
                  borderRadius: '14px',
                  fontSize: 20,
                  fontWeight: 800,
                  cursor: 'pointer',
                  textDecoration: 'none',
                  display: 'inline-block',
                  transition: 'all 0.3s'
                }}
              >
                📚 Explore Features
              </motion.a>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1 }}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 28,
                maxWidth: 1100,
                margin: '0 auto'
              }}
            >
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 1.1 + i * 0.1 }}
                  whileHover={{ scale: 1.08, y: -8 }}
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(10px)',
                    padding: '28px',
                    borderRadius: '20px',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    textAlign: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ fontSize: 42, marginBottom: 12 }}>{stat.icon}</div>
                  <div style={{
                    fontSize: 48,
                    fontWeight: 900,
                    color: '#fff',
                    marginBottom: 8,
                    letterSpacing: '-1px'
                  }}>
                    {stat.value}
                  </div>
                  <div style={{
                    fontSize: 15,
                    color: '#94a3b8',
                    fontWeight: 600
                  }}>
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, 15, 0] }}
          transition={{
            opacity: { delay: 1.5 },
            y: { repeat: Infinity, duration: 2 }
          }}
          style={{
            position: 'absolute',
            bottom: 60,
            left: '50%',
            transform: 'translateX(-50%)',
            color: '#94a3b8',
            fontSize: 40,
            cursor: 'pointer',
            zIndex: 10
          }}
        >
          ↓
        </motion.div>
      </motion.section>

      {/* Features Section */}
      <section
        id="features"
        style={{
          position: 'relative',
          padding: '120px 40px',
          background: 'rgba(15, 23, 42, 0.5)',
          backdropFilter: 'blur(10px)',
          zIndex: 1
        }}
      >
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            style={{ textAlign: 'center', marginBottom: 80 }}
          >
            <span style={{
              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(139, 92, 246, 0.2) 100%)',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              color: '#60a5fa',
              fontSize: 14,
              padding: '8px 20px',
              borderRadius: '30px',
              fontWeight: 700,
              display: 'inline-block',
              backdropFilter: 'blur(10px)',
              marginBottom: 24
            }}>
              POWERFUL FEATURES
            </span>
            <h2 style={{
              fontSize: 56,
              fontWeight: 900,
              color: '#fff',
              marginBottom: 20,
              letterSpacing: '-2px'
            }}>
              Everything You Need
            </h2>
            <p style={{
              fontSize: 22,
              color: '#94a3b8',
              maxWidth: 700,
              margin: '0 auto',
              lineHeight: 1.6
            }}>
              Comprehensive tools for skill-building, task management, and career development
            </p>
          </motion.div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
            gap: 32
          }}>
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                whileHover={{
                  y: -12,
                  boxShadow: `0 25px 50px ${feature.color}40`
                }}
                style={{
                  background: 'rgba(30, 41, 59, 0.4)',
                  backdropFilter: 'blur(10px)',
                  padding: 40,
                  borderRadius: '24px',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  cursor: 'pointer',
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {/* Gradient Accent */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 4,
                  background: feature.gradient
                }} />

                <div style={{
                  width: 72,
                  height: 72,
                  background: `${feature.color}20`,
                  borderRadius: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 36,
                  marginBottom: 24,
                  border: `2px solid ${feature.color}30`
                }}>
                  {feature.icon}
                </div>
                <h3 style={{
                  fontSize: 24,
                  fontWeight: 800,
                  color: '#fff',
                  marginBottom: 16
                }}>
                  {feature.title}
                </h3>
                <p style={{
                  fontSize: 17,
                  color: '#94a3b8',
                  lineHeight: 1.7,
                  margin: 0
                }}>
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section
        id="benefits"
        style={{
          position: 'relative',
          padding: '120px 40px',
          zIndex: 1
        }}
      >
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            style={{ textAlign: 'center', marginBottom: 80 }}
          >
            <span style={{
              background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(236, 72, 153, 0.2) 100%)',
              border: '1px solid rgba(139, 92, 246, 0.3)',
              color: '#a78bfa',
              fontSize: 14,
              padding: '8px 20px',
              borderRadius: '30px',
              fontWeight: 700,
              display: 'inline-block',
              backdropFilter: 'blur(10px)',
              marginBottom: 24
            }}>
              WHO WE SERVE
            </span>
            <h2 style={{
              fontSize: 56,
              fontWeight: 900,
              color: '#fff',
              marginBottom: 20,
              letterSpacing: '-2px'
            }}>
              Built for Everyone
            </h2>
            <p style={{
              fontSize: 22,
              color: '#94a3b8',
              maxWidth: 700,
              margin: '0 auto',
              lineHeight: 1.6
            }}>
              Tailored experiences for students and faculty members
            </p>
          </motion.div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
            gap: 48
          }}>
            {benefits.map((benefit, idx) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, x: idx === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                whileHover={{ y: -10 }}
                style={{
                  background: `linear-gradient(135deg, ${benefit.color}10 0%, ${benefit.color}05 100%)`,
                  backdropFilter: 'blur(10px)',
                  padding: 48,
                  borderRadius: '28px',
                  border: `2px solid ${benefit.color}30`,
                  cursor: 'pointer'
                }}
              >
                <div style={{ fontSize: 64, marginBottom: 24 }}>
                  {benefit.icon}
                </div>
                <h3 style={{
                  fontSize: 32,
                  fontWeight: 900,
                  color: '#fff',
                  marginBottom: 32
                }}>
                  {benefit.title}
                </h3>
                <ul style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: '0 0 40px 0',
                  color: '#cbd5e1',
                  fontSize: 17,
                  lineHeight: 2.2
                }}>
                  {benefit.points.map((point, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      style={{
                        marginBottom: 16,
                        display: 'flex',
                        alignItems: 'start'
                      }}
                    >
                      <span style={{
                        marginRight: 16,
                        color: benefit.color,
                        fontSize: 20,
                        fontWeight: 900
                      }}>✓</span>
                      {point}
                    </motion.li>
                  ))}
                </ul>
                <Link to={benefit.link}>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    style={{
                      background: `linear-gradient(135deg, ${benefit.color} 0%, ${benefit.color}dd 100%)`,
                      color: '#fff',
                      border: 'none',
                      padding: '16px 32px',
                      borderRadius: '14px',
                      fontSize: 18,
                      fontWeight: 700,
                      cursor: 'pointer',
                      width: '100%',
                      boxShadow: `0 8px 24px ${benefit.color}50`
                    }}
                  >
                    {benefit.buttonText} →
                  </motion.button>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{
        position: 'relative',
        padding: '120px 40px',
        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
        backdropFilter: 'blur(10px)',
        zIndex: 1
      }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          style={{
            maxWidth: 900,
            margin: '0 auto',
            textAlign: 'center',
            background: 'rgba(30, 41, 59, 0.4)',
            backdropFilter: 'blur(10px)',
            padding: 80,
            borderRadius: '32px',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}
        >
          <h2 style={{
            fontSize: 52,
            fontWeight: 900,
            color: '#fff',
            marginBottom: 24,
            letterSpacing: '-2px'
          }}>
            Ready to Transform Your Campus?
          </h2>
          <p style={{
            fontSize: 22,
            color: '#94a3b8',
            marginBottom: 48,
            lineHeight: 1.7
          }}>
            Join thousands of students and faculty already using CampusConnect to build skills and create opportunities.
          </p>
          <Link to="/register">
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 20px 50px rgba(59, 130, 246, 0.6)' }}
              whileTap={{ scale: 0.95 }}
              style={{
                background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                color: '#fff',
                border: 'none',
                padding: '20px 60px',
                borderRadius: '16px',
                fontSize: 22,
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 10px 30px rgba(59, 130, 246, 0.5)',
                transition: 'all 0.3s'
              }}
            >
              🚀 Get Started Now - It's Free!
            </motion.button>
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer style={{
        position: 'relative',
        padding: '60px 40px 40px',
        background: 'rgba(15, 23, 42, 0.9)',
        backdropFilter: 'blur(10px)',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        zIndex: 1
      }}>
        <div style={{
          maxWidth: 1400,
          margin: '0 auto',
          textAlign: 'center'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
            marginBottom: 24
          }}>
            <div style={{
              width: 48,
              height: 48,
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24
            }}>
              🎓
            </div>
            <span style={{
              fontSize: 28,
              fontWeight: 900,
              color: '#fff',
              letterSpacing: '-0.5px'
            }}>
              CampusConnect
            </span>
          </div>
          <p style={{
            color: '#94a3b8',
            fontSize: 16,
            marginBottom: 32
          }}>
            Bridging the gap between learning and opportunity
          </p>
          <div style={{
            padding: '24px 0',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#64748b',
            fontSize: 14
          }}>
            © 2026 CampusConnect. All rights reserved. Built with ❤️ for students and educators.
          </div>
        </div>
      </footer>
    </div>
  );
}
