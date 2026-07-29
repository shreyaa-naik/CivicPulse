import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Home, Users, UserCheck, UserPlus, LogOut, MapPin, Calendar, 
  Clock, TrendingUp, CheckCircle, AlertCircle, 
  ArrowRight, Search, Filter, Shield, FileText, Briefcase, Menu, X,
  Star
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
}) => {
  const { isMobile } = useResponsive();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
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
      const response = await fetch('http://localhost:8081/api/users/worker', {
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
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: spacing.xl }}>
        {/* Issues List */}
        <div>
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
                  value={officerSearchTerm}
                  onChange={(e) => setOfficerSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 16px',
                    border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
                    borderRadius: borderRadius.md,
                    fontFamily: typography.fontFamily,
                    fontSize: typography.fontSize.base,
                  }}
                />
              </div>
              <select
                value={officerWorkerFilter}
                onChange={(e) => setOfficerWorkerFilter(e.target.value)}
                style={{
                  padding: '10px 16px',
                  border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
                  borderRadius: borderRadius.md,
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.base,
                }}
              >
                <option value="ALL">All Status</option>
                <option value="UNASSIGNED">Unassigned</option>
                <option value="ASSIGNED">Assigned</option>
              </select>
            </div>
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
            <Table
              columns={issueColumns}
              data={filteredOfficerIssues}
              onRowClick={(issue) => setSelectedOfficerIssue(issue)}
              pagination
              pageSize={10}
            />
          )}
        </div>

        {/* Issue Details Panel */}
        {selectedOfficerIssue && (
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
                {selectedOfficerIssue.title}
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
                {selectedOfficerIssue.description}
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
                {selectedOfficerIssue.location}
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
                  District
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                  }}
                >
                  {selectedOfficerIssue.district || 'N/A'}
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
                  {selectedOfficerIssue.area || 'N/A'}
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
                  Category
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                  }}
                >
                  {selectedOfficerIssue.category || 'N/A'}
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
                  Priority
                </div>
                <PriorityBadge priority={selectedOfficerIssue.priority} />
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
                <StatusBadge status={selectedOfficerIssue.status} />
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginBottom: spacing.xs,
                  }}
                >
                  SLA Status
                </div>
                {getSLABadge(selectedOfficerIssue.slaStatus)}
              </div>
            </div>

            {selectedOfficerIssue.deadline && (
              <div style={{ marginBottom: spacing.lg }}>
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
                  {formatDate(selectedOfficerIssue.deadline)}
                </div>
                {getRemainingTime(selectedOfficerIssue.deadline) && (
                  <div
                    style={{
                      fontSize: typography.fontSize.xs,
                      color: isDarkMode ? colors.neutral[500] : colors.neutral[500],
                      marginTop: spacing.xs,
                    }}
                  >
                    {getRemainingTime(selectedOfficerIssue.deadline)}
                  </div>
                )}
              </div>
            )}

            {/* Citizen Details */}
            {selectedOfficerIssue.reportedByName && (
              <div style={{ marginBottom: spacing.lg, padding: spacing.md, backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50], borderRadius: borderRadius.md }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.medium,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                    marginBottom: spacing.sm,
                  }}
                >
                  Reported by Citizen
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.semibold,
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                    marginBottom: spacing.xs,
                  }}
                >
                  {selectedOfficerIssue.reportedByName}
                </div>
                {selectedOfficerIssue.reportedByEmail && (
                  <div
                    style={{
                      fontSize: typography.fontSize.xs,
                      color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                      marginBottom: spacing.xs,
                    }}
                  >
                    {selectedOfficerIssue.reportedByEmail}
                  </div>
                )}
                {selectedOfficerIssue.reportedByPhone && (
                  <div
                    style={{
                      fontSize: typography.fontSize.xs,
                      color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    }}
                  >
                    {selectedOfficerIssue.reportedByPhone}
                  </div>
                )}
              </div>
            )}

            {/* Authority Details */}
            {selectedOfficerIssue.authorityName && (
              <div style={{ marginBottom: spacing.lg, padding: spacing.md, backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50], borderRadius: borderRadius.md }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.medium,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                    marginBottom: spacing.sm,
                  }}
                >
                  Assigned by Authority
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.semibold,
                    color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                    marginBottom: spacing.xs,
                  }}
                >
                  {selectedOfficerIssue.authorityName}
                </div>
                {selectedOfficerIssue.authorityEmail && (
                  <div
                    style={{
                      fontSize: typography.fontSize.xs,
                      color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                      marginBottom: spacing.xs,
                    }}
                  >
                    {selectedOfficerIssue.authorityEmail}
                  </div>
                )}
                {selectedOfficerIssue.authorityPhone && (
                  <div
                    style={{
                      fontSize: typography.fontSize.xs,
                      color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    }}
                  >
                    {selectedOfficerIssue.authorityPhone}
                  </div>
                )}
              </div>
            )}

            {/* Citizen Images */}
            {selectedOfficerIssue.citizenImages && (
              <div style={{ marginBottom: spacing.lg }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                    marginBottom: spacing.sm,
                  }}
                >
                  Citizen Images
                </div>
                <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
                  {selectedOfficerIssue.citizenImages.split(',').map((img, idx) => {
                    const imgUrl = img.trim().startsWith('http') ? img.trim() : `http://localhost:8081${img.trim()}`;
                    return (
                      img && (
                        <img
                          key={idx}
                          src={imgUrl}
                          alt="Citizen upload"
                          style={{
                            width: '100px',
                            height: '100px',
                            objectFit: 'cover',
                            borderRadius: borderRadius.sm,
                            border: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}`
                          }}
                        />
                      )
                    );
                  })}
                </div>
              </div>
            )}

            {(() => {
              console.log('Assign Worker Section Debug:');
              console.log('  - assignedOfficer:', selectedOfficerIssue.assignedOfficer);
              console.log('  - user.userId:', user?.userId);
              console.log('  - assignedWorker:', selectedOfficerIssue.assignedWorker);
              console.log('  - Match:', String(selectedOfficerIssue.assignedOfficer) === String(user?.userId));
              console.log('  - Should show:', selectedOfficerIssue.assignedOfficer && String(selectedOfficerIssue.assignedOfficer) === String(user?.userId) && !selectedOfficerIssue.assignedWorker);
              return selectedOfficerIssue.assignedOfficer && String(selectedOfficerIssue.assignedOfficer) === String(user?.userId) && !selectedOfficerIssue.assignedWorker;
            })() && (
              <div style={{ marginBottom: spacing.xl, paddingBottom: spacing.xl, borderBottom: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}` }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.medium,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                    marginBottom: spacing.sm,
                  }}
                >
                  Assign Worker
                </div>
                <div style={{ marginBottom: spacing.md }}>
                  <div
                    style={{
                      fontSize: typography.fontSize.sm,
                      color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                      marginBottom: spacing.xs,
                    }}
                  >
                    Select a Worker
                  </div>
                  {filteredWorkers.length === 0 ? (
                    <div style={{ fontSize: typography.fontSize.sm, color: colors.danger[600], padding: spacing.md }}>
                      No workers available in this district. Please ensure workers are registered in the system.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.sm }}>
                      {filteredWorkers.map((worker) => {
                        const recommendation = getWorkerRecommendation(worker);
                        return (
                          <div
                            key={worker.id}
                            onClick={() => setOfficerSelectedWorkerId(worker.id)}
                            style={{
                              padding: spacing.md,
                              border: `2px solid ${officerSelectedWorkerId === worker.id ? colors.primary[600] : isDarkMode ? colors.neutral[700] : colors.neutral[200]}`,
                              borderRadius: borderRadius.md,
                              backgroundColor: officerSelectedWorkerId === worker.id ? (isDarkMode ? colors.neutral[800] : colors.primary[50]) : (isDarkMode ? colors.neutral[800] : 'white'),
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
                              {worker.fullName}
                            </div>
                            {worker.email && (
                              <div
                                style={{
                                  fontSize: typography.fontSize.xs,
                                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                                  marginBottom: spacing.xs,
                                }}
                              >
                                {worker.email}
                              </div>
                            )}
                            {worker.phone && (
                              <div
                                style={{
                                  fontSize: typography.fontSize.xs,
                                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                                  marginBottom: spacing.xs,
                                }}
                              >
                                {worker.phone}
                              </div>
                            )}
                            {(worker.district || worker.area) && (
                              <div
                                style={{
                                  display: 'flex',
                                  gap: spacing.md,
                                  fontSize: typography.fontSize.xs,
                                  color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                                  marginBottom: spacing.xs,
                                }}
                              >
                                {worker.district && <span>📍 {worker.district}</span>}
                                {worker.area && <span>📍 {worker.area}</span>}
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
                              <span>Status: {worker.status || 'Unknown'}</span>
                              <span>Active Tasks: {worker.activeTaskCount || 0}</span>
                              <span>Rating: {worker.averageRating ? worker.averageRating.toFixed(1) : 'N/A'}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                <Button
                  fullWidth
                  onClick={() => onAssignWorker?.(selectedOfficerIssue.issueId, officerSelectedWorkerId)}
                  disabled={isLoadingWorkerAssign || !officerSelectedWorkerId}
                >
                  {isLoadingWorkerAssign ? 'Assigning...' : 'Assign Worker'}
                </Button>
              </div>
            )}

            {selectedOfficerIssue.assignedWorker && (
              <div style={{ marginBottom: spacing.xl, paddingBottom: spacing.xl, borderBottom: `1px solid ${isDarkMode ? colors.neutral[700] : colors.neutral[200]}` }}>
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
                    padding: spacing.md,
                    backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50],
                    borderRadius: borderRadius.md,
                  }}
                >
                  <div
                    style={{
                      fontSize: typography.fontSize.base,
                      fontWeight: typography.fontWeight.medium,
                      color: isDarkMode ? colors.neutral[100] : colors.neutral[900],
                      marginBottom: spacing.xs,
                    }}
                  >
                    {selectedOfficerIssue.workerName || workersList.find(w => w.id === selectedOfficerIssue.assignedWorker)?.fullName || 'Unknown Worker'}
                  </div>
                  {selectedOfficerIssue.workerEmail && (
                    <div
                      style={{
                        fontSize: typography.fontSize.sm,
                        color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                        marginBottom: spacing.xs,
                      }}
                    >
                      {selectedOfficerIssue.workerEmail}
                    </div>
                  )}
                  {selectedOfficerIssue.workerPhone && (
                    <div
                      style={{
                        fontSize: typography.fontSize.sm,
                        color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                        marginBottom: spacing.xs,
                      }}
                    >
                      {selectedOfficerIssue.workerPhone}
                    </div>
                  )}
                  {(selectedOfficerIssue.workerDistrict || selectedOfficerIssue.workerArea) && (
                    <div
                      style={{
                        display: 'flex',
                        gap: spacing.md,
                        fontSize: typography.fontSize.xs,
                        color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                        marginTop: spacing.sm,
                      }}
                    >
                      {selectedOfficerIssue.workerDistrict && <span>📍 {selectedOfficerIssue.workerDistrict}</span>}
                      {selectedOfficerIssue.workerArea && <span>📍 {selectedOfficerIssue.workerArea}</span>}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div style={{ fontSize: typography.fontSize.xs, color: isDarkMode ? colors.neutral[500] : colors.neutral[500] }}>
              <div>Reported: {formatDate(selectedOfficerIssue.createdAt)}</div>
              <div>Deadline: {selectedOfficerIssue.deadline ? formatDate(selectedOfficerIssue.deadline) : 'Not set'}</div>
              {selectedOfficerIssue.deadline && selectedOfficerIssue.slaStatus !== 'COMPLETED' && (
                <div style={{ marginTop: spacing.xs }}>
                  {getSLABadge(selectedOfficerIssue.slaStatus)}
                  <span style={{ marginLeft: spacing.sm }}>
                    {getRemainingTime(selectedOfficerIssue.deadline, selectedOfficerIssue.slaStatus)}
                  </span>
                </div>
              )}
            </div>

            {selectedOfficerIssue.completionImages && (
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
                  {selectedOfficerIssue.completionImages.split(',').map((img, idx) => {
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

            {selectedOfficerIssue.completionComment && (
              <div style={{ marginBottom: spacing.lg, padding: spacing.md, backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50], borderRadius: borderRadius.md }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.medium,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                    marginBottom: spacing.sm,
                  }}
                >
                  Completion Report
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                    lineHeight: 1.5,
                  }}
                >
                  {selectedOfficerIssue.completionComment}
                </div>
              </div>
            )}

            {/* Citizen Rating */}
            {selectedOfficerIssue.citizenRating && (
              <div style={{ marginBottom: spacing.lg, padding: spacing.md, backgroundColor: isDarkMode ? colors.neutral[800] : colors.neutral[50], borderRadius: borderRadius.md }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.medium,
                    color: isDarkMode ? colors.neutral[300] : colors.neutral[700],
                    marginBottom: spacing.sm,
                  }}
                >
                  Citizen Rating
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={20}
                      fill={star <= selectedOfficerIssue.citizenRating ? colors.warning[500] : 'none'}
                      color={star <= selectedOfficerIssue.citizenRating ? colors.warning[500] : isDarkMode ? colors.neutral[600] : colors.neutral[300]}
                    />
                  ))}
                  <span style={{ fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold, color: isDarkMode ? colors.neutral[100] : colors.neutral[900] }}>
                    {selectedOfficerIssue.citizenRating}/5
                  </span>
                </div>
                {selectedOfficerIssue.citizenRatingComment && (
                  <div
                    style={{
                      fontSize: typography.fontSize.sm,
                      color: isDarkMode ? colors.neutral[400] : colors.neutral[600],
                      fontStyle: 'italic',
                    }}
                  >
                    "{selectedOfficerIssue.citizenRatingComment}"
                  </div>
                )}
              </div>
            )}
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
              Officer Portal
            </div>
          </div>
        </div>

        <nav style={{ flex: 1 }}>
          <button
            onClick={() => {
              setActiveTab('overview');
              setSelectedOfficerIssue(null);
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
            Panel Overview
          </button>
          <button
            onClick={() => {
              setActiveTab('assign');
              setSelectedOfficerIssue(null);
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
            <Briefcase size={20} />
            Delegate Tasks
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

export default OfficerDashboard;
