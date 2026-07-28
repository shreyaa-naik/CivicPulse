import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Home, FileText, Plus, Bell, User, LogOut, 
  MapPin, Calendar, Clock, TrendingUp, CheckCircle,
  AlertCircle, Star, ArrowRight, Search, Filter, Menu, X
} from 'lucide-react';
import { colors, spacing, borderRadius, shadows, typography, transitions, zIndex } from '../../styles/designSystem';
import { useResponsive } from '../../hooks/useResponsive';
import Button from '../ui/Button';
import Card from '../ui/Card';
import StatusBadge from '../ui/StatusBadge';
import PriorityBadge from '../ui/PriorityBadge';
import Rating from '../ui/Rating';
import Timeline from '../ui/Timeline';
import EmptyState from '../ui/EmptyState';
import Table from '../ui/Table';
import NotificationBell from '../ui/NotificationBell';
import ThemeToggle from '../ThemeToggle';

const CitizenDashboard = ({
  user,
  activeTab,
  setActiveTab,
  issuesList,
  isLoading,
  onReportIssue,
  onLogout,
  notifications,
  unreadCount,
  onNotificationClick,
  onMarkAsRead,
  onMarkAllAsRead,
  onClearAll,
  selectedIssue,
  selectedIssueId,
  setSelectedIssueId,
  onEditIssue,
  onDeleteIssue,
  onSubmitRating,
  ratingDraft,
  setRatingDraft,
  isSubmittingRating,
  actionError,
  actionSuccess,
  formatDate,
  getSLABadge,
  getRemainingTime,
  isDarkMode,
  onThemeToggle,
  issueTimeline,
}) => {
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterPriority, setFilterPriority] = useState('ALL');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const filteredIssues = issuesList.filter((issue) => {
    const matchesSearch =
      (issue.title && issue.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (issue.description && issue.description.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = filterStatus === 'ALL' || issue.status === filterStatus;
    const matchesPriority = filterPriority === 'ALL' || issue.priority === filterPriority;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const stats = {
    total: issuesList.length,
    pending: issuesList.filter((i) => i.status === 'REPORTED' || i.status === 'ASSIGNED').length,
    inProgress: issuesList.filter((i) => i.status === 'IN_PROGRESS').length,
    completed: issuesList.filter((i) => i.status === 'COMPLETED' || i.status === 'VERIFIED').length,
    averageRating: issuesList.length > 0 
      ? (issuesList.reduce((acc, i) => acc + (i.citizenRating || 0), 0) / issuesList.filter(i => i.citizenRating).length).toFixed(1)
      : 0,
  };

  const issueColumns = [
    { key: 'title', label: 'Title' },
    { key: 'category', label: 'Category' },
    { key: 'status', label: 'Status', render: (value) => <StatusBadge status={value} /> },
    { key: 'priority', label: 'Priority', render: (value) => <PriorityBadge priority={value} /> },
    { key: 'createdAt', label: 'Reported Date', render: (value) => formatDate(value) },
  ];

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
            color: colors.neutral[900],
            marginBottom: spacing.sm,
          }}
        >
          Welcome back, {user.fullName || user.email}
        </h1>
        <p
          style={{
            fontSize: typography.fontSize.lg,
            color: colors.neutral[600],
          }}
        >
          Here's what's happening with your reported issues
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
        <Card hover>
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
                  color: colors.neutral[900],
                }}
              >
                {stats.total}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: colors.neutral[600],
                }}
              >
                Total Issues
              </div>
            </div>
          </div>
        </Card>

        <Card hover>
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
                  color: colors.neutral[900],
                }}
              >
                {stats.pending}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: colors.neutral[600],
                }}
              >
                Pending
              </div>
            </div>
          </div>
        </Card>

        <Card hover>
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
              <TrendingUp size={24} color={colors.primary[600]} />
            </div>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize['2xl'],
                  fontWeight: typography.fontWeight.bold,
                  color: colors.neutral[900],
                }}
              >
                {stats.inProgress}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: colors.neutral[600],
                }}
              >
                In Progress
              </div>
            </div>
          </div>
        </Card>

        <Card hover>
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
                  color: colors.neutral[900],
                }}
              >
                {stats.completed}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: colors.neutral[600],
                }}
              >
                Completed
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card style={{ marginBottom: spacing.xl }}>
        <h3
          style={{
            fontSize: typography.fontSize.lg,
            fontWeight: typography.fontWeight.semibold,
            color: colors.neutral[900],
            marginBottom: spacing.lg,
          }}
        >
          Quick Actions
        </h3>
        <div style={{ display: 'flex', gap: spacing.md, flexWrap: 'wrap' }}>
          <Button onClick={() => setActiveTab('report')}>
            <Plus size={18} />
            Report New Issue
          </Button>
          <Button variant="outline" onClick={() => setActiveTab('issues')}>
            <Search size={18} />
            Track Issue
          </Button>
          <Button variant="outline" onClick={() => setActiveTab('issues')}>
            <Star size={18} />
            Rate Completed Issue
          </Button>
        </div>
      </Card>

      {/* Recent Issues */}
      <Card>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: spacing.lg,
          }}
        >
          <h3
            style={{
              fontSize: typography.fontSize.lg,
              fontWeight: typography.fontWeight.semibold,
              color: colors.neutral[900],
            }}
          >
            Recent Issues
          </h3>
          <Button variant="ghost" onClick={() => setActiveTab('issues')}>
            View All
            <ArrowRight size={16} />
          </Button>
        </div>

        {issuesList.length === 0 ? (
          <EmptyState
            icon="inbox"
            title="No issues reported yet"
            description="You haven't reported any civic issues. Help keep your community safe by reporting issues."
            action={<Button onClick={() => setActiveTab('report')}>Report First Issue</Button>}
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
            {issuesList.slice(0, 5).map((issue) => (
              <Card
                key={issue.issueId}
                variant="outlined"
                hover
                onClick={() => setSelectedIssueId(issue.issueId)}
                style={{ cursor: 'pointer' }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: spacing.sm,
                  }}
                >
                  <h4
                    style={{
                      fontSize: typography.fontSize.base,
                      fontWeight: typography.fontWeight.semibold,
                      color: colors.neutral[900],
                      margin: 0,
                    }}
                  >
                    {issue.title}
                  </h4>
                  <div style={{ display: 'flex', gap: spacing.xs }}>
                    <StatusBadge status={issue.status} />
                    <PriorityBadge priority={issue.priority} />
                  </div>
                </div>
                <p
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: colors.neutral[600],
                    margin: 0,
                    marginBottom: spacing.sm,
                  }}
                >
                  {issue.description}
                </p>
                <div
                  style={{
                    display: 'flex',
                    gap: spacing.md,
                    fontSize: typography.fontSize.xs,
                    color: colors.neutral[500],
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={14} />
                    {issue.location}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={14} />
                    {formatDate(issue.createdAt)}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>
    </motion.div>
  );

  const renderReportForm = () => (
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
            color: colors.neutral[900],
            marginBottom: spacing.sm,
          }}
        >
          Report a New Civic Issue
        </h1>
        <p
          style={{
            fontSize: typography.fontSize.lg,
            color: colors.neutral[600],
          }}
        >
          Help improve your community by reporting civic issues
        </p>
      </div>

      <Card>
        <form onSubmit={onReportIssue}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: spacing.lg, marginBottom: spacing.lg }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.medium,
                  color: colors.neutral[700],
                  marginBottom: spacing.xs,
                }}
              >
                Issue Title *
              </label>
              <input
                type="text"
                name="title"
                placeholder="Title(e.g., Leaking water main)"
                required
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  border: `1px solid ${colors.neutral[200]}`,
                  borderRadius: borderRadius.md,
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.base,
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.medium,
                  color: colors.neutral[700],
                  marginBottom: spacing.xs,
                }}
              >
                Category *
              </label>
              <select
                name="category"
                required
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  border: `1px solid ${colors.neutral[200]}`,
                  borderRadius: borderRadius.md,
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.base,
                }}
              >
                <option value="ELECTRICITY">Electricity & Power</option>
                <option value="WATER">Water Supply & Leakages</option>
                <option value="ROAD">Roads & Potholes</option>
                <option value="SANITATION">Sanitation & Garbage</option>
                <option value="OTHER">Other / General Maintenance</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: spacing.lg }}>
            <label
              style={{
                display: 'block',
                fontSize: typography.fontSize.sm,
                fontWeight: typography.fontWeight.medium,
                color: colors.neutral[700],
                marginBottom: spacing.xs,
              }}
            >
              Detailed Description *
            </label>
            <textarea
              name="description"
              placeholder="Please describe the issue in detail"
              required
              rows={4}
              style={{
                width: '100%',
                padding: '10px 16px',
                border: `1px solid ${colors.neutral[200]}`,
                borderRadius: borderRadius.md,
                fontFamily: typography.fontFamily,
                fontSize: typography.fontSize.base,
                resize: 'vertical',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: spacing.lg, marginBottom: spacing.lg }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.medium,
                  color: colors.neutral[700],
                  marginBottom: spacing.xs,
                }}
              >
                Location Address *
              </label>
              <input
                type="text"
                name="location"
                placeholder="Street address"
                required
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  border: `1px solid ${colors.neutral[200]}`,
                  borderRadius: borderRadius.md,
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.base,
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.medium,
                  color: colors.neutral[700],
                  marginBottom: spacing.xs,
                }}
              >
                District *
              </label>
              <input
                type="text"
                name="district"
                placeholder="e.g., Udupi"
                required
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  border: `1px solid ${colors.neutral[200]}`,
                  borderRadius: borderRadius.md,
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.base,
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.medium,
                  color: colors.neutral[700],
                  marginBottom: spacing.xs,
                }}
              >
                Area *
              </label>
              <input
                type="text"
                name="area"
                placeholder="e.g., Manipal"
                required
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  border: `1px solid ${colors.neutral[200]}`,
                  borderRadius: borderRadius.md,
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.base,
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: spacing.lg }}>
            <label
              style={{
                display: 'block',
                fontSize: typography.fontSize.sm,
                fontWeight: typography.fontWeight.medium,
                color: colors.neutral[700],
                marginBottom: spacing.xs,
              }}
            >
              Priority Level *
            </label>
            <select
              name="priority"
              required
              style={{
                width: '100%',
                padding: '10px 16px',
                border: `1px solid ${colors.neutral[200]}`,
                borderRadius: borderRadius.md,
                fontFamily: typography.fontFamily,
                fontSize: typography.fontSize.base,
              }}
            >
              <option value="LOW">Low (Routine maintenance)</option>
              <option value="MEDIUM">Medium (Needs attention)</option>
              <option value="HIGH">High (Urgent concern)</option>
              <option value="CRITICAL">Critical (Immediate safety hazard)</option>
            </select>
          </div>

          <div style={{ marginBottom: spacing.xl }}>
            <label
              style={{
                display: 'block',
                fontSize: typography.fontSize.sm,
                fontWeight: typography.fontWeight.medium,
                color: colors.neutral[700],
                marginBottom: spacing.xs,
              }}
            >
              Supporting Images (Optional)
            </label>
            <input
              type="file"
              name="images"
              multiple
              accept="image/*"
              style={{
                width: '100%',
                padding: '10px 16px',
                border: `1px solid ${colors.neutral[200]}`,
                borderRadius: borderRadius.md,
                fontFamily: typography.fontFamily,
                fontSize: typography.fontSize.base,
              }}
            />
          </div>

          <Button type="submit" size="lg" fullWidth disabled={isLoading}>
            {isLoading ? 'Submitting Report...' : 'Submit Report'}
          </Button>
        </form>
      </Card>
    </motion.div>
  );

  const renderIssuesList = () => (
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
          <h1
            style={{
              fontSize: typography.fontSize['3xl'],
              fontWeight: typography.fontWeight.bold,
              color: colors.neutral[900],
              marginBottom: spacing.sm,
            }}
          >
            My Reported Issues
          </h1>
          <p
            style={{
              fontSize: typography.fontSize.lg,
              color: colors.neutral[600],
            }}
          >
            Track and manage your civic issue reports
          </p>
        </div>
        <Button onClick={() => setActiveTab('report')}>
          <Plus size={18} />
          Report Issue
        </Button>
      </div>

      {/* Filters */}
      <Card style={{ marginBottom: spacing.lg }}>
        <div
          style={{
            display: 'flex',
            gap: spacing.md,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: 1, minWidth: '200px' }}>
            <input
              type="text"
              placeholder="Search issues..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 16px',
                border: `1px solid ${colors.neutral[200]}`,
                borderRadius: borderRadius.md,
                fontFamily: typography.fontFamily,
                fontSize: typography.fontSize.base,
              }}
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{
              padding: '10px 16px',
              border: `1px solid ${colors.neutral[200]}`,
              borderRadius: borderRadius.md,
              fontFamily: typography.fontFamily,
              fontSize: typography.fontSize.base,
            }}
          >
            <option value="ALL">All Status</option>
            <option value="REPORTED">Reported</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="VERIFIED">Verified</option>
            <option value="REJECTED">Rejected</option>
          </select>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            style={{
              padding: '10px 16px',
              border: `1px solid ${colors.neutral[200]}`,
              borderRadius: borderRadius.md,
              fontFamily: typography.fontFamily,
              fontSize: typography.fontSize.base,
            }}
          >
            <option value="ALL">All Priority</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
      </Card>

      {isLoading ? (
        <Card>
          <div style={{ textAlign: 'center', padding: spacing['3xl'] }}>
            <div style={{ color: colors.neutral[500] }}>Loading issues...</div>
          </div>
        </Card>
      ) : filteredIssues.length === 0 ? (
        <EmptyState
          icon="inbox"
          title="No issues found"
          description={searchTerm || filterStatus !== 'ALL' || filterPriority !== 'ALL' 
            ? 'No issues match your search criteria.' 
            : 'You have not reported any civic issues yet.'}
          action={!searchTerm && filterStatus === 'ALL' && filterPriority === 'ALL' && (
            <Button onClick={() => setActiveTab('report')}>Report First Issue</Button>
          )}
        />
      ) : (
        <Table
          columns={issueColumns}
          data={filteredIssues}
          onRowClick={(issue) => setSelectedIssueId(issue.issueId)}
          pagination
          pageSize={10}
        />
      )}
    </motion.div>
  );

  const renderIssueDetails = () => (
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
          <Button variant="ghost" onClick={() => setSelectedIssueId(null)}>
            ← Back to List
          </Button>
          <h1
            style={{
              fontSize: typography.fontSize['3xl'],
              fontWeight: typography.fontWeight.bold,
              color: colors.neutral[900],
              marginTop: spacing.md,
            }}
          >
            {selectedIssue?.title}
          </h1>
        </div>
        {selectedIssue?.status !== 'VERIFIED' && selectedIssue?.status !== 'REJECTED' && (
          <div style={{ display: 'flex', gap: spacing.md }}>
            <Button variant="outline" onClick={() => onEditIssue?.()}>
              Edit Issue
            </Button>
            <Button variant="danger" onClick={() => onDeleteIssue?.()}>
              Delete Issue
            </Button>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: spacing.xl }}>
        {/* Main Details */}
        <div>
          <Card style={{ marginBottom: spacing.xl }}>
            <h3
              style={{
                fontSize: typography.fontSize.lg,
                fontWeight: typography.fontWeight.semibold,
                color: colors.neutral[900],
                marginBottom: spacing.lg,
              }}
            >
              Issue Details
            </h3>
            
            <p
              style={{
                fontSize: typography.fontSize.base,
                color: colors.neutral[700],
                lineHeight: 1.6,
                marginBottom: spacing.xl,
              }}
            >
              {selectedIssue?.description}
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: spacing.lg,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Category
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.medium,
                    color: colors.neutral[900],
                  }}
                >
                  {selectedIssue?.category}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Location
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.medium,
                    color: colors.neutral[900],
                  }}
                >
                  {selectedIssue?.location}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  District
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.medium,
                    color: colors.neutral[900],
                  }}
                >
                  {selectedIssue?.district || 'N/A'}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Area
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.medium,
                    color: colors.neutral[900],
                  }}
                >
                  {selectedIssue?.area || 'N/A'}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Status
                </div>
                <StatusBadge status={selectedIssue?.status} />
              </div>

              <div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Priority
                </div>
                <PriorityBadge priority={selectedIssue?.priority} />
              </div>

              <div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Reported Date
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.medium,
                    color: colors.neutral[900],
                  }}
                >
                  {formatDate(selectedIssue?.createdAt)}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Deadline
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.medium,
                    color: colors.neutral[900],
                  }}
                >
                  {selectedIssue?.deadline ? formatDate(selectedIssue.deadline) : 'Not set'}
                </div>
              </div>
            </div>

            {selectedIssue?.deadline && (
              <div style={{ marginTop: spacing.lg }}>
                {selectedIssue?.slaStatus === 'COMPLETED' ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: spacing.sm }}>
                    <span style={{ color: colors.status.success, fontWeight: typography.fontWeight.semibold }}>
                      ✅ Completed on: {formatDate(selectedIssue?.updatedAt || selectedIssue?.deadline)}
                    </span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: spacing.sm }}>
                    {getSLABadge(selectedIssue.slaStatus)}
                    <span style={{ fontSize: typography.fontSize.sm, color: colors.neutral[600] }}>
                      {getRemainingTime(selectedIssue.deadline, selectedIssue.slaStatus)}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Authority Details */}
            {selectedIssue?.authorityName && (
              <div style={{ marginTop: spacing.xl, paddingTop: spacing.xl, borderTop: `1px solid ${colors.neutral[200]}` }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.medium,
                    color: colors.neutral[600],
                    marginBottom: spacing.sm,
                  }}
                >
                  Assigned Authority
                </div>
                <div
                  style={{
                    padding: spacing.md,
                    backgroundColor: colors.neutral[50],
                    borderRadius: borderRadius.md,
                  }}
                >
                  <div style={{ fontWeight: typography.fontWeight.semibold, color: colors.neutral[900], marginBottom: spacing.xs }}>
                    {selectedIssue.authorityName}
                  </div>
                  {selectedIssue.authorityEmail && (
                    <div style={{ fontSize: typography.fontSize.sm, color: colors.neutral[600], marginBottom: spacing.xs }}>
                      📧 {selectedIssue.authorityEmail}
                    </div>
                  )}
                  {selectedIssue.authorityPhone && (
                    <div style={{ fontSize: typography.fontSize.sm, color: colors.neutral[600] }}>
                      📞 {selectedIssue.authorityPhone}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Officer Details */}
            {selectedIssue?.assignedOfficer && (
              <div style={{ marginTop: spacing.xl, paddingTop: spacing.xl, borderTop: `1px solid ${colors.neutral[200]}` }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.medium,
                    color: colors.neutral[600],
                    marginBottom: spacing.sm,
                  }}
                >
                  Assigned Officer
                </div>
                <div
                  style={{
                    padding: spacing.md,
                    backgroundColor: colors.neutral[50],
                    borderRadius: borderRadius.md,
                  }}
                >
                  <div style={{ fontWeight: typography.fontWeight.semibold, color: colors.neutral[900], marginBottom: spacing.xs }}>
                    {selectedIssue.officerName || 'Officer Assigned'}
                  </div>
                  {selectedIssue.officerEmail && (
                    <div style={{ fontSize: typography.fontSize.sm, color: colors.neutral[600], marginBottom: spacing.xs }}>
                      📧 {selectedIssue.officerEmail}
                    </div>
                  )}
                  {selectedIssue.officerPhone && (
                    <div style={{ fontSize: typography.fontSize.sm, color: colors.neutral[600], marginBottom: spacing.xs }}>
                      📞 {selectedIssue.officerPhone}
                    </div>
                  )}
                  <div style={{ fontSize: typography.fontSize.sm, color: colors.neutral[500] }}>
                    {selectedIssue.officerDistrict || selectedIssue.district || ''}{selectedIssue.officerArea ? ` (${selectedIssue.officerArea})` : ''}
                  </div>
                </div>
              </div>
            )}

            {/* Worker Details */}
            {selectedIssue?.assignedWorker && (
              <div style={{ marginTop: spacing.xl, paddingTop: spacing.xl, borderTop: `1px solid ${colors.neutral[200]}` }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.medium,
                    color: colors.neutral[600],
                    marginBottom: spacing.sm,
                  }}
                >
                  Assigned Worker
                </div>
                <div
                  style={{
                    padding: spacing.md,
                    backgroundColor: colors.neutral[50],
                    borderRadius: borderRadius.md,
                  }}
                >
                  <div style={{ fontWeight: typography.fontWeight.semibold, color: colors.neutral[900], marginBottom: spacing.xs }}>
                    {selectedIssue.workerName || 'Worker Assigned'}
                  </div>
                  {selectedIssue.workerEmail && (
                    <div style={{ fontSize: typography.fontSize.sm, color: colors.neutral[600], marginBottom: spacing.xs }}>
                      📧 {selectedIssue.workerEmail}
                    </div>
                  )}
                  {selectedIssue.workerPhone && (
                    <div style={{ fontSize: typography.fontSize.sm, color: colors.neutral[600], marginBottom: spacing.xs }}>
                      📞 {selectedIssue.workerPhone}
                    </div>
                  )}
                  <div style={{ fontSize: typography.fontSize.sm, color: colors.neutral[500] }}>
                    {selectedIssue.workerDistrict || selectedIssue.district || ''}{selectedIssue.workerArea ? ` (${selectedIssue.workerArea})` : ''}
                  </div>
                </div>
              </div>
            )}

            {selectedIssue?.citizenImages && (
              <div style={{ marginTop: spacing.xl, paddingTop: spacing.xl, borderTop: `1px solid ${colors.neutral[200]}` }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: colors.neutral[600],
                    marginBottom: spacing.sm,
                  }}
                >
                  Uploaded Images
                </div>
                <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
                  {selectedIssue.citizenImages.split(',').map((img, idx) => {
                    const imgUrl = img.trim().startsWith('http') ? img.trim() : `http://localhost:8081${img.trim()}`;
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
                          e.target.style.display = 'none';
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {selectedIssue?.completionImages && (
              <div style={{ marginTop: spacing.xl, paddingTop: spacing.xl, borderTop: `1px solid ${colors.neutral[200]}` }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: colors.neutral[600],
                    marginBottom: spacing.sm,
                  }}
                >
                  Completion Images
                </div>
                <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
                  {selectedIssue.completionImages.split(',').map((img, idx) => {
                    const imgUrl = img.trim().startsWith('http') ? img.trim() : `http://localhost:8081${img.trim()}`;
                    return (
                      <img
                        key={idx}
                        src={imgUrl}
                        alt="Completion"
                        style={{
                          width: '80px',
                          height: '80px',
                          objectFit: 'cover',
                          borderRadius: borderRadius.sm,
                          cursor: 'pointer',
                        }}
                        onClick={() => window.open(imgUrl, '_blank')}
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Rating Section */}
            {(selectedIssue?.status === 'COMPLETED' || selectedIssue?.status === 'VERIFIED') && !selectedIssue?.citizenRating && (
              <Card style={{ marginTop: spacing.xl }}>
                <h3
                  style={{
                    fontSize: typography.fontSize.lg,
                    fontWeight: typography.fontWeight.semibold,
                    color: colors.neutral[900],
                    marginBottom: spacing.lg,
                  }}
                >
                  Rate This Service
                </h3>
                <p
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: colors.neutral[600],
                    marginBottom: spacing.lg,
                  }}
                >
                  Please rate the quality of the service provided for this issue.
                </p>
                
                <div style={{ marginBottom: spacing.lg }}>
                  <Rating
                    value={ratingDraft.rating}
                    onChange={(value) => setRatingDraft({ ...ratingDraft, rating: value })}
                  />
                </div>

                <div style={{ marginBottom: spacing.lg }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: typography.fontSize.sm,
                      fontWeight: typography.fontWeight.medium,
                      color: colors.neutral[700],
                      marginBottom: spacing.xs,
                    }}
                  >
                    Your Comments (Optional)
                  </label>
                  <textarea
                    value={ratingDraft.comment}
                    onChange={(e) => setRatingDraft({ ...ratingDraft, comment: e.target.value })}
                    placeholder="Share your experience..."
                    rows={3}
                    style={{
                      width: '100%',
                      padding: '10px 16px',
                      border: `1px solid ${colors.neutral[200]}`,
                      borderRadius: borderRadius.md,
                      fontFamily: typography.fontFamily,
                      fontSize: typography.fontSize.base,
                      resize: 'vertical',
                    }}
                  />
                </div>

                <Button
                  onClick={() => onSubmitRating?.(selectedIssue.issueId)}
                  disabled={isSubmittingRating || ratingDraft.rating === 0}
                >
                  {isSubmittingRating ? 'Submitting...' : 'Submit Rating'}
                </Button>
              </Card>
            )}

            {selectedIssue?.citizenRating && (
              <Card style={{ marginTop: spacing.xl }}>
                <h3
                  style={{
                    fontSize: typography.fontSize.lg,
                    fontWeight: typography.fontWeight.semibold,
                    color: colors.neutral[900],
                    marginBottom: spacing.lg,
                  }}
                >
                  Your Rating
                </h3>
                <Rating value={selectedIssue.citizenRating} readonly />
                <div style={{
                  fontSize: typography.fontSize.sm,
                  color: colors.neutral[600],
                  marginTop: spacing.xs,
                }}>
                  {selectedIssue.citizenRating}/5
                </div>
                {selectedIssue.citizenRatingComment && (
                  <p
                    style={{
                      marginTop: spacing.md,
                      fontSize: typography.fontSize.sm,
                      color: colors.neutral[600],
                      fontStyle: 'italic',
                    }}
                  >
                    "{selectedIssue.citizenRatingComment}"
                  </p>
                )}
              </Card>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div>
          {issueTimeline && issueTimeline.length > 0 && (
            <Card style={{ marginBottom: spacing.xl }}>
              <h3
                style={{
                  fontSize: typography.fontSize.lg,
                  fontWeight: typography.fontWeight.semibold,
                  color: colors.neutral[900],
                  marginBottom: spacing.lg,
                }}
              >
                Issue Timeline
              </h3>
              <Timeline events={issueTimeline} />
            </Card>
          )}

          {selectedIssue?.rejectionReason && (
            <Card style={{ marginBottom: spacing.xl, border: `2px solid ${colors.status.error}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm }}>
                <AlertCircle size={20} color={colors.status.error} />
                <h3
                  style={{
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.semibold,
                    color: colors.status.error,
                    margin: 0,
                  }}
                >
                  Rejection Reason
                </h3>
              </div>
              <p
                style={{
                  fontSize: typography.fontSize.sm,
                  color: colors.neutral[700],
                  margin: 0,
                }}
              >
                {selectedIssue.rejectionReason}
              </p>
            </Card>
          )}

          {selectedIssue?.completionComment && (
            <Card style={{ marginBottom: spacing.xl, border: `2px solid ${colors.status.success}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm }}>
                <CheckCircle size={20} color={colors.status.success} />
                <h3
                  style={{
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.semibold,
                    color: colors.status.success,
                    margin: 0,
                  }}
                >
                  Worker Resolution Report
                </h3>
              </div>
              <p
                style={{
                  fontSize: typography.fontSize.sm,
                  color: colors.neutral[700],
                  margin: 0,
                  marginBottom: spacing.md,
                }}
              >
                {selectedIssue.completionComment}
              </p>
            </Card>
          )}
        </div>
      </div>
    </motion.div>
  );

  return (
    <div style={{ fontFamily: typography.fontFamily }}>
      {/* Mobile Header */}
      {isMobile && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: `${spacing.md} ${spacing.lg}`,
            backgroundColor: 'white',
            borderBottom: `1px solid ${colors.neutral[200]}`,
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: zIndex.sticky,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: spacing.sm }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: borderRadius.full,
                backgroundColor: colors.primary[600],
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: typography.fontWeight.bold,
                fontSize: typography.fontSize.sm,
              }}
            >
              CP
            </div>
            <span
              style={{
                fontSize: typography.fontSize.lg,
                fontWeight: typography.fontWeight.bold,
                color: colors.primary[600],
              }}
            >
              CivicPulse
            </span>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            style={{
              backgroundColor: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: spacing.sm,
            }}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      )}

      {/* Overlay for mobile menu */}
      {isMobile && isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: zIndex.modalBackdrop,
          }}
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          width: isMobile ? '280px' : '280px',
          backgroundColor: 'white',
          borderRight: `1px solid ${colors.neutral[200]}`,
          padding: spacing.lg,
          display: 'flex',
          flexDirection: 'column',
          transform: isMobile ? (isMobileMenuOpen ? 'translateX(0)' : 'translateX(-100%)') : 'translateX(0)',
          transition: `transform ${transitions.normal}`,
          zIndex: isMobile ? zIndex.modal : zIndex.fixed,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: spacing.sm,
            marginBottom: spacing['2xl'],
          }}
        >
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: borderRadius.full,
              backgroundColor: colors.primary[600],
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: typography.fontWeight.bold,
              fontSize: typography.fontSize.lg,
            }}
          >
            CP
          </div>
          <span
            style={{
              fontSize: typography.fontSize.xl,
              fontWeight: typography.fontWeight.bold,
              color: colors.primary[600],
            }}
          >
            CivicPulse
          </span>
        </div>

        <nav style={{ flex: 1 }}>
          <button
            onClick={() => setActiveTab('overview')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: spacing.md,
              width: '100%',
              padding: spacing.md,
              border: 'none',
              borderRadius: borderRadius.md,
              backgroundColor: activeTab === 'overview' ? colors.primary[50] : 'transparent',
              color: activeTab === 'overview' ? colors.primary[600] : colors.neutral[700],
              cursor: 'pointer',
              marginBottom: spacing.sm,
              fontSize: typography.fontSize.base,
              fontWeight: activeTab === 'overview' ? typography.fontWeight.semibold : typography.fontWeight.normal,
            }}
          >
            <Home size={20} />
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('report')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: spacing.md,
              width: '100%',
              padding: spacing.md,
              border: 'none',
              borderRadius: borderRadius.md,
              backgroundColor: activeTab === 'report' ? colors.primary[50] : 'transparent',
              color: activeTab === 'report' ? colors.primary[600] : colors.neutral[700],
              cursor: 'pointer',
              marginBottom: spacing.sm,
              fontSize: typography.fontSize.base,
              fontWeight: activeTab === 'report' ? typography.fontWeight.semibold : typography.fontWeight.normal,
            }}
          >
            <Plus size={20} />
            Report Issue
          </button>
          <button
            onClick={() => setActiveTab('issues')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: spacing.md,
              width: '100%',
              padding: spacing.md,
              border: 'none',
              borderRadius: borderRadius.md,
              backgroundColor: activeTab === 'issues' ? colors.primary[50] : 'transparent',
              color: activeTab === 'issues' ? colors.primary[600] : colors.neutral[700],
              cursor: 'pointer',
              marginBottom: spacing.sm,
              fontSize: typography.fontSize.base,
              fontWeight: activeTab === 'issues' ? typography.fontWeight.semibold : typography.fontWeight.normal,
            }}
          >
            <FileText size={20} />
            My Issues
          </button>
        </nav>

        <div style={{ borderTop: `1px solid ${colors.neutral[200]}`, paddingTop: spacing.lg }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: spacing.md,
              marginBottom: spacing.lg,
            }}
          >
            <ThemeToggle isDarkMode={isDarkMode} onToggle={onThemeToggle} />
            <NotificationBell
              notifications={notifications}
              unreadCount={unreadCount}
              onNotificationClick={onNotificationClick}
              onMarkAsRead={onMarkAsRead}
              onMarkAllAsRead={onMarkAllAsRead}
              onClearAll={onClearAll}
              isDarkMode={isDarkMode}
            />
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.medium,
                  color: colors.neutral[900],
                }}
              >
                {user.fullName || user.email}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.xs,
                  color: colors.neutral[600],
                }}
              >
                {user.role}
              </div>
            </div>
          </div>
          <Button variant="ghost" fullWidth onClick={onLogout}>
            <LogOut size={18} />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main
        style={{
          marginLeft: isMobile ? '0' : '280px',
          padding: isMobile ? `${spacing.lg} ${spacing.md} ${spacing.md}` : spacing.xl,
          paddingTop: isMobile ? '60px' : spacing.xl,
          backgroundColor: colors.neutral[50],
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

        {selectedIssueId ? renderIssueDetails() : (
          <>
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'report' && renderReportForm()}
            {activeTab === 'issues' && renderIssuesList()}
          </>
        )}
      </main>
    </div>
  );
};

export default CitizenDashboard;
