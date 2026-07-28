import React from 'react';
import { motion } from 'framer-motion';
import { FileX, Inbox, AlertCircle, Search } from 'lucide-react';
import { colors, typography, spacing, borderRadius } from '../../styles/designSystem';

const EmptyState = ({
  icon = 'inbox',
  title = 'No data found',
  description = 'There are no items to display at the moment.',
  action = null,
  className = '',
  style = {},
  ...props
}) => {
  const icons = {
    inbox: Inbox,
    file: FileX,
    alert: AlertCircle,
    search: Search,
  };

  const IconComponent = icons[icon] || Inbox;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing['3xl'],
        textAlign: 'center',
        ...style,
      }}
      className={className}
      {...props}
    >
      <div
        style={{
          width: '80px',
          height: '80px',
          backgroundColor: colors.neutral[100],
          borderRadius: borderRadius.full,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: spacing.lg,
        }}
      >
        <IconComponent size={40} color={colors.neutral[400]} />
      </div>
      
      <h3
        style={{
          fontFamily: typography.fontFamily,
          fontSize: typography.fontSize.lg,
          fontWeight: typography.fontWeight.semibold,
          color: colors.neutral[900],
          marginBottom: spacing.sm,
        }}
      >
        {title}
      </h3>
      
      <p
        style={{
          fontFamily: typography.fontFamily,
          fontSize: typography.fontSize.base,
          color: colors.neutral[600],
          marginBottom: spacing.lg,
          maxWidth: '400px',
        }}
      >
        {description}
      </p>
      
      {action && (
        <div>
          {action}
        </div>
      )}
    </motion.div>
  );
};

export default EmptyState;
