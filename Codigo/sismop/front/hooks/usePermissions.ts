'use client';

import { useAuth } from '@/contexts/AuthContext';

export const usePermissions = () => {
  const { user, hasRole } = useAuth();

  const permissions = {
    // Client permissions
    canViewDashboard: () => hasRole('CLIENTE'),
    canAccessClientArea: () => hasRole('CLIENTE'),
    
    // Backoffice permissions
    canManageClients: () => hasRole('BACKOFFICE'),
    canAccessBackoffice: () => hasRole('BACKOFFICE'),
    canViewAllData: () => hasRole('BACKOFFICE'),
    
    // General permissions
    isAuthenticated: () => !!user,
    hasAnyRole: (roles: string[]) => roles.some(role => hasRole(role)),
    
    // User info
    getCurrentUser: () => user,
    getUserRoles: () => user?.roles || [],
  };

  return permissions;
};
