import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Home, FileText, Plus, Bell, User, LogOut, 
  MapPin, Calendar, Clock, TrendingUp, CheckCircle,
  AlertCircle, Star, ArrowRight, Search, Filter, Menu, X,
  Sun, Moon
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
import { API_BASE_URL } from '../../config/api';

const CitizenDashboard = ({
  user,
  setUser,
  activeTab,
  setActiveTab,
  issuesList,
  isLoading,
  onReportIssue,
  onLogout,
  onGoHome,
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
  const [showNotifications, setShowNotifications] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    category: '',
    priority: '',
    location: '',
    district: '',
    area: '',
    citizenImages: '',
  });

  const filteredIssues = issuesList.filter((issue) => {
    const matchesSearch =
      (issue.title && issue.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (issue.description && issue.description.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = filterStatus === 'ALL' || issue.status === filterStatus;
    const matchesPriority = filterPriority === 'ALL' || issue.priority === filterPriority;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Debug logging for selected issue
  useEffect(() => {
    if (selectedIssue) {
      console.log('Citizen Dashboard - Selected Issue Object:', selectedIssue);
      console.log('Citizen Dashboard - Issue keys:', Object.keys(selectedIssue));
      console.log('Citizen Dashboard - citizenImages:', selectedIssue.citizenImages);
      console.log('Citizen Dashboard - images:', selectedIssue.images);
      console.log('Citizen Dashboard - completionImages:', selectedIssue.completionImages);
    }
  }, [selectedIssue]);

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

  const handleEditClick = () => {
    if (selectedIssue) {
      console.log('Citizen Dashboard - Opening edit for issue:', selectedIssue);
      console.log('Citizen Dashboard - Current citizenImages:', selectedIssue.citizenImages);
      setEditForm({
        title: selectedIssue.title || '',
        description: selectedIssue.description || '',
        category: selectedIssue.category || '',
        priority: selectedIssue.priority || '',
        location: selectedIssue.location || '',
        district: selectedIssue.district || '',
        area: selectedIssue.area || '',
        citizenImages: selectedIssue.citizenImages || '',
      });
      setIsEditing(true);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    let updatedData = { ...editForm };
    console.log('Citizen Dashboard - Edit form data:', editForm);
    console.log('Citizen Dashboard - Selected issue:', selectedIssue);
    console.log('Citizen Dashboard - Existing citizenImages:', selectedIssue?.citizenImages);
    
    // Handle image upload if new images were selected
    if (editForm.newImages && editForm.newImages.length > 0) {
      try {
        console.log('Citizen Dashboard - Uploading new images:', editForm.newImages);
        const uploadFiles = async (files) => {
          const urls = [];
          for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const formData = new FormData();
            formData.append('file', file);
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/uploads`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`
              },
              body: formData
            });
            if (response.ok) {
              const data = await response.json();
              urls.push(data.url);
            } else {
              throw new Error('Image upload failed');
            }
          }
          return urls.join(',');
        };
        const imageUrls = await uploadFiles(editForm.newImages);
        updatedData.citizenImages = imageUrls;
        console.log('Citizen Dashboard - Updated citizenImages:', imageUrls);
      } catch (err) {
        console.error('Citizen Dashboard - Image upload failed:', err);
        // Keep existing images if upload fails
        updatedData.citizenImages = selectedIssue?.citizenImages || '';
      }
    } else {
      // Preserve existing images if no new images uploaded
      updatedData.citizenImages = selectedIssue?.citizenImages || '';
      console.log('Citizen Dashboard - Preserving existing citizenImages:', updatedData.citizenImages);
    }
    
    // Remove newImages from the data being sent
    delete updatedData.newImages;
    
    console.log('Citizen Dashboard - Final data to send:', updatedData);
    onEditIssue?.(updatedData);
    setIsEditing(false);
  };

  const handleEditCancel = () => {
    setIsEditing(false);
    setEditForm({
      title: '',
      description: '',
      category: '',
      priority: '',
      location: '',
      district: '',
      area: '',
      citizenImages: '',
    });
  };

  const renderEditForm = () => (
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
            background: 'linear-gradient(135deg, #22c55e 0%, #3b82f6 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: spacing.sm,
          }}
        >
          Edit Issue
        </h1>
        <p
          style={{
            fontSize: typography.fontSize.lg,
            color: colors.neutral[600],
          }}
        >
          Update the details of your reported issue
        </p>
      </div>

      <div
        style={{
          padding: spacing.xl,
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(20px)',
          borderRadius: '1.5rem',
          border: '1px solid rgba(34, 197, 94, 0.2)',
          boxShadow: '0 8px 32px rgba(34, 197, 94, 0.1)',
        }}
      >
        <form onSubmit={handleEditSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: spacing.lg, marginBottom: spacing.lg }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.semibold,
                  color: '#1e293b',
                  marginBottom: spacing.xs,
                }}
              >
                Issue Title *
              </label>
              <input
                type="text"
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  borderRadius: '0.75rem',
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.base,
                  background: 'rgba(255, 255, 255, 0.9)',
                  transition: 'all 0.2s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#22c55e';
                  e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.semibold,
                  color: '#1e293b',
                  marginBottom: spacing.xs,
                }}
              >
                Category *
              </label>
              <select
                value={editForm.category}
                onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  borderRadius: '0.75rem',
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.base,
                  background: 'rgba(255, 255, 255, 0.9)',
                  transition: 'all 0.2s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#22c55e';
                  e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                  e.target.style.boxShadow = 'none';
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
                fontWeight: typography.fontWeight.semibold,
                color: '#1e293b',
                marginBottom: spacing.xs,
              }}
            >
              Detailed Description *
            </label>
            <textarea
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              required
              rows={4}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                borderRadius: '0.75rem',
                fontFamily: typography.fontFamily,
                fontSize: typography.fontSize.base,
                resize: 'vertical',
                background: 'rgba(255, 255, 255, 0.9)',
                transition: 'all 0.2s ease'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#22c55e';
                e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: spacing.lg, marginBottom: spacing.lg }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.semibold,
                  color: '#1e293b',
                  marginBottom: spacing.xs,
                }}
              >
                Location Address *
              </label>
              <input
                type="text"
                value={editForm.location}
                onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  borderRadius: '0.75rem',
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.base,
                  background: 'rgba(255, 255, 255, 0.9)',
                  transition: 'all 0.2s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#22c55e';
                  e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.semibold,
                  color: '#1e293b',
                  marginBottom: spacing.xs,
                }}
              >
                District *
              </label>
              <input
                type="text"
                value={editForm.district}
                onChange={(e) => setEditForm({ ...editForm, district: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  borderRadius: '0.75rem',
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.base,
                  background: 'rgba(255, 255, 255, 0.9)',
                  transition: 'all 0.2s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#22c55e';
                  e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.semibold,
                  color: '#1e293b',
                  marginBottom: spacing.xs,
                }}
              >
                Area
              </label>
              <input
                type="text"
                value={editForm.area}
                onChange={(e) => setEditForm({ ...editForm, area: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  borderRadius: '0.75rem',
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.base,
                  background: 'rgba(255, 255, 255, 0.9)',
                  transition: 'all 0.2s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#22c55e';
                  e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: spacing.lg }}>
            <label
              style={{
                display: 'block',
                fontSize: typography.fontSize.sm,
                fontWeight: typography.fontWeight.semibold,
                color: '#1e293b',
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
              onChange={(e) => {
                const files = Array.from(e.target.files);
                console.log('Citizen Dashboard - Files selected:', files);
                console.log('Citizen Dashboard - Number of files:', files.length);
                setEditForm({ ...editForm, newImages: files });
              }}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                borderRadius: '0.75rem',
                fontFamily: typography.fontFamily,
                fontSize: typography.fontSize.base,
                background: 'rgba(255, 255, 255, 0.9)',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: spacing.lg, marginBottom: spacing.lg }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.semibold,
                  color: '#1e293b',
                  marginBottom: spacing.xs,
                }}
              >
                Priority *
              </label>
              <select
                value={editForm.priority}
                onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  borderRadius: '0.75rem',
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.base,
                  background: 'rgba(255, 255, 255, 0.9)',
                  transition: 'all 0.2s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#22c55e';
                  e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: spacing.md, marginTop: spacing.xl }}>
            <button
              type="submit"
              style={{
                padding: `${spacing.md} ${spacing.xl}`,
                background: 'linear-gradient(135deg, #22c55e, #3b82f6)',
                color: 'white',
                border: 'none',
                borderRadius: '0.75rem',
                fontSize: typography.fontSize.base,
                fontWeight: typography.fontWeight.semibold,
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 20px rgba(34, 197, 94, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 15px rgba(34, 197, 94, 0.3)';
              }}
            >
              Save Changes
            </button>
            <button
              type="button"
              onClick={handleEditCancel}
              style={{
                padding: `${spacing.md} ${spacing.xl}`,
                background: 'rgba(255, 255, 255, 0.9)',
                color: '#1e293b',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                borderRadius: '0.75rem',
                fontSize: typography.fontSize.base,
                fontWeight: typography.fontWeight.semibold,
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = 'rgba(34, 197, 94, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );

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
            background: 'linear-gradient(135deg, #22c55e 0%, #3b82f6 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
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
        <div
          style={{
            padding: spacing.xl,
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(20px)',
            borderRadius: '1.5rem',
            border: '1px solid rgba(34, 197, 94, 0.2)',
            boxShadow: '0 8px 32px rgba(34, 197, 94, 0.1)',
            transition: 'all 0.3s ease',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-4px)';
            e.target.style.boxShadow = '0 12px 40px rgba(34, 197, 94, 0.15)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 8px 32px rgba(34, 197, 94, 0.1)';
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: borderRadius.full,
                background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.2), rgba(59, 130, 246, 0.2))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FileText size={28} color="#22c55e" />
            </div>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize['3xl'],
                  fontWeight: typography.fontWeight.bold,
                  color: '#1e293b',
                }}
              >
                {stats.total}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: colors.neutral[600],
                  fontWeight: typography.fontWeight.medium
                }}
              >
                Total Issues
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            padding: spacing.xl,
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(20px)',
            borderRadius: '1.5rem',
            border: '1px solid rgba(245, 158, 11, 0.2)',
            boxShadow: '0 8px 32px rgba(245, 158, 11, 0.1)',
            transition: 'all 0.3s ease',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-4px)';
            e.target.style.boxShadow = '0 12px 40px rgba(245, 158, 11, 0.15)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 8px 32px rgba(245, 158, 11, 0.1)';
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: borderRadius.full,
                background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(251, 146, 60, 0.2))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Clock size={28} color="#f59e0b" />
            </div>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize['3xl'],
                  fontWeight: typography.fontWeight.bold,
                  color: '#1e293b',
                }}
              >
                {stats.pending}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: colors.neutral[600],
                  fontWeight: typography.fontWeight.medium
                }}
              >
                Pending
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            padding: spacing.xl,
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(20px)',
            borderRadius: '1.5rem',
            border: '1px solid rgba(59, 130, 246, 0.2)',
            boxShadow: '0 8px 32px rgba(59, 130, 246, 0.1)',
            transition: 'all 0.3s ease',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-4px)';
            e.target.style.boxShadow = '0 12px 40px rgba(59, 130, 246, 0.15)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 8px 32px rgba(59, 130, 246, 0.1)';
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: borderRadius.full,
                background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(139, 92, 246, 0.2))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <TrendingUp size={28} color="#3b82f6" />
            </div>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize['3xl'],
                  fontWeight: typography.fontWeight.bold,
                  color: '#1e293b',
                }}
              >
                {stats.inProgress}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: colors.neutral[600],
                  fontWeight: typography.fontWeight.medium
                }}
              >
                In Progress
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            padding: spacing.xl,
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(20px)',
            borderRadius: '1.5rem',
            border: '1px solid rgba(34, 197, 94, 0.2)',
            boxShadow: '0 8px 32px rgba(34, 197, 94, 0.1)',
            transition: 'all 0.3s ease',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-4px)';
            e.target.style.boxShadow = '0 12px 40px rgba(34, 197, 94, 0.15)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 8px 32px rgba(34, 197, 94, 0.1)';
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: borderRadius.full,
                background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.2), rgba(16, 185, 129, 0.2))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircle size={28} color="#22c55e" />
            </div>
            <div>
              <div
                style={{
                  fontSize: typography.fontSize['3xl'],
                  fontWeight: typography.fontWeight.bold,
                  color: '#1e293b',
                }}
              >
                {stats.completed}
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.sm,
                  color: colors.neutral[600],
                  fontWeight: typography.fontWeight.medium
                }}
              >
                Completed
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div
        style={{
          padding: spacing.xl,
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(20px)',
          borderRadius: '1.5rem',
          border: '1px solid rgba(34, 197, 94, 0.2)',
          boxShadow: '0 8px 32px rgba(34, 197, 94, 0.1)',
          marginBottom: spacing.xl,
        }}
      >
        <h3
          style={{
            fontSize: typography.fontSize.xl,
            fontWeight: typography.fontWeight.bold,
            color: '#1e293b',
            marginBottom: spacing.lg,
          }}
        >
          Quick Actions
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: spacing.md }}>
          <button
            onClick={() => setActiveTab('report')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: spacing.md,
              padding: spacing.lg,
              background: 'linear-gradient(135deg, #22c55e, #3b82f6)',
              color: 'white',
              border: 'none',
              borderRadius: '1rem',
              fontSize: typography.fontSize.base,
              fontWeight: typography.fontWeight.semibold,
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 20px rgba(34, 197, 94, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 15px rgba(34, 197, 94, 0.3)';
            }}
          >
            <Plus size={20} />
            Report New Issue
          </button>
          <button
            onClick={() => setActiveTab('issues')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: spacing.md,
              padding: spacing.lg,
              background: 'rgba(255, 255, 255, 0.9)',
              color: '#1e293b',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              borderRadius: '1rem',
              fontSize: typography.fontSize.base,
              fontWeight: typography.fontWeight.semibold,
              cursor: 'pointer',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = 'rgba(34, 197, 94, 0.1)';
              e.target.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
              e.target.style.transform = 'translateY(0)';
            }}
          >
            <Search size={20} />
            Track Issue
          </button>
          <button
            onClick={() => setActiveTab('issues')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: spacing.md,
              padding: spacing.lg,
              background: 'rgba(255, 255, 255, 0.9)',
              color: '#1e293b',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              borderRadius: '1rem',
              fontSize: typography.fontSize.base,
              fontWeight: typography.fontWeight.semibold,
              cursor: 'pointer',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = 'rgba(34, 197, 94, 0.1)';
              e.target.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
              e.target.style.transform = 'translateY(0)';
            }}
          >
            <Star size={20} />
            Rate Completed Issue
          </button>
        </div>
      </div>

      {/* Recent Issues */}
      <div
        style={{
          padding: spacing.xl,
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(20px)',
          borderRadius: '1.5rem',
          border: '1px solid rgba(34, 197, 94, 0.2)',
          boxShadow: '0 8px 32px rgba(34, 197, 94, 0.1)',
        }}
      >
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
              fontSize: typography.fontSize.xl,
              fontWeight: typography.fontWeight.bold,
              color: '#1e293b',
            }}
          >
            Recent Issues
          </h3>
          <button
            onClick={() => setActiveTab('issues')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: spacing.sm,
              padding: `${spacing.sm} ${spacing.md}`,
              background: 'transparent',
              color: '#22c55e',
              border: 'none',
              borderRadius: borderRadius.md,
              fontSize: typography.fontSize.sm,
              fontWeight: typography.fontWeight.semibold,
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
          >
            View All
            <ArrowRight size={16} />
          </button>
        </div>

        {issuesList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: spacing['3xl'] }}>
            <div style={{ fontSize: '4rem', marginBottom: spacing.md }}>📭</div>
            <h4 style={{ fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.semibold, color: colors.neutral[900], marginBottom: spacing.sm }}>
              No issues reported yet
            </h4>
            <p style={{ fontSize: typography.fontSize.base, color: colors.neutral[600], marginBottom: spacing.lg }}>
              You haven't reported any civic issues. Help keep your community safe by reporting issues.
            </p>
            <button
              onClick={() => setActiveTab('report')}
              style={{
                padding: `${spacing.md} ${spacing.xl}`,
                background: 'linear-gradient(135deg, #22c55e, #3b82f6)',
                color: 'white',
                border: 'none',
                borderRadius: borderRadius.lg,
                fontSize: typography.fontSize.base,
                fontWeight: typography.fontWeight.semibold,
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)'
              }}
            >
              Report First Issue
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
            {issuesList.slice(0, 5).map((issue) => (
              <div
                key={issue.issueId}
                onClick={() => setSelectedIssueId(issue.issueId)}
                style={{
                  padding: spacing.lg,
                  background: 'rgba(255, 255, 255, 0.9)',
                  border: '1px solid rgba(34, 197, 94, 0.15)',
                  borderRadius: '1rem',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 25px rgba(34, 197, 94, 0.15)';
                  e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                  e.target.style.borderColor = 'rgba(34, 197, 94, 0.15)';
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
                      color: '#1e293b',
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
                    lineHeight: 1.5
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
              </div>
            ))}
          </div>
        )}
      </div>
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
            background: 'linear-gradient(135deg, #22c55e 0%, #3b82f6 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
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

      <div
        style={{
          padding: spacing.xl,
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(20px)',
          borderRadius: '1.5rem',
          border: '1px solid rgba(34, 197, 94, 0.2)',
          boxShadow: '0 8px 32px rgba(34, 197, 94, 0.1)',
        }}
      >
        <form onSubmit={onReportIssue}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: spacing.lg, marginBottom: spacing.lg }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.semibold,
                  color: '#1e293b',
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
                  padding: '12px 16px',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  borderRadius: '0.75rem',
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.base,
                  background: 'rgba(255, 255, 255, 0.9)',
                  transition: 'all 0.2s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#22c55e';
                  e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.semibold,
                  color: '#1e293b',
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
                  padding: '12px 16px',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  borderRadius: '0.75rem',
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.base,
                  background: 'rgba(255, 255, 255, 0.9)',
                  transition: 'all 0.2s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#22c55e';
                  e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                  e.target.style.boxShadow = 'none';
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
                fontWeight: typography.fontWeight.semibold,
                color: '#1e293b',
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
                padding: '12px 16px',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                borderRadius: '0.75rem',
                fontFamily: typography.fontFamily,
                fontSize: typography.fontSize.base,
                resize: 'vertical',
                background: 'rgba(255, 255, 255, 0.9)',
                transition: 'all 0.2s ease'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#22c55e';
                e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: spacing.lg, marginBottom: spacing.lg }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.semibold,
                  color: '#1e293b',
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
                  padding: '12px 16px',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  borderRadius: '0.75rem',
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.base,
                  background: 'rgba(255, 255, 255, 0.9)',
                  transition: 'all 0.2s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#22c55e';
                  e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.semibold,
                  color: '#1e293b',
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
                  padding: '12px 16px',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  borderRadius: '0.75rem',
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.base,
                  background: 'rgba(255, 255, 255, 0.9)',
                  transition: 'all 0.2s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#22c55e';
                  e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.semibold,
                  color: '#1e293b',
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
                  padding: '12px 16px',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  borderRadius: '0.75rem',
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.base,
                  background: 'rgba(255, 255, 255, 0.9)',
                  transition: 'all 0.2s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#22c55e';
                  e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: spacing.lg }}>
            <label
              style={{
                display: 'block',
                fontSize: typography.fontSize.sm,
                fontWeight: typography.fontWeight.semibold,
                color: '#1e293b',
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
                padding: '12px 16px',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                borderRadius: '0.75rem',
                fontFamily: typography.fontFamily,
                fontSize: typography.fontSize.base,
                background: 'rgba(255, 255, 255, 0.9)',
                transition: 'all 0.2s ease'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#22c55e';
                e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                e.target.style.boxShadow = 'none';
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
                fontWeight: typography.fontWeight.semibold,
                color: '#1e293b',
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
                padding: '12px 16px',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                borderRadius: '0.75rem',
                fontFamily: typography.fontFamily,
                fontSize: typography.fontSize.base,
                background: 'rgba(255, 255, 255, 0.9)',
                transition: 'all 0.2s ease'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#22c55e';
                e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              padding: spacing.lg,
              background: 'linear-gradient(135deg, #22c55e, #3b82f6)',
              color: 'white',
              border: 'none',
              borderRadius: '1rem',
              fontSize: typography.fontSize.base,
              fontWeight: typography.fontWeight.semibold,
              cursor: isLoading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)',
              opacity: isLoading ? 0.6 : 1
            }}
            onMouseEnter={(e) => {
              if (!isLoading) {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 20px rgba(34, 197, 94, 0.4)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading) {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 15px rgba(34, 197, 94, 0.3)';
              }
            }}
          >
            {isLoading ? 'Submitting Report...' : 'Submit Report'}
          </button>
        </form>
      </div>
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
              background: 'linear-gradient(135deg, #22c55e 0%, #3b82f6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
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
        <button
          onClick={() => setActiveTab('report')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: spacing.sm,
            padding: `${spacing.md} ${spacing.xl}`,
            background: 'linear-gradient(135deg, #22c55e, #3b82f6)',
            color: 'white',
            border: 'none',
            borderRadius: '1rem',
            fontSize: typography.fontSize.base,
            fontWeight: typography.fontWeight.semibold,
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 6px 20px rgba(34, 197, 94, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 4px 15px rgba(34, 197, 94, 0.3)';
          }}
        >
          <Plus size={18} />
          Report Issue
        </button>
      </div>

      {/* Filters */}
      <div
        style={{
          padding: spacing.lg,
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(20px)',
          borderRadius: '1.5rem',
          border: '1px solid rgba(34, 197, 94, 0.2)',
          boxShadow: '0 8px 32px rgba(34, 197, 94, 0.1)',
          marginBottom: spacing.lg,
        }}
      >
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
                padding: '12px 16px',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                borderRadius: '0.75rem',
                fontFamily: typography.fontFamily,
                fontSize: typography.fontSize.base,
                background: 'rgba(255, 255, 255, 0.9)',
                transition: 'all 0.2s ease'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#22c55e';
                e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{
              padding: '12px 16px',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              borderRadius: '0.75rem',
              fontFamily: typography.fontFamily,
              fontSize: typography.fontSize.base,
              background: 'rgba(255, 255, 255, 0.9)',
              transition: 'all 0.2s ease'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#22c55e';
              e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
              e.target.style.boxShadow = 'none';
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
              padding: '12px 16px',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              borderRadius: '0.75rem',
              fontFamily: typography.fontFamily,
              fontSize: typography.fontSize.base,
              background: 'rgba(255, 255, 255, 0.9)',
              transition: 'all 0.2s ease'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#22c55e';
              e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
              e.target.style.boxShadow = 'none';
            }}
          >
            <option value="ALL">All Priority</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div
          style={{
            padding: spacing['3xl'],
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(20px)',
            borderRadius: '1.5rem',
            border: '1px solid rgba(34, 197, 94, 0.2)',
            boxShadow: '0 8px 32px rgba(34, 197, 94, 0.1)',
            textAlign: 'center',
          }}
        >
          <div style={{ color: colors.neutral[500] }}>Loading issues...</div>
        </div>
      ) : filteredIssues.length === 0 ? (
        <div
          style={{
            padding: spacing['3xl'],
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(20px)',
            borderRadius: '1.5rem',
            border: '1px solid rgba(34, 197, 94, 0.2)',
            boxShadow: '0 8px 32px rgba(34, 197, 94, 0.1)',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '4rem', marginBottom: spacing.md }}>📭</div>
          <h4 style={{ fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.semibold, color: colors.neutral[900], marginBottom: spacing.sm }}>
            No issues found
          </h4>
          <p style={{ fontSize: typography.fontSize.base, color: colors.neutral[600], marginBottom: spacing.lg }}>
            {searchTerm || filterStatus !== 'ALL' || filterPriority !== 'ALL' 
              ? 'No issues match your search criteria.' 
              : 'You have not reported any civic issues yet.'}
          </p>
          {!searchTerm && filterStatus === 'ALL' && filterPriority === 'ALL' && (
            <button
              onClick={() => setActiveTab('report')}
              style={{
                padding: `${spacing.md} ${spacing.xl}`,
                background: 'linear-gradient(135deg, #22c55e, #3b82f6)',
                color: 'white',
                border: 'none',
                borderRadius: borderRadius.lg,
                fontSize: typography.fontSize.base,
                fontWeight: typography.fontWeight.semibold,
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)'
              }}
            >
              Report First Issue
            </button>
          )}
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: spacing.lg,
          }}
        >
          {filteredIssues.map((issue) => (
            <motion.div
              key={issue.issueId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => setSelectedIssueId(issue.issueId)}
              style={{
                padding: spacing.lg,
                background: isDarkMode ? '#1e293b' : 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(20px)',
                borderRadius: '1.5rem',
                border: isDarkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(34, 197, 94, 0.2)',
                boxShadow: '0 8px 32px rgba(34, 197, 94, 0.1)',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 12px 40px rgba(34, 197, 94, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 32px rgba(34, 197, 94, 0.1)';
              }}
            >
              <div style={{ display: 'flex', gap: spacing.md, marginBottom: spacing.md }}>
                {issue.images && issue.images.length > 0 && (
                  <img
                    src={issue.images[0]}
                    alt={issue.title}
                    style={{
                      width: '80px',
                      height: '80px',
                      objectFit: 'cover',
                      borderRadius: '1rem',
                      flexShrink: 0,
                    }}
                  />
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h4
                    style={{
                      fontSize: typography.fontSize.base,
                      fontWeight: typography.fontWeight.semibold,
                      color: isDarkMode ? '#e2e8f0' : '#1e293b',
                      marginBottom: spacing.xs,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {issue.title}
                  </h4>
                  <div style={{ display: 'flex', gap: spacing.xs, flexWrap: 'wrap' }}>
                    <StatusBadge status={issue.status} isDarkMode={isDarkMode} />
                    <PriorityBadge priority={issue.priority} isDarkMode={isDarkMode} />
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: spacing.xs,
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? '#94a3b8' : colors.neutral[600],
                  marginBottom: spacing.xs,
                }}
              >
                <MapPin size={14} />
                <span>{issue.location || 'No location'}</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: spacing.xs,
                  fontSize: typography.fontSize.sm,
                  color: isDarkMode ? '#94a3b8' : colors.neutral[600],
                  marginBottom: spacing.md,
                }}
              >
                <Calendar size={14} />
                <span>{formatDate(issue.reportedDate)}</span>
              </div>

              {issue.assignedOfficerName && (
                <div
                  style={{
                    padding: spacing.sm,
                    background: isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(34, 197, 94, 0.05)',
                    borderRadius: '0.75rem',
                    marginBottom: spacing.sm,
                  }}
                >
                  <div
                    style={{
                      fontSize: typography.fontSize.xs,
                      color: isDarkMode ? '#94a3b8' : colors.neutral[600],
                      marginBottom: spacing.xs,
                    }}
                  >
                    Assigned Officer
                  </div>
                  <div
                    style={{
                      fontSize: typography.fontSize.sm,
                      fontWeight: typography.fontWeight.semibold,
                      color: isDarkMode ? '#e2e8f0' : '#1e293b',
                    }}
                  >
                    {issue.assignedOfficerName}
                  </div>
                </div>
              )}

              {issue.assignedWorkerName && (
                <div
                  style={{
                    padding: spacing.sm,
                    background: isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(59, 130, 246, 0.05)',
                    borderRadius: '0.75rem',
                    marginBottom: spacing.sm,
                  }}
                >
                  <div
                    style={{
                      fontSize: typography.fontSize.xs,
                      color: isDarkMode ? '#94a3b8' : colors.neutral[600],
                      marginBottom: spacing.xs,
                    }}
                  >
                    Assigned Worker
                  </div>
                  <div
                    style={{
                      fontSize: typography.fontSize.sm,
                      fontWeight: typography.fontWeight.semibold,
                      color: isDarkMode ? '#e2e8f0' : '#1e293b',
                    }}
                  >
                    {issue.assignedWorkerName}
                  </div>
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: spacing.md,
                  borderTop: isDarkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(34, 197, 94, 0.2)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: spacing.xs,
                    fontSize: typography.fontSize.sm,
                    color: isDarkMode ? '#94a3b8' : colors.neutral[600],
                  }}
                >
                  <Clock size={14} />
                  <span>
                    {issue.deadline ? `Due: ${formatDate(issue.deadline)}` : 'No deadline'}
                  </span>
                </div>
                {issue.rating && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: spacing.xs,
                      color: '#fbbf24',
                    }}
                  >
                    <Star size={14} fill="#fbbf24" />
                    <span style={{ fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold }}>
                      {issue.rating.toFixed(1)}
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );

  const renderIssueDetails = () => {
    if (isEditing) {
      return renderEditForm();
    }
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
          <button
            onClick={() => setSelectedIssueId(null)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: spacing.sm,
              padding: `${spacing.sm} ${spacing.md}`,
              background: 'transparent',
              color: '#22c55e',
              border: 'none',
              borderRadius: borderRadius.md,
              fontSize: typography.fontSize.base,
              fontWeight: typography.fontWeight.semibold,
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
          >
            ← Back to List
          </button>
          <h1
            style={{
              fontSize: typography.fontSize['3xl'],
              fontWeight: typography.fontWeight.bold,
              background: 'linear-gradient(135deg, #22c55e 0%, #3b82f6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginTop: spacing.md,
            }}
          >
            {selectedIssue?.title}
          </h1>
        </div>
        {selectedIssue?.status !== 'VERIFIED' && selectedIssue?.status !== 'REJECTED' && (
          <div style={{ display: 'flex', gap: spacing.md }}>
            <button
              onClick={handleEditClick}
              style={{
                padding: `${spacing.md} ${spacing.xl}`,
                background: 'rgba(255, 255, 255, 0.9)',
                color: '#1e293b',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                borderRadius: '0.75rem',
                fontSize: typography.fontSize.base,
                fontWeight: typography.fontWeight.semibold,
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = 'rgba(34, 197, 94, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
              }}
            >
              Edit Issue
            </button>
            <button
              onClick={() => onDeleteIssue?.()}
              style={{
                padding: `${spacing.md} ${spacing.xl}`,
                background: 'rgba(220, 38, 38, 0.1)',
                color: '#dc2626',
                border: '1px solid rgba(220, 38, 38, 0.3)',
                borderRadius: '0.75rem',
                fontSize: typography.fontSize.base,
                fontWeight: typography.fontWeight.semibold,
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = 'rgba(220, 38, 38, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'rgba(220, 38, 38, 0.1)';
              }}
            >
              Delete Issue
            </button>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: spacing.xl }}>
        {/* Main Details */}
        <div>
          <div
            style={{
              padding: spacing.xl,
              background: 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(20px)',
              borderRadius: '1.5rem',
              border: '1px solid rgba(34, 197, 94, 0.2)',
              boxShadow: '0 8px 32px rgba(34, 197, 94, 0.1)',
              marginBottom: spacing.xl,
            }}
          >
            <h3
              style={{
                fontSize: typography.fontSize.xl,
                fontWeight: typography.fontWeight.bold,
                color: '#1e293b',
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
                    fontWeight: typography.fontWeight.semibold
                  }}
                >
                  Category
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.medium,
                    color: '#1e293b',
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
                    fontWeight: typography.fontWeight.semibold
                  }}
                >
                  Location
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.medium,
                    color: '#1e293b',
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
                    fontWeight: typography.fontWeight.semibold
                  }}
                >
                  District
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.medium,
                    color: '#1e293b',
                  }}
                >
                  {selectedIssue?.district || ''}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: colors.neutral[600],
                    marginBottom: spacing.xs,
                    fontWeight: typography.fontWeight.semibold
                  }}
                >
                  Area
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.medium,
                    color: '#1e293b',
                  }}
                >
                  {selectedIssue?.area || ''}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: colors.neutral[600],
                    marginBottom: spacing.xs,
                    fontWeight: typography.fontWeight.semibold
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
                    fontWeight: typography.fontWeight.semibold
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
                    fontWeight: typography.fontWeight.semibold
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
                    fontWeight: typography.fontWeight.semibold
                  }}
                >
                  Deadline
                </div>
                <div
                  style={{
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.medium,
                    color: '#1e293b',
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
                    <span style={{ color: '#22c55e', fontWeight: typography.fontWeight.semibold }}>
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
              <div style={{ marginTop: spacing.xl, paddingTop: spacing.xl, borderTop: '1px solid rgba(34, 197, 94, 0.2)' }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.semibold,
                    color: colors.neutral[600],
                    marginBottom: spacing.sm,
                  }}
                >
                  Assigned Authority
                </div>
                <div
                  style={{
                    padding: spacing.md,
                    background: 'rgba(34, 197, 94, 0.05)',
                    borderRadius: borderRadius.lg,
                  }}
                >
                  <div style={{ fontWeight: typography.fontWeight.semibold, color: '#1e293b', marginBottom: spacing.xs }}>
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
              <div style={{ marginTop: spacing.xl, paddingTop: spacing.xl, borderTop: '1px solid rgba(34, 197, 94, 0.2)' }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.semibold,
                    color: colors.neutral[600],
                    marginBottom: spacing.sm,
                  }}
                >
                  Assigned Officer
                </div>
                <div
                  style={{
                    padding: spacing.md,
                    background: 'rgba(59, 130, 246, 0.05)',
                    borderRadius: borderRadius.lg,
                  }}
                >
                  <div style={{ fontWeight: typography.fontWeight.semibold, color: '#1e293b', marginBottom: spacing.xs }}>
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
              <div style={{ marginTop: spacing.xl, paddingTop: spacing.xl, borderTop: '1px solid rgba(34, 197, 94, 0.2)' }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.semibold,
                    color: colors.neutral[600],
                    marginBottom: spacing.sm,
                  }}
                >
                  Assigned Worker
                </div>
                <div
                  style={{
                    padding: spacing.md,
                    background: 'rgba(139, 92, 246, 0.05)',
                    borderRadius: borderRadius.lg,
                  }}
                >
                  <div style={{ fontWeight: typography.fontWeight.semibold, color: '#1e293b', marginBottom: spacing.xs }}>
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

            {selectedIssue?.citizenImages && selectedIssue.citizenImages !== null && selectedIssue.citizenImages.trim() !== '' && (
              <div style={{ marginTop: spacing.xl, paddingTop: spacing.xl, borderTop: '1px solid rgba(34, 197, 94, 0.2)' }}>
                <div
                  style={{
                    fontSize: typography.fontSize.lg,
                    fontWeight: typography.fontWeight.semibold
                  }}
                >
                  Uploaded Images
                </div>
                <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
                  {selectedIssue.citizenImages.split(',').map((img, idx) => {
                    const imgUrl = img.trim().startsWith('http') ? img.trim() : `${API_BASE_URL}${img.trim()}`;
                    console.log('Citizen Dashboard - Image URL:', imgUrl);
                    return (
                      <img
                        key={idx}
                        src={imgUrl}
                        alt="Issue"
                        style={{
                          width: '100px',
                          height: '100px',
                          objectFit: 'cover',
                          borderRadius: borderRadius.md,
                          cursor: 'pointer',
                          border: '1px solid rgba(34, 197, 94, 0.3)',
                        }}
                        onClick={() => window.open(imgUrl, '_blank')}
                        onError={(e) => {
                          console.error('Citizen Dashboard - Image failed to load:', imgUrl);
                          e.target.style.display = 'none';
                        }}
                        onLoad={() => {
                          console.log('Citizen Dashboard - Image loaded successfully:', imgUrl);
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Also check for 'images' field as fallback */}
            {(!selectedIssue?.citizenImages || selectedIssue.citizenImages === null || selectedIssue.citizenImages.trim() === '') && selectedIssue?.images && selectedIssue.images.trim() !== '' && (
              <div style={{ marginTop: spacing.xl, paddingTop: spacing.xl, borderTop: '1px solid rgba(34, 197, 94, 0.2)' }}>
                <div
                  style={{
                    fontSize: typography.fontSize.lg,
                    fontWeight: typography.fontWeight.semibold
                  }}
                >
                  Uploaded Images
                </div>
                <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
                  {selectedIssue.images.split(',').map((img, idx) => {
                    const imgUrl = img.trim().startsWith('http') ? img.trim() : `${API_BASE_URL}${img.trim()}`;
                    console.log('Citizen Dashboard - Fallback Image URL:', imgUrl);
                    return (
                      <img
                        key={idx}
                        src={imgUrl}
                        alt="Issue"
                        style={{
                          width: '100px',
                          height: '100px',
                          objectFit: 'cover',
                          borderRadius: borderRadius.md,
                          cursor: 'pointer',
                          border: '1px solid rgba(34, 197, 94, 0.3)',
                        }}
                        onClick={() => window.open(imgUrl, '_blank')}
                        onError={(e) => {
                          console.error('Citizen Dashboard - Fallback Image failed to load:', imgUrl);
                          e.target.style.display = 'none';
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {selectedIssue?.completionImages && (
              <div style={{ marginTop: spacing.xl, paddingTop: spacing.xl, borderTop: '1px solid rgba(34, 197, 94, 0.2)' }}>
                <div
                  style={{
                    fontSize: typography.fontSize.sm,
                    color: colors.neutral[600],
                    marginBottom: spacing.sm,
                    fontWeight: typography.fontWeight.semibold
                  }}
                >
                  Completion Images
                </div>
                <div style={{ display: 'flex', gap: spacing.sm, flexWrap: 'wrap' }}>
                  {selectedIssue.completionImages.split(',').map((img, idx) => {
                    const imgUrl = img.trim().startsWith('http') ? img.trim() : `${API_BASE_URL}${img.trim()}`;
                    return (
                      <img
                        key={idx}
                        src={imgUrl}
                        alt="Completion"
                        style={{
                          width: '80px',
                          height: '80px',
                          objectFit: 'cover',
                          borderRadius: borderRadius.lg,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                        onClick={() => window.open(imgUrl, '_blank')}
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.transform = 'scale(1.05)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.transform = 'scale(1)';
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Rating Section */}
            {(selectedIssue?.status === 'COMPLETED' || selectedIssue?.status === 'VERIFIED') && !selectedIssue?.citizenRating && (
              <div
                style={{
                  marginTop: spacing.xl,
                  padding: spacing.xl,
                  background: 'rgba(255, 255, 255, 0.8)',
                  backdropFilter: 'blur(20px)',
                  borderRadius: '1.5rem',
                  border: '1px solid rgba(34, 197, 94, 0.2)',
                  boxShadow: '0 8px 32px rgba(34, 197, 94, 0.1)',
                }}
              >
                <h3
                  style={{
                    fontSize: typography.fontSize.xl,
                    fontWeight: typography.fontWeight.bold,
                    color: '#1e293b',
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
                      fontWeight: typography.fontWeight.semibold,
                      color: '#1e293b',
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
                      padding: '12px 16px',
                      border: '1px solid rgba(34, 197, 94, 0.3)',
                      borderRadius: '0.75rem',
                      fontFamily: typography.fontFamily,
                      fontSize: typography.fontSize.base,
                      resize: 'vertical',
                      background: 'rgba(255, 255, 255, 0.9)',
                      transition: 'all 0.2s ease'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#22c55e';
                      e.target.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <button
                  onClick={() => onSubmitRating?.(selectedIssue.issueId)}
                  disabled={isSubmittingRating || ratingDraft.rating === 0}
                  style={{
                    padding: `${spacing.md} ${spacing.xl}`,
                    background: 'linear-gradient(135deg, #22c55e, #3b82f6)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '1rem',
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.semibold,
                    cursor: (isSubmittingRating || ratingDraft.rating === 0) ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)',
                    opacity: (isSubmittingRating || ratingDraft.rating === 0) ? 0.6 : 1
                  }}
                  onMouseEnter={(e) => {
                    if (!isSubmittingRating && ratingDraft.rating !== 0) {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 6px 20px rgba(34, 197, 94, 0.4)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSubmittingRating && ratingDraft.rating !== 0) {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 4px 15px rgba(34, 197, 94, 0.3)';
                    }
                  }}
                >
                  {isSubmittingRating ? 'Submitting...' : 'Submit Rating'}
                </button>
              </div>
            )}

            {selectedIssue?.citizenRating && (
              <div
                style={{
                  marginTop: spacing.xl,
                  padding: spacing.xl,
                  background: 'rgba(255, 255, 255, 0.8)',
                  backdropFilter: 'blur(20px)',
                  borderRadius: '1.5rem',
                  border: '1px solid rgba(34, 197, 94, 0.2)',
                  boxShadow: '0 8px 32px rgba(34, 197, 94, 0.1)',
                }}
              >
                <h3
                  style={{
                    fontSize: typography.fontSize.xl,
                    fontWeight: typography.fontWeight.bold,
                    color: '#1e293b',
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
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div>
          {issueTimeline && issueTimeline.length > 0 && (
            <div
              style={{
                padding: spacing.xl,
                background: 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(20px)',
                borderRadius: '1.5rem',
                border: '1px solid rgba(34, 197, 94, 0.2)',
                boxShadow: '0 8px 32px rgba(34, 197, 94, 0.1)',
                marginBottom: spacing.xl,
              }}
            >
              <h3
                style={{
                  fontSize: typography.fontSize.xl,
                  fontWeight: typography.fontWeight.bold,
                  color: '#1e293b',
                  marginBottom: spacing.lg,
                }}
              >
                Issue Timeline
              </h3>
              <Timeline events={issueTimeline} />
            </div>
          )}

          {selectedIssue?.rejectionReason && (
            <div
              style={{
                padding: spacing.lg,
                marginBottom: spacing.xl,
                background: 'rgba(220, 38, 38, 0.05)',
                border: '2px solid rgba(220, 38, 38, 0.2)',
                borderRadius: '1.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm }}>
                <AlertCircle size={20} color="#dc2626" />
                <h3
                  style={{
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.semibold,
                    color: '#dc2626',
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
            </div>
          )}

          {selectedIssue?.completionComment && (
            <div
              style={{
                padding: spacing.lg,
                marginBottom: spacing.xl,
                background: 'rgba(34, 197, 94, 0.05)',
                border: '2px solid rgba(34, 197, 94, 0.2)',
                borderRadius: '1.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm }}>
                <CheckCircle size={20} color="#22c55e" />
                <h3
                  style={{
                    fontSize: typography.fontSize.base,
                    fontWeight: typography.fontWeight.semibold,
                    color: '#22c55e',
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
            </div>
          )}
        </div>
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
            {(user.fullName || user.email).charAt(0).toUpperCase()}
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
              {user.fullName || user.email}
            </h1>
            <div
              style={{
                fontSize: typography.fontSize.base,
                color: isDarkMode ? '#94a3b8' : colors.neutral[600]
              }}
            >
              {user.role}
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
               {user.fullName || 'Not provided'}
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
                {user.email}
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
                Phone
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  color: isDarkMode ? '#e2e8f0' : '#1e293b',
                  fontWeight: typography.fontWeight.medium
                }}
              >
                {user.phone || 'Not provided'}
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
                District
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  color: isDarkMode ? '#e2e8f0' : '#1e293b',
                  fontWeight: typography.fontWeight.medium
                }}
              >
                {user.district || 'Not provided'}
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
                Area
              </div>
              <div
                style={{
                  fontSize: typography.fontSize.base,
                  color: isDarkMode ? '#e2e8f0' : '#1e293b',
                  fontWeight: typography.fontWeight.medium
                }}
              >
                {user.area || 'Not provided'}
              </div>
            </div>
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
                onClick={() => setActiveTab('issues')}
                style={{
                  background: activeTab === 'issues' ? (isDarkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(34, 197, 94, 0.15)') : 'none',
                  border: activeTab === 'issues' ? `1px solid ${isDarkMode ? '#22c55e' : '#22c55e'}` : 'none',
                  color: activeTab === 'issues' ? '#22c55e' : (isDarkMode ? '#f1f5f9' : '#1e293b'),
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: '600',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.5rem',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  if (activeTab !== 'issues') {
                    e.target.style.color = '#22c55e';
                    e.target.style.backgroundColor = isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeTab !== 'issues') {
                    e.target.style.color = isDarkMode ? '#f1f5f9' : '#1e293b';
                    e.target.style.backgroundColor = 'transparent';
                  }
                }}
              >
                My Issues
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
                  {user?.fullName || 'Profile'}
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
                      onClick={() => onMarkAllAsRead?.()}
                      style={{
                        padding: `${spacing.xs} ${spacing.sm}`,
                        background: 'transparent',
                        color: '#22c55e',
                        border: '1px solid #22c55e',
                        borderRadius: borderRadius.sm,
                        cursor: 'pointer',
                        fontSize: typography.fontSize.xs,
                        fontWeight: typography.fontWeight.medium,
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = 'rgba(34, 197, 94, 0.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = 'transparent';
                      }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  {notifications.length === 0 ? (
                    <div style={{ padding: spacing.xl, textAlign: 'center', color: isDarkMode ? '#94a3b8' : colors.neutral[600] }}>
                      No notifications
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        key={notification.id}
                        onClick={() => {
                          onNotificationClick?.(notification);
                          setShowNotifications(false);
                        }}
                        style={{
                          padding: spacing.md,
                          borderBottom: isDarkMode ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(34, 197, 94, 0.1)',
                          cursor: 'pointer',
                          background: !notification.read ? (isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)') : 'transparent',
                          transition: 'background 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.backgroundColor = isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(34, 197, 94, 0.1)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.backgroundColor = !notification.read ? (isDarkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.05)') : 'transparent';
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: spacing.sm }}>
                          {!notification.read && (
                            <div
                              style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: borderRadius.full,
                                background: '#22c55e',
                                marginTop: '6px',
                                flexShrink: 0
                              }}
                            />
                          )}
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: typography.fontSize.sm, color: isDarkMode ? '#e2e8f0' : '#1e293b', marginBottom: spacing.xs }}>
                              {notification.message}
                            </div>
                            <div style={{ fontSize: typography.fontSize.xs, color: isDarkMode ? '#94a3b8' : colors.neutral[600] }}>
                              {formatDate(notification.createdAt)}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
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
                padding: spacing.sm,
                borderRadius: borderRadius.full,
                transition: 'all 0.2s ease'
              }}
            >
              {isMobileMenuOpen ? <X size={24} color="#22c55e" /> : <Menu size={24} color="#22c55e" />}
            </button>
          )}
        </div>
      </div>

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

      {/* Mobile Sidebar */}
      {isMobile && isMobileMenuOpen && (
        <aside
          style={{
            position: 'fixed',
            left: 0,
            top: '70px',
            bottom: 0,
            width: '280px',
            background: isDarkMode ? '#1e293b' : 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRight: isDarkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(34, 197, 94, 0.1)',
            padding: spacing.xl,
            display: 'flex',
            flexDirection: 'column',
            zIndex: zIndex.modal,
            boxShadow: '4px 0 20px rgba(0, 0, 0, 0.05)'
          }}
        >
          <nav style={{ flex: 1 }}>
            <button
              onClick={() => {
                onGoHome?.();
                setIsMobileMenuOpen(false);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: spacing.md,
                width: '100%',
                padding: spacing.md,
                border: 'none',
                borderRadius: borderRadius.lg,
                backgroundColor: 'transparent',
                color: isDarkMode ? '#e2e8f0' : colors.neutral[700],
                cursor: 'pointer',
                marginBottom: spacing.sm,
                fontSize: typography.fontSize.base,
                fontWeight: typography.fontWeight.normal,
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(34, 197, 94, 0.1)';
                e.target.style.color = '#22c55e';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = isDarkMode ? '#e2e8f0' : colors.neutral[700];
              }}
            >
              <Home size={20} />
              Home
            </button>
            <button
              onClick={() => {
                setActiveTab('overview');
                setIsMobileMenuOpen(false);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: spacing.md,
                width: '100%',
                padding: spacing.md,
                border: 'none',
                borderRadius: borderRadius.lg,
                backgroundColor: activeTab === 'overview' ? 'rgba(34, 197, 94, 0.1)' : 'transparent',
                color: activeTab === 'overview' ? '#22c55e' : (isDarkMode ? '#e2e8f0' : colors.neutral[700]),
                cursor: 'pointer',
                marginBottom: spacing.sm,
                fontSize: typography.fontSize.base,
                fontWeight: activeTab === 'overview' ? typography.fontWeight.semibold : typography.fontWeight.normal,
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== 'overview') {
                  e.target.style.backgroundColor = isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(34, 197, 94, 0.1)';
                  e.target.style.color = '#22c55e';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'overview') {
                  e.target.style.backgroundColor = 'transparent';
                  e.target.style.color = isDarkMode ? '#e2e8f0' : colors.neutral[700];
                }
              }}
            >
              <Home size={20} />
              Dashboard
            </button>
            <button
              onClick={() => {
                setActiveTab('report');
                setIsMobileMenuOpen(false);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: spacing.md,
                width: '100%',
                padding: spacing.md,
                border: 'none',
                borderRadius: borderRadius.lg,
                backgroundColor: activeTab === 'report' ? 'rgba(34, 197, 94, 0.1)' : 'transparent',
                color: activeTab === 'report' ? '#22c55e' : (isDarkMode ? '#e2e8f0' : colors.neutral[700]),
                cursor: 'pointer',
                marginBottom: spacing.sm,
                fontSize: typography.fontSize.base,
                fontWeight: activeTab === 'report' ? typography.fontWeight.semibold : typography.fontWeight.normal,
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== 'report') {
                  e.target.style.backgroundColor = isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(34, 197, 94, 0.1)';
                  e.target.style.color = '#22c55e';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'report') {
                  e.target.style.backgroundColor = 'transparent';
                  e.target.style.color = isDarkMode ? '#e2e8f0' : colors.neutral[700];
                }
              }}
            >
              <Plus size={20} />
              Report Issue
            </button>
            <button
              onClick={() => {
                setActiveTab('issues');
                setIsMobileMenuOpen(false);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: spacing.md,
                width: '100%',
                padding: spacing.md,
                border: 'none',
                borderRadius: borderRadius.lg,
                backgroundColor: activeTab === 'issues' ? 'rgba(34, 197, 94, 0.1)' : 'transparent',
                color: activeTab === 'issues' ? '#22c55e' : (isDarkMode ? '#e2e8f0' : colors.neutral[700]),
                cursor: 'pointer',
                marginBottom: spacing.sm,
                fontSize: typography.fontSize.base,
                fontWeight: activeTab === 'issues' ? typography.fontWeight.semibold : typography.fontWeight.normal,
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== 'issues') {
                  e.target.style.backgroundColor = isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(34, 197, 94, 0.05)';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'issues') {
                  e.target.style.backgroundColor = 'transparent';
                }
              }}
            >
              <FileText size={20} />
              My Issues
            </button>
          </nav>
        </aside>
      )}

      {/* Main Content */}
      <main
        style={{
          padding: isMobile ? `${spacing.xl} ${spacing.md}` : spacing.xl,
          paddingTop: '90px',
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
            {activeTab === 'profile' && renderProfile()}
          </>
        )}
      </main>
    </div>
  );
};

export default CitizenDashboard;
