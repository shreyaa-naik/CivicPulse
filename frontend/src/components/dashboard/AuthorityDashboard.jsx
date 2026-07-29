import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Home, Users, UserCheck, UserPlus, LogOut, MapPin, Calendar, 
  Clock, TrendingUp, CheckCircle, AlertCircle, 
  Star, ArrowRight, Search, Filter, Shield, FileText, Menu, X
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
      const response = await fetch('http://localhost:8081/api/users/officer', {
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
    if (filterStatus === 'UNASSIGNED' && issue.assignedOfficer != null) return false;
    if (filterStatus === 'ASSIGNED' && issue.assignedOfficer == null) return false;
    if (filterStatus === 'COMPLETED' && issue.status !== 'COMPLETED' && issue.status !== 'VERIFIED') return false;
    if (filterStatus === 'IN_PROGRESS' && issue.status !== 'ASSIGNED' && issue.status !== 'IN_PROGRESS') return false;

    const matchesSearch =
      (issue.title && issue.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (issue.description && issue.description.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = filterCategory === 'ALL' || issue.category === filterCategory;
    const matchesPriority = filterPriority === 'ALL' || issue.priority === filterPriority;

    return matchesSearch && matchesCategory && matchesPriority;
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

  const renderAssignView = () => (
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
        <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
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
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            style={{
              padding: '8px 12px',
              border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
              borderRadius: borderRadius.md,
              backgroundColor: isDarkMode ? colors.neutral[800] : 'white',
              color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
              fontSize: typography.fontSize.sm,
            }}
          >
            <option value="ALL">All Categories</option>
            <option value="INFRASTRUCTURE">Infrastructure</option>
            <option value="SANITATION">Sanitation</option>
            <option value="PUBLIC_SAFETY">Public Safety</option>
            <option value="ENVIRONMENT">Environment</option>
            <option value="OTHER">Other</option>
          </select>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            style={{
              padding: '8px 12px',
              border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
              borderRadius: borderRadius.md,
              backgroundColor: isDarkMode ? colors.neutral[800] : 'white',
              color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
              fontSize: typography.fontSize.sm,
            }}
          >
            <option value="ALL">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: spacing.xl }}>
        {/* Issues List */}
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
              description={searchTerm || filterCategory !== 'ALL' || filterPriority !== 'ALL' || filterStatus !== 'UNASSIGNED'
                ? 'No issues match your search criteria.'
                : 'No civic issues have been reported yet.'}
            />
          ) : (
            <Table
              columns={issueColumns}
              data={filteredIssues}
              onRowClick={(issue) => setSelectedAssignIssue(issue)}
              pagination
              pageSize={10}
            />
          )}
        </div>

        {/* Issue Details Panel */}
        {selectedAssignIssue && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.xl }}>
            <Card isDarkMode={isDarkMode}>
              <h3
                style={{
                  fontSize: typography.fontSize.lg,
                  fontWeight: typography.fontWeight.semibold,
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  marginBottom: spacing.lg,
                }}
              >
                Issue Details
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
                  {selectedAssignIssue.title}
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
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                    lineHeight: 1.5,
                  }}
                >
                  {selectedAssignIssue.description}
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
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                  }}
                >
                  {selectedAssignIssue.location}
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
                  <StatusBadge status={selectedAssignIssue.status} />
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
                  <PriorityBadge priority={selectedAssignIssue.priority} />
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
                    Category
                  </div>
                  <div
                    style={{
                      fontSize: typography.fontSize.sm,
                      color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                    }}
                  >
                    {selectedAssignIssue.category || 'N/A'}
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
                    District
                  </div>
                  <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                  }}
                >
                  {selectedAssignIssue.district || 'N/A'}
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
                  Area
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                  }}
                >
                  {selectedAssignIssue.area || 'N/A'}
                </div>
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
                  Reported Date
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                  }}
                >
                  {selectedAssignIssue.createdAt ? formatDate(selectedAssignIssue.createdAt) : 'N/A'}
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
                  {selectedAssignIssue.deadline ? formatDate(selectedAssignIssue.deadline) : 'N/A'}
                </div>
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
                SLA Status
              </div>
              <div>
                {getSLABadge(selectedAssignIssue.slaStatus)}
              </div>
            </div>

            {selectedAssignIssue.assignedOfficer && (
              <div style={{ marginBottom: spacing.lg, padding: spacing.md, backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50], borderRadius: borderRadius.md }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.medium,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                    marginBottom: spacing.sm,
                  }}
                >
                  Assigned Officer
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  }}
                >
                  {selectedAssignIssue.officerName || 'N/A'}
                </div>
                {selectedAssignIssue.officerEmail && (
                  <div
                    style={{
                      fontSize: typography.fontSize.xs,
                      color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    }}
                  >
                    {selectedAssignIssue.officerEmail}
                  </div>
                )}
                {selectedAssignIssue.officerPhone && (
                  <div
                    style={{
                      fontSize: typography.fontSize.xs,
                      color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    }}
                  >
                    {selectedAssignIssue.officerPhone}
                  </div>
                )}
              </div>
            )}

            {selectedAssignIssue.assignedWorker && (
              <div style={{ marginBottom: spacing.lg, padding: spacing.md, backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50], borderRadius: borderRadius.md }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.medium,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                    marginBottom: spacing.sm,
                  }}
                >
                  Assigned Worker
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  }}
                >
                  {selectedAssignIssue.workerName || 'N/A'}
                </div>
                {selectedAssignIssue.workerEmail && (
                  <div
                    style={{
                      fontSize: typography.fontSize.xs,
                      color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    }}
                  >
                    {selectedAssignIssue.workerEmail}
                  </div>
                )}
                {selectedAssignIssue.workerPhone && (
                  <div
                    style={{
                      fontSize: typography.fontSize.xs,
                      color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    }}
                  >
                    {selectedAssignIssue.workerPhone}
                  </div>
                )}
              </div>
            )}

            {selectedAssignIssue.reportedByName && (
              <div style={{ marginBottom: spacing.lg, padding: spacing.md, backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50], borderRadius: borderRadius.md }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.medium,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                    marginBottom: spacing.sm,
                  }}
                >
                  Reported By
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                  }}
                >
                  {selectedAssignIssue.reportedByName}
                </div>
                {selectedAssignIssue.reportedByEmail && (
                  <div
                    style={{
                      fontSize: typography.fontSize.xs,
                      color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    }}
                  >
                    {selectedAssignIssue.reportedByEmail}
                  </div>
                )}
                {selectedAssignIssue.reportedByPhone && (
                  <div
                    style={{
                      fontSize: typography.fontSize.xs,
                      color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    }}
                  >
                    {selectedAssignIssue.reportedByPhone}
                  </div>
                )}
              </div>
            )}

            {selectedAssignIssue.citizenImages && (
              <div style={{ marginBottom: spacing.lg }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Citizen Images
                </div>
                <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
                  {selectedAssignIssue.citizenImages.split(',').map((img, idx) => {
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

            {selectedAssignIssue.completionImages && (
              <div style={{ marginBottom: spacing.lg }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Completion Images
                </div>
                <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
                  {selectedAssignIssue.completionImages.split(',').map((img, idx) => {
                    const imgUrl = img.trim().startsWith('http') ? img.trim() : `http://localhost:8081${img.trim()}`;
                    return (
                      <img
                        key={idx}
                        src={imgUrl}
                        alt="Completion upload"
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

            {selectedAssignIssue.completionComment && (
              <div style={{ marginBottom: spacing.lg }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Completion Comment
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                    backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50],
                    padding: spacing.md,
                    borderRadius: borderRadius.md,
                  }}
                >
                  {selectedAssignIssue.completionComment}
                </div>
              </div>
            )}

            {selectedAssignIssue.escalationReason && (
              <div style={{ marginBottom: spacing.lg }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Escalation Reason
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: colors.danger[700],
                    backgroundColor: colors.danger[50],
                    padding: spacing.md,
                    borderRadius: borderRadius.md,
                  }}
                >
                  {selectedAssignIssue.escalationReason}
                </div>
              </div>
            )}

            {selectedAssignIssue.escalationImages && (
              <div style={{ marginBottom: spacing.lg }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Escalation Images
                </div>
                <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
                  {selectedAssignIssue.escalationImages.split(',').map((img, idx) => {
                    const imgUrl = img.trim().startsWith('http') ? img.trim() : `http://localhost:8081${img.trim()}`;
                    return (
                      <img
                        key={idx}
                        src={imgUrl}
                        alt="Escalation upload"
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

            {selectedAssignIssue.rejectionReason && (
              <div style={{ marginBottom: spacing.lg }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Rejection Reason
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: colors.danger[700],
                    backgroundColor: colors.danger[50],
                    padding: spacing.md,
                    borderRadius: borderRadius.md,
                  }}
                >
                  {selectedAssignIssue.rejectionReason}
                </div>
              </div>
            )}

            {selectedAssignIssue.citizenRating && (
              <div style={{ marginBottom: spacing.lg }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  Citizen Rating
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: spacing.xs }}>
                  <Rating value={selectedAssignIssue.citizenRating} readonly size={20} />
                  <span style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[300] : colors.neutral[700] }}>
                    {selectedAssignIssue.citizenRating}/5
                  </span>
                </div>
                {selectedAssignIssue.citizenRatingComment && (
                  <div
                    style={{
                      fontSize: typography.fontSize.sm,
                      color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                      marginTop: spacing.xs,
                      fontStyle: 'italic',
                    }}
                  >
                    "{selectedAssignIssue.citizenRatingComment}"
                  </div>
                )}
              </div>
            )}

            {selectedAssignIssue.status === 'REPORTED' && (
              <div style={{ marginBottom: spacing.xl, paddingBottom: spacing.xl, borderBottom: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}` }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.medium,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                    marginBottom: spacing.sm,
                  }}
                >
                  Assign Officer
                </div>
                <div style={{ marginBottom: spacing.md }}>
                  <div
                    style={{
                      fontSize: typography.fontSize.sm,
                      color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                      marginBottom: spacing.xs,
                    }}
                  >
                    Select an Officer
                  </div>
                  {filteredOfficers.length === 0 ? (
                    <div style={{ fontSize: typography.fontSize.sm, color: colors.danger[600], padding: spacing.md }}>
                      No officers available. Please ensure officers are registered in the system.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.sm }}>
                      {filteredOfficers.map((officer) => {
                        const recommendation = getOfficerRecommendation(officer);
                        return (
                          <div
                            key={officer.id}
                            onClick={() => setSelectedOfficerId(officer.id)}
                            style={{
                              padding: spacing.md,
                              border: `2px solid ${selectedOfficerId === officer.id ? colors.primary[600] : isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
                              borderRadius: borderRadius.md,
                              backgroundColor: selectedOfficerId === officer.id ? (isDarkMode ? colors.neutral[800] : colors.primary[50]) : (isDarkMode ? colors.neutral[800] : 'white'),
                              cursor: 'pointer',
                              transition: 'all 0.2s',
                            }}
                          >
                            {recommendation && (
                              <div
                                style={{
                                  fontSize: typography.fontSize.xs,
                                  fontWeight: typography.fontWeight.bold,
                                  color: recommendation.color,
                                  marginBottom: spacing.xs,
                                }}
                              >
                                {recommendation.badge}
                              </div>
                            )}
                            <div
                              style={{
                                fontSize: typography.fontSize.base,
                                fontWeight: typography.fontWeight.semibold,
                                color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                                marginBottom: spacing.xs,
                              }}
                            >
                              {officer.fullName}
                            </div>
                            {officer.email && (
                              <div
                                style={{
                                  fontSize: typography.fontSize.xs,
                                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                                  marginBottom: spacing.xs,
                                }}
                              >
                                {officer.email}
                              </div>
                            )}
                            {officer.phone && (
                              <div
                                style={{
                                  fontSize: typography.fontSize.xs,
                                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                                  marginBottom: spacing.xs,
                                }}
                              >
                                {officer.phone}
                              </div>
                            )}
                            <div
                              style={{
                                display: 'flex',
                                gap: spacing.md,
                                fontSize: typography.fontSize.xs,
                                color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                              }}
                            >
                              <span>📍 {officer.district || 'No district'}</span>
                              {officer.area && <span>📍 {officer.area}</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                <Button
                  fullWidth
                  onClick={() => onAssignOfficer?.(selectedAssignIssue.issueId, selectedOfficerId)}
                  disabled={isLoadingAssign || !selectedOfficerId}
                >
                  {isLoadingAssign ? 'Assigning...' : 'Assign Officer'}
                </Button>
              </div>
            )}

            {selectedAssignIssue.status === 'ASSIGNED' && (
              <div style={{ marginBottom: spacing.xl, paddingBottom: spacing.xl, borderBottom: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}` }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.medium,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                    marginBottom: spacing.sm,
                  }}
                >
                  Authority Actions
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.sm }}>
                  <Button
                    variant="outline"
                    fullWidth
                    onClick={() => setAuthorityAction('APPROVE')}
                  >
                    <CheckCircle size={16} />
                    Approve for Worker Assignment
                  </Button>
                  <Button
                    variant="danger"
                    fullWidth
                    onClick={() => setAuthorityAction('REJECT')}
                  >
                    <AlertCircle size={16} />
                    Reject Issue
                  </Button>
                </div>

                {authorityAction === 'REJECT' && (
                  <div style={{ marginTop: spacing.md }}>
                    <label
                      style={{
                        display: 'block',
                        fontSize: typography.fontSize.sm,
                        fontWeight: typography.fontWeight.medium,
                        color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                        marginBottom: spacing.xs,
                      }}
                    >
                      Rejection Reason
                    </label>
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Please provide a reason for rejection..."
                      rows={3}
                      style={{
                        width: '100%',
                        padding: '10px 16px',
                        border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
                        borderRadius: borderRadius.md,
                        fontFamily: typography.fontFamily,
                        fontSize: typography.fontSize.base,
                        resize: 'vertical',
                        marginBottom: spacing.md,
                        backgroundColor: isDarkMode ? colors.neutral[800] : 'white',
                        color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                      }}
                    />
                    <Button
                      variant="danger"
                      fullWidth
                      onClick={() => onUpdateAuthorityStatus?.(selectedAssignIssue.issueId, 'REJECTED', rejectionReason)}
                      disabled={isLoadingAuthorityUpdate || !rejectionReason}
                    >
                      {isLoadingAuthorityUpdate ? 'Rejecting...' : 'Confirm Rejection'}
                    </Button>
                  </div>
                )}

                {authorityAction === 'APPROVE' && (
                  <div style={{ marginTop: spacing.md }}>
                    <Button
                      fullWidth
                      onClick={() => onUpdateAuthorityStatus?.(selectedAssignIssue.issueId, 'IN_PROGRESS', null)}
                      disabled={isLoadingAuthorityUpdate}
                    >
                      {isLoadingAuthorityUpdate ? 'Approving...' : 'Confirm Approval'}
                    </Button>
                  </div>
                )}
              </div>
            )}

            {selectedAssignIssue.status === 'COMPLETED' && (
              <div style={{ marginBottom: spacing.xl }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.medium,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                    marginBottom: spacing.sm,
                  }}
                >
                  Verify Completion
                </div>
                <Button
                  fullWidth
                  onClick={() => onUpdateAuthorityStatus?.(selectedAssignIssue.issueId, 'VERIFIED', null)}
                  disabled={isLoadingAuthorityUpdate}
                >
                  {isLoadingAuthorityUpdate ? 'Verifying...' : 'Verify & Close Issue'}
                </Button>
              </div>
            )}

            <div style={{ fontSize: typography.fontSize.xs, color: isDarkMode ? colors.neutral[500] : colors.neutral[500] }}>
              <div>Reported: {formatDate(selectedAssignIssue.createdAt)}</div>
              <div>Deadline: {selectedAssignIssue.deadline ? formatDate(selectedAssignIssue.deadline) : 'Not set'}</div>
              {selectedAssignIssue.deadline && selectedAssignIssue.slaStatus !== 'COMPLETED' && (
                <div style={{ marginTop: spacing.xs }}>
                  {getSLABadge(selectedAssignIssue.slaStatus)}
                  <span style={{ marginLeft: spacing.sm }}>
                    {getRemainingTime(selectedAssignIssue.deadline, selectedAssignIssue.slaStatus)}
                  </span>
                </div>
              )}
            </div>
          </Card>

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
        )}
      </div>
    </motion.div>
  );

  return (
    <div style={{ fontFamily: typography.fontFamily }}>
      {/* Mobile Header */}
      {isMobile && (
        <div
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 1000,
            backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
            backdropFilter: 'blur(20px)',
            borderBottom: `1px solid ${isDarkMode ? '#1e293b' : '#e2e8f0'}`,
            padding: '1.25rem 2rem',
            transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: '0 4px 30px rgba(0, 0, 0, 0.05)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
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
          width: '280px',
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
          <span style={{ fontSize: '2.5rem', filter: 'drop-shadow(0 2px 8px rgba(34, 197, 94, 0.3))' }}>🏛️</span>
          <div>
            <span style={{ 
              fontSize: '1.75rem', 
              fontWeight: '800', 
              background: 'linear-gradient(135deg, #22c55e 0%, #3b82f6 50%, #8b5cf6 100%)', 
              WebkitBackgroundClip: 'text', 
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.02em',
              textShadow: '0 2px 10px rgba(34, 197, 94, 0.2)'
            }}>CivicPulse</span>
            <div
              style={{
                fontSize: typography.fontSize.xs,
                color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
              }}
            >
              Authority Portal
            </div>
          </div>
        </div>

        <nav style={{ flex: 1 }}>
          <button
            onClick={() => {
              setActiveTab('overview');
              setSelectedAssignIssue(null);
            }}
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
            Dashboard Overview
          </button>
          <button
            onClick={() => {
              setActiveTab('assign');
              setSelectedAssignIssue(null);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: spacing.md,
              width: '100%',
              padding: spacing.md,
              border: 'none',
              borderRadius: borderRadius.md,
              backgroundColor: activeTab === 'assign' ? colors.primary[50] : 'transparent',
              color: activeTab === 'assign' ? colors.primary[600] : colors.neutral[700],
              cursor: 'pointer',
              marginBottom: spacing.sm,
              fontSize: typography.fontSize.base,
              fontWeight: activeTab === 'assign' ? typography.fontWeight.semibold : typography.fontWeight.normal,
            }}
          >
            <UserCheck size={20} />
            Assign Officers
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
                  color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                }}
              >
                {user.fullName || user.email}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.xs,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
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

        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'assign' && renderAssignView()}
      </main>
    </div>
  );
};

export default AuthorityDashboard;
