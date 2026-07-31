import React, { useState, useEffect } from 'react';

const LandingPage = ({ onSetAuthMode, user, onGoToDashboard, onLogout }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const [floatingElements, setFloatingElements] = useState([
    { id: 1, x: 10, y: 20, delay: 0, icon: '🏙️' },
    { id: 2, x: 85, y: 15, delay: 1, icon: '📱' },
    { id: 3, x: 15, y: 70, delay: 2, icon: '📍' },
    { id: 4, x: 80, y: 75, delay: 3, icon: '👥' },
    { id: 5, x: 50, y: 85, delay: 4, icon: '⚡' },
  ]);

  const colors = {
    primary: { 50: '#f0fdf4', 100: '#dcfce7', 200: '#bbf7d0', 300: '#86efac', 400: '#4ade80', 500: '#22c55e', 600: '#16a34a', 700: '#15803d', 800: '#166534', 900: '#14532d' },
    blue: { 50: '#eff6ff', 100: '#dbeafe', 200: '#bfdbfe', 300: '#93c5fd', 400: '#60a5fa', 500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8', 800: '#1e40af', 900: '#1e3a8a' },
    neutral: { 50: '#f9fafb', 100: '#f3f4f6', 200: '#e5e7eb', 300: '#d1d5db', 400: '#9ca3af', 500: '#6b7280', 600: '#4b5563', 700: '#374151', 800: '#1f2937', 900: '#111827' }
  };

  const testimonials = [
    { name: 'Rajesh Kumar', role: 'Citizen', text: 'CivicPulse made it so easy to report potholes in my area. The issue was resolved within 48 hours!' },
    { name: 'Priya Sharma', role: 'Authority', text: 'The transparency and efficiency of this platform has transformed our civic management system.' },
    { name: 'Mohammed Ali', role: 'Officer', text: 'I can now track and assign issues to workers in real-time. The district-based filtering is excellent.' }
  ];

  const stats = [
    { value: '15,000+', label: 'Issues Reported' },
    { value: '12,500+', label: 'Issues Resolved' },
    { value: '350+', label: 'Active Workers' },
    { value: '120+', label: 'Officers On Duty' },
    { value: '95%', label: 'Citizen Satisfaction' },
    { value: '92%', label: 'On-Time Resolution' }
  ];

  const features = [
    { icon: '📝', title: 'Report Issues', description: 'Easily report civic issues with photos and location details from anywhere.' },
    { icon: '📊', title: 'Track Progress', description: 'Real-time tracking of your reported issues with transparent status updates.' },
    { icon: '🔔', title: 'Real-time Notifications', description: 'Get instant notifications when your issue status changes or is resolved.' },
    { icon: '📅', title: 'Transparent Timeline', description: 'Complete visibility into the issue resolution process with detailed timeline.' },
    { icon: '⭐', title: 'Rate & Feedback', description: 'Rate the service quality and provide feedback to improve civic services.' },
    { icon: '👥', title: 'Role-Based Access', description: 'Secure role-based access for Citizens, Authorities, Officers, and Workers.' }
  ];

  const workflow = [
    { icon: '👤', title: 'Citizen Reports Issue', description: 'Submit issue with details' },
    { icon: '🏛️', title: 'Authority Assigns Officer', description: 'Review and assign to officer' },
    { icon: '👮', title: 'Officer Assigns Worker', description: 'Delegate to appropriate worker' },
    { icon: '🔧', title: 'Worker Starts Work', description: 'Begin resolution process' },
    { icon: '📸', title: 'Worker Uploads Progress', description: 'Document with photos' },
    { icon: '✅', title: 'Authority Verifies', description: 'Review and approve work' },
    { icon: '⭐', title: 'Citizen Rates Service', description: 'Provide feedback' }
  ];

  const roles = [
    { icon: '👤', title: 'Citizen', description: 'Report issues, track progress, and rate services in your community.' },
    { icon: '🏛️', title: 'Authority', description: 'Oversee all issues, assign officers, and ensure quality service delivery.' },
    { icon: '👮', title: 'Officer', description: 'Manage assigned issues, coordinate workers, and monitor progress.' },
    { icon: '🔧', title: 'Worker', description: 'Execute assigned tasks, upload progress, and complete civic issues.' }
  ];

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div style={{ 
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
      color: isDarkMode ? '#f1f5f9' : '#1e293b',
      transition: 'background-color 0.3s ease, color 0.3s ease'
    }}>
      {/* Navigation */}
      <nav style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        backgroundColor: scrolled ? (isDarkMode ? 'rgba(15, 23, 42, 0.98)' : 'rgba(255, 255, 255, 0.98)') : (isDarkMode ? '#0f172a' : '#ffffff'),
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${isDarkMode ? '#1e293b' : '#e2e8f0'}`,
        padding: '0.75rem 2rem',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: scrolled ? (isDarkMode ? '0 4px 30px rgba(0, 0, 0, 0.3)' : '0 4px 30px rgba(0, 0, 0, 0.1)') : 'none'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', animation: 'fadeInDown 0.6s ease-out' }}>
            <span style={{ fontSize: '2.5rem', filter: 'drop-shadow(0 2px 8px rgba(34, 197, 94, 0.3))' }}>🏛️</span>
            <span style={{ 
              fontSize: '1.75rem', 
              fontWeight: '800', 
              background: 'linear-gradient(135deg, #22c55e 0%, #3b82f6 50%, #8b5cf6 100%)', 
              WebkitBackgroundClip: 'text', 
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.02em',
              textShadow: '0 2px 10px rgba(34, 197, 94, 0.2)'
            }}>CivicPulse</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
            <button 
              onClick={() => scrollToSection('home')} 
              style={{ 
                background: 'none', 
                border: 'none', 
                color: isDarkMode ? '#f1f5f9' : '#1e293b', 
                cursor: 'pointer', 
                fontSize: '1rem', 
                fontWeight: '600',
                padding: '0.5rem 1rem',
                borderRadius: '0.5rem',
                transition: 'all 0.3s ease',
                position: 'relative'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#22c55e';
                e.target.style.backgroundColor = isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = isDarkMode ? '#f1f5f9' : '#1e293b';
                e.target.style.backgroundColor = 'transparent';
              }}
            >
              Home
            </button>
            <button 
              onClick={() => scrollToSection('about')} 
              style={{ 
                background: 'none', 
                border: 'none', 
                color: isDarkMode ? '#f1f5f9' : '#1e293b', 
                cursor: 'pointer', 
                fontSize: '1rem', 
                fontWeight: '600',
                padding: '0.5rem 1rem',
                borderRadius: '0.5rem',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#22c55e';
                e.target.style.backgroundColor = isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = isDarkMode ? '#f1f5f9' : '#1e293b';
                e.target.style.backgroundColor = 'transparent';
              }}
            >
              About
            </button>
            <button 
              onClick={() => scrollToSection('features')} 
              style={{ 
                background: 'none', 
                border: 'none', 
                color: isDarkMode ? '#f1f5f9' : '#1e293b', 
                cursor: 'pointer', 
                fontSize: '1rem', 
                fontWeight: '600',
                padding: '0.5rem 1rem',
                borderRadius: '0.5rem',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#22c55e';
                e.target.style.backgroundColor = isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = isDarkMode ? '#f1f5f9' : '#1e293b';
                e.target.style.backgroundColor = 'transparent';
              }}
            >
              Features
            </button>
            <button 
              onClick={() => scrollToSection('how-it-works')} 
              style={{ 
                background: 'none', 
                border: 'none', 
                color: isDarkMode ? '#f1f5f9' : '#1e293b', 
                cursor: 'pointer', 
                fontSize: '1rem', 
                fontWeight: '600',
                padding: '0.5rem 1rem',
                borderRadius: '0.5rem',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#22c55e';
                e.target.style.backgroundColor = isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = isDarkMode ? '#f1f5f9' : '#1e293b';
                e.target.style.backgroundColor = 'transparent';
              }}
            >
              How It Works
            </button>
            <button 
              onClick={() => user ? onGoToDashboard?.() : onSetAuthMode('login')} 
              style={{ 
                background: 'none', 
                border: 'none', 
                color: isDarkMode ? '#f1f5f9' : '#1e293b', 
                cursor: 'pointer', 
                fontSize: '1rem', 
                fontWeight: '600',
                padding: '0.5rem 1rem',
                borderRadius: '0.5rem',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#22c55e';
                e.target.style.backgroundColor = isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = isDarkMode ? '#f1f5f9' : '#1e293b';
                e.target.style.backgroundColor = 'transparent';
              }}
            >
              Dashboard
            </button>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)} 
              style={{ 
                background: 'none', 
                border: 'none', 
                cursor: 'pointer', 
                fontSize: '1.5rem',
                padding: '0.5rem',
                borderRadius: '50%',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'rotate(20deg) scale(1.1)';
                e.target.style.backgroundColor = isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'rotate(0deg) scale(1)';
                e.target.style.backgroundColor = 'transparent';
              }}
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>
            {user ? (
              <>
                <button 
                  onClick={onLogout} 
                  style={{ 
                    padding: '0.75rem 2rem', 
                    background: 'linear-gradient(135deg, #dc2626, #ef4444)', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '0.75rem', 
                    cursor: 'pointer', 
                    fontSize: '1rem', 
                    fontWeight: '700', 
                    transition: 'all 0.3s ease',
                    boxShadow: '0 4px 15px rgba(220, 38, 38, 0.3)'
                  }}
                  onMouseEnter={(e) => { 
                    e.target.style.transform = 'translateY(-2px)'; 
                    e.target.style.boxShadow = '0 6px 20px rgba(220, 38, 38, 0.4)';
                  }} 
                  onMouseLeave={(e) => { 
                    e.target.style.transform = 'translateY(0)'; 
                    e.target.style.boxShadow = '0 4px 15px rgba(220, 38, 38, 0.3)';
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={() => onSetAuthMode('login')} 
                  style={{ 
                    padding: '0.75rem 2rem', 
                    backgroundColor: 'transparent', 
                    color: isDarkMode ? '#f1f5f9' : '#1e293b', 
                    border: `2px solid ${isDarkMode ? '#22c55e' : '#22c55e'}`, 
                    borderRadius: '0.75rem', 
                    cursor: 'pointer', 
                    fontSize: '1rem', 
                    fontWeight: '700', 
                    transition: 'all 0.3s ease' 
                  }}
                  onMouseEnter={(e) => { 
                    e.target.style.backgroundColor = isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)'; 
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 4px 15px rgba(34, 197, 94, 0.2)';
                  }} 
                  onMouseLeave={(e) => { 
                    e.target.style.backgroundColor = 'transparent'; 
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  Login
                </button>
                <button 
                  onClick={() => onSetAuthMode('register')} 
                  style={{ 
                    padding: '0.75rem 2rem', 
                    background: 'linear-gradient(135deg, #22c55e, #3b82f6)', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '0.75rem', 
                    cursor: 'pointer', 
                    fontSize: '1rem', 
                    fontWeight: '700', 
                    transition: 'all 0.3s ease',
                    boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)'
                  }}
                  onMouseEnter={(e) => { 
                    e.target.style.transform = 'translateY(-2px)'; 
                    e.target.style.boxShadow = '0 6px 20px rgba(34, 197, 94, 0.4)';
                  }} 
                  onMouseLeave={(e) => { 
                    e.target.style.transform = 'translateY(0)'; 
                    e.target.style.boxShadow = '0 4px 15px rgba(34, 197, 94, 0.3)';
                  }}
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" style={{ 
        padding: '8rem 2rem', 
        maxWidth: '1400px', 
        margin: '0 auto', 
        display: 'flex', 
        alignItems: 'center', 
        gap: '4rem', 
        minHeight: 'calc(100vh - 80px)',
        position: 'relative',
        overflow: 'hidden',
        background: isDarkMode 
          ? 'radial-gradient(circle at 20% 50%, rgba(34, 197, 94, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(59, 130, 246, 0.1) 0%, transparent 50%)'
          : 'radial-gradient(circle at 20% 50%, rgba(34, 197, 94, 0.05) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(59, 130, 246, 0.05) 0%, transparent 50%)'
      }}>
        {/* Floating Background Elements */}
        {floatingElements.map((element) => (
          <div
            key={element.id}
            style={{
              position: 'absolute',
              left: `${element.x}%`,
              top: `${element.y}%`,
              fontSize: '3rem',
              opacity: 0.15,
              animation: `float 6s ease-in-out infinite`,
              animationDelay: `${element.delay}s`,
              pointerEvents: 'none',
              filter: 'blur(1px)'
            }}
          >
            {element.icon}
          </div>
        ))}

        <div style={{ flex: 1, zIndex: 1 }}>
          <div style={{ 
            display: 'inline-block', 
            padding: '0.5rem 1rem', 
            background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(59, 130, 246, 0.1))',
            borderRadius: '2rem',
            marginBottom: '1.5rem',
            border: `1px solid ${isDarkMode ? 'rgba(34, 197, 94, 0.3)' : 'rgba(34, 197, 94, 0.2)'}`
          }}>
            <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#22c55e' }}>🚀 Smart City Platform</span>
          </div>
          <h1 style={{ 
            fontSize: '4.5rem', 
            fontWeight: '900', 
            lineHeight: '1.1', 
            marginBottom: '1.5rem', 
            background: 'linear-gradient(135deg, #22c55e 0%, #3b82f6 50%, #8b5cf6 100%)', 
            WebkitBackgroundClip: 'text', 
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em'
          }}>
            Stronger Communities,<br />Better Tomorrow.
          </h1>
          <p style={{ 
            fontSize: '1.25rem', 
            color: isDarkMode ? '#94a3b8' : '#64748b', 
            marginBottom: '2.5rem', 
            lineHeight: '1.8',
            maxWidth: '600px'
          }}>
            CivicPulse is a revolutionary smart city platform that connects citizens with authorities to resolve civic issues efficiently. Report, track, and resolve community problems with complete transparency and real-time updates.
          </p>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button 
              onClick={() => onSetAuthMode('register')} 
              style={{ 
                padding: '1.25rem 2.5rem', 
                background: 'linear-gradient(135deg, #22c55e, #3b82f6)', 
                color: 'white', 
                border: 'none', 
                borderRadius: '1rem', 
                cursor: 'pointer', 
                fontSize: '1.1rem', 
                fontWeight: '700', 
                transition: 'all 0.3s ease', 
                boxShadow: '0 8px 25px rgba(34, 197, 94, 0.4)',
                position: 'relative',
                overflow: 'hidden'
              }} 
              onMouseEnter={(e) => { 
                e.target.style.transform = 'translateY(-3px)'; 
                e.target.style.boxShadow = '0 12px 35px rgba(34, 197, 94, 0.5)';
              }} 
              onMouseLeave={(e) => { 
                e.target.style.transform = 'translateY(0)'; 
                e.target.style.boxShadow = '0 8px 25px rgba(34, 197, 94, 0.4)';
              }}
            >
              <span style={{ position: 'relative', zIndex: 1 }}>📝 Report an Issue</span>
            </button>
            <button 
              onClick={() => user ? onGoToDashboard?.() : onSetAuthMode('login')} 
              style={{ 
                padding: '1.25rem 2.5rem', 
                backgroundColor: 'transparent', 
                color: isDarkMode ? '#f1f5f9' : '#1e293b', 
                border: `2px solid ${isDarkMode ? '#22c55e' : '#22c55e'}`, 
                borderRadius: '1rem', 
                cursor: 'pointer', 
                fontSize: '1.1rem', 
                fontWeight: '700', 
                transition: 'all 0.3s ease' 
              }} 
              onMouseEnter={(e) => { 
                e.target.style.backgroundColor = isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.1)'; 
                e.target.style.transform = 'translateY(-3px)';
              }} 
              onMouseLeave={(e) => { 
                e.target.style.backgroundColor = 'transparent'; 
                e.target.style.transform = 'translateY(0)';
              }}
            >
              📊 Explore Dashboard
            </button>
          </div>
          
          {/* Stats Pills */}
          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '3rem', flexWrap: 'wrap' }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              padding: '0.75rem 1.25rem',
              background: isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)',
              borderRadius: '2rem',
              border: `1px solid ${isDarkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(34, 197, 94, 0.1)'}`
            }}>
              <span style={{ fontSize: '1.5rem' }}>✅</span>
              <div>
                <div style={{ fontSize: '0.75rem', color: isDarkMode ? '#94a3b8' : '#64748b' }}>Issues Resolved</div>
                <div style={{ fontSize: '1rem', fontWeight: '700', color: '#22c55e' }}>12,500+</div>
              </div>
            </div>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              padding: '0.75rem 1.25rem',
              background: isDarkMode ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.05)',
              borderRadius: '2rem',
              border: `1px solid ${isDarkMode ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.1)'}`
            }}>
              <span style={{ fontSize: '1.5rem' }}>👥</span>
              <div>
                <div style={{ fontSize: '0.75rem', color: isDarkMode ? '#94a3b8' : '#64748b' }}>Active Users</div>
                <div style={{ fontSize: '1rem', fontWeight: '700', color: '#3b82f6' }}>5,000+</div>
              </div>
            </div>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              padding: '0.75rem 1.25rem',
              background: isDarkMode ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.05)',
              borderRadius: '2rem',
              border: `1px solid ${isDarkMode ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.1)'}`
            }}>
              <span style={{ fontSize: '1.5rem' }}>⭐</span>
              <div>
                <div style={{ fontSize: '0.75rem', color: isDarkMode ? '#94a3b8' : '#64748b' }}>Satisfaction</div>
                <div style={{ fontSize: '1rem', fontWeight: '700', color: '#8b5cf6' }}>95%</div>
              </div>
            </div>
          </div>
        </div>
        
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative', zIndex: 1 }}>
          <div style={{ 
            position: 'relative',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
            height: '500px'
          }}>
            {/* Main Hero Image */}
            <div style={{ 
              fontSize: '16rem', 
              opacity: 0.9, 
              filter: 'drop-shadow(0 30px 60px rgba(34, 197, 94, 0.3))',
              animation: 'pulse 4s ease-in-out infinite',
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)'
            }}>
              🏙️
            </div>
            
            {/* Citizen - Reporting Issue */}
            <div style={{ 
              position: 'absolute',
              top: '10%',
              left: '5%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              animation: 'float 4s ease-in-out infinite',
              filter: 'drop-shadow(0 10px 25px rgba(59, 130, 246, 0.4))'
            }}>
              <div style={{ 
                fontSize: '5rem',
                position: 'relative'
              }}>
                👤
                <div style={{ 
                  position: 'absolute',
                  top: '-10px',
                  right: '-10px',
                  fontSize: '2rem',
                  animation: 'bounce 2s ease-in-out infinite'
                }}>📱</div>
              </div>
              <div style={{ 
                fontSize: '0.8rem',
                fontWeight: '600',
                color: '#3b82f6',
                marginTop: '0.5rem',
                background: isDarkMode ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.1)',
                padding: '0.25rem 0.75rem',
                borderRadius: '1rem'
              }}>Citizen</div>
            </div>
            
            {/* Officer - Managing */}
            <div style={{ 
              position: 'absolute',
              top: '20%',
              right: '10%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              animation: 'float 4.5s ease-in-out infinite 0.5s',
              filter: 'drop-shadow(0 10px 25px rgba(34, 197, 94, 0.4))'
            }}>
              <div style={{ 
                fontSize: '5rem',
                position: 'relative'
              }}>
                👮
                <div style={{ 
                  position: 'absolute',
                  top: '-10px',
                  right: '-10px',
                  fontSize: '2rem',
                  animation: 'bounce 2s ease-in-out infinite 0.3s'
                }}>📋</div>
              </div>
              <div style={{ 
                fontSize: '0.8rem',
                fontWeight: '600',
                color: '#22c55e',
                marginTop: '0.5rem',
                background: isDarkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(34, 197, 94, 0.1)',
                padding: '0.25rem 0.75rem',
                borderRadius: '1rem'
              }}>Officer</div>
            </div>
            
            {/* Worker - Fixing */}
            <div style={{ 
              position: 'absolute',
              bottom: '15%',
              left: '15%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              animation: 'float 3.5s ease-in-out infinite 1s',
              filter: 'drop-shadow(0 10px 25px rgba(139, 92, 246, 0.4))'
            }}>
              <div style={{ 
                fontSize: '5rem',
                position: 'relative'
              }}>
                👷
                <div style={{ 
                  position: 'absolute',
                  top: '-10px',
                  right: '-10px',
                  fontSize: '2rem',
                  animation: 'bounce 2s ease-in-out infinite 0.6s'
                }}>🔧</div>
              </div>
              <div style={{ 
                fontSize: '0.8rem',
                fontWeight: '600',
                color: '#8b5cf6',
                marginTop: '0.5rem',
                background: isDarkMode ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.1)',
                padding: '0.25rem 0.75rem',
                borderRadius: '1rem'
              }}>Worker</div>
            </div>
            
            {/* Authority - Overseeing */}
            <div style={{ 
              position: 'absolute',
              bottom: '25%',
              right: '15%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              animation: 'float 4s ease-in-out infinite 1.5s',
              filter: 'drop-shadow(0 10px 25px rgba(34, 197, 94, 0.4))'
            }}>
              <div style={{ 
                fontSize: '5rem',
                position: 'relative'
              }}>
                🏛️
                <div style={{ 
                  position: 'absolute',
                  top: '-10px',
                  right: '-10px',
                  fontSize: '2rem',
                  animation: 'bounce 2s ease-in-out infinite 0.9s'
                }}>📊</div>
              </div>
              <div style={{ 
                fontSize: '0.8rem',
                fontWeight: '600',
                color: '#f59e0b',
                marginTop: '0.5rem',
                background: isDarkMode ? 'rgba(245, 158, 11, 0.2)' : 'rgba(245, 158, 11, 0.1)',
                padding: '0.25rem 0.75rem',
                borderRadius: '1rem'
              }}>Authority</div>
            </div>
            
            {/* Connection Lines */}
            <svg style={{ 
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
              zIndex: -1
            }}>
              <line x1="15%" y1="20%" x2="50%" y2="50%" stroke="url(#gradient1)" strokeWidth="2" strokeDasharray="5,5" opacity="0.3" />
              <line x1="85%" y1="30%" x2="50%" y2="50%" stroke="url(#gradient2)" strokeWidth="2" strokeDasharray="5,5" opacity="0.3" />
              <line x1="25%" y1="75%" x2="50%" y2="50%" stroke="url(#gradient3)" strokeWidth="2" strokeDasharray="5,5" opacity="0.3" />
              <line x1="75%" y1="70%" x2="50%" y2="50%" stroke="url(#gradient4)" strokeWidth="2" strokeDasharray="5,5" opacity="0.3" />
              <defs>
                <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#22c55e" />
                </linearGradient>
                <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#22c55e" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
                <linearGradient id="gradient3" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
                <linearGradient id="gradient4" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Add CSS animations */}
        <style>{`
          @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(5deg); }
          }
          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
          }
          @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
          }
          @keyframes fadeInDown {
            from {
              opacity: 0;
              transform: translateY(-20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}</style>
      </section>

      {/* Statistics Section */}
      <section id="about" style={{ padding: '4rem 2rem', backgroundColor: isDarkMode ? '#1e293b' : '#f8fafc' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: '700', marginBottom: '3rem' }}>Our Impact</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
            {stats.map((stat, index) => (
              <div key={index} style={{ 
                backgroundColor: isDarkMode ? '#334155' : 'white', 
                padding: '2rem', 
                borderRadius: '1rem', 
                textAlign: 'center',
                boxShadow: isDarkMode ? '0 4px 20px rgba(0, 0, 0, 0.3)' : '0 4px 20px rgba(0, 0, 0, 0.08)',
                transition: 'transform 0.3s ease',
                cursor: 'default'
              }} onMouseEnter={(e) => e.target.style.transform = 'translateY(-5px)'} onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}>
                <div style={{ fontSize: '2.5rem', fontWeight: '800', background: 'linear-gradient(135deg, #22c55e, #3b82f6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem' }}>{stat.value}</div>
                <div style={{ fontSize: '1rem', color: isDarkMode ? '#94a3b8' : '#64748b', fontWeight: '500' }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" style={{ padding: '6rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: '700', marginBottom: '1rem' }}>Powerful Features</h2>
        <p style={{ textAlign: 'center', color: isDarkMode ? '#94a3b8' : '#64748b', marginBottom: '4rem', fontSize: '1.1rem' }}>Everything you need for effective civic issue management</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          {features.map((feature, index) => (
            <div key={index} style={{
              backgroundColor: isDarkMode ? '#1e293b' : 'white',
              padding: '2rem',
              borderRadius: '1rem',
              boxShadow: isDarkMode ? '0 4px 20px rgba(0, 0, 0, 0.3)' : '0 4px 20px rgba(0, 0, 0, 0.08)',
              transition: 'all 0.3s ease',
              border: isDarkMode ? '1px solid #334155' : '1px solid #e2e8f0'
            }} onMouseEnter={(e) => { e.target.style.transform = 'translateY(-5px)'; e.target.style.boxShadow = isDarkMode ? '0 8px 30px rgba(0, 0, 0, 0.4)' : '0 8px 30px rgba(0, 0, 0, 0.12)'; }} onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = isDarkMode ? '0 4px 20px rgba(0, 0, 0, 0.3)' : '0 4px 20px rgba(0, 0, 0, 0.08)'; }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{feature.icon}</div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.75rem' }}>{feature.title}</h3>
              <p style={{ color: isDarkMode ? '#94a3b8' : '#64748b', lineHeight: '1.6' }}>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" style={{ padding: '6rem 2rem', backgroundColor: isDarkMode ? '#1e293b' : '#f8fafc' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: '700', marginBottom: '1rem' }}>How It Works</h2>
          <p style={{ textAlign: 'center', color: isDarkMode ? '#94a3b8' : '#64748b', marginBottom: '4rem', fontSize: '1.1rem' }}>Simple, transparent, and efficient process</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '2rem' }}>
            {workflow.map((step, index) => (
              <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: '0 0 auto' }}>
                <div style={{
                  backgroundColor: isDarkMode ? '#334155' : 'white',
                  padding: '1.5rem',
                  borderRadius: '1rem',
                  boxShadow: isDarkMode ? '0 4px 15px rgba(0, 0, 0, 0.3)' : '0 4px 15px rgba(0, 0, 0, 0.08)',
                  textAlign: 'center',
                  minWidth: '150px',
                  transition: 'transform 0.3s ease'
                }} onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'} onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{step.icon}</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: '600', marginBottom: '0.25rem' }}>{step.title}</div>
                  <div style={{ fontSize: '0.75rem', color: isDarkMode ? '#94a3b8' : '#64748b' }}>{step.description}</div>
                </div>
                {index < workflow.length - 1 && <div style={{ fontSize: '1.5rem', color: isDarkMode ? '#22c55e' : '#22c55e' }}>→</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* User Roles Section */}
      <section style={{ padding: '6rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: '700', marginBottom: '1rem' }}>User Roles</h2>
        <p style={{ textAlign: 'center', color: isDarkMode ? '#94a3b8' : '#64748b', marginBottom: '4rem', fontSize: '1.1rem' }}>Designed for everyone in the community</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
          {roles.map((role, index) => (
            <div key={index} style={{
              backgroundColor: isDarkMode ? '#1e293b' : 'white',
              padding: '2rem',
              borderRadius: '1rem',
              boxShadow: isDarkMode ? '0 4px 20px rgba(0, 0, 0, 0.3)' : '0 4px 20px rgba(0, 0, 0, 0.08)',
              textAlign: 'center',
              transition: 'all 0.3s ease',
              border: isDarkMode ? '1px solid #334155' : '1px solid #e2e8f0'
            }} onMouseEnter={(e) => { e.target.style.transform = 'translateY(-5px)'; e.target.style.boxShadow = isDarkMode ? '0 8px 30px rgba(0, 0, 0, 0.4)' : '0 8px 30px rgba(0, 0, 0, 0.12)'; }} onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = isDarkMode ? '0 4px 20px rgba(0, 0, 0, 0.3)' : '0 4px 20px rgba(0, 0, 0, 0.08)'; }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>{role.icon}</div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem' }}>{role.title}</h3>
              <p style={{ color: isDarkMode ? '#94a3b8' : '#64748b', marginBottom: '1.5rem', lineHeight: '1.6' }}>{role.description}</p>
              <button onClick={() => onSetAuthMode('login')} style={{ padding: '0.75rem 1.5rem', background: 'linear-gradient(135deg, #22c55e, #3b82f6)', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600', transition: 'all 0.2s ease' }}>Learn More</button>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials Section */}
      <section style={{ padding: '6rem 2rem', backgroundColor: isDarkMode ? '#1e293b' : '#f8fafc' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: '700', marginBottom: '1rem' }}>What People Say</h2>
          <p style={{ textAlign: 'center', color: isDarkMode ? '#94a3b8' : '#64748b', marginBottom: '4rem', fontSize: '1.1rem' }}>Trusted by communities across the region</p>
          <div style={{
            backgroundColor: isDarkMode ? '#334155' : 'white',
            padding: '3rem',
            borderRadius: '1rem',
            boxShadow: isDarkMode ? '0 4px 20px rgba(0, 0, 0, 0.3)' : '0 4px 20px rgba(0, 0, 0, 0.08)',
            textAlign: 'center',
            transition: 'opacity 0.5s ease'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💬</div>
            <p style={{ fontSize: '1.25rem', fontStyle: 'italic', marginBottom: '2rem', lineHeight: '1.8' }}>"{testimonials[activeTestimonial].text}"</p>
            <div>
              <div style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.25rem' }}>{testimonials[activeTestimonial].name}</div>
              <div style={{ fontSize: '0.9rem', color: isDarkMode ? '#94a3b8' : '#64748b' }}>{testimonials[activeTestimonial].role}</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '2rem' }}>
              {testimonials.map((_, index) => (
                <button key={index} onClick={() => setActiveTestimonial(index)} style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: index === activeTestimonial ? '#22c55e' : isDarkMode ? '#64748b' : '#cbd5e1', border: 'none', cursor: 'pointer', transition: 'all 0.2s ease' }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '6rem 2rem', background: 'linear-gradient(135deg, #22c55e, #3b82f6)', textAlign: 'center' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '3rem', fontWeight: '800', color: 'white', marginBottom: '1rem' }}>Let's Build Better Communities Together</h2>
          <p style={{ fontSize: '1.2rem', color: 'rgba(255, 255, 255, 0.9)', marginBottom: '3rem' }}>Join thousands of citizens already making a difference in their communities</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button onClick={() => onSetAuthMode('register')} style={{ padding: '1rem 2rem', backgroundColor: 'white', color: '#22c55e', border: 'none', borderRadius: '0.75rem', cursor: 'pointer', fontSize: '1rem', fontWeight: '600', transition: 'all 0.3s ease' }} onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'} onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}>Get Started</button>
            <button onClick={() => onSetAuthMode('register')} style={{ padding: '1rem 2rem', backgroundColor: 'transparent', color: 'white', border: '2px solid white', borderRadius: '0.75rem', cursor: 'pointer', fontSize: '1rem', fontWeight: '600', transition: 'all 0.3s ease' }} onMouseEnter={(e) => { e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'; e.target.style.transform = 'translateY(-2px)'; }} onMouseLeave={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.transform = 'translateY(0)'; }}>Report Issue</button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '4rem 2rem 2rem', backgroundColor: isDarkMode ? '#0f172a' : '#1e293b', color: 'white' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '3rem', marginBottom: '3rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <span style={{ fontSize: '2rem' }}>🏛️</span>
              <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>CivicPulse</span>
            </div>
            <p style={{ color: '#94a3b8', lineHeight: '1.6' }}>Empowering communities to build better tomorrow through smart civic issue management.</p>
          </div>
          <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem' }}>Quick Links</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button onClick={() => scrollToSection('home')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', textAlign: 'left', fontSize: '0.95rem' }}>Home</button>
              <button onClick={() => scrollToSection('about')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', textAlign: 'left', fontSize: '0.95rem' }}>About</button>
              <button onClick={() => scrollToSection('features')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', textAlign: 'left', fontSize: '0.95rem' }}>Features</button>
              <button onClick={() => scrollToSection('how-it-works')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', textAlign: 'left', fontSize: '0.95rem' }}>How It Works</button>
            </div>
          </div>
          <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem' }}>Citizen Links</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button onClick={() => onSetAuthMode('login')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', textAlign: 'left', fontSize: '0.95rem' }}>Report Issue</button>
              <button onClick={() => onSetAuthMode('login')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', textAlign: 'left', fontSize: '0.95rem' }}>Track Status</button>
              <button onClick={() => onSetAuthMode('login')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', textAlign: 'left', fontSize: '0.95rem' }}>Rate Service</button>
            </div>
          </div>
          <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem' }}>Support</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', textAlign: 'left', fontSize: '0.95rem' }}>Help Center</button>
              <button style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', textAlign: 'left', fontSize: '0.95rem' }}>Contact Us</button>
              <button style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', textAlign: 'left', fontSize: '0.95rem' }}>FAQ</button>
            </div>
          </div>
        </div>
        <div style={{ maxWidth: '1200px', margin: '0 auto', paddingTop: '2rem', borderTop: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ color: '#94a3b8', fontSize: '0.9rem' }}>© 2024 CivicPulse. All rights reserved.</div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>📘</button>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>🌸</button>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>📸</button>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>💼</button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
