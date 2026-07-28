import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, AlertCircle, XCircle } from 'lucide-react';
import { colors, spacing, borderRadius, typography } from '../../styles/designSystem';

const Timeline = ({ events = [], className = '', style = {}, ...props }) => {
  const getEventIcon = (eventName) => {
    const iconMap = {
      'Issue Reported': Clock,
      'Issue Verified': CheckCircle,
      'Issue Rejected': XCircle,
      'Worker Started Work': Clock,
      'Worker Completed Work': CheckCircle,
      'Worker Uploaded Completion Images': CheckCircle,
      'Worker Submitted Completion Comment': CheckCircle,
      'Worker Requested Escalation': AlertCircle,
      'Officer Assigned': CheckCircle,
      'Worker Assigned': CheckCircle,
      'Authority Verified Issue': CheckCircle,
      'Authority Rejected Issue': XCircle,
      'Citizen Submitted Rating': CheckCircle,
    };
    return iconMap[eventName] || Clock;
  };

  const getEventColor = (eventName) => {
    if (eventName.includes('Rejected') || eventName.includes('Escalation')) {
      return colors.status.error;
    }
    if (eventName.includes('Verified') || eventName.includes('Completed') || eventName.includes('Assigned')) {
      return colors.status.success;
    }
    return colors.primary[600];
  };

  return (
    <div style={{ ...style }} className={className} {...props}>
      {events.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: spacing['2xl'],
            color: colors.neutral[500],
            fontFamily: typography.fontFamily,
          }}
        >
          No timeline events yet
        </div>
      ) : (
        <div style={{ position: 'relative' }}>
          {/* Timeline Line */}
          <div
            style={{
              position: 'absolute',
              left: '20px',
              top: 0,
              bottom: 0,
              width: '2px',
              backgroundColor: colors.neutral[200],
            }}
          />

          {/* Timeline Items */}
          {events.map((event, index) => {
            const Icon = getEventIcon(event.eventName);
            const iconColor = getEventColor(event.eventName);

            return (
              <motion.div
                key={event.id || index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                style={{
                  position: 'relative',
                  paddingLeft: spacing.xl,
                  paddingBottom: spacing.lg,
                }}
              >
                {/* Timeline Dot */}
                <div
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '4px',
                    width: '18px',
                    height: '18px',
                    borderRadius: borderRadius.full,
                    backgroundColor: 'white',
                    border: `3px solid ${iconColor}`,
                    zIndex: 1,
                  }}
                >
                  <Icon
                    size={12}
                    color={iconColor}
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                    }}
                  />
                </div>

                {/* Timeline Content */}
                <div
                  style={{
                    backgroundColor: colors.neutral[50],
                    borderRadius: borderRadius.md,
                    padding: spacing.md,
                    marginLeft: spacing.sm,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: spacing.xs,
                    }}
                  >
                    <h4
                      style={{
                        fontFamily: typography.fontFamily,
                        fontSize: typography.fontSize.sm,
                        fontWeight: typography.fontWeight.semibold,
                        color: colors.neutral[900],
                        margin: 0,
                      }}
                    >
                      {event.eventName}
                    </h4>
                    <span
                      style={{
                        fontFamily: typography.fontFamily,
                        fontSize: typography.fontSize.xs,
                        color: colors.neutral[500],
                        whiteSpace: 'nowrap',
                        marginLeft: spacing.sm,
                      }}
                    >
                      {new Date(event.timestamp).toLocaleString()}
                    </span>
                  </div>

                  <div
                    style={{
                      fontFamily: typography.fontFamily,
                      fontSize: typography.fontSize.xs,
                      color: colors.neutral[600],
                      marginBottom: spacing.xs,
                    }}
                  >
                    <span style={{ fontWeight: typography.fontWeight.medium }}>
                      {event.userName}
                    </span>
                    {' '}- {event.userRole}
                  </div>

                  {event.description && (
                    <p
                      style={{
                        fontFamily: typography.fontFamily,
                        fontSize: typography.fontSize.xs,
                        color: colors.neutral[700],
                        margin: 0,
                        lineHeight: 1.5,
                      }}
                    >
                      {event.description}
                    </p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Timeline;
