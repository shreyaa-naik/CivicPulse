import React from 'react';
import { colors, borderRadius, spacing, typography, transitions } from '../../styles/designSystem';

const Input = ({
  type = 'text',
  placeholder = '',
  value = '',
  onChange,
  disabled = false,
  error = false,
  icon: Icon,
  fullWidth = false,
  size = 'md',
  className = '',
  style = {},
  ...props
}) => {
  const baseStyles = {
    fontFamily: typography.fontFamily,
    fontSize: typography.fontSize.base,
    color: colors.neutral[900],
    backgroundColor: 'white',
    border: `2px solid ${error ? colors.status.error : colors.neutral[200]}`,
    borderRadius: borderRadius.md,
    padding: '10px 16px',
    transition: `border-color ${transitions.fast}, box-shadow ${transitions.fast}`,
    outline: 'none',
    width: fullWidth ? '100%' : 'auto',
  };

  const sizeStyles = {
    sm: {
      padding: '6px 12px',
      fontSize: typography.fontSize.sm,
      height: '36px',
    },
    md: {
      padding: '10px 16px',
      fontSize: typography.fontSize.base,
      height: '42px',
    },
    lg: {
      padding: '14px 20px',
      fontSize: typography.fontSize.lg,
      height: '48px',
    },
  };

  const inputStyle = {
    ...baseStyles,
    ...sizeStyles[size],
    ...(Icon ? { paddingLeft: '44px' } : {}),
    ...(disabled ? {
      backgroundColor: colors.neutral[100],
      cursor: 'not-allowed',
      opacity: 0.6,
    } : {}),
    ...style,
  };

  const focusStyle = {
    borderColor: error ? colors.status.error : colors.primary[600],
    boxShadow: `0 0 0 3px ${error ? colors.status.error + '20' : colors.primary[600] + '20'}`,
  };

  const handleFocus = (e) => {
    Object.assign(e.target.style, focusStyle);
  };

  const handleBlur = (e) => {
    e.target.style.borderColor = error ? colors.status.error : colors.neutral[200];
    e.target.style.boxShadow = 'none';
  };

  return (
    <div style={{ position: 'relative', display: 'inline-block', width: fullWidth ? '100%' : 'auto' }}>
      {Icon && (
        <div style={{
          position: 'absolute',
          left: '12px',
          top: '50%',
          transform: 'translateY(-50%)',
          color: colors.neutral[400],
          pointerEvents: 'none',
        }}>
          <Icon size={18} />
        </div>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        style={inputStyle}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className={className}
        {...props}
      />
    </div>
  );
};

export default Input;
