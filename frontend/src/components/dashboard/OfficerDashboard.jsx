import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Home, Users, UserCheck, UserPlus, LogOut, MapPin, Calendar, 
  Clock, TrendingUp, CheckCircle, AlertCircle, 
  ArrowRight, Search, Filter, Shield, FileText, Briefcase, Menu, X,
  Star, Bell, User, Sun, Moon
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

const OfficerDashboard = ({
  user,
  activeTab,
  setActiveTab,
  officerIssues,
  workersList,
  isLoadingOfficerIssues,
  isLoadingWorkers,
  isLoadingWorkerAssign,
  selectedOfficerIssue,
  setSelectedOfficerIssue,
  onAssignWorker,
  officerWorkerFilter,
  setOfficerWorkerFilter,
  officerSearchTerm,
  setOfficerSearchTerm,
  officerSelectedWorkerId,
  setOfficerSelectedWorkerId,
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
  fetchWorkersWithDetails,
  onGoHome,
}) => {
  const { isMobile } = useResponsive();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showIssueDetail, setShowIssueDetail] = useState(false);
  
  // Worker creation state
  const [showCreateWorker, setShowCreateWorker] = useState(false);
  const [workerForm, setWorkerForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    area: '',
  });
  const [isCreatingWorker, setIsCreatingWorker] = useState(false);

  // Handle Worker creation
  const handleCreateWorker = async () => {
    if (!user || !user.token) return;
    
    setIsCreatingWorker(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/worker`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify(workerForm),
      });
      
      if (response.ok) {
        setShowCreateWorker(false);
        setWorkerForm({
          fullName: '',
          email: '',
          phone: '',
          password: '',
          area: '',
        });
        alert('Worker created successfully!');
        // Refresh workers list
        if (fetchWorkersWithDetails && selectedOfficerIssue) {
          const district = selectedOfficerIssue.district || '';
          const area = selectedOfficerIssue.area || '';
          fetchWorkersWithDetails(district, area);
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        alert(errorData.message || 'Failed to create worker. Please try again.');
      }
    } catch (error) {
      console.error('Error creating worker:', error);
      alert('Network error. Please try again.');
    } finally {
      setIsCreatingWorker(false);
    }
  };

  // Fetch workers with details when an issue is selected
  useEffect(() => {
    if (selectedOfficerIssue && fetchWorkersWithDetails) {
      const district = selectedOfficerIssue.district || '';
      const area = selectedOfficerIssue.area || '';
      console.log('Officer Dashboard - Fetching workers for issue:', selectedOfficerIssue.title, 'District:', district, 'Area:', area);
      console.log('Officer Dashboard - Full issue data:', selectedOfficerIssue);
      console.log('Officer Dashboard - Issue keys:', Object.keys(selectedOfficerIssue));
      console.log('Officer Dashboard - citizenImages:', selectedOfficerIssue.citizenImages);
      console.log('Officer Dashboard - images:', selectedOfficerIssue.images);
      console.log('Officer Dashboard - completionImages:', selectedOfficerIssue.completionImages);
      console.log('Officer Dashboard - Issue assignedOfficer:', selectedOfficerIssue.assignedOfficer);
      console.log('Officer Dashboard - Issue assignedWorker:', selectedOfficerIssue.assignedWorker);
      console.log('Officer Dashboard - Issue status:', selectedOfficerIssue.status);
      console.log('Officer Dashboard - Logged in user ID:', user?.id);
      console.log('Officer Dashboard - Workers list before fetch:', workersList);
      fetchWorkersWithDetails(district, area);
    }
  }, [selectedOfficerIssue, fetchWorkersWithDetails, user]);

  // Log workers list when it changes
  useEffect(() => {
    console.log('Officer Dashboard - Workers list updated:', workersList);
    if (workersList.length > 0) {
      console.log('Officer Dashboard - Worker districts:', workersList.map(w => ({ id: w.id, name: w.fullName, district: w.district })));
    }
  }, [workersList]);
  const filteredOfficerIssues = officerIssues.filter((issue) => {
    if (officerWorkerFilter === 'UNASSIGNED' && issue.assignedWorker != null) return false;
    if (officerWorkerFilter === 'ASSIGNED' && issue.assignedWorker == null) return false;

    const term = officerSearchTerm.toLowerCase();
    return (
      !term ||
      (issue.title && issue.title.toLowerCase().includes(term)) ||
      (issue.description && issue.description.toLowerCase().includes(term))
    );
  });

  // Get worker recommendation based on area match with issue
  const getWorkerRecommendation = (worker) => {
    if (!selectedOfficerIssue || !selectedOfficerIssue.area || !worker.area) {
      return { badge: 'Available', color: colors.neutral[600], reason: 'Available' };
    }
    
    const issueArea = selectedOfficerIssue.area.toLowerCase().trim();
    const workerArea = worker.area.toLowerCase().trim();
    
    if (issueArea === workerArea) {
      return { badge: '⭐ RECOMMENDED', color: colors.primary[600], reason: 'Same Area' };
    }
    
    return { badge: 'Available', color: colors.neutral[600], reason: 'Available' };
  };

  // Filter workers by district/area matching the selected issue
  const filteredWorkers = workersList.filter(worker => {
    // Backend already filters by officer's district, so show all available workers
    return true;
  }).sort((a, b) => {
    // Sort by recommendation (same area first)
    const aRecommendation = getWorkerRecommendation(a);
    const bRecommendation = getWorkerRecommendation(b);
    
    // Recommended workers come first
    if (aRecommendation.badge === '⭐ RECOMMENDED' && bRecommendation.badge !== '⭐ RECOMMENDED') return -1;
    if (aRecommendation.badge !== '⭐ RECOMMENDED' && bRecommendation.badge === '⭐ RECOMMENDED') return 1;
    
    // Then by active tasks (lower is better)
    const aActiveTasks = a.activeTaskCount || 0;
    const bActiveTasks = b.activeTaskCount || 0;
    if (aActiveTasks !== bActiveTasks) return aActiveTasks - bActiveTasks;
    
    // Then by average rating (higher is better)
    const aRating = a.averageRating || 0;
    const bRating = b.averageRating || 0;
    return bRating - aRating;
  });

  const issueColumns = [
    { key: 'title', label: 'Title' },
    { key: 'category', label: 'Category' },
    { key: 'status', label: 'Status', render: (value) => <StatusBadge status={value} /> },
    { key: 'priority', label: 'Priority', render: (value) => <PriorityBadge priority={value} /> },
    { key: 'assignedWorker', label: 'Worker', render: (value) => value ? workersList.find(w => w.id === value)?.fullName || 'Unknown' : 'Unassigned' },
    { key: 'createdAt', label: 'Reported', render: (value) => formatDate(value) },
  ];

  const stats = {
    total: officerIssues.length,
    unassigned: officerIssues.filter((i) => i.assignedWorker == null).length,
    inProgress: officerIssues.filter((i) => i.status === 'IN_PROGRESS').length,
    completed: officerIssues.filter((i) => i.status === 'COMPLETED').length,
    verified: officerIssues.filter((i) => i.status === 'VERIFIED').length,
    activeWorkers: workersList.length,
    avgRating: officerIssues.length > 0 && officerIssues.some(i => i.citizenRating) 
      ? officerIssues.filter(i => i.citizenRating).reduce((sum, i) => sum + (i.citizenRating || 0), 0) / officerIssues.filter(i => i.citizenRating).length 
      : 0,
  };

  // Debug logging
  console.log('OfficerDashboard Debug - User:', user);
  console.log('OfficerDashboard Debug - WorkersList:', workersList);
  console.log('OfficerDashboard Debug - WorkersList length:', workersList.length);
  console.log('OfficerDashboard Debug - Selected Issue:', selectedOfficerIssue);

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
          Officer Panel
        </h1>
        <p
          style={{
            fontSize: typography.fontSize.lg,
            color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
          }}
        >
          Manage your assigned issues and delegate tasks to workers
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
                Total Assigned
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
                {stats.unassigned}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                }}
              >
                Needs Worker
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
                {stats.inProgress}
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
                {stats.activeWorkers}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                }}
              >
                Active Workers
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
          <Button onClick={() => setShowCreateWorker(true)}>
            <UserPlus size={18} />
            Create Worker
          </Button>
          <Button variant="outline" onClick={() => setActiveTab('assign')}>
            <UserCheck size={18} />
            Assign Workers
          </Button>
          <Button variant="outline" onClick={() => setActiveTab('assign')}>
            <Filter size={18} />
            View All Issues
          </Button>
        </div>
      </Card>

      {/* Create Worker Modal */}
      {showCreateWorker && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <Card style={{ maxWidth: '500px', width: '100%', margin: spacing.md, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg }}>
              <h3 style={{ fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.semibold, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                Create Worker
              </h3>
              <Button variant="ghost" onClick={() => setShowCreateWorker(false)}>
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
                  value={workerForm.fullName}
                  onChange={(e) => setWorkerForm({ ...workerForm, fullName: e.target.value })}
                  placeholder="Worker's full name"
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
                  value={workerForm.email}
                  onChange={(e) => setWorkerForm({ ...workerForm, email: e.target.value })}
                  placeholder="worker@example.com"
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
                  value={workerForm.phone}
                  onChange={(e) => setWorkerForm({ ...workerForm, phone: e.target.value })}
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
                  value={workerForm.password}
                  onChange={(e) => setWorkerForm({ ...workerForm, password: e.target.value })}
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
                  Area *
                </label>
                <input
                  type="text"
                  value={workerForm.area}
                  onChange={(e) => setWorkerForm({ ...workerForm, area: e.target.value })}
                  placeholder="e.g., Manipal, Kundapura"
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
                  District will be automatically set to your district: {user?.district || 'N/A'}
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: spacing.md, marginTop: spacing.lg }}>
                <Button
                  variant="outline"
                  onClick={() => setShowCreateWorker(false)}
                  disabled={isCreatingWorker}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateWorker}
                  disabled={isCreatingWorker || !workerForm.fullName || !workerForm.email || !workerForm.password || !workerForm.area}
                >
                  {isCreatingWorker ? 'Creating...' : 'Create Worker'}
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

        {isLoadingOfficerIssues ? (
          <div style={{ textAlign: 'center', padding: spacing['3xl'] }}>
            <div style={{ color: isDarkMode ? colors.neutral[500] : colors.neutral[500] }}>Loading issues...</div>
          </div>
        ) : officerIssues.length === 0 ? (
          <EmptyState
            icon="inbox"
            title="No issues assigned"
            description="You haven't been assigned any civic issues yet."
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
            {officerIssues.slice(0, 5).map((issue) => (
              <Card
                key={issue.issueId}
                variant="outlined"
                hover
                onClick={() => {
                  setSelectedOfficerIssue(issue);
                  setActiveTab('assign');
                }}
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
      {showIssueDetail && selectedOfficerIssue ? (
        <div>
          <button
            onClick={() => setShowIssueDetail(false)}
            style={{
              padding: '0.5rem 1rem',
              marginBottom: spacing.lg,
              background: 'none',
              border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
              borderRadius: borderRadius.md,
              cursor: 'pointer',
              color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
              fontSize: typography.fontSize.base,
              fontWeight: typography.fontWeight.medium,
              display: 'flex',
              alignItems: 'center',
              gap: spacing.sm,
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)';
              e.target.style.borderColor = '#22c55e';
              e.target.style.color = '#22c55e';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'transparent';
              e.target.style.borderColor = isDarkMode ? colors.neutral[700] : colors.neutral[200];
              e.target.style.color = isDarkMode ? colors.neutral[100] : colors.neutral[900];
            }}
          >
            ← Back to List
          </button>

          {/* Issue Detail Page */}
          <Card isDarkMode={isDarkMode}>
            <div style={{ marginBottom: spacing.lg }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.md }}>
                <h2
                  style={{
                    fontSize: typography.fontSize['2xl'],
                    fontWeight: typography.fontWeight.bold,
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                    flex: 1,
                  }}
                >
                  {selectedOfficerIssue.title}
                </h2>
                <div style={{ display: 'flex', gap: spacing.sm }}>
                  <StatusBadge status={selectedOfficerIssue.status} />
                  <PriorityBadge priority={selectedOfficerIssue.priority} />
                </div>
              </div>
              <p
                style={{
                  fontSize: typography.fontSize.base,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                  lineHeight: 1.6,
                  marginBottom: spacing.lg,
                }}
              >
                {selectedOfficerIssue.description}
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: spacing.lg, marginBottom: spacing.lg }}>
              <div>
                <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                  Category
                </div>
                <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                  {selectedOfficerIssue.category}
                </div>
              </div>
              <div>
                <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                  Location
                </div>
                <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                  {selectedOfficerIssue.location}
                </div>
              </div>
              <div>
                <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                  District
                </div>
                <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                  {selectedOfficerIssue.district || 'N/A'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                  Area
                </div>
                <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                  {selectedOfficerIssue.area || 'N/A'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                  Reported Date
                </div>
                <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                  {formatDate?.(selectedOfficerIssue.createdAt) || new Date(selectedOfficerIssue.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div>
                <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                  Status
                </div>
                <StatusBadge status={selectedOfficerIssue.status} />
              </div>
            </div>

            {selectedOfficerIssue.deadline && (
              <div style={{ marginBottom: spacing.lg }}>
                <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                  Deadline
                </div>
                <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                  {formatDate(selectedOfficerIssue.deadline)}
                </div>
                {getRemainingTime(selectedOfficerIssue.deadline) && (
                  <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginTop: spacing.xs }}>
                    {getRemainingTime(selectedOfficerIssue.deadline)}
                  </div>
                )}
              </div>
            )}

            {/* Citizen Details */}
            {selectedOfficerIssue.reportedByName && (
              <Card isDarkMode={isDarkMode} style={{ marginBottom: spacing.lg }}>
                <h3 style={{ fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.semibold, color: isDarkMode ? colors.neutral[100] : colors.neutral[900], marginBottom: spacing.lg }}>
                  Citizen Details
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: spacing.md }}>
                  <div>
                    <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                      Name
                    </div>
                    <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                      {selectedOfficerIssue.reportedByName}
                    </div>
                  </div>
                  {selectedOfficerIssue.reportedByEmail && (
                    <div>
                      <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                        Email
                      </div>
                      <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                        {selectedOfficerIssue.reportedByEmail}
                      </div>
                    </div>
                  )}
                  {selectedOfficerIssue.reportedByPhone && (
                    <div>
                      <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                        Phone
                      </div>
                      <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                        {selectedOfficerIssue.reportedByPhone}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Authority Details */}
            {selectedOfficerIssue.authorityName && (
              <Card isDarkMode={isDarkMode} style={{ marginBottom: spacing.lg }}>
                <h3 style={{ fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.semibold, color: isDarkMode ? colors.neutral[100] : colors.neutral[900], marginBottom: spacing.lg }}>
                  Assigned by Authority
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: spacing.md }}>
                  <div>
                    <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                      Name
                    </div>
                    <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                      {selectedOfficerIssue.authorityName}
                    </div>
                  </div>
                  {selectedOfficerIssue.authorityEmail && (
                    <div>
                      <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                        Email
                      </div>
                      <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                        {selectedOfficerIssue.authorityEmail}
                      </div>
                    </div>
                  )}
                  {selectedOfficerIssue.authorityPhone && (
                    <div>
                      <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                        Phone
                      </div>
                      <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                        {selectedOfficerIssue.authorityPhone}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Worker Assignment Section */}
            {!selectedOfficerIssue.assignedWorker && (
              <Card isDarkMode={isDarkMode} style={{ marginBottom: spacing.lg }}>
                <h3 style={{ fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.semibold, color: isDarkMode ? colors.neutral[100] : colors.neutral[900], marginBottom: spacing.lg }}>
                  Assign Worker
                </h3>
                <div style={{ marginBottom: spacing.md }}>
                  <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                    Select Worker
                  </div>
                  <select
                    value={officerSelectedWorkerId}
                    onChange={(e) => setOfficerSelectedWorkerId(e.target.value)}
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
                    <option value="">Select a worker...</option>
                    {workersList && workersList.length > 0 ? (
                      workersList.map((worker) => {
                        const recommendation = getWorkerRecommendation(worker);
                        return (
                          <option key={worker.id || worker._id} value={worker.id || worker._id}>
                            {worker.fullName || worker.name} {worker.email ? `(${worker.email})` : ''} {worker.area ? `- ${worker.area}` : ''} {recommendation ? ` - ${recommendation.badge}` : ''}
                          </option>
                        );
                      })
                    ) : (
                      <option value="" disabled>No workers available</option>
                    )}
                  </select>
                </div>
                <Button
                  onClick={() => {
                    if (officerSelectedWorkerId && selectedOfficerIssue) {
                      onAssignWorker(selectedOfficerIssue.issueId || selectedOfficerIssue.id, officerSelectedWorkerId);
                      setOfficerSelectedWorkerId('');
                    }
                  }}
                  disabled={!officerSelectedWorkerId || isLoadingWorkerAssign}
                  style={{ width: '100%', padding: `${spacing.md} ${spacing.lg}`, fontSize: typography.fontSize.base }}
                >
                  {isLoadingWorkerAssign ? 'Assigning...' : 'Assign Worker'}
                </Button>
                {workersList && workersList.length === 0 && (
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
                    No workers available. Create a worker first.
                  </div>
                )}
              </Card>
            )}

            {/* Assigned Worker Details */}
            {selectedOfficerIssue.assignedWorker && (
              <Card isDarkMode={isDarkMode} style={{ marginBottom: spacing.lg }}>
                <h3 style={{ fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.semibold, color: isDarkMode ? colors.neutral[100] : colors.neutral[900], marginBottom: spacing.lg }}>
                  Assigned Worker
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: spacing.md }}>
                  <div>
                    <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                      Name
                    </div>
                    <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                      {selectedOfficerIssue.workerName || 'Not specified'}
                    </div>
                  </div>
                  {selectedOfficerIssue.workerEmail && (
                    <div>
                      <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                        Email
                      </div>
                      <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                        {selectedOfficerIssue.workerEmail}
                      </div>
                    </div>
                  )}
                  {selectedOfficerIssue.workerPhone && (
                    <div>
                      <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], marginBottom: spacing.xs }}>
                        Phone
                      </div>
                      <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                        {selectedOfficerIssue.workerPhone}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Citizen Images */}
            {selectedOfficerIssue?.citizenImages && selectedOfficerIssue.citizenImages !== null && selectedOfficerIssue.citizenImages.trim() !== '' && (
              <Card isDarkMode={isDarkMode} style={{ marginBottom: spacing.lg }}>
                <h3 style={{ fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.semibold, color: isDarkMode ? colors.neutral[100] : colors.neutral[900], marginBottom: spacing.lg }}>
                  Issue Images
                </h3>
                <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
                  {selectedOfficerIssue.citizenImages.split(',').map((img, idx) => {
                    const imgUrl = img.trim().startsWith('http') ? img.trim() : `${API_BASE_URL}${img.trim()}`;
                    console.log('Officer Dashboard - Image URL:', imgUrl);
                    return (
                      img && (
                        <img
                          key={idx}
                          src={imgUrl}
                          alt="Citizen upload"
                          style={{
                            width: '150px',
                            height: '150px',
                            objectFit: 'cover',
                            borderRadius: borderRadius.md,
                            cursor: 'pointer',
                            transition: 'transform 0.3s ease',
                          }}
                          onClick={() => window.open(imgUrl, '_blank')}
                          onError={(e) => {
                            console.error('Officer Dashboard - Image failed to load:', imgUrl);
                            e.target.style.display = 'none';
                          }}
                          onLoad={() => {
                            console.log('Officer Dashboard - Image loaded successfully:', imgUrl);
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.transform = 'scale(1.05)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = 'scale(1)';
                          }}
                        />
                      )
                    );
                  })}
                </div>
              </Card>
            )}

            {/* Also check for 'images' field as fallback */}
            {(!selectedOfficerIssue?.citizenImages || selectedOfficerIssue.citizenImages === null || selectedOfficerIssue.citizenImages.trim() === '') && selectedOfficerIssue?.images && selectedOfficerIssue.images.trim() !== '' && (
              <Card isDarkMode={isDarkMode} style={{ marginBottom: spacing.lg }}>
                <h3 style={{ fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.semibold, color: isDarkMode ? colors.neutral[100] : colors.neutral[900], marginBottom: spacing.lg }}>
                  Issue Images
                </h3>
                <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
                  {selectedOfficerIssue.images.split(',').map((img, idx) => {
                    const imgUrl = img.trim().startsWith('http') ? img.trim() : `${API_BASE_URL}${img.trim()}`;
                    console.log('Officer Dashboard - Fallback Image URL:', imgUrl);
                    return (
                      img && (
                        <img
                          key={idx}
                          src={imgUrl}
                          alt="Citizen upload"
                          style={{
                            width: '150px',
                            height: '150px',
                            objectFit: 'cover',
                            borderRadius: borderRadius.md,
                            cursor: 'pointer',
                            transition: 'transform 0.3s ease',
                          }}
                          onClick={() => window.open(imgUrl, '_blank')}
                          onError={(e) => {
                            console.error('Officer Dashboard - Fallback Image failed to load:', imgUrl);
                            e.target.style.display = 'none';
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.transform = 'scale(1.05)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = 'scale(1)';
                          }}
                        />
                      )
                    );
                  })}
                </div>
              </Card>
            )}

            {/* Completion Images */}
            {selectedOfficerIssue?.completionImages && selectedOfficerIssue.completionImages.trim() !== '' && (
              <Card isDarkMode={isDarkMode} style={{ marginBottom: spacing.lg }}>
                <h3 style={{ fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.semibold, color: isDarkMode ? colors.neutral[100] : colors.neutral[900], marginBottom: spacing.lg }}>
                  Completion Images
                </h3>
                <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
                  {selectedOfficerIssue.completionImages.split(',').map((img, idx) => {
                    const imgUrl = img.trim().startsWith('http') ? img.trim() : `${API_BASE_URL}${img.trim()}`;
                    return (
                      img && (
                        <img
                          key={idx}
                          src={imgUrl}
                          alt="Completion upload"
                          style={{
                            width: '150px',
                            height: '150px',
                            objectFit: 'cover',
                            borderRadius: borderRadius.md,
                            cursor: 'pointer',
                            transition: 'transform 0.3s ease',
                          }}
                          onClick={() => window.open(imgUrl, '_blank')}
                          onMouseEnter={(e) => {
                            e.target.style.transform = 'scale(1.05)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = 'scale(1)';
                          }}
                        />
                      )
                    );
                  })}
                </div>
              </Card>
            )}

            {/* Completion Comment */}
            {selectedOfficerIssue.completionComment && (
              <Card isDarkMode={isDarkMode} style={{ marginBottom: spacing.lg }}>
                <h3 style={{ fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.semibold, color: isDarkMode ? colors.neutral[100] : colors.neutral[900], marginBottom: spacing.lg }}>
                  Completion Report
                </h3>
                <div style={{ fontSize: typography.fontSize.base, color: isDarkMode ? colors.neutral[300] : colors.neutral[700], lineHeight: 1.6 }}>
                  {selectedOfficerIssue.completionComment}
                </div>
              </Card>
            )}

            {/* Citizen Rating */}
            {selectedOfficerIssue.citizenRating && (
              <Card isDarkMode={isDarkMode} style={{ marginBottom: spacing.lg }}>
                <h3 style={{ fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.semibold, color: isDarkMode ? colors.neutral[100] : colors.neutral[900], marginBottom: spacing.lg }}>
                  Citizen Rating
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={20}
                      fill={star <= selectedOfficerIssue.citizenRating ? colors.warning[500] : 'none'}
                      color={star <= selectedOfficerIssue.citizenRating ? colors.warning[500] : isDarkMode ? colors.neutral[600] : colors.neutral[300]}
                    />
                  ))}
                  <span style={{ fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                    {selectedOfficerIssue.citizenRating}/5
                  </span>
                </div>
                {selectedOfficerIssue.citizenRatingComment && (
                  <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? colors.neutral[400] : colors.neutral[600], fontStyle: 'italic' }}>
                    "{selectedOfficerIssue.citizenRatingComment}"
                  </div>
                )}
              </Card>
            )}

            {/* Issue Timeline */}
            {issueTimeline && issueTimeline.length > 0 && (
              <Card isDarkMode={isDarkMode}>
                <h3 style={{ fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.semibold, color: isDarkMode ? colors.neutral[100] : colors.neutral[900], marginBottom: spacing.lg }}>
                  Issue Timeline
                </h3>
                <Timeline events={issueTimeline} />
              </Card>
            )}
          </Card>
        </div>
      ) : (
        <>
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
                Delegate Worker Tasks
              </h1>
              <p
                style={{
                  fontSize: typography.fontSize.lg,
                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                }}
              >
                Review issues and assign workers to execute tasks
              </p>
            </div>

            {/* Filter Dropdown */}
            <select
              value={officerWorkerFilter}
              onChange={(e) => setOfficerWorkerFilter(e.target.value)}
              style={{
                padding: '10px 16px',
                border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
                borderRadius: borderRadius.md,
                fontFamily: typography.fontFamily,
                fontSize: typography.fontSize.base,
                backgroundColor: isDarkMode ? colors.neutral[800] : 'white',
                color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
              }}
            >
              <option value="ALL">All Status</option>
              <option value="UNASSIGNED">Unassigned</option>
              <option value="ASSIGNED">Assigned</option>
            </select>
          </div>

          {/* Search */}
          <Card style={{ marginBottom: spacing.lg }}>
            <input
              type="text"
              placeholder="Search issues..."
              value={officerSearchTerm}
              onChange={(e) => setOfficerSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
                borderRadius: borderRadius.md,
                fontFamily: typography.fontFamily,
                fontSize: typography.fontSize.base,
                backgroundColor: isDarkMode ? colors.neutral[800] : 'white',
                color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
              }}
            />
          </Card>

          {isLoadingOfficerIssues ? (
            <Card isDarkMode={isDarkMode}>
              <div style={{ textAlign: 'center', padding: spacing['3xl'] }}>
                <div style={{ color: isDarkMode ? colors.neutral[500] : colors.neutral[500] }}>Loading issues...</div>
              </div>
            </Card>
          ) : filteredOfficerIssues.length === 0 ? (
            <EmptyState
              icon="inbox"
              title="No issues found"
              description={officerSearchTerm || officerWorkerFilter !== 'ALL' 
                ? 'No issues match your search criteria.' 
                : 'You have not been assigned any issues yet.'}
            />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: spacing.lg }}>
              {filteredOfficerIssues.map((issue) => (
                <Card
                  key={issue.issueId}
                  isDarkMode={isDarkMode}
                  style={{
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                  }}
                  onClick={() => {
                    setSelectedOfficerIssue(issue);
                    setShowIssueDetail(true);
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = shadows.lg;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = shadows.md;
                  }}
                >
                  <div style={{ marginBottom: spacing.md }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.sm }}>
                      <h3
                        style={{
                          fontSize: typography.fontSize.lg,
                          fontWeight: typography.fontWeight.semibold,
                          color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                          flex: 1,
                          marginRight: spacing.sm,
                        }}
                      >
                        {issue.title}
                      </h3>
                      <StatusBadge status={issue.status} />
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

                  <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap', marginBottom: spacing.md }}>
                    <span
                      style={{
                        fontSize: typography.fontSize.xs,
                        padding: '4px 8px',
                        backgroundColor: isDarkMode ? colors.neutral[700] : colors.neutral[100],
                        borderRadius: borderRadius.sm,
                        color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                      }}
                    >
                      {issue.category}
                    </span>
                    <PriorityBadge priority={issue.priority} />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: typography.fontSize.xs, color: isDarkMode ? colors.neutral[400] : colors.neutral[600] }}>
                    <div>{formatDate?.(issue.createdAt) || new Date(issue.createdAt).toLocaleDateString()}</div>
                    <div>{issue.location}</div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </motion.div>
  );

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
            {(user?.fullName || user?.name || user?.email || 'O').charAt(0).toUpperCase()}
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
              {user?.fullName || user?.name || user?.email || 'Officer User'}
            </h1>
            <div
              style={{
                fontSize: typography.fontSize.base,
                color: isDarkMode ? '#94a3b8' : colors.neutral[600]
              }}
            >
              {user?.role || 'OFFICER'}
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
                {user?.role || 'OFFICER'}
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
                Delegate Tasks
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
              top: 'calc(0.75rem + 50px)',
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
              zIndex: 999,
              padding: '2rem',
              display: 'flex',
              flexDirection: 'column',
              gap: spacing.lg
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
                textAlign: 'left',
                fontSize: '1.125rem',
                color: isDarkMode ? '#f1f5f9' : '#1e293b',
                borderBottom: `1px solid ${isDarkMode ? '#1e293b' : '#e2e8f0'}`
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
                textAlign: 'left',
                fontSize: '1.125rem',
                color: isDarkMode ? '#f1f5f9' : '#1e293b',
                borderBottom: `1px solid ${isDarkMode ? '#1e293b' : '#e2e8f0'}`
              }}
            >
              Delegate Tasks
            </button>
            <button
              onClick={() => {
                setActiveTab('profile');
                setIsMobileMenuOpen(false);
              }}
              style={{
                padding: '1rem',
                background: 'none',
                border: 'none',
                textAlign: 'left',
                fontSize: '1.125rem',
                color: isDarkMode ? '#f1f5f9' : '#1e293b',
                borderBottom: `1px solid ${isDarkMode ? '#1e293b' : '#e2e8f0'}`
              }}
            >
              Profile
            </button>
            <button
              onClick={() => {
                onLogout();
                setIsMobileMenuOpen(false);
              }}
              style={{
                padding: '1rem',
                background: 'none',
                border: 'none',
                textAlign: 'left',
                fontSize: '1.125rem',
                color: '#dc2626',
              }}
            >
              Logout
            </button>
          </div>
        )}
      </div>

      {/* Main Content */}
      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: spacing.xl }}>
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

export default OfficerDashboard;
