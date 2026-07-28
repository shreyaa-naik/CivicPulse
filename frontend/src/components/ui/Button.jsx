import React from 'react';
import { motion } from 'framer-motion';
import { colors, borderRadius, shadows, transitions, typography } from '../../styles/designSystem';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  icon: Icon,
  iconPosition = 'left',
  onClick,
  type = 'button',
  className = '',
  ...props
}) => {
  const baseStyles = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontFamily: typography.fontFamily,
    fontWeight: typography.fontWeight.medium,
    borderRadius: borderRadius.md,
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    transition: `all ${transitions.normal}`,
    border: 'none',
    outline: 'none',
    position: 'relative',
    overflow: 'hidden',
  };

  const sizeStyles = {
    sm: {
      padding: '8px 16px',
      fontSize: typography.fontSize.sm,
      height: '36px',
    },
    md: {
      padding: '10px 20px',
      fontSize: typography.fontSize.base,
      height: '42px',
    },
    lg: {
      padding: '12px 24px',
      fontSize: typography.fontSize.lg,
      height: '48px',
    },
  };

  const variantStyles = {
    primary: {
      backgroundColor: colors.primary[600],
      color: 'white',
      boxShadow: shadows.sm,
    },
    secondary: {
      backgroundColor: colors.secondary[500],
      color: 'white',
      boxShadow: shadows.sm,
    },
    accent: {
      backgroundColor: colors.accent[500],
      color: 'white',
      boxShadow: shadows.sm,
    },
    outline: {
      backgroundColor: 'transparent',
      color: colors.primary[600],
      border: `2px solid ${colors.primary[600]}`,
    },
    ghost: {
      backgroundColor: 'transparent',
      color: colors.neutral[700],
    },
    danger: {
      backgroundColor: colors.status.error,
      color: 'white',
      boxShadow: shadows.sm,
    },
  };

  const hoverStyles = {
    primary: { backgroundColor: colors.primary[700] },
    secondary: { backgroundColor: colors.secondary[600] },
    accent: { backgroundColor: colors.accent[600] },
    outline: { backgroundColor: colors.primary[50] },
    ghost: { backgroundColor: colors.neutral[100] },
    danger: { backgroundColor: '#DC2626' },
  };

  const disabledStyles = {
    opacity: 0.5,
    cursor: 'not-allowed',
  };

  const buttonStyle = {
    ...baseStyles,
    ...sizeStyles[size],
    ...variantStyles[variant],
    ...(fullWidth ? { width: '100%' } : {}),
    ...(disabled || loading ? disabledStyles : {}),
  };

  const whileHover = disabled || loading ? {} : {
    scale: 1.02,
    backgroundColor: hoverStyles[variant].backgroundColor,
  };

  const whileTap = disabled || loading ? {} : {
    scale: 0.98,
  };

  return (
    <motion.button
      type={type}
      style={buttonStyle}
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={whileHover}
      whileTap={whileTap}
      className={className}
      {...props}
    >
      {loading && (
        <motion.div
          style={{
            width: '16px',
            height: '16px',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            borderTopColor: 'white',
            borderRadius: '50%',
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        />
      )}
      {!loading && Icon && iconPosition === 'left' && <Icon size={18} />}
      {children}
      {!loading && Icon && iconPosition === 'right' && <Icon size={18} />}
    </motion.button>
  );
};

export default Button;
