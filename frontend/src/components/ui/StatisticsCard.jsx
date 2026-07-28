import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { colors, spacing, borderRadius, typography, shadows } from '../../styles/designSystem';

const StatisticsCard = ({ title, value, change, icon: Icon, color = 'primary' }) => {
  const getTrendIcon = () => {
    if (change > 0) return <TrendingUp size={16} />;
    if (change < 0) return <TrendingDown size={16} />;
    return <Minus size={16} />;
  };

  const getTrendColor = () => {
    if (change > 0) return colors.success[600];
    if (change < 0) return colors.danger[600];
    return colors.neutral[600];
  };

  const getBackgroundColor = () => {
    const colorMap = {
      primary: colors.primary[50],
      secondary: colors.secondary[50],
      success: colors.success[50],
      warning: colors.warning[50],
      danger: colors.danger[50],
    };
    return colorMap[color] || colors.primary[50];
  };

  const getIconColor = () => {
    const colorMap = {
      primary: colors.primary[600],
      secondary: colors.secondary[600],
      success: colors.success[600],
      warning: colors.warning[600],
      danger: colors.danger[600],
    };
    return colorMap[color] || colors.primary[600];
  };

  return (
    <div
      style={{
        backgroundColor: 'white',
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        boxShadow: shadows.sm,
        border: `1px solid ${colors.neutral[200]}`,
        transition: 'all 0.2s ease',
      }}
      onMouseEnter={(e) => {
        e.target.style.boxShadow = shadows.md;
        e.target.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        e.target.style.boxShadow = shadows.sm;
        e.target.style.transform = 'translateY(0)';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: typography.fontSize.sm,
              color: colors.neutral[600],
              marginBottom: spacing.xs,
              fontWeight: typography.fontWeight.medium,
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: typography.fontSize['3xl'],
              fontWeight: typography.fontWeight.bold,
              color: colors.neutral[900],
              marginBottom: spacing.xs,
            }}
          >
            {value}
          </div>
          {change !== undefined && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: spacing.xs,
                fontSize: typography.fontSize.sm,
                color: getTrendColor(),
                fontWeight: typography.fontWeight.medium,
              }}
            >
              {getTrendIcon()}
              <span>{Math.abs(change)}%</span>
              <span style={{ color: colors.neutral[500], fontWeight: typography.fontWeight.normal }}>
                from last month
              </span>
            </div>
          )}
        </div>
        {Icon && (
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: borderRadius.full,
              backgroundColor: getBackgroundColor(),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon size={24} color={getIconColor()} />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatisticsCard;
