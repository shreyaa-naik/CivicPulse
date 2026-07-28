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
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  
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
  const [filterStatus, setFilterStatus] = useState('UNASSIGNED');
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

      if (token && role) {
        setUser({ token, role, fullName, email, userId, district: district || '', area: area || '' });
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
    setFilterStatus('UNASSIGNED');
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

          const loggedInUser = {
            token: data.token,
            role: data.role,
            fullName: data.fullName,
            email: data.email,
            userId: data.userId,
            district: data.district || '',
            area: data.area || ''
          };
          setUser(loggedInUser);
          setLoginForm({ email: '', password: '' });
          setActiveTab('overview');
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
    if (!dateString) return 'N/A';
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

  // 1. RENDER AUTHENTICATION VIEW (Logged Out)
  if (!user) {
    // If authMode is set to login or register, show auth form, otherwise show landing page
    if (authMode === 'login' || authMode === 'register') {
      return (
        <div className="auth-container" style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}>
          <div className="auth-card" style={{
            backgroundColor: 'white',
            padding: '40px',
            borderRadius: '20px',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            width: '100%',
            maxWidth: '450px',
            boxSizing: 'border-box'
          }}>
            <div className="auth-header" style={{ textAlign: 'center', marginBottom: '30px' }}>
              <div className="auth-logo" style={{
                fontSize: '28px',
                fontWeight: '800',
                color: '#667eea',
                letterSpacing: '-1px',
                marginBottom: '8px'
              }}>
                CivicPulse
              </div>
              <div className="auth-subtitle" style={{ color: '#64748b', fontSize: '14px' }}>
                {authMode === 'login' ? 'Sign in to your account' : 'Create a new account'}
              </div>
            </div>

            {authError && (
              <div style={{
                backgroundColor: '#fee2e2',
                color: '#dc2626',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '20px',
                fontSize: '14px'
              }}>
                {authError}
              </div>
            )}

            {authSuccess && (
              <div style={{
                backgroundColor: '#d1fae5',
                color: '#059669',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '20px',
                fontSize: '14px'
              }}>
                {authSuccess}
              </div>
            )}

            {authMode === 'login' ? (
              <form onSubmit={handleLoginSubmit}>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    fontSize: '14px',
                    color: '#1e293b',
                    marginBottom: '8px'
                  }}>
                    Email
                  </label>
                  <input
                    type="email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '15px',
                      color: '#1e293b',
                      backgroundColor: 'white',
                      boxSizing: 'border-box',
                      outline: 'none'
                    }}
                  />
                </div>
                <div style={{ marginBottom: '24px' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    fontSize: '14px',
                    color: '#1e293b',
                    marginBottom: '8px'
                  }}>
                    Password
                  </label>
                  <input
                    type="password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '15px',
                      color: '#1e293b',
                      backgroundColor: 'white',
                      boxSizing: 'border-box',
                      outline: 'none'
                    }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  style={{
                    width: '100%',
                    padding: '14px',
                    backgroundColor: '#667eea',
                    color: 'white',
                    border: 'none',
                    borderRadius: '10px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    opacity: isLoading ? 0.6 : 1,
                    transition: 'all 0.2s ease'
                  }}
                >
                  {isLoading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit}>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    fontSize: '14px',
                    color: '#1e293b',
                    marginBottom: '8px'
                  }}>
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={registerForm.fullName}
                    onChange={(e) => setRegisterForm({ ...registerForm, fullName: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '15px',
                      color: '#1e293b',
                      backgroundColor: 'white',
                      boxSizing: 'border-box',
                      outline: 'none'
                    }}
                  />
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    fontSize: '14px',
                    color: '#1e293b',
                    marginBottom: '8px'
                  }}>
                    Email
                  </label>
                  <input
                    type="email"
                    value={registerForm.email}
                    onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '15px',
                      color: '#1e293b',
                      backgroundColor: 'white',
                      boxSizing: 'border-box',
                      outline: 'none'
                    }}
                  />
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    fontSize: '14px',
                    color: '#1e293b',
                    marginBottom: '8px'
                  }}>
                    Password
                  </label>
                  <input
                    type="password"
                    value={registerForm.password}
                    onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '15px',
                      color: '#1e293b',
                      backgroundColor: 'white',
                      boxSizing: 'border-box',
                      outline: 'none'
                    }}
                  />
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    fontSize: '14px',
                    color: '#1e293b',
                    marginBottom: '8px'
                  }}>
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={registerForm.phone}
                    onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '15px',
                      color: '#1e293b',
                      backgroundColor: 'white',
                      boxSizing: 'border-box',
                      outline: 'none'
                    }}
                  />
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    fontSize: '14px',
                    color: '#1e293b',
                    marginBottom: '8px'
                  }}>
                    District
                  </label>
                  <select
                    value={registerForm.district}
                    onChange={(e) => setRegisterForm({ ...registerForm, district: e.target.value, area: '' })}
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '15px',
                      color: '#1e293b',
                      backgroundColor: 'white',
                      boxSizing: 'border-box',
                      outline: 'none'
                    }}
                  >
                    <option value="">Select District</option>
                    {Object.keys(districtAreaMap).map(district => (
                      <option key={district} value={district}>{district}</option>
                    ))}
                  </select>
                </div>
                <div style={{ marginBottom: '24px' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '600',
                    fontSize: '14px',
                    color: '#1e293b',
                    marginBottom: '8px'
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
                      padding: '12px 16px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '15px',
                      color: '#1e293b',
                      backgroundColor: 'white',
                      boxSizing: 'border-box',
                      outline: 'none',
                      opacity: !registerForm.district ? 0.6 : 1
                    }}
                  >
                    <option value="">Select Area</option>
                    {registerForm.district && districtAreaMap[registerForm.district]?.map(area => (
                      <option key={area} value={area}>{area}</option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  style={{
                    width: '100%',
                    padding: '14px',
                    backgroundColor: '#667eea',
                    color: 'white',
                    border: 'none',
                    borderRadius: '10px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    opacity: isLoading ? 0.6 : 1,
                    transition: 'all 0.2s ease'
                  }}
                >
                  {isLoading ? 'Creating account...' : 'Create Account'}
                </button>
              </form>
            )}

            <div style={{ marginTop: '24px', textAlign: 'center' }}>
              <button
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setAuthError('');
                  setAuthSuccess('');
                }}
                style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#667eea',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                {authMode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
              </button>
              <button
                onClick={() => setAuthMode(null)}
                style={{
                  display: 'block',
                  marginTop: '16px',
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#64748b',
                  fontSize: '14px',
                  cursor: 'pointer',
                  width: '100%'
                }}
              >
                ← Back to Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div style={{ padding: '0' }}>
        <LandingPage onSetAuthMode={setAuthMode} />
      </div>
    );
  }

  // 2. RENDER DASHBOARD LAYOUT (Logged In)
  if (user.role === 'CITIZEN') {
    return (
      <CitizenDashboard
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        issuesList={issuesList}
        isLoading={isLoading}
        onReportIssue={handleReportIssue}
        onLogout={handleLogout}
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

  if (user.role === 'AUTHORITY') {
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
        setFilterStatus={setFilterStatus}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        dashboardStats={dashboardStats}
        isLoadingDashboardStats={isLoadingDashboardStats}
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
        fetchOfficersByArea={fetchOfficersByArea}
      />
    );
  }

  if (user.role === 'OFFICER') {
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
      />
    );
  }

  if (user.role === 'WORKER') {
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