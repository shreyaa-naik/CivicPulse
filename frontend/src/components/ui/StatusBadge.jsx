import React from 'react';
import { colors, borderRadius, typography } from '../../styles/designSystem';

const StatusBadge = ({ status, size = 'md', className = '', style = {}, ...props }) => {
  const statusColors = {
    REPORTED: {
      backgroundColor: colors.status.warning + '20',
      color: colors.status.warning,
      borderColor: colors.status.warning + '40',
    },
    ASSIGNED: {
      backgroundColor: colors.primary[100],
      color: colors.primary[700],
      borderColor: colors.primary[200],
    },
    IN_PROGRESS: {
      backgroundColor: colors.primary[100],
      color: colors.primary[700],
      borderColor: colors.primary[200],
    },
    COMPLETED: {
      backgroundColor: colors.status.success + '20',
      color: colors.status.success,
      borderColor: colors.status.success + '40',
    },
    VERIFIED: {
      backgroundColor: colors.secondary[100],
      color: colors.secondary[700],
      borderColor: colors.secondary[200],
    },
    REJECTED: {
      backgroundColor: colors.status.error + '20',
      color: colors.status.error,
      borderColor: colors.status.error + '40',
    },
    ESCALATED: {
      backgroundColor: colors.accent[100],
      color: colors.accent[700],
      borderColor: colors.accent[200],
    },
  };

  const statusLabels = {
    REPORTED: 'Reported',
    ASSIGNED: 'Assigned',
    IN_PROGRESS: 'In Progress',
    COMPLETED: 'Completed',
    VERIFIED: 'Verified',
    REJECTED: 'Rejected',
    ESCALATED: 'Escalated',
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
    ...statusColors[status] || statusColors.REPORTED,
    ...style,
  };

  return (
    <span style={badgeStyle} className={className} {...props}>
      {statusLabels[status] || status}
    </span>
  );
};

export default StatusBadge;
