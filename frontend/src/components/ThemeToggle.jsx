import React from 'react';

const ThemeToggle = ({ isDarkMode, onToggle }) => {
  return (
    <button
      onClick={onToggle}
      className="theme-toggle"
      aria-label="Toggle theme"
      title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      style={{
        background: 'var(--code-bg)',
        border: '1px solid var(--border)',
        borderRadius: '50%',
        width: '40px',
        height: '40px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        color: 'var(--text)',
        fontSize: '18px'
      }}
      onMouseEnter={(e) => {
        e.target.style.borderColor = 'var(--accent)';
      }}
      onMouseLeave={(e) => {
        e.target.style.borderColor = 'var(--border)';
      }}
    >
      {isDarkMode ? '☀️' : '🌙'}
    </button>
  );
};

export default ThemeToggle;
