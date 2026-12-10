import React, { createContext, useContext, useState, useEffect } from 'react';
import { MOCK_DOCUMENTS, MOCK_NOTIFICATIONS, MOCK_USERS, MOCK_AUDIT_LOGS } from '../utils/mockData';

const AppContext = createContext();

// Valid page names for URL routing
const VALID_PAGES = [
  'login', 'dashboard', 'documents', 'upload', 'ocr-review',
  'validation', 'workflow', 'erp', 'reports', 'audit',
  'notifications', 'users', 'settings'
];

// Read initial page from URL path
const getPageFromUrl = () => {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, ''); // trim slashes
  if (path && VALID_PAGES.includes(path)) {
    return path;
  }
  return null; // no valid page in URL
};

export const AppProvider = ({ children }) => {
  const [activePage, setActivePage] = useState(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) return 'login';
    // Check URL for a valid page, otherwise default to dashboard
    const urlPage = getPageFromUrl();
    return urlPage && urlPage !== 'login' ? urlPage : 'dashboard';
  });
  const [theme, setTheme] = useState('dark'); // 'dark' default for modern executive look
  const [authToken, setAuthToken] = useState(() => localStorage.getItem('auth_token') || null);
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem('auth_user');
    if (savedUser) {
      try {
        const u = JSON.parse(savedUser);
        return {
          id: u.id,
          name: u.username || 'Alexander Wright',
          email: u.email,
          role: u.roles?.[0]?.replace('ROLE_', '') || u.designation || 'Admin User',
          designation: u.designation,
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
          status: u.status || 'Active'
        };
      } catch (e) {
        // Fallback to default
      }
    }
    return MOCK_USERS[0];
  });
  const [currentRole, setCurrentRole] = useState(() => currentUser?.role || 'Admin User');
  const [documents, setDocuments] = useState(MOCK_DOCUMENTS);
  const [selectedDocId, setSelectedDocId] = useState('INV-2024-0001');
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [auditLogs, setAuditLogs] = useState(MOCK_AUDIT_LOGS);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Sync URL with activePage
  useEffect(() => {
    const urlPath = activePage === 'dashboard' ? '/' : `/${activePage}`;
    if (window.location.pathname !== urlPath) {
      window.history.pushState({ page: activePage }, '', urlPath);
    }
  }, [activePage]);

  // Handle browser back/forward navigation
  useEffect(() => {
    const handlePopState = (event) => {
      if (event.state?.page && VALID_PAGES.includes(event.state.page)) {
        setActivePage(event.state.page);
      } else {
        const urlPage = getPageFromUrl();
        if (urlPage) {
          setActivePage(urlPage);
        } else {
          // Root "/" means dashboard (if authenticated) or login
          setActivePage(authToken ? 'dashboard' : 'login');
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [authToken]);

  // Authenticate user & sync state
  const loginUser = (authData) => {
    if (authData?.accessToken) {
      setAuthToken(authData.accessToken);
    }
    if (authData?.user) {
      const u = authData.user;
      const formattedRole = u.roles?.[0]?.replace('ROLE_', '') || u.designation || 'Admin User';
      const userObj = {
        id: u.id,
        name: u.username || u.email.split('@')[0],
        email: u.email,
        role: formattedRole,
        designation: u.designation || 'Corporate User',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        status: u.status || 'Active'
      };
      setCurrentUser(userObj);
      setCurrentRole(formattedRole);
    }
    setActivePage('dashboard');
    showToast(`Welcome back, ${authData?.user?.username || 'User'}! Authenticated via JWT.`, 'success');
    logAudit('User Login', `Authenticated session for ${authData?.user?.email || 'User'}`);
  };

  // Sign out user
  const logoutUser = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('auth_user');
    setAuthToken(null);
    setActivePage('login');
    showToast('Signed out of system session', 'info');
    logAudit('User Logout', `Session ended for ${currentUser.email}`);
  };

  // Sync theme class to document elem
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Toast trigger helper
  const showToast = (message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => setToast(null), 4000);
  };

  // Helper to add audit log
  const logAudit = (action, details) => {
    const newLog = {
      id: `LOG-${Date.now().toString().slice(-4)}`,
      time: new Date().toLocaleString(),
      user: currentUser.name,
      action,
      details,
      ip: '192.168.1.10',
      hash: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // Role Switcher
  const changeRole = (roleName) => {
    setCurrentRole(roleName);
    const foundUser = MOCK_USERS.find(u => u.role === roleName) || MOCK_USERS[0];
    setCurrentUser(foundUser);
    showToast(`Switched active view role to: ${roleName}`, 'info');
    logAudit('Role Switch', `Switched active role context to ${roleName}`);
  };

  // Document upload handler
  const addDocument = (newDoc) => {
    setDocuments(prev => [newDoc, ...prev]);
    setSelectedDocId(newDoc.id);
    showToast(`Uploaded invoice ${newDoc.name} successfully! OCR queueing initiated.`, 'success');
    logAudit('Uploaded Document', `Document ${newDoc.id} uploaded to queue`);
  };

  // Document status updater
  const updateDocumentStatus = (docId, newStatus, stage, comments = '') => {
    setDocuments(prev => prev.map(doc => {
      if (doc.id === docId) {
        const updatedWorkflow = doc.approvalWorkflow ? [...doc.approvalWorkflow] : [];
        const currentStageIdx = updatedWorkflow.findIndex(w => w.step.toLowerCase().includes(currentRole.toLowerCase().split(' ')[0]));
        
        if (currentStageIdx !== -1) {
          updatedWorkflow[currentStageIdx] = {
            ...updatedWorkflow[currentStageIdx],
            status: newStatus === 'Processed' ? 'Approved' : newStatus,
            timestamp: new Date().toLocaleString(),
            comments: comments || updatedWorkflow[currentStageIdx].comments
          };
        }

        return {
          ...doc,
          status: newStatus,
          approvalStage: stage || doc.approvalStage,
          approvalWorkflow: updatedWorkflow
        };
      }
      return doc;
    }));

    showToast(`Document ${docId} updated to ${newStatus}`, newStatus === 'Rejected' ? 'error' : 'success');
    logAudit('Workflow Action', `Document ${docId} set to ${newStatus} (${comments})`);
  };

  // OCR Field Edit Handler
  const updateOcrField = (docId, fieldKey, newValue) => {
    setDocuments(prev => prev.map(doc => {
      if (doc.id === docId) {
        const updatedFields = doc.ocrFields.map(f => {
          if (f.key === fieldKey) {
            return { ...f, value: newValue, status: 'Valid', confidence: 100 };
          }
          return f;
        });
        return { ...doc, ocrFields: updatedFields, ocrConfidence: 99.8 };
      }
      return doc;
    }));
    showToast(`Field ${fieldKey} updated successfully`, 'success');
    logAudit('OCR Manual Correction', `Field ${fieldKey} corrected to "${newValue}" in document ${docId}`);
  };

  // ERP Sync Trigger
  const triggerErpSync = (docId, erpSystem = 'SAP S/4HANA') => {
    setDocuments(prev => prev.map(doc => {
      if (doc.id === docId) {
        return { ...doc, erpSyncStatus: `Synced (${erpSystem})` };
      }
      return doc;
    }));
    showToast(`Document ${docId} successfully posted to ${erpSystem}`, 'success');
    logAudit('ERP Integration', `Document ${docId} posted to ${erpSystem}`);
  };

  const selectedDocument = documents.find(d => d.id === selectedDocId) || documents[0];

  return (
    <AppContext.Provider value={{
      activePage,
      setActivePage,
      theme,
      setTheme,
      currentRole,
      currentUser,
      changeRole,
      authToken,
      loginUser,
      logoutUser,
      documents,
      selectedDocId,
      setSelectedDocId,
      selectedDocument,
      addDocument,
      updateDocumentStatus,
      updateOcrField,
      triggerErpSync,
      notifications,
      setNotifications,
      auditLogs,
      searchQuery,
      setSearchQuery,
      toast,
      showToast,
      isSidebarOpen,
      setIsSidebarOpen,
      logAudit
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
