'use client';

import React, { ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import PageLoading from './PageLoading';
import toast from 'react-hot-toast';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: string;
  fallbackPath?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
  fallbackPath = '/signin'
}) => {
  const { user, loading, validateAndRefreshUser } = useAuth();
  const router = useRouter();
  const [isValidating, setIsValidating] = useState(true);

  useEffect(() => {
    const checkAccess = async () => {
      console.log('ProtectedRoute checkAccess called:', { user, loading, requiredRole });
      setIsValidating(true);
      
      // If still loading initial auth state, wait
      if (loading) {
        console.log('Still loading auth state');
        setIsValidating(false);
        return;
      }

      // If no user is authenticated, redirect to signin
      if (!user) {
        console.log('No user found, redirecting to signin');
        toast.error('Acesso negado. Faça login para continuar.');
        router.push(fallbackPath);
        setIsValidating(false);
        return;
      }

      // If a specific role is required, check it
      if (requiredRole) {
        // Check both roles array and tipo field
        const userTipo = user.tipo?.toUpperCase();
        const requiredRoleUpper = requiredRole.toUpperCase();
        
        const hasRequiredRole = 
          // Check tipo field (CLIENTE, BACKOFFICE)
          userTipo === requiredRoleUpper ||
          // Check roles array
          user.roles?.includes(requiredRole) || 
          user.roles?.includes(`ROLE_${requiredRole}`) ||
          user.roles?.some(role => role.toUpperCase() === requiredRoleUpper) ||
          user.roles?.some(role => role.toUpperCase() === `ROLE_${requiredRoleUpper}`);
        
        console.log('Role check in ProtectedRoute:', {
          userTipo: user.tipo,
          userRoles: user.roles,
          requiredRole,
          hasRequiredRole
        });
        
        if (!hasRequiredRole) {
          console.log('Role check failed, redirecting to home');
          toast.error('Acesso negado. Você não tem permissão para acessar esta página.');
          router.push('/');
          setIsValidating(false);
          return;
        }
      }

      console.log('Access granted');
      setIsValidating(false);
    };

    checkAccess();
  }, [user, loading, requiredRole, router, fallbackPath]);

  // Show loading while validating access
  if (loading || isValidating) {
    return <PageLoading><div className="text-gray-700 dark:text-gray-300">Carregando...</div></PageLoading>;
  }

  // If user exists and has required role (if specified), render children
  if (user) {
    if (!requiredRole) {
      return <>{children}</>;
    }
    
    // Check both tipo and roles
    const userTipo = user.tipo?.toUpperCase();
    const requiredRoleUpper = requiredRole.toUpperCase();
    const hasRequiredRole = 
      userTipo === requiredRoleUpper ||
      user.roles?.includes(requiredRole) || 
      user.roles?.includes(`ROLE_${requiredRole}`) ||
      user.roles?.some(role => role.toUpperCase() === requiredRoleUpper);
    
    if (hasRequiredRole) {
      return <>{children}</>;
    }
  }

  // Fallback loading state
  return <PageLoading><div className="text-gray-700 dark:text-gray-300">Verificando permissões...</div></PageLoading>;
};

export default ProtectedRoute;
