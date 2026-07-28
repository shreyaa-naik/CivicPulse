import React from 'react';
import { colors, spacing, borderRadius, typography } from '../../styles/designSystem';

const Chart = ({ type, data, width = '100%', height = '300px', title }) => {
  const renderBarChart = () => {
    const maxValue = Math.max(...data.map((item) => item.value));
    const barWidth = `${100 / data.length - 2}%`;
    const gap = '2%';

    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-around',
          height: '100%',
          gap: spacing.md,
          paddingTop: spacing.lg,
        }}
      >
        {data.map((item, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              flex: 1,
            }}
          >
            <div
              style={{
                width: '100%',
                maxWidth: '60px',
                height: `${(item.value / maxValue) * 100}%`,
                backgroundColor: colors.primary[500],
                borderRadius: `${borderRadius.md} ${borderRadius.md} 0 0`,
                transition: 'height 0.3s ease',
                minHeight: '4px',
              }}
              title={`${item.label}: ${item.value}`}
            />
            <div
              style={{
                marginTop: spacing.sm,
                fontSize: typography.fontSize.sm,
                color: colors.neutral[600],
                textAlign: 'center',
                fontWeight: typography.fontWeight.medium,
              }}
            >
              {item.label}
            </div>
            <div
              style={{
                fontSize: typography.fontSize.sm,
                color: colors.neutral[900],
                fontWeight: typography.fontWeight.bold,
              }}
            >
              {item.value}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderLineChart = () => {
    const maxValue = Math.max(...data.map((item) => item.value));
    const points = data
      .map((item, index) => {
        const x = (index / (data.length - 1)) * 100;
        const y = 100 - (item.value / maxValue) * 100;
        return `${x},${y}`;
      })
      .join(' ');

    return (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          paddingTop: spacing.lg,
        }}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{
            width: '100%',
            height: '100%',
          }}
        >
          <polyline
            points={points}
            fill="none"
            stroke={colors.primary[500]}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          {data.map((item, index) => {
            const x = (index / (data.length - 1)) * 100;
            const y = 100 - (item.value / maxValue) * 100;
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r="3"
                fill={colors.primary[600]}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-around',
            marginTop: spacing.sm,
          }}
        >
          {data.map((item, index) => (
            <div
              key={index}
              style={{
                fontSize: typography.fontSize.sm,
                color: colors.neutral[600],
                textAlign: 'center',
              }}
            >
              {item.label}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderPieChart = () => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    let currentAngle = 0;
    const colorsList = [
      colors.primary[500],
      colors.secondary[500],
      colors.warning[500],
      colors.danger[500],
      colors.success[500],
    ];

    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          height: '100%',
          paddingTop: spacing.lg,
        }}
      >
        <svg viewBox="0 0 100 100" style={{ width: '200px', height: '200px' }}>
          {data.map((item, index) => {
            const percentage = item.value / total;
            const angle = percentage * 360;
            const startAngle = currentAngle;
            const endAngle = currentAngle + angle;
            currentAngle = endAngle;

            const x1 = 50 + 40 * Math.cos((Math.PI / 180) * startAngle);
            const y1 = 50 + 40 * Math.sin((Math.PI / 180) * startAngle);
            const x2 = 50 + 40 * Math.cos((Math.PI / 180) * endAngle);
            const y2 = 50 + 40 * Math.sin((Math.PI / 180) * endAngle);

            const largeArcFlag = angle > 180 ? 1 : 0;

            return (
              <path
                key={index}
                d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2} Z`}
                fill={colorsList[index % colorsList.length]}
                stroke="white"
                strokeWidth="0.5"
              />
            );
          })}
        </svg>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: spacing.md,
            marginTop: spacing.lg,
          }}
        >
          {data.map((item, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: spacing.xs,
              }}
            >
              <div
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '2px',
                  backgroundColor: colorsList[index % colorsList.length],
                }}
              />
              <span
                style={{
                  fontSize: typography.fontSize.sm,
                  color: colors.neutral[700],
                }}
              >
                {item.label}: {item.value} ({Math.round((item.value / total) * 100)}%)
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: 'white',
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      }}
    >
      {title && (
        <h3
          style={{
            fontSize: typography.fontSize.lg,
            fontWeight: typography.fontWeight.semibold,
            color: colors.neutral[900],
            marginBottom: spacing.md,
          }}
        >
          {title}
        </h3>
      )}
      <div style={{ height: 'calc(100% - 40px)' }}>
        {type === 'bar' && renderBarChart()}
        {type === 'line' && renderLineChart()}
        {type === 'pie' && renderPieChart()}
      </div>
    </div>
  );
};

export default Chart;
