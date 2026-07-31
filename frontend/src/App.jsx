import { useState, useEffect } from 'react';
import './App.css';
import ImageLightbox from './components/ImageLightbox';
import LandingPage from './pages/LandingPage';
import CitizenDashboard from './components/dashboard/CitizenDashboard';
import AuthorityDashboard from './components/dashboard/AuthorityDashboard';
import OfficerDashboard from './components/dashboard/OfficerDashboard';
import WorkerDashboard from './components/dashboard/WorkerDashboard';

function App() {
  console.log('App component rendering');

  // Helper function to convert match type to user-friendly label
  const getMatchTypeLabel = (matchType) => {
    switch (matchType) {
      case 'BEST_MATCH':
        return '✓ Best Area Match';
      case 'SAME_DISTRICT':
        return '⚠ Same District, Different Area';
      case 'DIFFERENT_DISTRICT':
        return '⚠ Different District';
      default:
        return '';
    }
  };
  // Authentication State
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState(null); // 'login', 'register', or null (landing page)
  
  // Auth Form State
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    district: '',
    area: ''
  });

  // UI / Navigation State
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'report', 'issues', 'assign'
  const [selectedIssueId, setSelectedIssueId] = useState(null);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Notification State
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme) {
        return savedTheme === 'dark';
      }
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.setAttribute('data-theme', 'dark');
      try {
        localStorage.setItem('theme', 'dark');
      } catch {}
    } else {
      root.setAttribute('data-theme', 'light');
      try {
        localStorage.setItem('theme', 'light');
      } catch {}
    }
  }, [isDarkMode]);

  // Lists & Loading / Error States
  const [issuesList, setIssuesList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [actionError, setActionError] = useState('');
  const [workerAction, setWorkerAction] = useState(null);
  const [completionComment, setCompletionComment] = useState('');
  const [escalationReason, setEscalationReason] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [ratingDraft, setRatingDraft] = useState({ rating: 0, comment: '' });
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [issueTimeline, setIssueTimeline] = useState([]);
  const [isLoadingTimeline, setIsLoadingTimeline] = useState(false);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [isLoadingDashboardStats, setIsLoadingDashboardStats] = useState(false);

  // District and Area data
  const districtAreaMap = {
    'Udupi': ['Manipal', 'Udupi', 'Kundapura', 'Karkala'],
    'Mangalore': ['Mulki', 'Surathkal', 'Bantwal', 'Puttur'],
    'Uttara Kannada': ['Karwar', 'Sirsi', 'Kumta', 'Honnavar']
  };

  // Helper function to format SLA status
  const getSLABadge = (slaStatus) => {
    switch (slaStatus) {
      case 'ON_TIME':
        return <span className="badge" style={{ backgroundColor: '#10b981', color: 'white' }}>🟢 On Time</span>;
      case 'DUE_SOON':
        return <span className="badge" style={{ backgroundColor: '#f59e0b', color: 'white' }}>🟡 Due Soon</span>;
      case 'OVERDUE':
        return <span className="badge" style={{ backgroundColor: '#ef4444', color: 'white' }}>🔴 Overdue</span>;
      case 'COMPLETED':
        return <span className="badge" style={{ backgroundColor: '#6b7280', color: 'white' }}>✅ Completed</span>;
      default:
        return null;
    }
  };

  // Helper function to calculate remaining time
  const getRemainingTime = (deadline, slaStatus) => {
    if (!deadline || slaStatus === 'COMPLETED') return null;
    
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffMs = deadlineDate - now;
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    
    if (slaStatus === 'OVERDUE') {
      return `Delayed by ${Math.abs(diffDays)} day(s)`;
    }
    
    return `${diffDays} day(s) remaining`;
  };

  // Assign Forms State
  const [assignOfficerForm, setAssignOfficerForm] = useState({ issueId: '', officerId: '' });
  const [assignWorkerForm, setAssignWorkerForm] = useState({ issueId: '', workerId: '' });


  // Authority Assign UI Specific State
  const [authorityIssues, setAuthorityIssues] = useState([]);
  const [officersList, setOfficersList] = useState([]);
  const [selectedAssignIssue, setSelectedAssignIssue] = useState(null);
  const [isLoadingIssues, setIsLoadingIssues] = useState(false);
  const [isLoadingOfficers, setIsLoadingOfficers] = useState(false);
  const [isLoadingAssign, setIsLoadingAssign] = useState(false);
  const [isLoadingAuthorityUpdate, setIsLoadingAuthorityUpdate] = useState(false);

  // Filters for Authority Assignment
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterPriority, setFilterPriority] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Officer Panel State
  const [officerIssues, setOfficerIssues] = useState([]);
  const [workersList, setWorkersList] = useState([]);
  const [selectedOfficerIssue, setSelectedOfficerIssue] = useState(null);
  const [isLoadingOfficerIssues, setIsLoadingOfficerIssues] = useState(false);
  const [isLoadingWorkers, setIsLoadingWorkers] = useState(false);
  const [isLoadingWorkerAssign, setIsLoadingWorkerAssign] = useState(false);
  const [officerWorkerFilter, setOfficerWorkerFilter] = useState('ALL');
  const [officerSearchTerm, setOfficerSearchTerm] = useState('');
  const [officerSelectedWorkerId, setOfficerSelectedWorkerId] = useState('');
  // Worker Panel State
  const [workerIssues, setWorkerIssues] = useState([]);
  const [isLoadingWorkerIssues, setIsLoadingWorkerIssues] = useState(false);
  const [selectedWorkerIssue, setSelectedWorkerIssue] = useState(null);
  const [isLoadingStatusUpdate, setIsLoadingStatusUpdate] = useState(false);
  // Authority Panel State
  const [authorityAction, setAuthorityAction] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');




  // Edit Issue Form State (controlled, pre-filled from selectedIssue)
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    category: 'ELECTRICITY',
    location: '',
    priority: 'MEDIUM',
  });

  // Load user session on startup
  useEffect(() => {
    try {
      const token = localStorage.getItem('token');
      const role = localStorage.getItem('role');
      const fullName = localStorage.getItem('fullName');
      const email = localStorage.getItem('email');
      const userId = localStorage.getItem('userId');
      const district = localStorage.getItem('district');
      const area = localStorage.getItem('area');
      const phone = localStorage.getItem('phone');

      if (token && role) {
        setUser({ token, role, fullName, email, userId, district: district || '', area: area || '', phone: phone || '' });
      }
    } catch {
      // localStorage access failed, continue without session
    }
  }, []);

  // Clear alerts and reset local state when switching views
  useEffect(() => {
    setActionError('');
    setActionSuccess('');
    setSelectedIssue(null);
    setSelectedIssueId(null);
    setSelectedAssignIssue(null);
    setSelectedOfficerIssue(null);
    setIsEditing(false);
    setSearchTerm('');
    setFilterCategory('ALL');
    setFilterPriority('ALL');
    setFilterStatus('ALL');
    setOfficerSearchTerm('');
    setOfficerWorkerFilter('ALL');
    setOfficerSelectedWorkerId('');
    setSelectedWorkerIssue(null);
    setWorkerAction(null);
    setCompletionComment('');
    setEscalationReason('');
    setAuthorityAction(null);
    setRejectionReason('');

  }, [activeTab]);

  // Fetch authority issues and officers when Authority visits the assign tab or overview tab
  useEffect(() => {
    if (user && user.role === 'AUTHORITY') {
      if (activeTab === 'assign' || activeTab === 'overview') {
        fetchAuthorityIssues();
        fetchOfficers();
      }
    }
  }, [activeTab, user]);

  // Fetch Officer's assigned issues and available workers when Officer opens the assign tab or overview tab
  useEffect(() => {
    if (user && user.role === 'OFFICER') {
      if (activeTab === 'assign' || activeTab === 'overview') {
        fetchOfficerIssues();
      }
      if (activeTab === 'assign') {
        // Always use detailed worker fetch
        const district = selectedOfficerIssue?.district || '';
        const area = selectedOfficerIssue?.area || '';
        fetchWorkersWithDetails(district, area);
      }
    }
  }, [activeTab, user, selectedOfficerIssue]);

  // Fetch Worker's assigned issues and officers list when Worker visits the overview tab
  useEffect(() => {
    if (user && user.role === 'WORKER' && activeTab === 'overview') {
      fetchWorkerIssues();
      fetchOfficers();
    }
  }, [activeTab, user]);



  // Fetch issue details when selectedIssueId changes
  useEffect(() => {
    if (selectedIssueId) {
      fetchIssueDetails(selectedIssueId);
      fetchIssueTimeline(selectedIssueId);
    } else {
      setSelectedIssue(null);
      setIssueTimeline([]);
    }
  }, [selectedIssueId]);

  // Fetch issues automatically when viewing "My Issues" tab
  useEffect(() => {
    if (user && user.role === 'CITIZEN' && activeTab === 'issues') {
      fetchMyIssues();
    }
  }, [activeTab, user]);

  // Fetch dashboard stats for Authority
  useEffect(() => {
    if (user && user.role === 'AUTHORITY' && activeTab === 'overview') {
      fetchDashboardStats();
    }
  }, [activeTab, user]);

  // Fetch notifications when user is logged in
  useEffect(() => {
    if (user && user.token) {
      fetchNotifications();
      fetchUnreadCount();
    }
  }, [user]);

  // Notification API Calls
  const fetchNotifications = () => {
    fetch('http://localhost:8081/api/notifications', {
      headers: { 'Authorization': `Bearer ${user.token}` },
    })
      .then(res => res.json())
      .then(data => setNotifications(data))
      .catch(err => console.error('Error fetching notifications:', err));
  };

  const fetchUnreadCount = () => {
    fetch('http://localhost:8081/api/notifications/unread-count', {
      headers: { 'Authorization': `Bearer ${user.token}` },
    })
      .then(res => res.json())
      .then(data => setUnreadCount(data.count || 0))
      .catch(err => console.error('Error fetching unread count:', err));
  };

  const markAsRead = (notificationId) => {
    fetch(`http://localhost:8081/api/notifications/${notificationId}/read`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${user.token}` },
    })
      .then(() => {
        fetchNotifications();
        fetchUnreadCount();
      })
      .catch(err => console.error('Error marking notification as read:', err));
  };

  const markAllAsRead = () => {
    fetch('http://localhost:8081/api/notifications/read-all', {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${user.token}` },
    })
      .then(() => {
        fetchNotifications();
        fetchUnreadCount();
      })
      .catch(err => console.error('Error marking all as read:', err));
  };

  const clearAllNotifications = () => {
    fetch('http://localhost:8081/api/notifications', {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${user.token}` },
    })
      .then(() => {
        fetchNotifications();
        fetchUnreadCount();
      })
      .catch(err => console.error('Error clearing notifications:', err));
  };

  const onClearAll = clearAllNotifications;

  const handleNotificationClick = (notification) => {
    markAsRead(notification.id);
    setShowNotifications(false);
    
    if (notification.relatedIssueId) {
      const issueId = notification.relatedIssueId;
      
      // Navigate to appropriate page based on user role
      const role = user.role;
      if (role === 'CITIZEN') {
        setSelectedIssueId(issueId);
        setActiveTab('issues');
      } else if (role === 'AUTHORITY') {
        // Find the issue in authority issues and select it
        const issue = authorityIssues.find(i => i.issueId === issueId);
        if (issue) {
          setSelectedAssignIssue(issue);
        }
        setActiveTab('assign');
      } else if (role === 'OFFICER') {
        // Find the issue in officer issues and select it
        const issue = officerIssues.find(i => i.issueId === issueId);
        if (issue) {
          setSelectedOfficerIssue(issue);
        }
        setActiveTab('assign');
      } else if (role === 'WORKER') {
        // Find the issue in worker issues and select it
        const issue = workerIssues.find(i => i.issueId === issueId);
        if (issue) {
          setSelectedWorkerIssue(issue);
        }
        setActiveTab('overview');
      }
    }
  };

  // API Call: Login
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthError('');
    setAuthSuccess('');

    fetch('http://localhost:8081/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loginForm),
    })
      .then(async (res) => {
        const data = await res.json();
        if (res.ok) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('userId', data.userId);
          localStorage.setItem('fullName', data.fullName);
          localStorage.setItem('email', data.email);
          localStorage.setItem('role', data.role);
          localStorage.setItem('district', data.district || '');
          localStorage.setItem('area', data.area || '');
          localStorage.setItem('phone', data.phone || '');

          const loggedInUser = {
            token: data.token,
            role: data.role,
            fullName: data.fullName,
            email: data.email,
            userId: data.userId,
            district: data.district || '',
            area: data.area || '',
            phone: data.phone || ''
          };
          setUser(loggedInUser);
          setLoginForm({ email: '', password: '' });
          setActiveTab('overview');
          setAuthMode(null);
        } else {
          setAuthError(data.message || 'Invalid email or password');
        }
      })
      .catch((err) => {
        setAuthError('Unable to connect to the server. Please make sure the backend is running.');
        console.error(err);
      })
      .finally(() => setIsLoading(false));
  };

  // API Call: Register
  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthError('');
    setAuthSuccess('');

    fetch('http://localhost:8081/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registerForm),
    })
      .then(async (res) => {
        if (res.ok) {
          setAuthSuccess('Registration successful! Please login.');
          setAuthMode('login');
          setRegisterForm({ fullName: '', email: '', password: '', phone: '', district: '', area: '' });
        } else {
          const data = await res.json();
          setAuthError(data.message || 'Registration failed');
        }
      })
      .catch((err) => {
        setAuthError('Unable to connect to the server. Please make sure the backend is running.');
        console.error(err);
      })
      .finally(() => setIsLoading(false));
  };

  // API Call: Logout
  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    setActiveTab('overview');
  };

  // Navigate to Landing Page (keep session active)
  const handleGoHome = () => {
    setAuthMode('landing');
    setActiveTab('overview');
  };

  // API Call: Get My Issues
  const fetchMyIssues = () => {
    if (!user) return;
    setIsLoading(true);
    setActionError('');

    fetch('http://localhost:8081/api/issues/my', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${user.token}`,
      },
    })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          setIssuesList(data);
        } else {
          setActionError('Failed to load issues list');
        }
      })
      .catch((err) => {
        setActionError('Failed to fetch issues: Network error');
        console.error(err);
      })
      .finally(() => setIsLoading(false));
  };

  // API Call: Get Issue Details
  const fetchIssueDetails = (id) => {
    if (!user) return;
    setIsLoading(true);
    setActionError('');

    fetch(`http://localhost:8081/api/issues/${id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${user.token}`,
      },
    })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          setSelectedIssue(data);
        } else {
          setActionError('Failed to retrieve issue details');
        }
      })
      .catch((err) => {
        setActionError('Failed to fetch issue details: Network error');
        console.error(err);
      })
      .finally(() => setIsLoading(false));
  };

  // API Call: Create Issue
  const handleReportIssue = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setActionError('');
    setActionSuccess('');

    const form = e.target;
    let citizenImages = '';
    try {
      const files = form.images.files;
      citizenImages = await uploadFiles(files);
    } catch (err) {
      setActionError('Failed to upload image evidence. Please try again.');
      setIsLoading(false);
      return;
    }

    const body = {
      title: form.title.value,
      description: form.description.value,
      category: form.category.value,
      location: form.location.value,
      district: form.district.value,
      area: form.area.value,
      priority: form.priority.value,
      citizenImages: citizenImages,
    };

    fetch('http://localhost:8081/api/issues', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user.token}`,
      },
      body: JSON.stringify(body),
    })
      .then(async (res) => {
        if (res.ok) {
          setActionSuccess('Issue successfully reported!');
          form.reset();
          setTimeout(() => setActiveTab('issues'), 1500);
        } else {
          const data = await res.json();
          setActionError(data.message || 'Failed to submit issue report');
        }
      })
      .catch((err) => {
        setActionError('Failed to report issue: Network error');
        console.error(err);
      })
      .finally(() => setIsLoading(false));
  };

  // API Call: Update Issue
  const handleUpdateIssue = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setActionError('');
    setActionSuccess('');

    const body = {
      title: editForm.title,
      description: editForm.description,
      category: editForm.category,
      location: editForm.location,
      priority: editForm.priority,
    };

    fetch(`http://localhost:8081/api/issues/${selectedIssueId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user.token}`,
      },
      body: JSON.stringify(body),
    })
      .then(async (res) => {
        if (res.ok) {
          const updated = await res.json();
          setSelectedIssue(updated);
          setActionSuccess('Issue successfully updated!');
          setIsEditing(false);
        } else {
          const data = await res.json().catch(() => ({}));
          setActionError(data.message || 'Failed to update issue');
        }
      })
      .catch((err) => {
        setActionError('Failed to update issue: Network error');
        console.error(err);
      })
      .finally(() => setIsLoading(false));
  };

  // API Call: Delete Issue
  const handleDeleteIssue = () => {
    setIsLoading(true);
    setActionError('');
    setActionSuccess('');

    fetch(`http://localhost:8081/api/issues/${selectedIssueId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${user.token}`,
      },
    })
      .then(async (res) => {
        if (res.ok) {
          setActionSuccess('Issue deleted successfully!');
          setShowDeleteConfirm(false);
          setSelectedIssueId(null);
          setSelectedIssue(null);
          setTimeout(() => setActiveTab('issues'), 1500);
        } else {
          const errorData = await res.json();
          setActionError(errorData.message || 'Failed to delete issue');
          setShowDeleteConfirm(false);
        }
      })
      .catch((err) => {
        setActionError('Failed to delete issue: Network error');
        setShowDeleteConfirm(false);
        console.error(err);
      })
      .finally(() => setIsLoading(false));
  };

  // API Call: Edit Issue
  const handleEditIssue = async (updatedData) => {
    if (!user || !selectedIssueId) return;
    setIsLoading(true);
    setActionError('');
    setActionSuccess('');

    try {
      const res = await fetch(`http://localhost:8081/api/issues/${selectedIssueId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify(updatedData),
      });

      if (res.ok) {
        const data = await res.json();
        setSelectedIssue(data);
        setActionSuccess('Issue updated successfully!');
        // Refresh the issues list to reflect changes
        fetchMyIssues();
      } else {
        const errorData = await res.json();
        setActionError(errorData.message || 'Failed to update issue');
      }
    } catch (err) {
      setActionError('Failed to update issue: Network error');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // API Call: Fetch All Issues (AUTHORITY only)
  const fetchAuthorityIssues = () => {
    if (!user) return;
    setIsLoadingIssues(true);
    setActionError('');
    fetch('http://localhost:8081/api/issues/all', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${user.token}`,
      },
    })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          setAuthorityIssues(data);
        } else {
          setActionError('Failed to load civic issues');
        }
      })
      .catch((err) => {
        setActionError('Failed to fetch issues: Network error');
        console.error(err);
      })
      .finally(() => setIsLoadingIssues(false));
  };

  // API Call: Fetch Officers (AUTHORITY only)
  const fetchOfficers = () => {
    if (!user) return;
    setIsLoadingOfficers(true);
    fetch('http://localhost:8081/api/users/by-role?role=OFFICER', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${user.token}`,
      },
    })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          console.log('Officers API Response:', data);
          setOfficersList(data);
        } else {
          console.error('Failed to load officers list');
        }
      })
      .catch((err) => {
        console.error('Failed to fetch officers: Network error', err);
      })
      .finally(() => setIsLoadingOfficers(false));
  };

  // API Call: Fetch Officers by Area Match (AUTHORITY only)
  const fetchOfficersByArea = (district, area) => {
    if (!user) return;
    const url = area
      ? `http://localhost:8081/api/users/officers-by-area?district=${encodeURIComponent(district)}&area=${encodeURIComponent(area)}`
      : `http://localhost:8081/api/users/officers-by-area?district=${encodeURIComponent(district)}`;

    fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${user.token}`,
      },
    })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          console.log('Officers by Area API Response:', data);
          setOfficersList(data);
        } else {
          console.error('Failed to load officers by area');
        }
      })
      .catch((err) => {
        console.error('Failed to fetch officers by area: Network error', err);
      })
      .finally(() => setIsLoadingOfficers(false));
  };

  // API Call: Fetch Workers by Area Match (OFFICER only)
  const fetchWorkersByArea = (district, area) => {
    if (!user) return;
    const url = area
      ? `http://localhost:8081/api/users/workers-by-area?district=${encodeURIComponent(district)}&area=${encodeURIComponent(area)}`
      : `http://localhost:8081/api/users/workers-by-area?district=${encodeURIComponent(district)}`;

    fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${user.token}`,
      },
    })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          console.log('Workers by Area API Response:', data);
          setWorkersList(data);
        } else {
          console.error('Failed to load workers by area');
        }
      })
      .catch((err) => {
        console.error('Failed to fetch workers by area: Network error', err);
      });
  };

  // API Call: Fetch Workers with Details (OFFICER only)
  const fetchWorkersWithDetails = (district, area) => {
    if (!user) return;
    console.log('fetchWorkersWithDetails called - User district:', user.district, 'User area:', user.area);
    // Use the new officer-workers endpoint that filters by logged-in Officer's district
    const url = 'http://localhost:8081/api/users/officer-workers';

    fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${user.token}`,
      },
    })
      .then(async (res) => {
        console.log('Workers API response status:', res.status);
        if (res.ok) {
          const data = await res.json();
          console.log('Workers with Details API Response:', data);
          console.log('Number of workers returned:', data.length);
          setWorkersList(data);
        } else {
          const errorText = await res.text();
          console.error('Failed to load workers with details. Status:', res.status, 'Error:', errorText);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch workers with details: Network error', err);
      });
  };

  // API Call: Assign Officer (AUTHORITY only)
  const handleAssignOfficer = (issueId, officerId) => {
    if (!issueId || !officerId) {
      setActionError('Please select both an issue and an officer.');
      return;
    }
    setIsLoadingAssign(true);
    setActionError('');
    setActionSuccess('');

    fetch('http://localhost:8081/api/issues/assign-officer', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user.token}`,
      },
      body: JSON.stringify({
        issueId: parseInt(issueId),
        officerId: parseInt(officerId),
      }),
    })
      .then(async (res) => {
        if (res.ok) {
          const updated = await res.json();
          setActionSuccess('Officer assigned successfully!');
          // Immediately update the assigned issue in the local list so it
          // reflects the assignment instantly in the UI filters.
          setAuthorityIssues((prev) =>
            prev.map((issue) => issue.issueId === updated.issueId ? updated : issue)
          );
          // Keep the issue selected but with updated data.
          setSelectedAssignIssue(updated);
          // Also do a full refresh so the list stays in sync with the backend.
          fetchAuthorityIssues();
        } else {
          const data = await res.json();
          setActionError(data.message || 'Failed to assign officer.');
        }
      })
      .catch((err) => {
        setActionError('Failed to execute officer assignment');
        console.error(err);
      })
      .finally(() => setIsLoadingAssign(false));
  };


  // API Call: Update Authority Issue Status (AUTHORITY only)
  const handleUpdateAuthorityStatus = (issueId, status, reason) => {
    if (!user) return;
    setIsLoadingAuthorityUpdate(true);
    setActionError('');
    setActionSuccess('');

    fetch(`http://localhost:8081/api/issues/${issueId}/authority-status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user.token}`,
      },
      body: JSON.stringify({ status, rejectionReason: reason || null }),
    })
      .then(async (res) => {
        if (res.ok) {
          const updated = await res.json();
          setActionSuccess(`Issue status successfully updated to ${status}!`);
          setSelectedAssignIssue(updated);
          setAuthorityIssues((prev) =>
            prev.map((issue) => issue.issueId === updated.issueId ? updated : issue)
          );
          setAuthorityAction(null);
          setRejectionReason('');
          fetchAuthorityIssues();
        } else {
          const data = await res.json().catch(() => ({}));
          setActionError(data.message || 'Failed to update issue status.');
        }
      })
      .catch((err) => {
        setActionError('Network error — failed to update issue status.');
        console.error(err);
      })
      .finally(() => setIsLoadingAuthorityUpdate(false));
  };

  // API Call: Fetch Issue Timeline
  const fetchIssueTimeline = (issueId) => {
    if (!user) return;
    setIsLoadingTimeline(true);
    fetch(`http://localhost:8081/api/issues/${issueId}/timeline`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${user.token}` },
    })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          setIssueTimeline(data);
        } else {
          console.error('Failed to load timeline');
        }
      })
      .catch((err) => console.error('Failed to fetch timeline:', err))
      .finally(() => setIsLoadingTimeline(false));
  };

  // API Call: Fetch Dashboard Stats (Authority only)
  const fetchDashboardStats = () => {
    if (!user || user.role !== 'AUTHORITY') return;
    setIsLoadingDashboardStats(true);
    fetch('http://localhost:8081/api/issues/dashboard-stats', {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${user.token}` },
    })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          setDashboardStats(data);
        } else {
          console.error('Failed to load dashboard stats');
        }
      })
      .catch((err) => console.error('Failed to fetch dashboard stats:', err))
      .finally(() => setIsLoadingDashboardStats(false));
  };


  // API Call: Fetch Issues Assigned to This Worker
  const fetchWorkerIssues = () => {
    if (!user) return;
    setIsLoadingWorkerIssues(true);
    setActionError('');
    fetch('http://localhost:8081/api/issues/worker', {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${user.token}` },
    })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          setWorkerIssues(data);
        } else {
          setActionError('Failed to load your assigned tasks.');
        }
      })
      .catch((err) => {
        setActionError('Network error — failed to fetch assigned tasks.');
        console.error(err);
      })
      .finally(() => setIsLoadingWorkerIssues(false));
  };
  // API Call: Update Worker Task Status (WORKER only)
  const handleUpdateWorkerStatus = (issueId, status) => {
    if (!user) return;
    setIsLoadingStatusUpdate(true);
    setActionError('');
    setActionSuccess('');

    fetch(`http://localhost:8081/api/issues/${issueId}/worker-status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user.token}`,
      },
      body: JSON.stringify({ status }),
    })
      .then(async (res) => {
        if (res.ok) {
          const updated = await res.json();
          setActionSuccess(`Task status updated to ${status.replace('_', ' ')} successfully!`);
          setSelectedWorkerIssue(updated);
          setWorkerIssues((prev) =>
            prev.map((issue) => issue.issueId === updated.issueId ? updated : issue)
          );
        } else {
          const data = await res.json().catch(() => ({}));
          setActionError(data.message || 'Failed to update task status.');
        }
      })
      .catch((err) => {
        setActionError('Network error — failed to update task status.');
        console.error(err);
      })
      .finally(() => setIsLoadingStatusUpdate(false));
  };

  // Helper API Call: Upload multiple files
  const uploadFiles = async (filesList) => {
    if (!filesList || filesList.length === 0) return '';
    const urls = [];
    for (let i = 0; i < filesList.length; i++) {
      const file = filesList[i];
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('http://localhost:8081/api/uploads', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user.token}`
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

  // API Call: Complete Task (WORKER only)
  const handleCompleteTask = async (issueId, files) => {
    if (!user) return;
    setIsLoadingStatusUpdate(true);
    setActionError('');
    setActionSuccess('');
    try {
      const imageUrls = await uploadFiles(files);
      const res = await fetch(`http://localhost:8081/api/issues/${issueId}/complete`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({
          completionComment,
          completionImages: imageUrls
        })
      });
      if (res.ok) {
        const updated = await res.json();
        setActionSuccess('Task completion report submitted successfully!');
        setSelectedWorkerIssue(updated);
        setWorkerIssues((prev) =>
          prev.map((issue) => issue.issueId === updated.issueId ? updated : issue)
        );
        setWorkerAction(null);
        setCompletionComment('');
      } else {
        const data = await res.json().catch(() => ({}));
        setActionError(data.message || 'Failed to submit completion report.');
      }
    } catch (err) {
      setActionError('Error occurred during task completion submission.');
      console.error(err);
    } finally {
      setIsLoadingStatusUpdate(false);
    }
  };

  // API Call: Escalate Task (WORKER only)
  const handleEscalateTask = async (issueId, files) => {
    if (!user) return;
    setIsLoadingStatusUpdate(true);
    setActionError('');
    setActionSuccess('');
    try {
      const imageUrls = await uploadFiles(files);
      const res = await fetch(`http://localhost:8081/api/issues/${issueId}/escalate`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({
          escalationReason,
          escalationImages: imageUrls
        })
      });
      if (res.ok) {
        const updated = await res.json();
        setActionSuccess('Task escalation submitted successfully!');
        setSelectedWorkerIssue(updated);
        setWorkerIssues((prev) =>
          prev.map((issue) => issue.issueId === updated.issueId ? updated : issue)
        );
        setWorkerAction(null);
        setEscalationReason('');
      } else {
        const data = await res.json().catch(() => ({}));
        setActionError(data.message || 'Failed to submit escalation request.');
      }
    } catch (err) {
      setActionError('Error occurred during task escalation submission.');
      console.error(err);
    } finally {
      setIsLoadingStatusUpdate(false);
    }
  };


  // API Call: Fetch Issues Assigned to This Officer
  const fetchOfficerIssues = () => {
    if (!user) return;
    setIsLoadingOfficerIssues(true);
    setActionError('');
    fetch('http://localhost:8081/api/issues/assigned', {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${user.token}` },
    })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          setOfficerIssues(data);
        } else {
          setActionError('Failed to load your assigned issues.');
        }
      })
      .catch((err) => {
        setActionError('Network error — failed to fetch assigned issues.');
        console.error(err);
      })
      .finally(() => setIsLoadingOfficerIssues(false));
  };

  // API Call: Fetch Workers list (OFFICER only)
  const fetchWorkers = () => {
    if (!user) return;
    setIsLoadingWorkers(true);
    fetch('http://localhost:8081/api/users/by-role?role=WORKER', {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${user.token}` },
    })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          setWorkersList(data);
        } else {
          console.error('Failed to load workers list');
        }
      })
      .catch((err) => console.error('Failed to fetch workers:', err))
      .finally(() => setIsLoadingWorkers(false));
  };

  // API Call: Assign Worker to an Issue (OFFICER only)
  const handleAssignWorker = (issueId, workerId) => {
    if (!issueId || !workerId) {
      setActionError('Please select both an issue and a worker.');
      return;
    }
    setIsLoadingWorkerAssign(true);
    setActionError('');
    setActionSuccess('');
    fetch('http://localhost:8081/api/issues/assign-worker', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user.token}`,
      },
      body: JSON.stringify({
        issueId: parseInt(issueId),
        workerId: parseInt(workerId),
      }),
    })
      .then(async (res) => {
        if (res.ok) {
          const updated = await res.json();
          setActionSuccess('Worker assigned successfully!');
          // Immediately patch the local list so the detail panel reflects the new worker
          setOfficerIssues((prev) =>
            prev.map((issue) =>
              issue.issueId === updated.issueId ? updated : issue
            )
          );
          // Also update the detail panel to show the new worker info
          setSelectedOfficerIssue(updated);
          // Full refresh to stay in sync with the server
          fetchOfficerIssues();
        } else {
          const data = await res.json().catch(() => ({}));
          setActionError(data.message || 'Failed to assign worker. Ensure this issue is assigned to you.');
        }
      })
      .catch((err) => {
        setActionError('Network error — failed to assign worker.');
        console.error(err);
      })
      .finally(() => setIsLoadingWorkerAssign(false));
  };


  const handleSubmitRating = async (issueId) => {
    if (!user || !issueId) return;
    setIsSubmittingRating(true);
    setActionError('');
    setActionSuccess('');

    try {
      const res = await fetch(`http://localhost:8081/api/issues/${issueId}/rating`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          rating: ratingDraft.rating,
          comment: ratingDraft.comment,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSelectedIssue(data);
        setActionSuccess('Thank you for submitting your rating.');
        setRatingDraft({ rating: 0, comment: '' });
      } else {
        const errorMessage = data.message || data.error || data.detail || 'Unable to submit your rating right now.';
        setActionError(errorMessage);
      }
    } catch (err) {
      setActionError('Network error — failed to submit rating.');
      console.error(err);
    } finally {
      setIsSubmittingRating(false);
    }
  };

  // Helper date formatter
  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Filtered issues for Authority Assignment Pane.
  //
  // The backend returns `assignedOfficer` as a Long (numeric officer user ID)
  // when an officer is assigned, or null when unassigned.
  // `issue.assignedOfficer == null` safely catches both null and undefined.
  const filteredIssues = authorityIssues.filter((issue) => {
    // --- Assignment status filter ---
    // ALL    → show every issue regardless of assignment.
    // UNASSIGNED → show only issues where no officer has been assigned yet.
    // ASSIGNED   → show only issues where an officer is already assigned.
    if (filterStatus === 'UNASSIGNED' && issue.assignedOfficer != null) return false;
    if (filterStatus === 'ASSIGNED'   && issue.assignedOfficer == null) return false;

    const matchesSearch =
      (issue.title && issue.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (issue.description && issue.description.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = filterCategory === 'ALL' || issue.category === filterCategory;
    const matchesPriority = filterPriority === 'ALL' || issue.priority === filterPriority;

    return matchesSearch && matchesCategory && matchesPriority;
  });

  // Filtered issues for Officer Delegate Pane.
  // `assignedWorker` is a Long (numeric worker user ID) or null.
  const filteredOfficerIssues = officerIssues.filter((issue) => {
    // Worker assignment filter
    if (officerWorkerFilter === 'UNASSIGNED' && issue.assignedWorker != null) return false;
    if (officerWorkerFilter === 'ASSIGNED'   && issue.assignedWorker == null) return false;

    const term = officerSearchTerm.toLowerCase();
    return (
      !term ||
      (issue.title && issue.title.toLowerCase().includes(term)) ||
      (issue.description && issue.description.toLowerCase().includes(term))
    );
  });

  // 1. RENDER AUTHENTICATION VIEW (Logged Out) or LANDING PAGE (Logged In but wants to see landing)
  if (!user || authMode === 'landing') {
    // If authMode is set to login or register, show auth form, otherwise show landing page
    if (authMode === 'login' || authMode === 'register') {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          background: 'linear-gradient(135deg, #f0fdf4 0%, #dbeafe 50%, #f0fdf4 100%)',
          fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
        }}>
          {/* LEFT SIDE - 40% */}
          <div style={{
            width: '40%',
            padding: '3rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.05) 0%, rgba(59, 130, 246, 0.05) 100%)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', zIndex: 1 }}>
              <span style={{ fontSize: '2.5rem', filter: 'drop-shadow(0 2px 8px rgba(34, 197, 94, 0.3))' }}>🏛️</span>
              <span style={{ 
                fontSize: '1.75rem', 
                fontWeight: '800', 
                background: 'linear-gradient(135deg, #22c55e 0%, #3b82f6 50%, #8b5cf6 100%)', 
                WebkitBackgroundClip: 'text', 
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.02em'
              }}>CivicPulse</span>
            </div>

            {/* Content */}
            <div style={{ zIndex: 1 }}>
              {authMode === 'login' ? (
                <>
                  <div style={{ 
                    display: 'inline-block', 
                    padding: '0.5rem 1.25rem', 
                    background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.15), rgba(59, 130, 246, 0.15))',
                    borderRadius: '2rem',
                    marginBottom: '1.5rem',
                    border: '1px solid rgba(34, 197, 94, 0.3)'
                  }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: '700', color: '#22c55e' }}>✨ Welcome Back</span>
                  </div>
                  <h1 style={{ 
                    fontSize: '2.75rem', 
                    fontWeight: '800', 
                    lineHeight: '1.2', 
                    marginBottom: '1rem',
                    color: '#1e293b'
                  }}>
                    Log in to your<br />CivicPulse Account
                  </h1>
                  <p style={{ 
                    fontSize: '1.1rem', 
                    color: '#64748b', 
                    marginBottom: '2.5rem', 
                    lineHeight: '1.6',
                    maxWidth: '400px'
                  }}>
                    Access your dashboard to report, manage and resolve civic issues efficiently.
                  </p>

                  {/* Feature Rows */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {[
                      { icon: '🔒', title: 'Secure & Safe', desc: 'Bank-level security for your data' },
                      { icon: '⚡', title: 'Quick Access', desc: 'Instant access to your dashboard' },
                      { icon: '👥', title: 'Role-Based Dashboards', desc: 'Personalized experience for your role' },
                      { icon: '🔔', title: 'Real-time Updates', desc: 'Stay informed with live notifications' }
                    ].map((feature, idx) => (
                      <div key={idx} style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '1rem',
                        padding: '1rem',
                        background: 'rgba(255, 255, 255, 0.7)',
                        borderRadius: '1rem',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.5)',
                        transition: 'all 0.3s ease'
                      }}>
                        <span style={{ fontSize: '1.75rem' }}>{feature.icon}</span>
                        <div>
                          <div style={{ fontSize: '0.95rem', fontWeight: '700', color: '#1e293b' }}>{feature.title}</div>
                          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{feature.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div style={{ 
                    display: 'inline-block', 
                    padding: '0.5rem 1.25rem', 
                    background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.15), rgba(59, 130, 246, 0.15))',
                    borderRadius: '2rem',
                    marginBottom: '1.5rem',
                    border: '1px solid rgba(34, 197, 94, 0.3)'
                  }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: '700', color: '#22c55e' }}>✨ Create Account</span>
                  </div>
                  <h1 style={{ 
                    fontSize: '2.75rem', 
                    fontWeight: '800', 
                    lineHeight: '1.2', 
                    marginBottom: '1rem',
                    color: '#1e293b'
                  }}>
                    Join CivicPulse
                  </h1>
                  <p style={{ 
                    fontSize: '1.1rem', 
                    color: '#64748b', 
                    marginBottom: '2.5rem', 
                    lineHeight: '1.6',
                    maxWidth: '400px'
                  }}>
                    Create your account and help build better communities together.
                  </p>

                  {/* Feature Cards */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    {[
                      { icon: '🌟', title: 'Make a Difference' },
                      { icon: '📊', title: 'Track Progress' },
                      { icon: '🔍', title: 'Easy & Transparent' },
                      { icon: '🛡️', title: 'Secure & Reliable' }
                    ].map((feature, idx) => (
                      <div key={idx} style={{ 
                        padding: '1.25rem',
                        background: 'rgba(255, 255, 255, 0.7)',
                        borderRadius: '1rem',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.5)',
                        textAlign: 'center',
                        transition: 'all 0.3s ease'
                      }}>
                        <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>{feature.icon}</span>
                        <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#1e293b' }}>{feature.title}</div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Smart City Illustration */}
            <div style={{ 
              position: 'relative',
              height: '200px',
              zIndex: 1
            }}>
              <svg viewBox="0 0 400 200" style={{ width: '100%', height: '100%' }}>
                {/* Ground */}
                <rect x="0" y="160" width="400" height="40" fill="#86efac" opacity="0.3"/>
                
                {/* Buildings */}
                <rect x="20" y="80" width="60" height="80" fill="#3b82f6" opacity="0.2" rx="4"/>
                <rect x="90" y="60" width="50" height="100" fill="#22c55e" opacity="0.2" rx="4"/>
                <rect x="150" y="70" width="70" height="90" fill="#8b5cf6" opacity="0.2" rx="4"/>
                <rect x="230" y="50" width="55" height="110" fill="#3b82f6" opacity="0.2" rx="4"/>
                <rect x="295" y="75" width="65" height="85" fill="#22c55e" opacity="0.2" rx="4"/>
                
                {/* Windows */}
                {[20, 90, 150, 230, 295].map((x, i) => (
                  <g key={i}>
                    {[0, 1, 2].map((row) => (
                      <rect key={row} x={x + 8} y={80 + row * 25} width="8" height="12" fill="white" opacity="0.4" rx="1"/>
                    ))}
                  </g>
                ))}
                
                {/* Trees */}
                <circle cx="50" cy="150" r="15" fill="#22c55e" opacity="0.4"/>
                <rect x="47" y="150" width="6" height="15" fill="#8b4513" opacity="0.3"/>
                <circle cx="350" cy="145" r="18" fill="#22c55e" opacity="0.4"/>
                <rect x="347" y="145" width="6" height="18" fill="#8b4513" opacity="0.3"/>
                
                {/* Bench */}
                <rect x="180" y="155" width="40" height="8" fill="#8b4513" opacity="0.3" rx="2"/>
                <rect x="180" y="163" width="4" height="5" fill="#8b4513" opacity="0.3"/>
                <rect x="216" y="163" width="4" height="5" fill="#8b4513" opacity="0.3"/>
                
                {/* Street Lights */}
                <rect x="120" y="120" width="3" height="40" fill="#64748b" opacity="0.3"/>
                <circle cx="121.5" cy="115" r="6" fill="#fbbf24" opacity="0.4"/>
                <rect x="280" y="115" width="3" height="45" fill="#64748b" opacity="0.3"/>
                <circle cx="281.5" cy="110" r="6" fill="#fbbf24" opacity="0.4"/>
                
                {/* Park Area */}
                <ellipse cx="320" cy="155" rx="30" ry="15" fill="#86efac" opacity="0.3"/>
              </svg>
            </div>

            {/* Floating Background Elements */}
            <div style={{ 
              position: 'absolute',
              top: '10%',
              left: '5%',
              fontSize: '4rem',
              opacity: 0.1,
              animation: 'float 6s ease-in-out infinite'
            }}>🏙️</div>
            <div style={{ 
              position: 'absolute',
              bottom: '20%',
              right: '10%',
              fontSize: '3rem',
              opacity: 0.1,
              animation: 'float 5s ease-in-out infinite 1s'
            }}>🌳</div>
          </div>

          {/* RIGHT SIDE - 60% */}
          <div style={{
            width: '60%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '3rem',
            position: 'relative'
          }}>
            {/* Glass Card */}
            <div style={{
              width: '100%',
              maxWidth: '500px',
              padding: '3rem',
              background: 'rgba(255, 255, 255, 0.85)',
              backdropFilter: 'blur(20px)',
              borderRadius: '2rem',
              boxShadow: '0 25px 50px rgba(0, 0, 0, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.8)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {/* Decorative Gradient */}
              <div style={{
                position: 'absolute',
                top: '-50%',
                right: '-50%',
                width: '100%',
                height: '100%',
                background: 'radial-gradient(circle, rgba(34, 197, 94, 0.1) 0%, transparent 70%)',
                pointerEvents: 'none'
              }}/>

              {/* Card Header */}
              <div style={{ textAlign: 'center', marginBottom: '2rem', position: 'relative', zIndex: 1 }}>
                <div style={{ 
                  fontSize: '3rem', 
                  marginBottom: '1rem',
                  filter: 'drop-shadow(0 4px 8px rgba(34, 197, 94, 0.2))'
                }}>
                  {authMode === 'login' ? '🔐' : '👤'}
                </div>
                <h2 style={{ 
                  fontSize: '2rem', 
                  fontWeight: '800', 
                  color: '#1e293b',
                  marginBottom: '0.5rem'
                }}>
                  {authMode === 'login' ? 'Login' : 'Sign Up'}
                </h2>
                <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
                  {authMode === 'login' ? 'Enter your credentials to access your account' : 'Fill in your details to create your account'}
                </p>
              </div>

              {authError && (
                <div style={{
                  backgroundColor: '#fee2e2',
                  color: '#dc2626',
                  padding: '1rem',
                  borderRadius: '0.75rem',
                  marginBottom: '1.5rem',
                  fontSize: '0.9rem',
                  border: '1px solid #fecaca',
                  position: 'relative',
                  zIndex: 1
                }}>
                  {authError}
                </div>
              )}

              {authSuccess && (
                <div style={{
                  backgroundColor: '#d1fae5',
                  color: '#059669',
                  padding: '1rem',
                  borderRadius: '0.75rem',
                  marginBottom: '1.5rem',
                  fontSize: '0.9rem',
                  border: '1px solid #a7f3d0',
                  position: 'relative',
                  zIndex: 1
                }}>
                  {authSuccess}
                </div>
              )}

              {authMode === 'login' ? (
                <form onSubmit={handleLoginSubmit} style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{
                      display: 'block',
                      fontWeight: '600',
                      fontSize: '0.9rem',
                      color: '#1e293b',
                      marginBottom: '0.5rem'
                    }}>
                      Email
                    </label>
                    <input
                      type="email"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      required
                      placeholder="Enter your email"
                      style={{
                        width: '100%',
                        padding: '0.875rem 1rem',
                        borderRadius: '0.75rem',
                        border: '1px solid #e2e8f0',
                        fontSize: '0.95rem',
                        color: '#1e293b',
                        backgroundColor: 'white',
                        boxSizing: 'border-box',
                        outline: 'none',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                      onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                    />
                  </div>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{
                      display: 'block',
                      fontWeight: '600',
                      fontSize: '0.9rem',
                      color: '#1e293b',
                      marginBottom: '0.5rem'
                    }}>
                      Password
                    </label>
                    <input
                      type="password"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      required
                      placeholder="Enter your password"
                      style={{
                        width: '100%',
                        padding: '0.875rem 1rem',
                        borderRadius: '0.75rem',
                        border: '1px solid #e2e8f0',
                        fontSize: '0.95rem',
                        color: '#1e293b',
                        backgroundColor: 'white',
                        boxSizing: 'border-box',
                        outline: 'none',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                      onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                    />
                  </div>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#64748b', cursor: 'pointer' }}>
                      <input type="checkbox" style={{ cursor: 'pointer' }} />
                      Remember me
                    </label>
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    style={{
                      width: '100%',
                      padding: '1rem',
                      background: 'linear-gradient(135deg, #22c55e, #3b82f6)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.75rem',
                      fontSize: '1rem',
                      fontWeight: '700',
                      cursor: isLoading ? 'not-allowed' : 'pointer',
                      opacity: isLoading ? 0.6 : 1,
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)'
                    }}
                    onMouseEnter={(e) => !isLoading && (e.target.style.transform = 'translateY(-2px)', e.target.style.boxShadow = '0 6px 20px rgba(34, 197, 94, 0.4)')}
                    onMouseLeave={(e) => !isLoading && (e.target.style.transform = 'translateY(0)', e.target.style.boxShadow = '0 4px 15px rgba(34, 197, 94, 0.3)')}
                  >
                    {isLoading ? 'Signing in...' : 'Login'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{
                      display: 'block',
                      fontWeight: '600',
                      fontSize: '0.9rem',
                      color: '#1e293b',
                      marginBottom: '0.5rem'
                    }}>
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={registerForm.fullName}
                      onChange={(e) => setRegisterForm({ ...registerForm, fullName: e.target.value })}
                      required
                      placeholder="Enter your full name"
                      style={{
                        width: '100%',
                        padding: '0.875rem 1rem',
                        borderRadius: '0.75rem',
                        border: '1px solid #e2e8f0',
                        fontSize: '0.95rem',
                        color: '#1e293b',
                        backgroundColor: 'white',
                        boxSizing: 'border-box',
                        outline: 'none',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                      onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                    />
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{
                      display: 'block',
                      fontWeight: '600',
                      fontSize: '0.9rem',
                      color: '#1e293b',
                      marginBottom: '0.5rem'
                    }}>
                      Email
                    </label>
                    <input
                      type="email"
                      value={registerForm.email}
                      onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                      required
                      placeholder="Enter your email"
                      style={{
                        width: '100%',
                        padding: '0.875rem 1rem',
                        borderRadius: '0.75rem',
                        border: '1px solid #e2e8f0',
                        fontSize: '0.95rem',
                        color: '#1e293b',
                        backgroundColor: 'white',
                        boxSizing: 'border-box',
                        outline: 'none',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                      onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                    />
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{
                      display: 'block',
                      fontWeight: '600',
                      fontSize: '0.9rem',
                      color: '#1e293b',
                      marginBottom: '0.5rem'
                    }}>
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={registerForm.phone}
                      onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                      required
                      placeholder="Enter your phone number"
                      style={{
                        width: '100%',
                        padding: '0.875rem 1rem',
                        borderRadius: '0.75rem',
                        border: '1px solid #e2e8f0',
                        fontSize: '0.95rem',
                        color: '#1e293b',
                        backgroundColor: 'white',
                        boxSizing: 'border-box',
                        outline: 'none',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                      onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                    />
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{
                      display: 'block',
                      fontWeight: '600',
                      fontSize: '0.9rem',
                      color: '#1e293b',
                      marginBottom: '0.5rem'
                    }}>
                      District
                    </label>
                    <select
                      value={registerForm.district}
                      onChange={(e) => setRegisterForm({ ...registerForm, district: e.target.value, area: '' })}
                      required
                      style={{
                        width: '100%',
                        padding: '0.875rem 1rem',
                        borderRadius: '0.75rem',
                        border: '1px solid #e2e8f0',
                        fontSize: '0.95rem',
                        color: '#1e293b',
                        backgroundColor: 'white',
                        boxSizing: 'border-box',
                        outline: 'none',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                      onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                    >
                      <option value="">Select District</option>
                      {Object.keys(districtAreaMap).map(district => (
                        <option key={district} value={district}>{district}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{
                      display: 'block',
                      fontWeight: '600',
                      fontSize: '0.9rem',
                      color: '#1e293b',
                      marginBottom: '0.5rem'
                    }}>
                      Area
                    </label>
                    <select
                      value={registerForm.area}
                      onChange={(e) => setRegisterForm({ ...registerForm, area: e.target.value })}
                      required
                      disabled={!registerForm.district}
                      style={{
                        width: '100%',
                        padding: '0.875rem 1rem',
                        borderRadius: '0.75rem',
                        border: '1px solid #e2e8f0',
                        fontSize: '0.95rem',
                        color: '#1e293b',
                        backgroundColor: 'white',
                        boxSizing: 'border-box',
                        outline: 'none',
                        transition: 'all 0.2s ease',
                        opacity: !registerForm.district ? 0.6 : 1
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                      onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                    >
                      <option value="">Select Area</option>
                      {registerForm.district && districtAreaMap[registerForm.district]?.map(area => (
                        <option key={area} value={area}>{area}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{
                      display: 'block',
                      fontWeight: '600',
                      fontSize: '0.9rem',
                      color: '#1e293b',
                      marginBottom: '0.5rem'
                    }}>
                      Password
                    </label>
                    <input
                      type="password"
                      value={registerForm.password}
                      onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                      required
                      placeholder="Create a password"
                      style={{
                        width: '100%',
                        padding: '0.875rem 1rem',
                        borderRadius: '0.75rem',
                        border: '1px solid #e2e8f0',
                        fontSize: '0.95rem',
                        color: '#1e293b',
                        backgroundColor: 'white',
                        boxSizing: 'border-box',
                        outline: 'none',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                      onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                    />
                  </div>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{
                      display: 'block',
                      fontWeight: '600',
                      fontSize: '0.9rem',
                      color: '#1e293b',
                      marginBottom: '0.5rem'
                    }}>
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Confirm your password"
                      style={{
                        width: '100%',
                        padding: '0.875rem 1rem',
                        borderRadius: '0.75rem',
                        border: '1px solid #e2e8f0',
                        fontSize: '0.95rem',
                        color: '#1e293b',
                        backgroundColor: 'white',
                        boxSizing: 'border-box',
                        outline: 'none',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                      onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                    />
                  </div>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.875rem', color: '#64748b', cursor: 'pointer' }}>
                      <input type="checkbox" required style={{ cursor: 'pointer', marginTop: '0.25rem' }} />
                      <span>I agree to the Terms & Conditions and Privacy Policy</span>
                    </label>
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    style={{
                      width: '100%',
                      padding: '1rem',
                      background: 'linear-gradient(135deg, #22c55e, #3b82f6)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.75rem',
                      fontSize: '1rem',
                      fontWeight: '700',
                      cursor: isLoading ? 'not-allowed' : 'pointer',
                      opacity: isLoading ? 0.6 : 1,
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)'
                    }}
                    onMouseEnter={(e) => !isLoading && (e.target.style.transform = 'translateY(-2px)', e.target.style.boxShadow = '0 6px 20px rgba(34, 197, 94, 0.4)')}
                    onMouseLeave={(e) => !isLoading && (e.target.style.transform = 'translateY(0)', e.target.style.boxShadow = '0 4px 15px rgba(34, 197, 94, 0.3)')}
                  >
                    {isLoading ? 'Creating account...' : 'Create Account'}
                  </button>
                </form>
              )}

              <div style={{ marginTop: '1.5rem', textAlign: 'center', position: 'relative', zIndex: 1 }}>
                <button
                  onClick={() => {
                    setAuthMode(authMode === 'login' ? 'register' : 'login');
                    setAuthError('');
                    setAuthSuccess('');
                  }}
                  style={{
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: '#22c55e',
                    fontSize: '0.95rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                  onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                >
                  {authMode === 'login' ? "Don't have an account? Sign Up" : 'Already have an account? Login'}
                </button>
                <button
                  onClick={() => setAuthMode(null)}
                  style={{
                    display: 'block',
                    marginTop: '1rem',
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: '#64748b',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.target.style.color = '#1e293b'}
                  onMouseLeave={(e) => e.target.style.color = '#64748b'}
                >
                  ← Back to Home
                </button>
              </div>
            </div>

            {/* Floating Background Elements */}
            <div style={{ 
              position: 'absolute',
              top: '15%',
              right: '10%',
              fontSize: '5rem',
              opacity: 0.05,
              animation: 'float 7s ease-in-out infinite'
            }}>🏛️</div>
            <div style={{ 
              position: 'absolute',
              bottom: '20%',
              left: '15%',
              fontSize: '4rem',
              opacity: 0.05,
              animation: 'float 6s ease-in-out infinite 1.5s'
            }}>🌆</div>
          </div>

          {/* CSS Animations */}
          <style>{`
            @keyframes float {
              0%, 100% { transform: translateY(0px) rotate(0deg); }
              50% { transform: translateY(-20px) rotate(5deg); }
            }
          `}</style>
        </div>
      );
    }

    return (
      <div style={{ padding: '0' }}>
        <LandingPage 
          onSetAuthMode={setAuthMode} 
          user={user}
          onGoToDashboard={() => {
            // When user is logged in and clicks Dashboard, go to dashboard (set authMode to null)
            // When user is not logged in and clicks Dashboard, go to login
            if (user) {
              setAuthMode(null);
            } else {
              setAuthMode('login');
            }
          }}
          onLogout={handleLogout}
        />
      </div>
    );
  }

  // 1. RENDER LANDING PAGE
  if (authMode === 'landing') {
    return (
      <div style={{ padding: '0' }}>
        <LandingPage 
          onSetAuthMode={setAuthMode} 
          user={user}
          onGoToDashboard={() => {
            // When user is logged in and clicks Dashboard, go to dashboard (set authMode to null)
            // When user is not logged in and clicks Dashboard, go to login
            if (user) {
              setAuthMode(null);
            } else {
              setAuthMode('login');
            }
          }}
          onLogout={handleLogout}
        />
      </div>
    );
  }

  // 2. RENDER AUTH PAGES (Login/Register)
  if (authMode === 'login' || authMode === 'register') {
    return (
      <div style={{ padding: '0' }}>
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #f0fdf4 0%, #dbeafe 50%, #f0fdf4 100%)',
          padding: '2rem'
        }}>
          <div style={{
            width: '100%',
            maxWidth: '480px',
            padding: '3rem',
            background: 'white',
            borderRadius: '1.5rem',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Decorative Header */}
            <div style={{
              textAlign: 'center',
              marginBottom: '2rem'
            }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🏛️</div>
              <h1 style={{
                fontSize: '1.75rem',
                fontWeight: '800',
                background: 'linear-gradient(135deg, #22c55e 0%, #3b82f6 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: '0.5rem'
              }}>
                CivicPulse
              </h1>
              <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
                {authMode === 'login' ? 'Welcome back!' : 'Create your account'}
              </p>
            </div>

            {/* Error/Success Messages */}
            {authError && (
              <div style={{
                padding: '1rem',
                backgroundColor: '#fee2e2',
                border: '1px solid #fecaca',
                borderRadius: '0.75rem',
                color: '#dc2626',
                marginBottom: '1.5rem',
                fontSize: '0.9rem'
              }}>
                {authError}
              </div>
            )}
            {authSuccess && (
              <div style={{
                padding: '1rem',
                backgroundColor: '#dcfce7',
                border: '1px solid #bbf7d0',
                borderRadius: '0.75rem',
                color: '#16a34a',
                marginBottom: '1.5rem',
                fontSize: '0.9rem'
              }}>
                {authSuccess}
              </div>
            )}

            {/* Login Form */}
            {authMode === 'login' ? (
              <form onSubmit={handleLoginSubmit} style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    fontSize: '0.9rem',
                    color: '#1e293b',
                    marginBottom: '0.5rem'
                  }}>
                    Email
                  </label>
                  <input
                    type="email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    required
                    placeholder="Enter your email"
                    style={{
                      width: '100%',
                      padding: '0.875rem 1rem',
                      borderRadius: '0.75rem',
                      border: '1px solid #e2e8f0',
                      fontSize: '0.95rem',
                      color: '#1e293b',
                      backgroundColor: 'white',
                      boxSizing: 'border-box',
                      outline: 'none',
                      transition: 'all 0.2s ease'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    fontSize: '0.9rem',
                    color: '#1e293b',
                    marginBottom: '0.5rem'
                  }}>
                    Password
                  </label>
                  <input
                    type="password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    required
                    placeholder="Enter your password"
                    style={{
                      width: '100%',
                      padding: '0.875rem 1rem',
                      borderRadius: '0.75rem',
                      border: '1px solid #e2e8f0',
                      fontSize: '0.95rem',
                      color: '#1e293b',
                      backgroundColor: 'white',
                      boxSizing: 'border-box',
                      outline: 'none',
                      transition: 'all 0.2s ease'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  style={{
                    width: '100%',
                    padding: '1rem',
                    background: 'linear-gradient(135deg, #22c55e, #3b82f6)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.75rem',
                    fontSize: '1rem',
                    fontWeight: '700',
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    opacity: isLoading ? 0.6 : 1,
                    transition: 'all 0.3s ease',
                    boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)'
                  }}
                  onMouseEnter={(e) => !isLoading && (e.target.style.transform = 'translateY(-2px)', e.target.style.boxShadow = '0 6px 20px rgba(34, 197, 94, 0.4)')}
                  onMouseLeave={(e) => !isLoading && (e.target.style.transform = 'translateY(0)', e.target.style.boxShadow = '0 4px 15px rgba(34, 197, 94, 0.3)')}
                >
                  {isLoading ? 'Signing in...' : 'Login'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    fontSize: '0.9rem',
                    color: '#1e293b',
                    marginBottom: '0.5rem'
                  }}>
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={registerForm.fullName}
                    onChange={(e) => setRegisterForm({ ...registerForm, fullName: e.target.value })}
                    required
                    placeholder="Enter your full name"
                    style={{
                      width: '100%',
                      padding: '0.875rem 1rem',
                      borderRadius: '0.75rem',
                      border: '1px solid #e2e8f0',
                      fontSize: '0.95rem',
                      color: '#1e293b',
                      backgroundColor: 'white',
                      boxSizing: 'border-box',
                      outline: 'none',
                      transition: 'all 0.2s ease'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    fontSize: '0.9rem',
                    color: '#1e293b',
                    marginBottom: '0.5rem'
                  }}>
                    Email
                  </label>
                  <input
                    type="email"
                    value={registerForm.email}
                    onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                    required
                    placeholder="Enter your email"
                    style={{
                      width: '100%',
                      padding: '0.875rem 1rem',
                      borderRadius: '0.75rem',
                      border: '1px solid #e2e8f0',
                      fontSize: '0.95rem',
                      color: '#1e293b',
                      backgroundColor: 'white',
                      boxSizing: 'border-box',
                      outline: 'none',
                      transition: 'all 0.2s ease'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    fontSize: '0.9rem',
                    color: '#1e293b',
                    marginBottom: '0.5rem'
                  }}>
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={registerForm.phone}
                    onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                    required
                    placeholder="Enter your phone number"
                    style={{
                      width: '100%',
                      padding: '0.875rem 1rem',
                      borderRadius: '0.75rem',
                      border: '1px solid #e2e8f0',
                      fontSize: '0.95rem',
                      color: '#1e293b',
                      backgroundColor: 'white',
                      boxSizing: 'border-box',
                      outline: 'none',
                      transition: 'all 0.2s ease'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    fontSize: '0.9rem',
                    color: '#1e293b',
                    marginBottom: '0.5rem'
                  }}>
                    District
                  </label>
                  <select
                    value={registerForm.district}
                    onChange={(e) => setRegisterForm({ ...registerForm, district: e.target.value, area: '' })}
                    required
                    style={{
                      width: '100%',
                      padding: '0.875rem 1rem',
                      borderRadius: '0.75rem',
                      border: '1px solid #e2e8f0',
                      fontSize: '0.95rem',
                      color: '#1e293b',
                      backgroundColor: 'white',
                      boxSizing: 'border-box',
                      outline: 'none',
                      transition: 'all 0.2s ease'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  >
                    <option value="">Select District</option>
                    {Object.keys(districtAreaMap).map(district => (
                      <option key={district} value={district}>{district}</option>
                    ))}
                  </select>
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    fontSize: '0.9rem',
                    color: '#1e293b',
                    marginBottom: '0.5rem'
                  }}>
                    Area
                  </label>
                  <select
                    value={registerForm.area}
                    onChange={(e) => setRegisterForm({ ...registerForm, area: e.target.value })}
                    required
                    disabled={!registerForm.district}
                    style={{
                      width: '100%',
                      padding: '0.875rem 1rem',
                      borderRadius: '0.75rem',
                      border: '1px solid #e2e8f0',
                      fontSize: '0.95rem',
                      color: '#1e293b',
                      backgroundColor: 'white',
                      boxSizing: 'border-box',
                      outline: 'none',
                      transition: 'all 0.2s ease',
                      opacity: !registerForm.district ? 0.6 : 1
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  >
                    <option value="">Select Area</option>
                    {registerForm.district && districtAreaMap[registerForm.district]?.map(area => (
                      <option key={area} value={area}>{area}</option>
                    ))}
                  </select>
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    fontSize: '0.9rem',
                    color: '#1e293b',
                    marginBottom: '0.5rem'
                  }}>
                    Password
                  </label>
                  <input
                    type="password"
                    value={registerForm.password}
                    onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                    required
                    placeholder="Create a password"
                    style={{
                      width: '100%',
                      padding: '0.875rem 1rem',
                      borderRadius: '0.75rem',
                      border: '1px solid #e2e8f0',
                      fontSize: '0.95rem',
                      color: '#1e293b',
                      backgroundColor: 'white',
                      boxSizing: 'border-box',
                      outline: 'none',
                      transition: 'all 0.2s ease'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#22c55e'}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.875rem', color: '#64748b', cursor: 'pointer' }}>
                    <input type="checkbox" required style={{ cursor: 'pointer', marginTop: '0.25rem' }} />
                    <span>I agree to the Terms & Conditions and Privacy Policy</span>
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  style={{
                    width: '100%',
                    padding: '1rem',
                    background: 'linear-gradient(135deg, #22c55e, #3b82f6)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.75rem',
                    fontSize: '1rem',
                    fontWeight: '700',
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    opacity: isLoading ? 0.6 : 1,
                    transition: 'all 0.3s ease',
                    boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)'
                  }}
                  onMouseEnter={(e) => !isLoading && (e.target.style.transform = 'translateY(-2px)', e.target.style.boxShadow = '0 6px 20px rgba(34, 197, 94, 0.4)')}
                  onMouseLeave={(e) => !isLoading && (e.target.style.transform = 'translateY(0)', e.target.style.boxShadow = '0 4px 15px rgba(34, 197, 94, 0.3)')}
                >
                  {isLoading ? 'Creating account...' : 'Create Account'}
                </button>
              </form>
            )}

            <div style={{ marginTop: '1.5rem', textAlign: 'center', position: 'relative', zIndex: 1 }}>
              <button
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setAuthError('');
                  setAuthSuccess('');
                }}
                style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#22c55e',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                {authMode === 'login' ? "Don't have an account? Sign Up" : 'Already have an account? Login'}
              </button>
              <button
                onClick={() => setAuthMode(null)}
                style={{
                  display: 'block',
                  marginTop: '1rem',
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#64748b',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => e.target.style.color = '#1e293b'}
                onMouseLeave={(e) => e.target.style.color = '#64748b'}
              >
                ← Back to Home
              </button>
            </div>

            {/* Floating Background Elements */}
            <div style={{ 
              position: 'absolute',
              top: '15%',
              right: '10%',
              fontSize: '5rem',
              opacity: 0.05,
              animation: 'float 7s ease-in-out infinite'
            }}>🏛️</div>
            <div style={{ 
              position: 'absolute',
              bottom: '20%',
              left: '15%',
              fontSize: '4rem',
              opacity: 0.05,
              animation: 'float 6s ease-in-out infinite 1.5s'
            }}>🌆</div>
          </div>

          {/* CSS Animations */}
          <style>{`
            @keyframes float {
              0%, 100% { transform: translateY(0px) rotate(0deg); }
              50% { transform: translateY(-20px) rotate(5deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  // 3. RENDER DASHBOARD LAYOUT (Logged In)
  if (authMode === null && user.role === 'CITIZEN') {
    return (
      <CitizenDashboard
        user={user}
        setUser={setUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        issuesList={issuesList}
        isLoading={isLoading}
        onReportIssue={handleReportIssue}
        onLogout={handleLogout}
        onGoHome={handleGoHome}
        notifications={notifications}
        unreadCount={unreadCount}
        onNotificationClick={handleNotificationClick}
        onMarkAsRead={markAsRead}
        onMarkAllAsRead={markAllAsRead}
        onClearAll={onClearAll}
        selectedIssue={selectedIssue}
        selectedIssueId={selectedIssueId}
        setSelectedIssueId={setSelectedIssueId}
        onEditIssue={handleEditIssue}
        onDeleteIssue={handleDeleteIssue}
        onSubmitRating={handleSubmitRating}
        ratingDraft={ratingDraft}
        setRatingDraft={setRatingDraft}
        isSubmittingRating={isSubmittingRating}
        actionError={actionError}
        actionSuccess={actionSuccess}
        formatDate={formatDate}
        getSLABadge={getSLABadge}
        getRemainingTime={getRemainingTime}
        isDarkMode={isDarkMode}
        onThemeToggle={() => setIsDarkMode(!isDarkMode)}
        issueTimeline={issueTimeline}
      />
    );
  }

  if (authMode === null && user.role === 'AUTHORITY') {
    return (
      <AuthorityDashboard
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        authorityIssues={authorityIssues}
        officersList={officersList}
        isLoadingIssues={isLoading}
        isLoadingOfficers={isLoadingOfficers}
        isLoadingAssign={isLoadingAssign}
        selectedAssignIssue={selectedAssignIssue}
        setSelectedAssignIssue={setSelectedAssignIssue}
        onAssignOfficer={handleAssignOfficer}
        onUpdateAuthorityStatus={handleUpdateAuthorityStatus}
        authorityAction={authorityAction}
        setAuthorityAction={setAuthorityAction}
        rejectionReason={rejectionReason}
        setRejectionReason={setRejectionReason}
        isLoadingAuthorityUpdate={isLoadingAuthorityUpdate}
        filterCategory={filterCategory}
        setFilterCategory={setFilterCategory}
        filterPriority={filterPriority}
        setFilterPriority={setFilterPriority}
        filterStatus={filterStatus}
        setFilterStatus={filterStatus}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        dashboardStats={dashboardStats}
        isLoadingDashboardStats={isLoadingDashboardStats}
        onLogout={handleLogout}
        onGoHome={handleGoHome}
        isDarkMode={isDarkMode}
        onThemeToggle={() => setIsDarkMode(!isDarkMode)}
        notifications={notifications}
        unreadCount={unreadCount}
        onNotificationClick={handleNotificationClick}
        onMarkAsRead={markAsRead}
        onMarkAllAsRead={markAllAsRead}
        onClearAll={onClearAll}
        actionError={actionError}
        actionSuccess={actionSuccess}
        formatDate={formatDate}
        getSLABadge={getSLABadge}
        getRemainingTime={getRemainingTime}
        issueTimeline={issueTimeline}
        fetchOfficersByArea={fetchOfficersByArea}
      />
    );
  }

  if (authMode === null && user.role === 'OFFICER') {
    return (
      <OfficerDashboard
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        officerIssues={officerIssues}
        workersList={workersList}
        isLoadingOfficerIssues={isLoading}
        isLoadingWorkers={isLoadingWorkers}
        isLoadingWorkerAssign={isLoadingWorkerAssign}
        selectedOfficerIssue={selectedOfficerIssue}
        setSelectedOfficerIssue={setSelectedOfficerIssue}
        onAssignWorker={handleAssignWorker}
        officerWorkerFilter={officerWorkerFilter}
        setOfficerWorkerFilter={setOfficerWorkerFilter}
        officerSearchTerm={officerSearchTerm}
        setOfficerSearchTerm={setOfficerSearchTerm}
        officerSelectedWorkerId={officerSelectedWorkerId}
        setOfficerSelectedWorkerId={setOfficerSelectedWorkerId}
        onLogout={handleLogout}
        isDarkMode={isDarkMode}
        onThemeToggle={() => setIsDarkMode(!isDarkMode)}
        notifications={notifications}
        unreadCount={unreadCount}
        onNotificationClick={handleNotificationClick}
        onMarkAsRead={markAsRead}
        onMarkAllAsRead={markAllAsRead}
        onClearAll={onClearAll}
        actionError={actionError}
        actionSuccess={actionSuccess}
        formatDate={formatDate}
        getSLABadge={getSLABadge}
        getRemainingTime={getRemainingTime}
        issueTimeline={issueTimeline}
        fetchWorkersWithDetails={fetchWorkersWithDetails}
        onGoHome={handleGoHome}
      />
    );
  }

  if (authMode === null && user.role === 'WORKER') {
    return (
      <WorkerDashboard
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        workerIssues={workerIssues}
        isLoadingWorkerIssues={isLoading}
        selectedWorkerIssue={selectedWorkerIssue}
        setSelectedWorkerIssue={setSelectedWorkerIssue}
        onUpdateWorkerStatus={handleUpdateWorkerStatus}
        onCompleteTask={handleCompleteTask}
        onEscalateTask={handleEscalateTask}
        workerAction={workerAction}
        setWorkerAction={setWorkerAction}
        completionComment={completionComment}
        setCompletionComment={setCompletionComment}
        escalationReason={escalationReason}
        setEscalationReason={setEscalationReason}
        isLoadingStatusUpdate={isLoadingStatusUpdate}
        onLogout={handleLogout}
        isDarkMode={isDarkMode}
        onThemeToggle={() => setIsDarkMode(!isDarkMode)}
        notifications={notifications}
        unreadCount={unreadCount}
        onNotificationClick={handleNotificationClick}
        onMarkAsRead={markAsRead}
        onMarkAllAsRead={markAllAsRead}
        onClearAll={onClearAll}
        actionError={actionError}
        actionSuccess={actionSuccess}
        formatDate={formatDate}
        getSLABadge={getSLABadge}
        getRemainingTime={getRemainingTime}
        issueTimeline={issueTimeline}
        onGoHome={handleGoHome}
      />
    );
  }

  // Fallback for unknown roles
  console.log('Unknown user role:', user?.role);
  return (
    <div style={{ padding: '40px', textAlign: 'center' }}>
      <h1>Unknown User Role</h1>
      <p>Your role ({user?.role}) is not recognized. Please contact support.</p>
      <button onClick={handleLogout} style={{ padding: '12px 24px', marginTop: '20px' }}>
        Logout
      </button>
    </div>
  );
}

export default App;