import React from 'react';
import { colors, borderRadius, typography } from '../../styles/designSystem';

const Badge = ({
  children,
  variant = 'default',
  size = 'md',
  className = '',
  style = {},
  ...props
}) => {
  const baseStyles = {
    fontFamily: typography.fontFamily,
    fontWeight: typography.fontWeight.medium,
    borderRadius: borderRadius.full,
    display: 'inline-flex',
    alignItems: 'center',
    padding: '4px 12px',
    fontSize: typography.fontSize.sm,
  };

  const sizeStyles = {
    sm: {
      padding: '2px 8px',
      fontSize: typography.fontSize.xs,
    },
    md: {
      padding: '4px 12px',
      fontSize: typography.fontSize.sm,
    },
    lg: {
      padding: '6px 16px',
      fontSize: typography.fontSize.base,
    },
  };

  const variantStyles = {
    default: {
      backgroundColor: colors.neutral[100],
      color: colors.neutral[700],
    },
    primary: {
      backgroundColor: colors.primary[100],
      color: colors.primary[700],
    },
    secondary: {
      backgroundColor: colors.secondary[100],
      color: colors.secondary[700],
    },
    accent: {
      backgroundColor: colors.accent[100],
      color: colors.accent[700],
    },
    success: {
      backgroundColor: colors.status.success + '20',
      color: colors.status.success,
    },
    warning: {
      backgroundColor: colors.status.warning + '20',
      color: colors.status.warning,
    },
    error: {
      backgroundColor: colors.status.error + '20',
      color: colors.status.error,
    },
    info: {
      backgroundColor: colors.status.info + '20',
      color: colors.status.info,
    },
  };

  const badgeStyle = {
    ...baseStyles,
    ...sizeStyles[size],
    ...variantStyles[variant],
    ...style,
  };

  return (
    <span style={badgeStyle} className={className} {...props}>
      {children}
    </span>
  );
};

export default Badge;
