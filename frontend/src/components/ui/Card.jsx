import React from 'react';
import { motion } from 'framer-motion';
import { colors, borderRadius, shadows, transitions } from '../../styles/designSystem';

const Card = ({
  children,
  variant = 'default',
  padding = 'md',
  hover = false,
  className = '',
  style = {},
  isDarkMode = false,
  ...props
}) => {
  const baseStyles = {
    backgroundColor: isDarkMode ? '#1e293b' : 'white',
    borderRadius: borderRadius.lg,
    boxShadow: isDarkMode ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' : shadows.md,
    transition: `all ${transitions.normal}`,
  };

  const paddingStyles = {
    none: { padding: '0' },
    sm: { padding: '12px' },
    md: { padding: '20px' },
    lg: { padding: '28px' },
    xl: { padding: '36px' },
  };

  const variantStyles = {
    default: baseStyles,
    elevated: {
      ...baseStyles,
      boxShadow: isDarkMode ? '0 10px 15px -3px rgba(0, 0, 0, 0.4)' : shadows.lg,
    },
    outlined: {
      ...baseStyles,
      boxShadow: 'none',
      border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
    },
    flat: {
      ...baseStyles,
      boxShadow: 'none',
      backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50],
    },
  };

  const cardStyle = {
    ...variantStyles[variant],
    ...paddingStyles[padding],
    ...style,
  };

  const whileHover = hover ? {
    scale: 1.02,
    boxShadow: shadows.xl,
  } : {};

  return (
    <motion.div
      style={cardStyle}
      whileHover={whileHover}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Card;
