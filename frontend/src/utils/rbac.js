// Role-Based Access Control (RBAC) configuration for frontend routes and features

export const ROLES = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  FINANCE: 'FINANCE',
  AUDITOR: 'AUDITOR',
  OPERATOR: 'OPERATOR',
  USER: 'USER',
};

// Map normalized role names (from backend ROLE_* or display strings) to canonical ROLES
export function normalizeRole(role) {
  if (!role) return ROLES.USER;
  const upper = String(role).toUpperCase().replace(/^ROLE_/, '');
  if (upper.includes('ADMIN')) return ROLES.ADMIN;
  if (upper.includes('MANAGER')) return ROLES.MANAGER;
  if (upper.includes('FINANCE')) return ROLES.FINANCE;
  if (upper.includes('AUDITOR')) return ROLES.AUDITOR;
  if (upper.includes('OPERATOR')) return ROLES.OPERATOR;
  return ROLES.USER;
}

export const PAGE_ROLES = {
  dashboard: [ROLES.ADMIN, ROLES.MANAGER, ROLES.FINANCE, ROLES.AUDITOR, ROLES.OPERATOR, ROLES.USER],
  documents: [ROLES.ADMIN, ROLES.MANAGER, ROLES.FINANCE, ROLES.AUDITOR, ROLES.OPERATOR, ROLES.USER],
  upload: [ROLES.ADMIN, ROLES.MANAGER, ROLES.OPERATOR, ROLES.USER],
  'ocr-review': [ROLES.ADMIN, ROLES.MANAGER, ROLES.OPERATOR],
  validation: [ROLES.ADMIN, ROLES.MANAGER, ROLES.FINANCE, ROLES.OPERATOR],
  workflow: [ROLES.ADMIN, ROLES.MANAGER, ROLES.FINANCE],
  erp: [ROLES.ADMIN, ROLES.FINANCE],
  reports: [ROLES.ADMIN, ROLES.MANAGER, ROLES.FINANCE, ROLES.AUDITOR],
  audit: [ROLES.ADMIN, ROLES.MANAGER, ROLES.FINANCE, ROLES.AUDITOR],
  notifications: [ROLES.ADMIN, ROLES.MANAGER, ROLES.FINANCE, ROLES.AUDITOR, ROLES.OPERATOR, ROLES.USER],
  users: [ROLES.ADMIN],
  settings: [ROLES.ADMIN],
};

export function canAccessPage(role, pageId) {
  const allowed = PAGE_ROLES[pageId];
  if (!allowed) return true;
  const normalized = normalizeRole(role);
  return allowed.includes(normalized);
}
