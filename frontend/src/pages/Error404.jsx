import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { colors, spacing, borderRadius, typography } from '../styles/designSystem';
import Button from '../components/ui/Button';

const Error404 = () => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.neutral[50],
        padding: spacing.xl,
      }}
    >
      <div
        style={{
          textAlign: 'center',
          maxWidth: '500px',
        }}
      >
        <div
          style={{
            fontSize: '120px',
            fontWeight: typography.fontWeight.bold,
            color: colors.primary[600],
            lineHeight: 1,
            marginBottom: spacing.lg,
          }}
        >
          404
        </div>
        <h1
          style={{
            fontSize: typography.fontSize['2xl'],
            fontWeight: typography.fontWeight.bold,
            color: colors.neutral[900],
            marginBottom: spacing.md,
          }}
        >
          Page Not Found
        </h1>
        <p
          style={{
            fontSize: typography.fontSize.lg,
            color: colors.neutral[600],
            marginBottom: spacing.xl,
          }}
        >
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div style={{ display: 'flex', gap: spacing.md, justifyContent: 'center' }}>
          <Button onClick={() => navigate('/')}>
            <Home size={18} />
            Go Home
          </Button>
          <Button variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} />
            Go Back
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Error404;
