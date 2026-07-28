import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { colors, spacing, borderRadius, shadows, typography, zIndex } from '../../styles/designSystem';

const Toast = ({ 
  message, 
  type = 'success', 
  duration = 3000, 
  onClose, 
  position = 'top-right',
  className = '',
  style = {},
  ...props 
}) => {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose?.();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const typeConfig = {
    success: {
      icon: Check,
      backgroundColor: colors.status.success,
      borderColor: colors.status.success,
    },
    error: {
      icon: X,
      backgroundColor: colors.status.error,
      borderColor: colors.status.error,
    },
    warning: {
      icon: AlertTriangle,
      backgroundColor: colors.status.warning,
      borderColor: colors.status.warning,
    },
    info: {
      icon: Info,
      backgroundColor: colors.status.info,
      borderColor: colors.status.info,
    },
  };

  const config = typeConfig[type] || typeConfig.success;
  const Icon = config.icon;

  const positionStyles = {
    'top-right': {
      top: spacing.lg,
      right: spacing.lg,
    },
    'top-left': {
      top: spacing.lg,
      left: spacing.lg,
    },
    'bottom-right': {
      bottom: spacing.lg,
      right: spacing.lg,
    },
    'bottom-left': {
      bottom: spacing.lg,
      left: spacing.lg,
    },
    'top-center': {
      top: spacing.lg,
      left: '50%',
      transform: 'translateX(-50%)',
    },
    'bottom-center': {
      bottom: spacing.lg,
      left: '50%',
      transform: 'translateX(-50%)',
    },
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.9 }}
        transition={{ duration: 0.3 }}
        style={{
          position: 'fixed',
          zIndex: zIndex.tooltip,
          backgroundColor: 'white',
          borderRadius: borderRadius.lg,
          boxShadow: shadows.xl,
          padding: spacing.md,
          display: 'flex',
          alignItems: 'center',
          gap: spacing.md,
          minWidth: '300px',
          maxWidth: '400px',
          border: `2px solid ${config.borderColor}`,
          ...positionStyles[position],
          ...style,
        }}
        className={className}
        {...props}
      >
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: borderRadius.full,
            backgroundColor: config.backgroundColor + '20',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={18} color={config.borderColor} />
        </div>

        <div style={{ flex: 1 }}>
          <p
            style={{
              fontFamily: typography.fontFamily,
              fontSize: typography.fontSize.sm,
              fontWeight: typography.fontWeight.medium,
              color: colors.neutral[900],
              margin: 0,
            }}
          >
            {message}
          </p>
        </div>

        <button
          onClick={onClose}
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            padding: spacing.xs,
            borderRadius: borderRadius.sm,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: colors.neutral[400],
            transition: 'color 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = colors.neutral[600];
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = colors.neutral[400];
          }}
        >
          <X size={16} />
        </button>
      </motion.div>
    </AnimatePresence>
  );
};

const ToastContainer = ({ toasts = [], position = 'top-right', style = {}, ...props }) => {
  return (
    <div style={{ position: 'fixed', zIndex: zIndex.tooltip, ...style }} {...props}>
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            style={{
              marginBottom: spacing.md,
            }}
          >
            <Toast {...toast} position={position} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export { Toast, ToastContainer };
