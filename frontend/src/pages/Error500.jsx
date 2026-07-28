import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Home, ArrowLeft } from 'lucide-react';
import { colors, spacing, borderRadius, typography } from '../styles/designSystem';
import Button from '../components/ui/Button';

const Error500 = () => {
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
            width: '120px',
            height: '120px',
            borderRadius: borderRadius.full,
            backgroundColor: colors.warning[100],
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto ' + spacing.lg,
          }}
        >
          <AlertTriangle size={60} color={colors.warning[600]} />
        </div>
        <h1
          style={{
            fontSize: typography.fontSize['2xl'],
            fontWeight: typography.fontWeight.bold,
            color: colors.neutral[900],
            marginBottom: spacing.md,
          }}
        >
          Server Error
        </h1>
        <p
          style={{
            fontSize: typography.fontSize.lg,
            color: colors.neutral[600],
            marginBottom: spacing.xl,
          }}
        >
          Something went wrong on our end. Our team has been notified and is working to fix the issue.
        </p>
        <div style={{ display: 'flex', gap: spacing.md, justifyContent: 'center' }}>
          <Button onClick={() => navigate('/')}>
            <Home size={18} />
            Go Home
          </Button>
          <Button variant="outline" onClick={() => window.location.reload()}>
            <ArrowLeft size={18} />
            Try Again
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Error500;
