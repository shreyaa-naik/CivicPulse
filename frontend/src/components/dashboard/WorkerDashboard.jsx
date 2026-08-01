import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Home, CheckCircle, AlertTriangle, LogOut, MapPin, Calendar, 
  Clock, TrendingUp, Upload, ArrowRight, Search, Filter, 
  Shield, FileText, Wrench, Camera, XCircle, Menu, X,
  Star, Bell, User
} from 'lucide-react';
import { colors, spacing, borderRadius, shadows, typography, transitions, zIndex } from '../../styles/designSystem';
import { useResponsive } from '../../hooks/useResponsive';
import Button from '../ui/Button';
import Card from '../ui/Card';
import StatusBadge from '../ui/StatusBadge';
import PriorityBadge from '../ui/PriorityBadge';
import EmptyState from '../ui/EmptyState';
import Table from '../ui/Table';
import NotificationBell from '../ui/NotificationBell';
import ThemeToggle from '../ThemeToggle';
import Timeline from '../ui/Timeline';
import { API_BASE_URL } from '../../config/api';

const WorkerDashboard = ({
  user,
  activeTab,
  setActiveTab,
  workerIssues,
  isLoadingWorkerIssues,
  selectedWorkerIssue,
  setSelectedWorkerIssue,
  onUpdateWorkerStatus,
  onCompleteTask,
  onEscalateTask,
  workerAction,
  setWorkerAction,
  completionComment,
  setCompletionComment,
  escalationReason,
  setEscalationReason,
  isLoadingStatusUpdate,
  onLogout,
  isDarkMode,
  onThemeToggle,
  notifications,
  unreadCount,
  onNotificationClick,
  onMarkAsRead,
  onMarkAllAsRead,
  onClearAll,
  actionError,
  actionSuccess,
  formatDate,
  getSLABadge,
  getRemainingTime,
  issueTimeline,
  onGoHome,
}) => {
  const { isMobile } = useResponsive();
  const [completionImages, setCompletionImages] = useState([]);
  const [escalationImages, setEscalationImages] = useState([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showIssueDetail, setShowIssueDetail] = useState(false);
  const [workerFilter, setWorkerFilter] = useState('all');
  const [showNotifications, setShowNotifications] = useState(false);

  // Debug logging for worker issue data
  useEffect(() => {
    if (selectedWorkerIssue) {
      console.log('Worker Dashboard - Selected Issue:', selectedWorkerIssue);
      console.log('Worker Dashboard - Officer Name:', selectedWorkerIssue.officerName);
      console.log('Worker Dashboard - Officer Email:', selectedWorkerIssue.officerEmail);
      console.log('Worker Dashboard - Officer Phone:', selectedWorkerIssue.officerPhone);
      console.log('Worker Dashboard - Authority Name:', selectedWorkerIssue.authorityName);
      console.log('Worker Dashboard - Issue District:', selectedWorkerIssue.district);
      console.log('Worker Dashboard - Issue Area:', selectedWorkerIssue.area);
      console.log('Worker Dashboard - Issue keys:', Object.keys(selectedWorkerIssue));
      console.log('Worker Dashboard - citizenImages:', selectedWorkerIssue.citizenImages);
      console.log('Worker Dashboard - images:', selectedWorkerIssue.images);
      console.log('Worker Dashboard - completionImages:', selectedWorkerIssue.completionImages);
    }
  }, [selectedWorkerIssue]);

  const issueColumns = [
    { key: 'title', label: 'Title' },
    { key: 'category', label: 'Category' },
    { key: 'status', label: 'Status', render: (value) => <StatusBadge status={value} /> },
    { key: 'priority', label: 'Priority', render: (value) => <PriorityBadge priority={value} /> },
    { key: 'location', label: 'Location' },
    { key: 'createdAt', label: 'Assigned', render: (value) => formatDate(value) },
  ];

  const stats = {
    total: workerIssues.length,
    pending: workerIssues.filter((i) => i.status === 'IN_PROGRESS').length,
    completed: workerIssues.filter((i) => i.status === 'COMPLETED').length,
    verified: workerIssues.filter((i) => i.status === 'VERIFIED').length,
    overdue: workerIssues.filter((i) => i.slaStatus === 'OVERDUE').length,
    avgRating: workerIssues.length > 0 && workerIssues.some(i => i.citizenRating) 
      ? workerIssues.filter(i => i.citizenRating).reduce((sum, i) => sum + (i.citizenRating || 0), 0) / workerIssues.filter(i => i.citizenRating).length 
      : 0,
  };

  const handleImageUpload = (e, type) => {
    const files = Array.from(e.target.files);
    if (type === 'completion') {
      setCompletionImages([...completionImages, ...files]);
    } else {
      setEscalationImages([...escalationImages, ...files]);
    }
  };

  const removeImage = (index, type) => {
    if (type === 'completion') {
      setCompletionImages(completionImages.filter((_, i) => i !== index));
    } else {
      setEscalationImages(escalationImages.filter((_, i) => i !== index));
    }
  };

  const filteredWorkerIssues = workerFilter === 'all' 
    ? workerIssues 
    : workerIssues.filter(issue => issue.status === workerFilter);

  const renderOverview = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div style={{ marginBottom: spacing.xl }}>
        <h1
          style={{
            fontSize: typography.fontSize['3xl'],
            fontWeight: typography.fontWeight.bold,
            color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
            marginBottom: spacing.sm,
          }}
        >
          Worker Task Queue
        </h1>
        <p
          style={{
            fontSize: typography.fontSize.lg,
            color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
          }}
        >
          View and manage your assigned civic maintenance tasks
        </p>
      </div>

      {/* Stats Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: spacing.lg,
          marginBottom: spacing.xl,
        }}
      >
        <Card hover isDarkMode={isDarkMode}>
          <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: borderRadius.full,
                backgroundColor: colors.primary[100],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FileText size={24} color={colors.primary[600]} />
            </div>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize['2xl'],
                  fontWeight: typography.fontWeight.bold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                }}
              >
                {stats.total}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                }}
              >
                Total Tasks
              </div>
            </div>
          </div>
        </Card>

        <Card hover isDarkMode={isDarkMode}>
          <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: borderRadius.full,
                backgroundColor: colors.accent[100],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Clock size={24} color={colors.accent[500]} />
            </div>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize['2xl'],
                  fontWeight: typography.fontWeight.bold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                }}
              >
                {stats.pending}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                }}
              >
                In Progress
              </div>
            </div>
          </div>
        </Card>

        <Card hover isDarkMode={isDarkMode}>
          <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: borderRadius.full,
                backgroundColor: colors.secondary[100],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircle size={24} color={colors.secondary[500]} />
            </div>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize['2xl'],
                  fontWeight: typography.fontWeight.bold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                }}
              >
                {stats.completed}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                }}
              >
                Completed
              </div>
            </div>
          </div>
        </Card>

        <Card hover isDarkMode={isDarkMode}>
          <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: borderRadius.full,
                backgroundColor: colors.status.error + '20',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AlertTriangle size={24} color={colors.status.error} />
            </div>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize['2xl'],
                  fontWeight: typography.fontWeight.bold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                }}
              >
                {stats.overdue}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                }}
              >
                Overdue
              </div>
            </div>
          </div>
        </Card>

        <Card hover isDarkMode={isDarkMode}>
          <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: borderRadius.full,
                backgroundColor: colors.primary[100],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Shield size={24} color={colors.primary[600]} />
            </div>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize['2xl'],
                  fontWeight: typography.fontWeight.bold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                }}
              >
                {stats.verified}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                }}
              >
                Verified
              </div>
            </div>
          </div>
        </Card>

        <Card hover isDarkMode={isDarkMode}>
          <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: borderRadius.full,
                backgroundColor: colors.accent[100],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Star size={24} color={colors.accent[500]} />
            </div>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize['2xl'],
                  fontWeight: typography.fontWeight.bold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                }}
              >
                {stats.avgRating.toFixed(1)}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                }}
              >
                Avg Rating
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Task List with Card Layout */}
      <Card isDarkMode={isDarkMode}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg }}>
          <h3
            style={{
              fontSize: typography.fontSize.lg,
              fontWeight: typography.fontWeight.semibold,
              color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
            }}
          >
            Your Tasks
          </h3>
          <select
            value={workerFilter}
            onChange={(e) => setWorkerFilter(e.target.value)}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: borderRadius.md,
              border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
              backgroundColor: isDarkMode ? colors.neutral[800] : 'white',
              color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
              fontSize: typography.fontSize.sm,
              cursor: 'pointer'
            }}
          >
            <option value="all">All Tasks</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="VERIFIED">Verified</option>
          </select>
        </div>

        {isLoadingWorkerIssues ? (
          <div style={{ textAlign: 'center', padding: spacing['3xl'] }}>
            <div style={{ color: isDarkMode ? colors.neutral[500] : colors.neutral[500] }}>Loading tasks...</div>
          </div>
        ) : filteredWorkerIssues.length === 0 ? (
          <EmptyState
            icon="inbox"
            title="No tasks found"
            description={workerFilter === 'all' ? "You haven't been assigned any civic maintenance tasks yet." : `No tasks with status "${workerFilter}"`}
          />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: spacing.lg }}>
            {filteredWorkerIssues.map((issue) => (
              <Card
                key={issue.issueId}
                hover
                isDarkMode={isDarkMode}
                onClick={() => {
                  setSelectedWorkerIssue(issue);
                  setShowIssueDetail(true);
                }}
                style={{ cursor: 'pointer' }}
              >
                <div style={{ marginBottom: spacing.md }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.sm }}>
                    <h4
                      style={{
                        fontSize: typography.fontSize.base,
                        fontWeight: typography.fontWeight.semibold,
                        color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                        flex: 1,
                        marginRight: spacing.sm
                      }}
                    >
                      {issue.title}
                    </h4>
                    <PriorityBadge priority={issue.priority} />
                  </div>
                  <p
                    style={{
                      fontSize: typography.fontSize.sm,
                      color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                      marginBottom: spacing.md,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {issue.description}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: spacing.sm, marginBottom: spacing.md, flexWrap: 'wrap' }}>
                  <StatusBadge status={issue.status} />
                  <span
                    style={{
                      fontSize: typography.fontSize.xs,
                      color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                      padding: '0.25rem 0.5rem',
                      backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[100],
                      borderRadius: borderRadius.sm,
                    }}
                  >
                    {issue.category}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: typography.fontSize.xs, color: isDarkMode ? colors.neutral[400] : colors.neutral[600] }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: spacing.xs }}>
                    <MapPin size={14} />
                    <span>{issue.location}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: spacing.xs }}>
                    <Calendar size={14} />
                    <span>{formatDate(issue.createdAt)}</span>
                  </div>
                </div>

                {issue.deadline && issue.slaStatus !== 'COMPLETED' && (
                  <div style={{ marginTop: spacing.sm }}>
                    {getSLABadge(issue.slaStatus)}
                    <span style={{ marginLeft: spacing.sm, fontSize: typography.fontSize.xs, color: isDarkMode ? colors.neutral[400] : colors.neutral[600] }}>
                      {getRemainingTime(issue.deadline, issue.slaStatus)}
                    </span>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </Card>
    </motion.div>
  );

  const renderProfile = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div style={{ marginBottom: spacing.xl }}>
        <h1
          style={{
            fontSize: typography.fontSize['3xl'],
            fontWeight: typography.fontWeight.bold,
            color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
            marginBottom: spacing.sm,
          }}
        >
          My Profile
        </h1>
        <p
          style={{
            fontSize: typography.fontSize.lg,
            color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
          }}
        >
          Manage your account settings and information
        </p>
      </div>

      <Card isDarkMode={isDarkMode}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: spacing.xl, marginBottom: spacing.xl }}>
          <div
            style={{
              width: '100px',
              height: '100px',
              borderRadius: borderRadius.full,
              background: 'linear-gradient(135deg, #22c55e, #3b82f6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.5rem',
              color: 'white',
              fontWeight: typography.fontWeight.bold,
            }}
          >
            {(user?.fullName || user?.email || 'W').charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <h2
              style={{
                fontSize: typography.fontSize['2xl'],
                fontWeight: typography.fontWeight.bold,
                color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                marginBottom: spacing.xs,
              }}
            >
              {user?.fullName || user?.email || 'Worker User'}
            </h2>
            <div
              style={{
                fontSize: typography.fontSize.base,
                color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                marginBottom: spacing.sm,
              }}
            >
              {user?.role || 'WORKER'}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: spacing.lg }}>
          <div>
            <div
              style={{
                fontSize: typography.fontSize.sm,
                color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                marginBottom: spacing.xs,
              }}
            >
              Full Name
            </div>
            <div
              style={{
                fontSize: typography.fontSize.base,
                fontWeight: typography.fontWeight.medium,
                color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
              }}
            >
              {user?.fullName || user?.name || 'Not provided'}
            </div>
          </div>
          <div>
            <div
              style={{
                fontSize: typography.fontSize.sm,
                color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                marginBottom: spacing.xs,
              }}
            >
              Email
            </div>
            <div
              style={{
                fontSize: typography.fontSize.base,
                color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
              }}
            >
              {user?.email || 'Not provided'}
            </div>
          </div>
          <div>
            <div
              style={{
                fontSize: typography.fontSize.sm,
                color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                marginBottom: spacing.xs,
              }}
            >
              Role
            </div>
            <div
              style={{
                fontSize: typography.fontSize.base,
                fontWeight: typography.fontWeight.medium,
                color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
              }}
            >
              {user?.role || 'WORKER'}
            </div>
          </div>
          {user?.district && (
            <div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                  marginBottom: spacing.xs,
                }}
              >
                District
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                }}
              >
                {user.district}
              </div>
            </div>
          )}
          {user?.area && (
            <div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                  marginBottom: spacing.xs,
                }}
              >
                Area
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                }}
              >
                {user.area}
              </div>
            </div>
          )}
          {user?.phone && (
            <div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                  marginBottom: spacing.xs,
                }}
              >
                Phone
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                }}
              >
                {user.phone}
              </div>
            </div>
          )}
        </div>

        <div style={{ marginTop: spacing.xl, paddingTop: spacing.xl, borderTop: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}` }}>
          <Button variant="danger" onClick={onLogout} fullWidth>
            <LogOut size={18} />
            Logout
          </Button>
        </div>
      </Card>
    </motion.div>
  );

  const renderTaskDetails = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: spacing.xl,
          flexWrap: 'wrap',
          gap: spacing.md,
        }}
      >
        <div>
          <Button variant="ghost" onClick={() => {
            setShowIssueDetail(false);
            setSelectedWorkerIssue(null);
          }}>
            ← Back to Tasks
          </Button>
          <h1
            style={{
              fontSize: typography.fontSize['3xl'],
              fontWeight: typography.fontWeight.bold,
              color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
              marginTop: spacing.md,
            }}
          >
            Task Details
          </h1>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: spacing.xl }}>
        {/* Main Details */}
        <div>
          <Card style={{ marginBottom: spacing.xl }}>
            <h3
              style={{
                fontSize: typography.fontSize.lg,
                fontWeight: typography.fontWeight.semibold,
                color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                marginBottom: spacing.lg,
              }}
            >
              Task Information
            </h3>

            <div style={{ marginBottom: spacing.lg }}>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                  marginBottom: spacing.xs,
                }}
              >
                Title
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  fontWeight: typography.fontWeight.medium,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                }}
              >
                {selectedWorkerIssue?.title}
              </div>
            </div>

            <div style={{ marginBottom: spacing.lg }}>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                  marginBottom: spacing.xs,
                }}
              >
                Description
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                  lineHeight: 1.6,
                }}
              >
                {selectedWorkerIssue?.description}
              </div>
            </div>

            <div style={{ marginBottom: spacing.lg }}>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                  marginBottom: spacing.xs,
                }}
              >
                Location
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                }}
              >
                {selectedWorkerIssue?.location}
              </div>
            </div>

            <div style={{ display: 'flex', gap: spacing.md, marginBottom: spacing.lg }}>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Status
                </div>
                <StatusBadge status={selectedWorkerIssue?.status} />
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Priority
                </div>
                <PriorityBadge priority={selectedWorkerIssue?.priority} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: spacing.md, marginBottom: spacing.lg }}>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Assigned Date
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                  }}
                >
                  {formatDate(selectedWorkerIssue?.createdAt)}
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Deadline
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                  }}
                >
                  {selectedWorkerIssue?.deadline ? formatDate(selectedWorkerIssue.deadline) : 'Not set'}
                </div>
              </div>
            </div>

            {selectedWorkerIssue?.deadline && selectedWorkerIssue?.slaStatus !== 'COMPLETED' && (
              <div style={{ marginTop: spacing.lg }}>
                {getSLABadge(selectedWorkerIssue.slaStatus)}
                <span style={{ marginLeft: spacing.sm, fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600] }}>
                  {getRemainingTime(selectedWorkerIssue.deadline, selectedWorkerIssue.slaStatus)}
                </span>
              </div>
            )}
          </Card>

          {/* Task Actions */}
          {selectedWorkerIssue && (
            <Card isDarkMode={isDarkMode}>
              <h3
                style={{
                  fontSize: typography.fontSize.lg,
                  fontWeight: typography.fontWeight.semibold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  marginBottom: spacing.lg,
                }}
              >
                Task Actions
              </h3>

              {/* ASSIGNED status - Show Start Work button */}
              {selectedWorkerIssue.status === 'ASSIGNED' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
                  <Button
                    onClick={() => onUpdateWorkerStatus?.(selectedWorkerIssue.issueId, 'IN_PROGRESS')}
                    variant="primary"
                    fullWidth
                  >
                    <Wrench size={18} />
                    Start Work
                  </Button>
                </div>
              )}

              {/* IN_PROGRESS status - Show Mark Complete and Report Problem buttons */}
              {selectedWorkerIssue.status === 'IN_PROGRESS' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
                  <Button
                    onClick={() => setWorkerAction('COMPLETE')}
                    variant="outline"
                    fullWidth
                  >
                    <CheckCircle size={18} />
                    Mark as Complete
                  </Button>
                  <Button
                    onClick={() => setWorkerAction('ESCALATE')}
                    variant="danger"
                    fullWidth
                  >
                    <AlertTriangle size={18} />
                    Report Problem
                  </Button>
                </div>
              )}

              {/* COMPLETED status - Show completion details */}
              {selectedWorkerIssue.status === 'COMPLETED' && (
                <div style={{ padding: spacing.md, backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50], borderRadius: borderRadius.md }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm }}>
                    <CheckCircle size={20} color={colors.success[600]} />
                    <div style={{ fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                      Work Completed
                    </div>
                  </div>
                  <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600] }}>
                    Waiting for Officer Review
                  </div>
                </div>
              )}

              {/* VERIFIED status - Show verified details */}
              {selectedWorkerIssue.status === 'VERIFIED' && (
                <div style={{ padding: spacing.md, backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50], borderRadius: borderRadius.md }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm }}>
                    <CheckCircle size={20} color={colors.success[600]} />
                    <div style={{ fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                      Work Verified
                    </div>
                  </div>
                  {selectedWorkerIssue.citizenRating && (
                    <div style={{ marginTop: spacing.sm }}>
                      <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                        Citizen Rating
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: spacing.sm }}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={18}
                            fill={star <= selectedWorkerIssue.citizenRating ? colors.warning[500] : 'none'}
                            color={star <= selectedWorkerIssue.citizenRating ? colors.warning[500] : isDarkMode ? colors.neutral[600] : colors.neutral[300]}
                          />
                        ))}
                        <span style={{ fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                          {selectedWorkerIssue.citizenRating}/5
                        </span>
                      </div>
                      {selectedWorkerIssue.citizenRatingComment && (
                        <div style={{ marginTop: spacing.xs, fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], fontStyle: 'italic' }}>
                          "{selectedWorkerIssue.citizenRatingComment}"
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {workerAction === 'COMPLETE' && (
                <div style={{ marginTop: spacing.xl, paddingTop: spacing.xl, borderTop: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}` }}>
                  <div
                    style={{
                      fontSize: typography.fontSize.base,
                      fontWeight: typography.fontWeight.semibold,
                      color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                      marginBottom: spacing.lg,
                    }}
                  >
                    Complete Task
                  </div>

                  <div style={{ marginBottom: spacing.lg }}>
                    <label
                      style={{
                        display: 'block',
                        fontSize: typography.fontSize.sm,
                        fontWeight: typography.fontWeight.medium,
                        color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                        marginBottom: spacing.xs,
                      }}
                    >
                      Completion Report *
                    </label>
                    <textarea
                      value={completionComment}
                      onChange={(e) => setCompletionComment(e.target.value)}
                      placeholder="Describe what was done to resolve the issue..."
                      rows={4}
                      style={{
                        width: '100%',
                        padding: '10px 16px',
                        border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
                        borderRadius: borderRadius.md,
                        fontFamily: typography.fontFamily,
                        fontSize: typography.fontSize.base,
                        resize: 'vertical',
                        backgroundColor: isDarkMode ? colors.neutral[800] : 'white',
                        color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: spacing.lg }}>
                    <label
                      style={{
                        display: 'block',
                        fontSize: typography.fontSize.sm,
                        fontWeight: typography.fontWeight.medium,
                        color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                        marginBottom: spacing.xs,
                      }}
                    >
                      Completion Images *
                    </label>
                    <div
                      style={{
                        border: `2px dashed ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
                        borderRadius: borderRadius.md,
                        padding: spacing.xl,
                        textAlign: 'center',
                        cursor: 'pointer',
                        transition: `border-color ${transitions.fast}`,
                      }}
                      onClick={() => document.getElementById('completion-images').click()}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = colors.primary[400];
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = colors.neutral[200];
                      }}
                    >
                      <Camera size={32} color={colors.neutral[400]} style={{ marginBottom: spacing.sm }} />
                      <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600] }}>
                        Click to upload completion images
                      </div>
                    </div>
                    <input
                      id="completion-images"
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'completion')}
                      style={{ display: 'none' }}
                    />

                    {completionImages.length > 0 && (
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: spacing.sm,
                          marginTop: spacing.md,
                        }}
                      >
                        {completionImages.map((file, index) => (
                          <div
                            key={index}
                            style={{
                              position: 'relative',
                              width: '80px',
                              height: '80px',
                              borderRadius: borderRadius.sm,
                              overflow: 'hidden',
                            }}
                          >
                            <img
                              src={URL.createObjectURL(file)}
                              alt={`Preview ${index + 1}`}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeImage(index, 'completion');
                              }}
                              style={{
                                position: 'absolute',
                                top: '4px',
                                right: '4px',
                                width: '24px',
                                height: '24px',
                                borderRadius: borderRadius.full,
                                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                color: 'white',
                                border: 'none',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <XCircle size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={() => onCompleteTask?.(selectedWorkerIssue.issueId, completionImages)}
                    disabled={isLoadingStatusUpdate || !completionComment || completionImages.length === 0}
                    fullWidth
                  >
                    {isLoadingStatusUpdate ? 'Submitting...' : 'Submit Completion Report'}
                  </Button>
                </div>
              )}

              {workerAction === 'ESCALATE' && (
                <div style={{ marginTop: spacing.xl, paddingTop: spacing.xl, borderTop: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}` }}>
                  <div
                    style={{
                      fontSize: typography.fontSize.base,
                      fontWeight: typography.fontWeight.semibold,
                      color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                      marginBottom: spacing.lg,
                    }}
                  >
                    Escalate Issue
                  </div>

                  <div style={{ marginBottom: spacing.lg }}>
                    <label
                      style={{
                        display: 'block',
                        fontSize: typography.fontSize.sm,
                        fontWeight: typography.fontWeight.medium,
                        color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                        marginBottom: spacing.xs,
                      }}
                    >
                      Escalation Reason *
                    </label>
                    <textarea
                      value={escalationReason}
                      onChange={(e) => setEscalationReason(e.target.value)}
                      placeholder="Explain why this issue needs to be escalated..."
                      rows={4}
                      style={{
                        width: '100%',
                        padding: '10px 16px',
                        border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
                        borderRadius: borderRadius.md,
                        fontFamily: typography.fontFamily,
                        fontSize: typography.fontSize.base,
                        resize: 'vertical',
                        backgroundColor: isDarkMode ? colors.neutral[800] : 'white',
                        color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: spacing.lg }}>
                    <label
                      style={{
                        display: 'block',
                        fontSize: typography.fontSize.sm,
                        fontWeight: typography.fontWeight.medium,
                        color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                        marginBottom: spacing.xs,
                      }}
                    >
                      Supporting Images *
                    </label>
                    <div
                      style={{
                        border: `2px dashed ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
                        borderRadius: borderRadius.md,
                        padding: spacing.xl,
                        textAlign: 'center',
                        cursor: 'pointer',
                        transition: `border-color ${transitions.fast}`,
                      }}
                      onClick={() => document.getElementById('escalation-images').click()}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = colors.primary[400];
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = colors.neutral[200];
                      }}
                    >
                      <Camera size={32} color={colors.neutral[400]} style={{ marginBottom: spacing.sm }} />
                      <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600] }}>
                        Click to upload supporting images
                      </div>
                    </div>
                    <input
                      id="escalation-images"
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'escalation')}
                      style={{ display: 'none' }}
                    />

                    {escalationImages.length > 0 && (
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: spacing.sm,
                          marginTop: spacing.md,
                        }}
                      >
                        {escalationImages.map((file, index) => (
                          <div
                            key={index}
                            style={{
                              position: 'relative',
                              width: '80px',
                              height: '80px',
                              borderRadius: borderRadius.sm,
                              overflow: 'hidden',
                            }}
                          >
                            <img
                              src={URL.createObjectURL(file)}
                              alt={`Preview ${index + 1}`}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeImage(index, 'escalation');
                              }}
                              style={{
                                position: 'absolute',
                                top: '4px',
                                right: '4px',
                                width: '24px',
                                height: '24px',
                                borderRadius: borderRadius.full,
                                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                color: 'white',
                                border: 'none',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <XCircle size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <Button
                    variant="danger"
                    onClick={() => onEscalateTask?.(selectedWorkerIssue.issueId, escalationImages)}
                    disabled={isLoadingStatusUpdate || !escalationReason || escalationImages.length === 0}
                    fullWidth
                  >
                    {isLoadingStatusUpdate ? 'Submitting...' : 'Submit Escalation'}
                  </Button>
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div>
          <Card style={{ marginBottom: spacing.xl }}>
            <h3
              style={{
                fontSize: typography.fontSize.lg,
                fontWeight: typography.fontWeight.semibold,
                color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                marginBottom: spacing.lg,
              }}
            >
              Task Summary
            </h3>

            <div style={{ marginBottom: spacing.md }}>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                  marginBottom: spacing.xs,
                }}
              >
                Category
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  fontWeight: typography.fontWeight.medium,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                }}
              >
                {selectedWorkerIssue?.category}
              </div>
            </div>

            <div style={{ marginBottom: spacing.md }}>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                  marginBottom: spacing.xs,
                }}
              >
                District
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                }}
              >
                {selectedWorkerIssue?.district}
              </div>
            </div>

            <div style={{ marginBottom: spacing.md }}>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                  marginBottom: spacing.xs,
                }}
              >
                Area
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                }}
              >
                {selectedWorkerIssue?.area}
              </div>
            </div>
          </Card>

          {selectedWorkerIssue?.reportedByName && (
            <Card isDarkMode={isDarkMode} style={{ marginBottom: spacing.xl }}>
              <h3
                style={{
                  fontSize: typography.fontSize.lg,
                  fontWeight: typography.fontWeight.semibold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  marginBottom: spacing.lg,
                }}
              >
                Citizen Details
              </h3>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  fontWeight: typography.fontWeight.medium,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  marginBottom: spacing.xs,
                }}
              >
                {selectedWorkerIssue.reportedByName}
              </div>
              {selectedWorkerIssue.reportedByEmail && (
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  {selectedWorkerIssue.reportedByEmail}
                </div>
              )}
              {selectedWorkerIssue.reportedByPhone && (
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                  }}
                >
                  {selectedWorkerIssue.reportedByPhone}
                </div>
              )}
            </Card>
          )}

          {selectedWorkerIssue?.officerName && (
            <Card isDarkMode={isDarkMode} style={{ marginBottom: spacing.xl }}>
              <h3
                style={{
                  fontSize: typography.fontSize.lg,
                  fontWeight: typography.fontWeight.semibold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  marginBottom: spacing.lg,
                }}
              >
                Assigned Officer
              </h3>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  fontWeight: typography.fontWeight.medium,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  marginBottom: spacing.xs,
                }}
              >
                {selectedWorkerIssue.officerName}
              </div>
              {selectedWorkerIssue.officerEmail && (
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  {selectedWorkerIssue.officerEmail}
                </div>
              )}
              {selectedWorkerIssue.officerPhone && (
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginBottom: spacing.sm,
                  }}
                >
                  {selectedWorkerIssue.officerPhone}
                </div>
              )}
              {(selectedWorkerIssue.officerDistrict || selectedWorkerIssue.officerArea) && (
                <div
                  style={{
                    display: 'flex',
                    gap: spacing.md,
                    fontSize: typography.fontSize.xs,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginTop: spacing.sm,
                  }}
                >
                  {selectedWorkerIssue.officerDistrict && <span>📍 {selectedWorkerIssue.officerDistrict}</span>}
                  {selectedWorkerIssue.officerArea && <span>📍 {selectedWorkerIssue.officerArea}</span>}
                </div>
              )}
            </Card>
          )}

          {selectedWorkerIssue?.authorityName && (
            <Card isDarkMode={isDarkMode} style={{ marginBottom: spacing.xl }}>
              <h3
                style={{
                  fontSize: typography.fontSize.lg,
                  fontWeight: typography.fontWeight.semibold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  marginBottom: spacing.lg,
                }}
              >
                Assigned Authority
              </h3>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  fontWeight: typography.fontWeight.medium,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  marginBottom: spacing.xs,
                }}
              >
                {selectedWorkerIssue.authorityName}
              </div>
              {selectedWorkerIssue.authorityEmail && (
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  {selectedWorkerIssue.authorityEmail}
                </div>
              )}
              {selectedWorkerIssue.authorityPhone && (
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                  }}
                >
                  {selectedWorkerIssue.authorityPhone}
                </div>
              )}
            </Card>
          )}

          {selectedWorkerIssue?.citizenImages && selectedWorkerIssue.citizenImages !== null && selectedWorkerIssue.citizenImages.trim() !== '' && (
            <Card isDarkMode={isDarkMode}>
              <h3
                style={{
                  fontSize: typography.fontSize.lg,
                  fontWeight: typography.fontWeight.semibold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  marginBottom: spacing.lg,
                }}
              >
                Original Images
              </h3>
              <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
                {selectedWorkerIssue.citizenImages.split(',').map((img, idx) => {
                  const imgUrl = img.trim().startsWith('http') ? img.trim() : `${API_BASE_URL}${img.trim()}`;
                  console.log('Worker Dashboard - Image URL:', imgUrl);
                  return (
                    <img
                      key={idx}
                      src={imgUrl}
                      alt="Citizen upload"
                      style={{
                        width: '80px',
                        height: '80px',
                        objectFit: 'cover',
                        borderRadius: borderRadius.sm,
                        cursor: 'pointer',
                      }}
                      onClick={() => window.open(imgUrl, '_blank')}
                      onError={(e) => {
                        console.error('Worker Dashboard - Image failed to load:', imgUrl);
                        e.target.style.display = 'none';
                      }}
                      onLoad={() => {
                        console.log('Worker Dashboard - Image loaded successfully:', imgUrl);
                      }}
                    />
                  );
                })}
              </div>
            </Card>
          )}

          {(!selectedWorkerIssue?.citizenImages || selectedWorkerIssue.citizenImages === null || selectedWorkerIssue.citizenImages.trim() === '') && selectedWorkerIssue?.images && selectedWorkerIssue.images.trim() !== '' && (
            <Card isDarkMode={isDarkMode}>
              <h3
                style={{
                  fontSize: typography.fontSize.lg,
                  fontWeight: typography.fontWeight.semibold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  marginBottom: spacing.lg,
                }}
              >
                Original Images
              </h3>
              <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
                {selectedWorkerIssue.images.split(',').map((img, idx) => {
                  const imgUrl = img.trim().startsWith('http') ? img.trim() : `${API_BASE_URL}${img.trim()}`;
                  console.log('Worker Dashboard - Fallback Image URL:', imgUrl);
                  return (
                    <img
                      key={idx}
                      src={imgUrl}
                      alt="Citizen upload"
                      style={{
                        width: '80px',
                        height: '80px',
                        objectFit: 'cover',
                        borderRadius: borderRadius.sm,
                        cursor: 'pointer',
                      }}
                      onClick={() => window.open(imgUrl, '_blank')}
                      onError={(e) => {
                        console.error('Worker Dashboard - Fallback Image failed to load:', imgUrl);
                        e.target.style.display = 'none';
                      }}
                    />
                  );
                })}
              </div>
            </Card>
          )}

          {selectedWorkerIssue?.completionImages && selectedWorkerIssue.completionImages.trim() !== '' && (
            <Card isDarkMode={isDarkMode}>
              <h3
                style={{
                  fontSize: typography.fontSize.lg,
                  fontWeight: typography.fontWeight.semibold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  marginBottom: spacing.lg,
                }}
              >
                Completion Images
              </h3>
              <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
                {selectedWorkerIssue.completionImages.split(',').map((img, idx) => {
                  const imgUrl = img.trim().startsWith('http') ? img.trim() : `${API_BASE_URL}${img.trim()}`;
                  return (
                    <img
                      key={idx}
                      src={imgUrl}
                      alt="Completion"
                      style={{
                        width: '120px',
                        height: '120px',
                        objectFit: 'cover',
                        borderRadius: borderRadius.md,
                        cursor: 'pointer',
                        border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
                      }}
                      onClick={() => window.open(imgUrl, '_blank')}
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  );
                })}
              </div>
            </Card>
          )}

          {issueTimeline && issueTimeline.length > 0 && (
            <Card isDarkMode={isDarkMode}>
              <h3
                style={{
                  fontSize: typography.fontSize.lg,
                  fontWeight: typography.fontWeight.semibold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  marginBottom: spacing.lg,
                }}
              >
                Issue Timeline
              </h3>
              <Timeline events={issueTimeline} />
            </Card>
          )}
        </div>
      </div>
    </motion.div>
  );

  return (
    <div style={{ fontFamily: typography.fontFamily }}>
      {/* Top Header */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
          backdropFilter: 'blur(20px)',
          borderBottom: `1px solid ${isDarkMode ? '#1e293b' : '#e2e8f0'}`,
          padding: '0.75rem 2rem',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: '0 4px 30px rgba(0, 0, 0, 0.05)'
        }}
      >
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
            <span style={{ fontSize: '2.5rem', filter: 'drop-shadow(0 2px 8px rgba(34, 197, 94, 0.3))' }}>🏛️</span>
            <span style={{ 
              fontSize: '1.75rem', 
              fontWeight: '800', 
              background: 'linear-gradient(135deg, #22c55e 0%, #3b82f6 50%, #8b5cf6 100%)', 
              WebkitBackgroundClip: 'text', 
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.02em',
              textShadow: '0 2px 10px rgba(34, 197, 94, 0.2)'
            }}>CivicPulse</span>
          </div>
          
          {/* Navigation and Actions */}
          {!isMobile && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
              <button
                onClick={() => onGoHome?.()}
                style={{
                  background: 'none',
                  border: 'none',
                  color: isDarkMode ? '#f1f5f9' : '#1e293b',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: '600',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.5rem',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.color = '#22c55e';
                  e.target.style.backgroundColor = isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.color = isDarkMode ? '#f1f5f9' : '#1e293b';
                  e.target.style.backgroundColor = 'transparent';
                }}
              >
                Home
              </button>
              <button
                onClick={() => {
                  setActiveTab('overview');
                  setShowIssueDetail(false);
                }}
                style={{
                  background: activeTab === 'overview' && !showIssueDetail ? (isDarkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(34, 197, 94, 0.15)') : 'none',
                  border: activeTab === 'overview' && !showIssueDetail ? `1px solid ${isDarkMode ? '#22c55e' : '#22c55e'}` : 'none',
                  color: activeTab === 'overview' && !showIssueDetail ? '#22c55e' : (isDarkMode ? '#f1f5f9' : '#1e293b'),
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: '600',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.5rem',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  if (activeTab !== 'overview' || showIssueDetail) {
                    e.target.style.color = '#22c55e';
                    e.target.style.backgroundColor = isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeTab !== 'overview' || showIssueDetail) {
                    e.target.style.color = isDarkMode ? '#f1f5f9' : '#1e293b';
                    e.target.style.backgroundColor = 'transparent';
                  }
                }}
              >
                Dashboard
              </button>
              
              {/* Notifications */}
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  style={{
                    position: 'relative',
                    padding: '0.5rem',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.color = '#22c55e';
                    e.target.style.backgroundColor = isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)';
                    e.target.style.borderRadius = '50%';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.color = isDarkMode ? '#f1f5f9' : '#1e293b';
                    e.target.style.backgroundColor = 'transparent';
                  }}
                >
                  <Bell size={20} color={isDarkMode ? '#f1f5f9' : '#1e293b'} />
                  {unreadCount > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '-2px',
                        right: '-2px',
                        background: '#dc2626',
                        color: 'white',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        minWidth: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0 4px'
                      }}
                    >
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
              </div>
              
              {/* Theme Toggle */}
              <button
                onClick={() => onThemeToggle?.()}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '1.5rem',
                  padding: '0.5rem',
                  borderRadius: '50%',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'rotate(20deg) scale(1.1)';
                  e.target.style.backgroundColor = isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'rotate(0deg) scale(1)';
                  e.target.style.backgroundColor = 'transparent';
                }}
              >
                {isDarkMode ? '☀️' : '🌙'}
              </button>
              
              {/* Profile */}
              <button
                onClick={() => setActiveTab('profile')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem 1rem',
                  background: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = isDarkMode ? 'rgba(255, 255, 255, 0.2)' : 'rgba(34, 197, 94, 0.2)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(34, 197, 94, 0.1)';
                }}
              >
                <User size={20} color={isDarkMode ? '#e2e8f0' : '#1e293b'} />
                <span style={{ fontSize: '0.875rem', fontWeight: '600', color: isDarkMode ? '#e2e8f0' : '#1e293b' }}>
                  {user?.fullName || user?.name || 'Profile'}
                </span>
              </button>
            </div>
          )}
          
          {/* Mobile Menu Toggle */}
          {isMobile && (
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              style={{
                backgroundColor: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: '0.5rem',
              }}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          )}
        </div>
      </div>

      {/* Notification Dropdown */}
      {showNotifications && (
        <div
          style={{
            position: 'fixed',
            top: 'calc(0.75rem + 50px)',
            right: '2rem',
            width: '320px',
            maxHeight: '400px',
            background: isDarkMode ? '#1e293b' : 'white',
            borderRadius: '0.75rem',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
            border: isDarkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(34, 197, 94, 0.2)',
            overflow: 'hidden',
            zIndex: 1001
          }}
        >
                <div
                  style={{
                    padding: spacing.lg,
                    borderBottom: isDarkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(34, 197, 94, 0.1)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <span style={{ fontWeight: typography.fontWeight.semibold, color: isDarkMode ? '#e2e8f0' : '#1e293b' }}>
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <button
                      onClick={() => {
                        onMarkAllAsRead?.();
                        setShowNotifications(false);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#22c55e',
                        cursor: 'pointer',
                        fontSize: '0.875rem',
                        fontWeight: '500'
                      }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                {notifications && notifications.length > 0 ? (
                  notifications.map((notification) => (
                    <div
                      key={notification.id}
                      onClick={() => {
                        onMarkAsRead?.(notification.id);
                        setShowNotifications(false);
                      }}
                      style={{
                        padding: '1rem',
                        borderBottom: isDarkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(34, 197, 94, 0.1)',
                        cursor: 'pointer',
                        backgroundColor: notification.read ? 'transparent' : (isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)'),
                        transition: 'background 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = isDarkMode ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = notification.read ? 'transparent' : (isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)');
                      }}
                    >
                      <div style={{ fontSize: '0.875rem', color: isDarkMode ? '#e2e8f0' : '#1e293b', marginBottom: '0.25rem' }}>
                        {notification.message}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: isDarkMode ? '#94a3b8' : '#64748b' }}>
                        {formatDate?.(notification.createdAt) || new Date(notification.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ padding: '2rem', textAlign: 'center', color: isDarkMode ? '#94a3b8' : '#64748b' }}>
                    No notifications
                  </div>
                )}
          </div>
        )}

      {/* Mobile Menu */}
      {isMobile && isMobileMenuOpen && (
        <div
          style={{
            position: 'fixed',
            top: '72px',
            left: 0,
            right: 0,
            backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
            borderBottom: `1px solid ${isDarkMode ? '#1e293b' : '#e2e8f0'}`,
            padding: '1rem 2rem',
            zIndex: 999,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}
        >
          <button
            onClick={() => {
              onGoHome?.();
              setIsMobileMenuOpen(false);
            }}
            style={{
              background: 'none',
              border: 'none',
              color: isDarkMode ? '#f1f5f9' : '#1e293b',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: '600',
              padding: '0.75rem 1rem',
              borderRadius: '0.5rem',
              textAlign: 'left'
            }}
          >
            Home
          </button>
          <button
            onClick={() => {
              setActiveTab('overview');
              setShowIssueDetail(false);
              setIsMobileMenuOpen(false);
            }}
            style={{
              background: activeTab === 'overview' && !showIssueDetail ? (isDarkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(34, 197, 94, 0.15)') : 'none',
              border: activeTab === 'overview' && !showIssueDetail ? `1px solid ${isDarkMode ? '#22c55e' : '#22c55e'}` : 'none',
              color: activeTab === 'overview' && !showIssueDetail ? '#22c55e' : (isDarkMode ? '#f1f5f9' : '#1e293b'),
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: '600',
              padding: '0.75rem 1rem',
              borderRadius: '0.5rem',
              textAlign: 'left'
            }}
          >
            Dashboard
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              style={{
                position: 'relative',
                padding: '0.5rem',
                background: 'none',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <Bell size={20} color={isDarkMode ? '#f1f5f9' : '#1e293b'} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-2px',
                    right: '-2px',
                    background: '#dc2626',
                    color: 'white',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    minWidth: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 4px'
                  }}
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            <button
              onClick={() => onThemeToggle?.()}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '1.5rem',
                padding: '0.5rem'
              }}
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>
            <button
              onClick={() => {
                setActiveTab('profile');
                setIsMobileMenuOpen(false);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.5rem 1rem',
                background: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                border: 'none',
                borderRadius: '0.5rem',
                cursor: 'pointer'
              }}
            >
              <User size={20} color={isDarkMode ? '#e2e8f0' : '#1e293b'} />
              <span style={{ fontSize: '0.875rem', fontWeight: '600', color: isDarkMode ? '#e2e8f0' : '#1e293b' }}>
                {user?.fullName || user?.name || 'Profile'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main
        style={{
          padding: isMobile ? `${spacing.lg} ${spacing.md} ${spacing.md}` : spacing.xl,
          paddingTop: isMobile ? '80px' : spacing.xl,
          backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50],
          minHeight: '100vh',
        }}
      >
        {actionError && (
          <div
            style={{
              padding: spacing.md,
              backgroundColor: colors.status.error + '10',
              border: `1px solid ${colors.status.error}`,
              borderRadius: borderRadius.md,
              color: colors.status.error,
              marginBottom: spacing.lg,
              fontSize: typography.fontSize.sm,
            }}
          >
            {actionError}
          </div>
        )}
        {actionSuccess && (
          <div
            style={{
              padding: spacing.md,
              backgroundColor: colors.status.success + '10',
              border: `1px solid ${colors.status.success}`,
              borderRadius: borderRadius.md,
              color: colors.status.success,
              marginBottom: spacing.lg,
              fontSize: typography.fontSize.sm,
            }}
          >
            {actionSuccess}
          </div>
        )}

        {activeTab === 'profile' ? renderProfile() : 
         showIssueDetail ? renderTaskDetails() : 
         renderOverview()}
      </main>
    </div>
  );
};

export default WorkerDashboard;
