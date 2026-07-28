import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Check, X, Trash2 } from 'lucide-react';
import { colors, spacing, borderRadius, shadows, typography, zIndex } from '../../styles/designSystem';

const NotificationBell = ({ 
  notifications = [], 
  unreadCount = 0, 
  onMarkAsRead, 
  onMarkAllAsRead, 
  onClearAll,
  onNotificationClick,
  className = '',
  style = {},
  isDarkMode = false,
  ...props 
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleNotificationClick = (notification) => {
    onNotificationClick?.(notification);
    setIsOpen(false);
  };

  return (
    <div style={{ position: 'relative', display: 'inline-block', ...style }} className={className} {...props}>
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        style={{
          position: 'relative',
          backgroundColor: 'transparent',
          border: 'none',
          cursor: 'pointer',
          padding: spacing.sm,
          borderRadius: borderRadius.full,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Bell size={24} color={isDarkMode ? colors.neutral[300] : colors.neutral[700]} />
        
        {unreadCount > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              backgroundColor: colors.status.error,
              color: 'white',
              borderRadius: borderRadius.full,
              minWidth: '20px',
              height: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: typography.fontSize.xs,
              fontWeight: typography.fontWeight.bold,
              padding: '0 6px',
            }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.div>
        )}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'transparent',
                zIndex: zIndex.modalBackdrop,
              }}
            />
            
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              style={{
                position: 'absolute',
                right: 0,
                top: '100%',
                marginTop: spacing.sm,
                width: '380px',
                maxHeight: '500px',
                backgroundColor: isDarkMode ? colors.neutral[800] : 'white',
                borderRadius: borderRadius.lg,
                boxShadow: shadows.xl,
                zIndex: zIndex.modal,
                overflow: 'hidden',
                border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
              }}
            >
              {/* Header */}
              <div
                style={{
                  padding: spacing.md,
                  borderBottom: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <h3
                  style={{
                    fontFamily: typography.fontFamily,
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.semibold,
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                    margin: 0,
                  }}
                >
                  Notifications
                  {unreadCount > 0 && (
                    <span style={{ color: colors.primary[600] }}>
                      {' '}({unreadCount} unread)
                    </span>
                  )}
                </h3>
                <div style={{ display: 'flex', gap: spacing.xs }}>
                  {unreadCount > 0 && (
                    <button
                      onClick={() => {
                        onMarkAllAsRead?.();
                      }}
                      style={{
                        backgroundColor: isDarkMode ? colors.neutral[700] : colors.neutral[100],
                        border: 'none',
                        borderRadius: borderRadius.sm,
                        padding: '4px 8px',
                        cursor: 'pointer',
                        fontSize: typography.fontSize.xs,
                        color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Check size={12} />
                      Mark all read
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button
                      onClick={() => {
                        onClearAll?.();
                      }}
                      style={{
                        backgroundColor: colors.status.error + '10',
                        border: 'none',
                        borderRadius: borderRadius.sm,
                        padding: '4px 8px',
                        cursor: 'pointer',
                        fontSize: typography.fontSize.xs,
                        color: colors.status.error,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Trash2 size={12} />
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Notifications List */}
              <div
                style={{
                  maxHeight: '400px',
                  overflowY: 'auto',
                }}
              >
                {notifications.length === 0 ? (
                  <div
                    style={{
                      padding: spacing['3xl'],
                      textAlign: 'center',
                      color: isDarkMode ? colors.neutral[500] : colors.neutral[500],
                    }}
                  >
                    <Bell size={48} color={colors.neutral[300]} style={{ marginBottom: spacing.md }} />
                    <p style={{ fontFamily: typography.fontFamily, fontSize: typography.fontSize.sm }}>
                      No notifications
                    </p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      onClick={() => handleNotificationClick(notification)}
                      style={{
                        padding: spacing.md,
                        borderBottom: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[100]}`,
                        cursor: 'pointer',
                        backgroundColor: notification.isRead ? (isDarkMode ? colors.neutral[800] : 'white') : (isDarkMode ? colors.primary[900] : colors.primary[50]),
                        transition: 'background-color 0.2s',
                      }}
                      whileHover={{ backgroundColor: notification.isRead ? (isDarkMode ? colors.neutral[700] : colors.neutral[50]) : (isDarkMode ? colors.primary[800] : colors.primary[100]) }}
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
                            color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                            margin: 0,
                            flex: 1,
                          }}
                        >
                          {notification.title}
                        </h4>
                        {!notification.isRead && (
                          <div
                            style={{
                              width: '8px',
                              height: '8px',
                              borderRadius: borderRadius.full,
                              backgroundColor: colors.primary[600],
                              flexShrink: 0,
                              marginLeft: spacing.sm,
                            }}
                          />
                        )}
                      </div>
                      <p
                        style={{
                          fontFamily: typography.fontFamily,
                          fontSize: typography.fontSize.xs,
                          color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                          margin: 0,
                          marginBottom: spacing.xs,
                          lineHeight: 1.4,
                        }}
                      >
                        {notification.message}
                      </p>
                      <span
                        style={{
                          fontFamily: typography.fontFamily,
                          fontSize: typography.fontSize.xs,
                          color: colors.neutral[400],
                        }}
                      >
                        {new Date(notification.createdAt).toLocaleString()}
                      </span>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;
