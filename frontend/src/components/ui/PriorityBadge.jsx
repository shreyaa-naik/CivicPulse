import React from 'react';
import { colors, borderRadius, typography } from '../../styles/designSystem';

const PriorityBadge = ({ priority, size = 'md', className = '', style = {}, ...props }) => {
  const priorityColors = {
    HIGH: {
      backgroundColor: colors.status.error + '20',
      color: colors.status.error,
      borderColor: colors.status.error + '40',
    },
    MEDIUM: {
      backgroundColor: colors.status.warning + '20',
      color: colors.status.warning,
      borderColor: colors.status.warning + '40',
    },
    LOW: {
      backgroundColor: colors.status.success + '20',
      color: colors.status.success,
      borderColor: colors.status.success + '40',
    },
  };

  const priorityLabels = {
    HIGH: 'High',
    MEDIUM: 'Medium',
    LOW: 'Low',
  };

  const baseStyles = {
    fontFamily: typography.fontFamily,
    fontWeight: typography.fontWeight.medium,
    borderRadius: borderRadius.full,
    display: 'inline-flex',
    alignItems: 'center',
    padding: '4px 12px',
    fontSize: typography.fontSize.sm,
    border: '1px solid',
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

  const badgeStyle = {
    ...baseStyles,
    ...sizeStyles[size],
    ...priorityColors[priority] || priorityColors.MEDIUM,
    ...style,
  };

  return (
    <span style={badgeStyle} className={className} {...props}>
      {priorityLabels[priority] || priority}
    </span>
  );
};

export default PriorityBadge;
