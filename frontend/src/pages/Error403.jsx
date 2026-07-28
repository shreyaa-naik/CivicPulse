import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Home, ArrowLeft } from 'lucide-react';
import { colors, spacing, borderRadius, typography } from '../styles/designSystem';
import Button from '../components/ui/Button';

const Error403 = () => {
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
            backgroundColor: colors.danger[100],
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto ' + spacing.lg,
          }}
        >
          <Shield size={60} color={colors.danger[600]} />
        </div>
        <h1
          style={{
            fontSize: typography.fontSize['2xl'],
            fontWeight: typography.fontWeight.bold,
            color: colors.neutral[900],
            marginBottom: spacing.md,
          }}
        >
          Access Denied
        </h1>
        <p
          style={{
            fontSize: typography.fontSize.lg,
            color: colors.neutral[600],
            marginBottom: spacing.xl,
          }}
        >
          You don't have permission to access this page. Please contact your administrator if you believe this is an error.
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

export default Error403;
