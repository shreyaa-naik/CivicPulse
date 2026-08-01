import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Home, Users, UserCheck, UserPlus, LogOut, MapPin, Calendar, 
  Clock, TrendingUp, CheckCircle, AlertCircle, 
  Star, ArrowRight, Search, Filter, Shield, FileText, Menu, X,
  Bell, Sun, Moon, User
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
import Rating from '../ui/Rating';
import Timeline from '../ui/Timeline';
import { API_BASE_URL } from '../../config/api';

const AuthorityDashboard = ({
  user,
  activeTab,
  setActiveTab,
  authorityIssues,
  officersList,
  isLoadingIssues,
  isLoadingOfficers,
  isLoadingAssign,
  selectedAssignIssue,
  setSelectedAssignIssue,
  onAssignOfficer,
  onUpdateAuthorityStatus,
  authorityAction,
  setAuthorityAction,
  rejectionReason,
  setRejectionReason,
  isLoadingAuthorityUpdate,
  filterCategory,
  setFilterCategory,
  filterPriority,
  setFilterPriority,
  filterStatus,
  setFilterStatus,
  searchTerm,
  setSearchTerm,
  dashboardStats,
  isLoadingDashboardStats,
  onLogout,
  onGoHome,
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
  fetchOfficersByArea,
}) => {
  const { isMobile } = useResponsive();
  const [selectedOfficerId, setSelectedOfficerId] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showIssueDetail, setShowIssueDetail] = useState(false);
  const [localFilterStatus, setLocalFilterStatus] = useState(filterStatus || 'ALL');
  
  // Officer creation state
  const [showCreateOfficer, setShowCreateOfficer] = useState(false);
  const [officerForm, setOfficerForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    district: '',
  });
  const [isCreatingOfficer, setIsCreatingOfficer] = useState(false);

  // Handle Officer creation
  const handleCreateOfficer = async () => {
    if (!user || !user.token) return;
    
    setIsCreatingOfficer(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/officer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify(officerForm),
      });
      
      if (response.ok) {
        setShowCreateOfficer(false);
        setOfficerForm({
          fullName: '',
          email: '',
          phone: '',
          password: '',
          district: '',
        });
        alert('Officer created successfully!');
        // Refresh officers list if needed
        if (fetchOfficersByArea) {
          fetchOfficersByArea('', '');
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        alert(errorData.message || 'Failed to create officer. Please try again.');
      }
    } catch (error) {
      console.error('Error creating officer:', error);
      alert('Network error. Please try again.');
    } finally {
      setIsCreatingOfficer(false);
    }
  };

  // Fetch officers by area when an issue is selected
  useEffect(() => {
    if (selectedAssignIssue && fetchOfficersByArea) {
      const district = selectedAssignIssue.district || '';
      const area = selectedAssignIssue.area || '';
      fetchOfficersByArea(district, area);
      console.log('Authority Dashboard - Selected Issue Object:', selectedAssignIssue);
      console.log('Authority Dashboard - Issue keys:', Object.keys(selectedAssignIssue));
      console.log('Authority Dashboard - citizenImages:', selectedAssignIssue.citizenImages);
      console.log('Authority Dashboard - images:', selectedAssignIssue.images);
      console.log('Authority Dashboard - completionImages:', selectedAssignIssue.completionImages);
    }
  }, [selectedAssignIssue, fetchOfficersByArea]);

  // Filter officers by district/area matching the selected issue
  const filteredOfficers = officersList;

  // Get recommendation badge for officer
  const getOfficerRecommendation = (officer) => {
    if (!officer.matchType) return null;
    switch (officer.matchType) {
      case 'BEST_MATCH':
        return { badge: '⭐ RECOMMENDED', color: colors.primary[600], reason: 'Same District + Same Area' };
      case 'SAME_DISTRICT':
        return { badge: 'SAME DISTRICT', color: colors.warning[600], reason: 'Same District' };
      case 'DIFFERENT_DISTRICT':
        return { badge: 'OTHER DISTRICT', color: colors.neutral[600], reason: 'Different District' };
      default:
        return null;
    }
  };

  const filteredIssues = authorityIssues.filter((issue) => {
    console.log('=== FILTER DEBUG ===');
    console.log('Issue:', issue.title);
    console.log('localFilterStatus:', localFilterStatus);
    console.log('assignedOfficer:', issue.assignedOfficer, 'type:', typeof issue.assignedOfficer);
    console.log('status:', issue.status);
    
    // Filter by status
    let matchesStatus = true;
    if (localFilterStatus === 'UNASSIGNED') {
      matchesStatus = issue.assignedOfficer == null || issue.assignedOfficer === '' || issue.assignedOfficer === 0;
    } else if (localFilterStatus === 'ASSIGNED') {
      matchesStatus = issue.assignedOfficer != null && issue.assignedOfficer !== '' && issue.assignedOfficer !== 0;
    } else if (localFilterStatus === 'COMPLETED') {
      matchesStatus = issue.status === 'COMPLETED' || issue.status === 'VERIFIED';
    } else if (localFilterStatus === 'IN_PROGRESS') {
      matchesStatus = issue.status === 'ASSIGNED' || issue.status === 'IN_PROGRESS';
    }
    // When localFilterStatus is 'ALL', matchesStatus remains true

    console.log('matchesStatus:', matchesStatus);

    // Filter by search term
    const matchesSearch =
      (issue.title && issue.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (issue.description && issue.description.toLowerCase().includes(searchTerm.toLowerCase()));

    // Filter by category
    const matchesCategory = filterCategory === 'ALL' || issue.category === filterCategory;

    // Filter by priority
    const matchesPriority = filterPriority === 'ALL' || issue.priority === filterPriority;

    const result = matchesStatus && matchesSearch && matchesCategory && matchesPriority;
    console.log('matchesSearch:', matchesSearch, 'matchesCategory:', matchesCategory, 'matchesPriority:', matchesPriority);
    console.log('Final result:', result);
    console.log('==================');
    return result;
  });

  const issueColumns = [
    { key: 'title', label: 'Issue Name' },
    { key: 'status', label: 'Status', render: (value) => <StatusBadge status={value} /> },
    { key: 'priority', label: 'Priority', render: (value) => <PriorityBadge priority={value} /> },
    { key: 'createdAt', label: 'Reported', render: (value) => formatDate(value) },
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
            color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
            marginBottom: spacing.sm,
          }}
        >
          Authority Dashboard
        </h1>
        <p
          style={{
            fontSize: typography.fontSize.lg,
            color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
          }}
        >
          Monitor and manage civic issues across your jurisdiction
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
                {dashboardStats?.totalActiveIssues || 0}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                }}
              >
                Total Issues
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
              <AlertCircle size={24} color={colors.accent[500]} />
            </div>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize['2xl'],
                  fontWeight: typography.fontWeight.bold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                }}
              >
                {authorityIssues.filter(i => !i.assignedOfficer).length || 0}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                }}
              >
                Pending Assignment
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
              <TrendingUp size={24} color={colors.primary[600]} />
            </div>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize['2xl'],
                  fontWeight: typography.fontWeight.bold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                }}
              >
                {authorityIssues.filter(i => i.status === 'IN_PROGRESS' || i.status === 'ASSIGNED').length || 0}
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
                {dashboardStats?.totalVerifiedIssues || 0}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                }}
              >
                Resolved
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Additional Stats */}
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
                backgroundColor: colors.neutral[100],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Users size={24} color={colors.neutral[600]} />
            </div>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize['2xl'],
                  fontWeight: typography.fontWeight.bold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                }}
              >
                {officersList.length}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                }}
              >
                Active Officers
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
                {dashboardStats?.totalOverdueIssues || 0}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                }}
              >
                Overdue Issues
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
              <Star size={24} color={colors.primary[600]} />
            </div>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize['2xl'],
                  fontWeight: typography.fontWeight.bold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                }}
              >
                {(() => {
                  const ratedIssues = authorityIssues.filter(i => i.citizenRating != null);
                  if (ratedIssues.length === 0) return '0.0';
                  const avg = ratedIssues.reduce((sum, i) => sum + i.citizenRating, 0) / ratedIssues.length;
                  return avg.toFixed(1);
                })()}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                }}
              >
                Avg. Rating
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
            color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
            marginBottom: spacing.lg,
          }}
        >
          Quick Actions
        </h3>
        <div style={{ display: 'flex', gap: spacing.md, flexWrap: 'wrap' }}>
          <Button onClick={() => setShowCreateOfficer(true)}>
            <UserPlus size={18} />
            Create Officer
          </Button>
          <Button variant="outline" onClick={() => setActiveTab('assign')}>
            <UserCheck size={18} />
            Assign Officers
          </Button>
          <Button variant="outline" onClick={() => setActiveTab('assign')}>
            <Filter size={18} />
            View All Issues
          </Button>
        </div>
      </Card>

      {/* Create Officer Modal */}
      {showCreateOfficer && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <Card style={{ maxWidth: '500px', width: '100%', margin: spacing.md, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg }}>
              <h3 style={{ fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.semibold, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                Create Officer
              </h3>
              <Button variant="ghost" onClick={() => setShowCreateOfficer(false)}>
                <X size={20} />
              </Button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
              <div>
                <label style={{ display: 'block', fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.medium, color: isDarkMode ? colors.neutral[300] : colors.neutral[700], marginBottom: spacing.xs }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  value={officerForm.fullName}
                  onChange={(e) => setOfficerForm({ ...officerForm, fullName: e.target.value })}
                  placeholder="Officer's full name"
                  style={{
                    width: '100%',
                    padding: spacing.sm,
                    borderRadius: borderRadius.sm,
                    border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[300]}`,
                    backgroundColor: isDarkMode ? colors.neutral[800] : 'white',
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.medium, color: isDarkMode ? colors.neutral[300] : colors.neutral[700], marginBottom: spacing.xs }}>
                  Email *
                </label>
                <input
                  type="email"
                  value={officerForm.email}
                  onChange={(e) => setOfficerForm({ ...officerForm, email: e.target.value })}
                  placeholder="officer@example.com"
                  style={{
                    width: '100%',
                    padding: spacing.sm,
                    borderRadius: borderRadius.sm,
                    border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[300]}`,
                    backgroundColor: isDarkMode ? colors.neutral[800] : 'white',
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.medium, color: isDarkMode ? colors.neutral[300] : colors.neutral[700], marginBottom: spacing.xs }}>
                  Phone
                </label>
                <input
                  type="tel"
                  value={officerForm.phone}
                  onChange={(e) => setOfficerForm({ ...officerForm, phone: e.target.value })}
                  placeholder="+91 9876543210"
                  style={{
                    width: '100%',
                    padding: spacing.sm,
                    borderRadius: borderRadius.sm,
                    border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[300]}`,
                    backgroundColor: isDarkMode ? colors.neutral[800] : 'white',
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.medium, color: isDarkMode ? colors.neutral[300] : colors.neutral[700], marginBottom: spacing.xs }}>
                  Password *
                </label>
                <input
                  type="password"
                  value={officerForm.password}
                  onChange={(e) => setOfficerForm({ ...officerForm, password: e.target.value })}
                  placeholder="••••••••"
                  style={{
                    width: '100%',
                    padding: spacing.sm,
                    borderRadius: borderRadius.sm,
                    border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[300]}`,
                    backgroundColor: isDarkMode ? colors.neutral[800] : 'white',
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.medium, color: isDarkMode ? colors.neutral[300] : colors.neutral[700], marginBottom: spacing.xs }}>
                  District *
                </label>
                <input
                  type="text"
                  value={officerForm.district}
                  onChange={(e) => setOfficerForm({ ...officerForm, district: e.target.value })}
                  placeholder="e.g., Udupi, Mangalore"
                  style={{
                    width: '100%',
                    padding: spacing.sm,
                    borderRadius: borderRadius.sm,
                    border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[300]}`,
                    backgroundColor: isDarkMode ? colors.neutral[800] : 'white',
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  }}
                />
                <div style={{ fontSize: typography.fontSize.xs, color: isDarkMode ? colors.neutral[500] : colors.neutral[500], marginTop: spacing.xs }}>
                  Officer will be responsible for this district
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: spacing.md, marginTop: spacing.lg }}>
                <Button
                  variant="outline"
                  onClick={() => setShowCreateOfficer(false)}
                  disabled={isCreatingOfficer}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateOfficer}
                  disabled={isCreatingOfficer || !officerForm.fullName || !officerForm.email || !officerForm.password || !officerForm.district}
                >
                  {isCreatingOfficer ? 'Creating...' : 'Create Officer'}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Recent Issues */}
      <Card isDarkMode={isDarkMode}>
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
              color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
            }}
          >
            Recent Issues
          </h3>
          <Button variant="ghost" onClick={() => setActiveTab('assign')}>
            View All
            <ArrowRight size={16} />
          </Button>
        </div>

        {isLoadingDashboardStats ? (
          <div style={{ textAlign: 'center', padding: spacing['3xl'] }}>
            <div style={{ color: isDarkMode ? colors.neutral[500] : colors.neutral[500] }}>Loading statistics...</div>
          </div>
        ) : authorityIssues.length === 0 ? (
          <EmptyState
            icon="inbox"
            title="No issues reported yet"
            description="No civic issues have been reported in your jurisdiction."
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
            {authorityIssues
              .slice()
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .slice(0, 5)
              .map((issue) => (
              <Card
                key={issue.issueId}
                variant="outlined"
                hover
                isDarkMode={isDarkMode}
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  setSelectedAssignIssue(issue);
                  setActiveTab('assign');
                }}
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
                      color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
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
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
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
                    color: isDarkMode ? colors.neutral[500] : colors.neutral[500],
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

  const renderAssignView = () => {
    console.log('=== renderAssignView called ===');
    console.log('authorityIssues:', authorityIssues);
    console.log('filteredIssues:', filteredIssues);
    console.log('selectedAssignIssue:', selectedAssignIssue);
    if (authorityIssues.length > 0) {
      console.log('First issue object:', authorityIssues[0]);
      console.log('First issue keys:', Object.keys(authorityIssues[0]));
    }
    console.log('=============================');

    return (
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
              color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
              marginBottom: spacing.sm,
            }}
          >
            Assign Officers
          </h1>
          <p
            style={{
              fontSize: typography.fontSize.lg,
              color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
            }}
          >
            Review and assign officers to civic issues
          </p>
        </div>
        <select
          value={localFilterStatus}
          onChange={(e) => {
            console.log('Filter changed to:', e.target.value);
            setLocalFilterStatus(e.target.value);
          }}
          style={{
            padding: '8px 12px',
            border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
            borderRadius: borderRadius.md,
            backgroundColor: isDarkMode ? colors.neutral[800] : 'white',
            color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
            fontSize: typography.fontSize.sm,
          }}
        >
          <option value="ALL">All Issues</option>
          <option value="UNASSIGNED">Unassigned</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: spacing.xl }}>
        {/* Issues List */}
        {!showIssueDetail ? (
          <div>
            {isLoadingIssues ? (
              <Card isDarkMode={isDarkMode}>
                <div style={{ textAlign: 'center', padding: spacing['3xl'] }}>
                  <div style={{ color: isDarkMode ? colors.neutral[500] : colors.neutral[500] }}>Loading issues...</div>
                </div>
              </Card>
            ) : filteredIssues.length === 0 ? (
              <EmptyState
                icon="inbox"
                title="No issues found"
                description={searchTerm || filterCategory !== 'ALL' || filterPriority !== 'ALL' || filterStatus !== 'ALL'
                  ? 'No issues match your search criteria.'
                  : 'No civic issues have been reported yet.'}
              />
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: spacing.md }}>
                {filteredIssues.map((issue) => (
                  <Card
                    key={issue.id}
                    isDarkMode={isDarkMode}
                    onClick={() => {
                      console.log('Issue clicked:', issue);
                      setSelectedAssignIssue(issue);
                      setShowIssueDetail(true);
                    }}
                    style={{
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 12px 24px rgba(0, 0, 0, 0.15)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                    }}
                  >
                    <div style={{ marginBottom: spacing.md }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.sm }}>
                        <h3
                          style={{
                            fontSize: typography.fontSize.base,
                            fontWeight: typography.fontWeight.semibold,
                            color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                            margin: 0,
                            flex: 1,
                          }}
                        >
                          {issue.title}
                        </h3>
                        <PriorityBadge priority={issue.priority} />
                      </div>
                      <p
                        style={{
                          fontSize: typography.fontSize.sm,
                          color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                          margin: 0,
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

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm }}>
                      <StatusBadge status={issue.status} />
                      <div style={{ fontSize: typography.fontSize.xs, color: isDarkMode ? colors.neutral[500] : colors.neutral[500] }}>
                        {formatDate(issue.createdAt)}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Issue Detail Page */
          <div style={{ gridColumn: '1 / -1' }}>
            <button
              onClick={() => setShowIssueDetail(false)}
              style={{
                background: 'transparent',
                color: '#22c55e',
                border: 'none',
                borderRadius: borderRadius.md,
                fontSize: typography.fontSize.base,
                fontWeight: typography.fontWeight.semibold,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                marginBottom: spacing.md
              }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              ← Back to List
            </button>
            <Card isDarkMode={isDarkMode}>
              <h2
                style={{
                  fontSize: typography.fontSize['2xl'],
                  fontWeight: typography.fontWeight.bold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  marginBottom: spacing.lg,
                }}
              >
                {selectedAssignIssue?.title}
              </h2>
              <div style={{ marginBottom: spacing.lg }}>
                <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                  Description
                </div>
                <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                  {selectedAssignIssue?.description}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: spacing.md }}>
                <div>
                  <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                    Status
                  </div>
                  <StatusBadge status={selectedAssignIssue?.status} />
                </div>
                <div>
                  <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                    Priority
                  </div>
                  <PriorityBadge priority={selectedAssignIssue?.priority} />
                </div>
                <div>
                  <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                    Category
                  </div>
                  <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                    {selectedAssignIssue?.category}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                    Reported Date
                  </div>
                  <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                    {formatDate(selectedAssignIssue?.createdAt)}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                    Location
                  </div>
                  <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                    {selectedAssignIssue?.location || 'Not specified'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                    District
                  </div>
                  <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                    {selectedAssignIssue?.district || 'Not specified'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                    Area
                  </div>
                  <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                    {selectedAssignIssue?.area || 'Not specified'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                    Reported Date
                  </div>
                  <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                    {formatDate(selectedAssignIssue?.createdAt)}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                    Deadline
                  </div>
                  <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                    {selectedAssignIssue?.deadline ? formatDate(selectedAssignIssue.deadline) : 'Not set'}
                  </div>
                </div>
              </div>

              {selectedAssignIssue?.deadline && (
                <div style={{ marginTop: spacing.lg }}>
                  {selectedAssignIssue?.slaStatus === 'COMPLETED' ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: spacing.sm }}>
                      <span style={{ color: '#22c55e', fontWeight: typography.fontWeight.semibold }}>
                        ✅ Completed on: {formatDate(selectedAssignIssue?.updatedAt || selectedAssignIssue?.deadline)}
                      </span>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: spacing.sm }}>
                      {getSLABadge(selectedAssignIssue.slaStatus)}
                      <span style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[600] : colors.neutral[600] }}>
                        {getRemainingTime(selectedAssignIssue.deadline, selectedAssignIssue.slaStatus)}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </Card>

            {/* Images Section */}
            {selectedAssignIssue?.citizenImages && selectedAssignIssue.citizenImages !== null && selectedAssignIssue.citizenImages.trim() !== '' && (
              <Card isDarkMode={isDarkMode}>
                <h3
                  style={{
                    fontSize: typography.fontSize.lg,
                    fontWeight: typography.fontWeight.semibold,
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                    marginBottom: spacing.lg,
                  }}
                >
                  Issue Images
                </h3>
                <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
                  {selectedAssignIssue.citizenImages.split(',').map((img, idx) => {
                    const imgUrl = img.trim().startsWith('http') ? img.trim() : `${API_BASE_URL}${img.trim()}`;
                    console.log('Authority Dashboard - Image URL:', imgUrl);
                    return (
                      <img
                        key={idx}
                        src={imgUrl}
                        alt="Issue"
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
                          console.error('Authority Dashboard - Image failed to load:', imgUrl);
                          e.target.style.display = 'none';
                        }}
                        onLoad={() => {
                          console.log('Authority Dashboard - Image loaded successfully:', imgUrl);
                        }}
                      />
                    );
                  })}
                </div>
              </Card>
            )}

            {/* Also check for 'images' field as fallback */}
            {(!selectedAssignIssue?.citizenImages || selectedAssignIssue.citizenImages === null || selectedAssignIssue.citizenImages.trim() === '') && selectedAssignIssue?.images && selectedAssignIssue.images.trim() !== '' && (
              <Card isDarkMode={isDarkMode}>
                <h3
                  style={{
                    fontSize: typography.fontSize.lg,
                    fontWeight: typography.fontWeight.semibold,
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                    marginBottom: spacing.lg,
                  }}
                >
                  Issue Images
                </h3>
                <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
                  {selectedAssignIssue.images.split(',').map((img, idx) => {
                    const imgUrl = img.trim().startsWith('http') ? img.trim() : `${API_BASE_URL}${img.trim()}`;
                    console.log('Authority Dashboard - Fallback Image URL:', imgUrl);
                    return (
                      <img
                        key={idx}
                        src={imgUrl}
                        alt="Issue"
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
                          console.error('Authority Dashboard - Fallback Image failed to load:', imgUrl);
                          e.target.style.display = 'none';
                        }}
                      />
                    );
                  })}
                </div>
              </Card>
            )}

            {/* Completion Images */}
            {selectedAssignIssue?.completionImages && selectedAssignIssue.completionImages.trim() !== '' && (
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
                  {selectedAssignIssue.completionImages.split(',').map((img, idx) => {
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

            {/* Completion Comment */}
            {selectedAssignIssue?.completionComment && (
              <Card isDarkMode={isDarkMode}>
                <h3
                  style={{
                    fontSize: typography.fontSize.lg,
                    fontWeight: typography.fontWeight.semibold,
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                    marginBottom: spacing.lg,
                  }}
                >
                  Completion Comment
                </h3>
                <div
                  style={{
                    fontSize: typography.fontSize.base,
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                    backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50],
                    padding: spacing.md,
                    borderRadius: borderRadius.md,
                    lineHeight: 1.6,
                  }}
                >
                  {selectedAssignIssue.completionComment}
                </div>
              </Card>
            )}

            {/* Timeline */}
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

            {/* Citizen Details */}
            {(selectedAssignIssue?.reportedByName || selectedAssignIssue?.reportedBy) && (
              <Card isDarkMode={isDarkMode}>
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
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: spacing.md }}>
                  <div>
                    <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                      Name
                    </div>
                    <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                      {selectedAssignIssue?.reportedByName || 'Not specified'}
                    </div>
                  </div>
                  {selectedAssignIssue?.reportedByEmail && (
                    <div>
                      <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                        Email
                      </div>
                      <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                        {selectedAssignIssue.reportedByEmail}
                      </div>
                    </div>
                  )}
                  {selectedAssignIssue?.reportedByPhone && (
                    <div>
                      <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                        Phone
                      </div>
                      <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                        {selectedAssignIssue.reportedByPhone}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Officer Assignment Section */}
            {!selectedAssignIssue?.assignedOfficer && (
              <Card isDarkMode={isDarkMode}>
                <h3
                  style={{
                    fontSize: typography.fontSize.lg,
                    fontWeight: typography.fontWeight.semibold,
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                    marginBottom: spacing.lg,
                  }}
                >
                  Assign Officer
                </h3>
                <div style={{ marginBottom: spacing.md }}>
                  <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                    Select Officer
                  </div>
                  <select
                    value={selectedOfficerId}
                    onChange={(e) => setSelectedOfficerId(e.target.value)}
                    style={{
                      width: '100%',
                      padding: spacing.sm,
                      backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50],
                      border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
                      borderRadius: borderRadius.md,
                      color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                      fontSize: typography.fontSize.base,
                    }}
                  >
                    <option value="">Select an officer...</option>
                    {filteredOfficers && filteredOfficers.length > 0 ? (
                      filteredOfficers.map((officer) => {
                        const recommendation = getOfficerRecommendation(officer);
                        return (
                          <option key={officer.id || officer._id} value={officer.id || officer._id}>
                            {officer.fullName || officer.name} {officer.email ? `(${officer.email})` : ''}
                            {recommendation ? ` - ${recommendation.badge}` : ''}
                          </option>
                        );
                      })
                    ) : (
                      <option value="" disabled>No officers available</option>
                    )}
                  </select>
                </div>
                <Button
                  onClick={() => {
                    if (selectedOfficerId && selectedAssignIssue) {
                      onAssignOfficer(selectedAssignIssue.issueId || selectedAssignIssue.id, selectedOfficerId);
                      setSelectedOfficerId('');
                    }
                  }}
                  disabled={!selectedOfficerId || isLoadingAssign}
                  style={{ width: '100%', padding: `${spacing.md} ${spacing.lg}`, fontSize: typography.fontSize.base }}
                >
                  {isLoadingAssign ? 'Assigning...' : 'Assign Officer'}
                </Button>
                {filteredOfficers && filteredOfficers.length === 0 && (
                  <div
                    style={{
                      marginTop: spacing.md,
                      padding: spacing.md,
                      backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50],
                      borderRadius: borderRadius.md,
                      fontSize: typography.fontSize.sm,
                      color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    }}
                  >
                    No officers available for this area. Create an officer first.
                  </div>
                )}
              </Card>
            )}

            {/* Assigned Officer Details */}
            {selectedAssignIssue?.assignedOfficer && (
              <Card isDarkMode={isDarkMode}>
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
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: spacing.md }}>
                  <div>
                    <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                      Officer Name
                    </div>
                    <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                      {selectedAssignIssue.officerName || selectedAssignIssue.assignedOfficer}
                    </div>
                  </div>
                  {selectedAssignIssue.officerEmail && (
                    <div>
                      <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                        Email
                      </div>
                      <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                        {selectedAssignIssue.officerEmail}
                      </div>
                    </div>
                  )}
                  {selectedAssignIssue.officerPhone && (
                    <div>
                      <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                        Phone
                      </div>
                      <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                    {selectedAssignIssue.officerPhone}
                  </div>
                </div>
                  )}
                </div>
              </Card>
            )}

            {/* Worker Details */}
            {selectedAssignIssue?.assignedWorker && (
              <Card isDarkMode={isDarkMode}>
                <h3
                  style={{
                    fontSize: typography.fontSize.lg,
                    fontWeight: typography.fontWeight.semibold,
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                    marginBottom: spacing.lg,
                  }}
                >
                  Assigned Worker
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: spacing.md }}>
                  <div>
                    <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                      Worker Name
                    </div>
                    <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                      {selectedAssignIssue.workerName || selectedAssignIssue.assignedWorker}
                    </div>
                  </div>
                  {selectedAssignIssue.workerEmail && (
                    <div>
                      <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                        Email
                      </div>
                      <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                        {selectedAssignIssue.workerEmail}
                      </div>
                    </div>
                  )}
                  {selectedAssignIssue.workerPhone && (
                    <div>
                      <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                        Phone
                      </div>
                      <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                        {selectedAssignIssue.workerPhone}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Citizen Rating */}
            {selectedAssignIssue?.citizenRating && (
              <Card isDarkMode={isDarkMode}>
                <h3
                  style={{
                    fontSize: typography.fontSize.lg,
                    fontWeight: typography.fontWeight.semibold,
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                    marginBottom: spacing.lg,
                  }}
                >
                  Citizen Rating
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: spacing.sm }}>
                  <Rating value={selectedAssignIssue.citizenRating} readonly size={24} />
                  <span style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                    {selectedAssignIssue.citizenRating}/5
                  </span>
                </div>
                {selectedAssignIssue.citizenRatingComment && (
                  <div
                    style={{
                      fontSize: typography.fontSize.base,
                      color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                      marginTop: spacing.sm,
                      fontStyle: 'italic',
                      backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50],
                      padding: spacing.md,
                      borderRadius: borderRadius.md,
                    }}
                  >
                    "{selectedAssignIssue.citizenRatingComment}"
                  </div>
                )}
              </Card>
            )}

            {/* Work Verification Section */}
            {selectedAssignIssue?.status === 'COMPLETED' && !selectedAssignIssue?.citizenRating && (
              <Card isDarkMode={isDarkMode}>
                <h3
                  style={{
                    fontSize: typography.fontSize.lg,
                    fontWeight: typography.fontWeight.semibold,
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                    marginBottom: spacing.lg,
                  }}
                >
                  Verify Work
                </h3>
                <div style={{ marginBottom: spacing.md }}>
                  <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                    Action
                  </div>
                  <select
                    value={authorityAction || ''}
                    onChange={(e) => setAuthorityAction(e.target.value)}
                    style={{
                      width: '100%',
                      padding: spacing.sm,
                      backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50],
                      border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
                      borderRadius: borderRadius.md,
                      color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                      fontSize: typography.fontSize.base,
                    }}
                  >
                    <option value="">Select action...</option>
                    <option value="VERIFIED">Verify Work</option>
                    <option value="REJECTED">Reject Work</option>
                  </select>
                </div>
                {authorityAction === 'REJECTED' && (
                  <div style={{ marginBottom: spacing.md }}>
                    <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                      Rejection Reason
                    </div>
                    <textarea
                      value={rejectionReason || ''}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Please provide a reason for rejection..."
                      style={{
                        width: '100%',
                        padding: spacing.sm,
                        backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50],
                        border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
                        borderRadius: borderRadius.md,
                        color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                        fontSize: typography.fontSize.base,
                        minHeight: '80px',
                        resize: 'vertical',
                      }}
                    />
                  </div>
                )}
                <Button
                  onClick={() => {
                    if (authorityAction && selectedAssignIssue) {
                      onUpdateAuthorityStatus(selectedAssignIssue.issueId || selectedAssignIssue.id, authorityAction, rejectionReason);
                    }
                  }}
                  disabled={!authorityAction || isLoadingAuthorityUpdate}
                  style={{ width: '100%', padding: `${spacing.md} ${spacing.lg}`, fontSize: typography.fontSize.base }}
                >
                  {isLoadingAuthorityUpdate ? 'Processing...' : authorityAction === 'VERIFIED' ? 'Verify Work' : 'Reject Work'}
                </Button>
              </Card>
            )}
          </div>
        )}

      </div>
    </motion.div>
  );
};

  const renderProfile = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div
        style={{
          padding: spacing.xl,
          background: isDarkMode ? '#1e293b' : 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(20px)',
          borderRadius: '1.5rem',
          border: isDarkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(34, 197, 94, 0.2)',
          boxShadow: '0 8px 32px rgba(34, 197, 94, 0.1)',
          maxWidth: '800px',
          margin: '0 auto'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: spacing.xl, marginBottom: spacing.xl }}>
          <div
            style={{
              width: '100px',
              height: '100px',
              borderRadius: borderRadius.full,
              background: 'linear-gradient(135deg, #22c55e, #3b82f6)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: typography.fontWeight.bold,
              fontSize: typography.fontSize['3xl'],
              boxShadow: '0 8px 24px rgba(34, 197, 94, 0.3)'
            }}
          >
            {(user?.fullName || user?.name || user?.email || 'A').charAt(0).toUpperCase()}
          </div>
          <div>
            <h1
              style={{
                fontSize: typography.fontSize['2xl'],
                fontWeight: typography.fontWeight.bold,
                color: isDarkMode ? '#e2e8f0' : '#1e293b',
                marginBottom: spacing.xs
              }}
            >
              {user?.fullName || user?.name || user?.email || 'Authority User'}
            </h1>
            <div
              style={{
                fontSize: typography.fontSize.base,
                color: isDarkMode ? '#94a3b8' : colors.neutral[600]
              }}
            >
              {user?.role || 'AUTHORITY'}
            </div>
          </div>
        </div>

        <div style={{ borderTop: isDarkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(34, 197, 94, 0.2)', paddingTop: spacing.xl }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: spacing.lg }}>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? '#94a3b8' : colors.neutral[600],
                  marginBottom: spacing.xs,
                  fontWeight: typography.fontWeight.semibold
                }}
              >
                Full Name
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  color: isDarkMode ? '#e2e8f0' : '#1e293b',
                  fontWeight: typography.fontWeight.medium
                }}
              >
               {user?.fullName || user?.name || 'Not provided'}
              </div>
            </div>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? '#94a3b8' : colors.neutral[600],
                  marginBottom: spacing.xs,
                  fontWeight: typography.fontWeight.semibold
                }}
              >
                Email
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  color: isDarkMode ? '#e2e8f0' : '#1e293b',
                  fontWeight: typography.fontWeight.medium
                }}
              >
                {user?.email || 'Not provided'}
              </div>
            </div>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? '#94a3b8' : colors.neutral[600],
                  marginBottom: spacing.xs,
                  fontWeight: typography.fontWeight.semibold
                }}
              >
                Role
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  color: isDarkMode ? '#e2e8f0' : '#1e293b',
                  fontWeight: typography.fontWeight.medium
                }}
              >
                {user?.role || 'AUTHORITY'}
              </div>
            </div>
            {user?.district && (
              <div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? '#94a3b8' : colors.neutral[600],
                    marginBottom: spacing.xs,
                    fontWeight: typography.fontWeight.semibold
                  }}
                >
                  District
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.base,
                    color: isDarkMode ? '#e2e8f0' : '#1e293b',
                    fontWeight: typography.fontWeight.medium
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
                    color: isDarkMode ? '#94a3b8' : colors.neutral[600],
                    marginBottom: spacing.xs,
                    fontWeight: typography.fontWeight.semibold
                  }}
                >
                  Area
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.base,
                    color: isDarkMode ? '#e2e8f0' : '#1e293b',
                    fontWeight: typography.fontWeight.medium
                  }}
                >
                  {user.area}
                </div>
              </div>
            )}
          </div>
        </div>

        <div style={{ marginTop: spacing.xl, paddingTop: spacing.xl, borderTop: isDarkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(34, 197, 94, 0.2)' }}>
          <Button
            onClick={onLogout}
            variant="danger"
            style={{ 
              width: '100%',
              padding: '1rem 2rem',
              fontSize: typography.fontSize.lg,
              fontWeight: typography.fontWeight.semibold
            }}
          >
            Logout
          </Button>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div style={{ 
      fontFamily: typography.fontFamily,
      background: isDarkMode ? '#0f172a' : 'linear-gradient(135deg, #f0fdf4 0%, #dbeafe 50%, #f0fdf4 100%)',
      minHeight: '100vh',
      transition: 'background 0.3s ease'
    }}>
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }} onClick={() => onGoHome?.()}>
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
                onClick={() => setActiveTab('overview')}
                style={{
                  background: activeTab === 'overview' ? (isDarkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(34, 197, 94, 0.15)') : 'none',
                  border: activeTab === 'overview' ? `1px solid ${isDarkMode ? '#22c55e' : '#22c55e'}` : 'none',
                  color: activeTab === 'overview' ? '#22c55e' : (isDarkMode ? '#f1f5f9' : '#1e293b'),
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: '600',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.5rem',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  if (activeTab !== 'overview') {
                    e.target.style.color = '#22c55e';
                    e.target.style.backgroundColor = isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeTab !== 'overview') {
                    e.target.style.color = isDarkMode ? '#f1f5f9' : '#1e293b';
                    e.target.style.backgroundColor = 'transparent';
                  }
                }}
              >
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('assign')}
                style={{
                  background: activeTab === 'assign' ? (isDarkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(34, 197, 94, 0.15)') : 'none',
                  border: activeTab === 'assign' ? `1px solid ${isDarkMode ? '#22c55e' : '#22c55e'}` : 'none',
                  color: activeTab === 'assign' ? '#22c55e' : (isDarkMode ? '#f1f5f9' : '#1e293b'),
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: '600',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.5rem',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  if (activeTab !== 'assign') {
                    e.target.style.color = '#22c55e';
                    e.target.style.backgroundColor = isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeTab !== 'assign') {
                    e.target.style.color = isDarkMode ? '#f1f5f9' : '#1e293b';
                    e.target.style.backgroundColor = 'transparent';
                  }
                }}
              >
                Assign Officers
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

        {/* Mobile Menu */}
        {isMobile && isMobileMenuOpen && (
          <div
            style={{
              position: 'fixed',
              top: 'calc(0.75rem + 50px)',
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
              zIndex: 999,
              padding: '2rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem'
            }}
          >
            <button
              onClick={() => {
                setActiveTab('overview');
                setIsMobileMenuOpen(false);
              }}
              style={{
                padding: '1rem',
                background: 'none',
                border: 'none',
                color: isDarkMode ? '#f1f5f9' : '#1e293b',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600',
                textAlign: 'left'
              }}
            >
              Dashboard
            </button>
            <button
              onClick={() => {
                setActiveTab('assign');
                setIsMobileMenuOpen(false);
              }}
              style={{
                padding: '1rem',
                background: 'none',
                border: 'none',
                color: isDarkMode ? '#f1f5f9' : '#1e293b',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600',
                textAlign: 'left'
              }}
            >
              Assign Officers
            </button>
            <button
              onClick={onLogout}
              style={{
                padding: '1rem',
                background: 'none',
                border: 'none',
                color: '#dc2626',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600',
                textAlign: 'left'
              }}
            >
              Logout
            </button>
          </div>
        )}
      </div>

      {/* Main Content */}
      <main
        style={{
          padding: spacing.xl,
          maxWidth: '1400px',
          margin: '0 auto'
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

        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'assign' && renderAssignView()}
        {activeTab === 'profile' && renderProfile()}
      </main>
    </div>
  );
};

export default AuthorityDashboard;
