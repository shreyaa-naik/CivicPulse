import React from 'react';
import { motion } from 'framer-motion';
import { colors, borderRadius } from '../../styles/designSystem';

const Skeleton = ({ 
  variant = 'rectangular', 
  width = '100%', 
  height = 40, 
  className = '', 
  style = {},
  ...props 
}) => {
  const baseStyles = {
    backgroundColor: colors.neutral[200],
    borderRadius: borderRadius.sm,
    overflow: 'hidden',
  };

  const variantStyles = {
    rectangular: {
      borderRadius: borderRadius.sm,
    },
    circular: {
      borderRadius: borderRadius.full,
    },
    text: {
      borderRadius: borderRadius.sm,
      height: '1em',
    },
  };

  const skeletonStyle = {
    ...baseStyles,
    ...variantStyles[variant],
    width,
    height,
    ...style,
  };

  return (
    <motion.div
      style={skeletonStyle}
      className={className}
      animate={{
        opacity: [0.4, 0.8, 0.4],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      {...props}
    />
  );
};

export default Skeleton;
