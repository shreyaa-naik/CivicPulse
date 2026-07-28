import React from 'react';
import { Star, StarHalf } from 'lucide-react';
import { colors, spacing } from '../../styles/designSystem';

const Rating = ({ value = 0, max = 5, size = 20, readonly = false, onChange, className = '', style = {}, ...props }) => {
  const renderStars = () => {
    const stars = [];
    const fullStars = Math.floor(value);
    const hasHalfStar = value % 1 >= 0.5;
    const emptyStars = max - fullStars - (hasHalfStar ? 1 : 0);

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star
          key={`full-${i}`}
          size={size}
          fill={colors.accent[500]}
          color={colors.accent[500]}
          style={{ cursor: readonly ? 'default' : 'pointer' }}
          onClick={() => !readonly && onChange && onChange(i + 1)}
        />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <StarHalf
          key="half"
          size={size}
          fill={colors.accent[500]}
          color={colors.accent[500]}
          style={{ cursor: readonly ? 'default' : 'pointer' }}
          onClick={() => !readonly && onChange && onChange(fullStars + 1)}
        />
      );
    }

    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <Star
          key={`empty-${i}`}
          size={size}
          fill="none"
          color={colors.neutral[300]}
          style={{ cursor: readonly ? 'default' : 'pointer' }}
          onClick={() => !readonly && onChange && onChange(fullStars + (hasHalfStar ? 1 : 0) + i + 1)}
        />
      );
    }

    return stars;
  };

  return (
    <div 
      style={{ 
        display: 'flex', 
        gap: spacing.xs, 
        alignItems: 'center',
        ...style 
      }} 
      className={className}
      {...props}
    >
      {renderStars()}
      <span style={{ 
        marginLeft: spacing.sm, 
        fontSize: '14px', 
        color: colors.neutral[600],
        fontWeight: 500 
      }}>
        {value.toFixed(1)}
      </span>
    </div>
  );
};

export default Rating;
