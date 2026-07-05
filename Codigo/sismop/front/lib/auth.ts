import api from './api';
import { LoginRequest, SignupRequest, AuthResponse, MessageResponse, User } from '@/types/auth';
import Cookies from 'js-cookie';

export const authService = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/v1/auth/signin', credentials);
    const { accessToken, ...userData } = response.data;
    
    // Store token in cookie
    Cookies.set('token', accessToken, { expires: 1 }); // 1 day
    
    return response.data;
  },

  async signup(userData: SignupRequest): Promise<MessageResponse> {
    const response = await api.post<MessageResponse>('/api/v1/auth/signup', userData);
    return response.data;
  },

  async logout(): Promise<void> {
    try {
      await api.post('/api/v1/auth/signout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Always remove token from cookie
      Cookies.remove('token');
    }
  },

  async validateToken(): Promise<User | null> {
    try {
      const token = this.getToken();
      if (!token) {
        return null;
      }

      const response = await api.post('/api/v1/auth/validate', {}, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      // If validation is successful, fetch user details from the dedicated endpoint
      try {
        const userDetails = await this.getUserDetails();
        if (userDetails && userDetails.roles && userDetails.roles.length > 0) {
          console.log('Using user details from endpoint');
          return userDetails;
        } else {
          console.log('User details endpoint returned incomplete data, falling back to JWT');
        }
      } catch (userError) {
        console.log('User details endpoint failed, using JWT data:', userError);
      }

      // Fallback to JWT data if user details endpoint is not available or incomplete
      console.log('Falling back to JWT token data');
      return this.decodeToken(token);
    } catch (error) {
      console.error('Token validation failed:', error);
      this.clearAuth();
      return null;
    }
  },

  async getUserDetails(): Promise<User | null> {
    try {
      const response = await api.get('/api/v1/usuarios/me');
      const userData = response.data;
      
      console.log('Raw user data from /usuarios/me:', userData);
      
      // Map the response to our User interface
      // Tipo pode vir como string ou objeto enum
      let tipo = userData.tipo || userData.tipoUsuario;
      if (tipo && typeof tipo === 'object') {
        tipo = tipo.name || tipo.toString();
      }
      tipo = tipo ? String(tipo).toUpperCase() : null;
      
      const roles = userData.roles || userData.authorities || (tipo ? [`ROLE_${tipo}`] : []);
      
      const user = {
        id: userData.id || 0,
        name: userData.nome || userData.name || userData.username || '',
        email: userData.email || '',
        roles: Array.isArray(roles) ? roles : [roles],
        tipo: tipo // Add tipo field directly (uppercase: CLIENTE, BACKOFFICE)
      };
      
      console.log('Mapped user with tipo:', user);
      return user;
    } catch (error) {
      console.error('Failed to fetch user details:', error);
      throw error;
    }
  },

  decodeToken(token: string): User | null {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        window.atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );

      const payload = JSON.parse(jsonPayload);
      
      // Try different possible role field names
      const roles = payload.authorities || payload.roles || payload.role || [];
      
      const user = {
        id: payload.sub ? parseInt(payload.sub) : 0,
        name: payload.nome || payload.name || '',
        email: payload.email || '',
        roles: Array.isArray(roles) ? roles : [roles]
      };
      
      return user;
    } catch (error) {
      console.error('Failed to decode token:', error);
      return null;
    }
  },

  hasRole(user: User | null, role: string): boolean {
    console.log('hasRole called with:', { user, role });
    
    if (!user || !user.roles) {
      console.log('No user or roles found');
      return false;
    }
    
    const hasRole = user.roles.includes(role) || 
           user.roles.includes(`ROLE_${role}`) ||
           user.roles.some(userRole => userRole.toLowerCase() === role.toLowerCase()) ||
           user.roles.some(userRole => userRole.toLowerCase() === `role_${role.toLowerCase()}`);
    
    console.log('Role check result:', { userRoles: user.roles, requiredRole: role, hasRole });
    return hasRole;
  },

  clearAuth(): void {
    Cookies.remove('token');
  },

  getToken(): string | undefined {
    return Cookies.get('token');
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
};
