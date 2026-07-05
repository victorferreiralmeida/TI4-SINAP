import api from './api';

export type UsuarioTipo = 'CLIENTE' | 'BACKOFFICE';

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  telefone?: string;
  tipo: UsuarioTipo; // Corrigido: backend retorna 'tipo', não 'tipoUsuario'
  status: 'ATIVO' | 'INATIVO';
  ultimoAcesso?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UsuarioCreateRequest {
  nome: string;
  email: string;
  senha: string;
  telefone?: string;
  tipo: UsuarioTipo;
}

export interface VincularUsuarioClienteRequest {
  usuarioId: string;
  clienteId: string;
}

export interface ClienteUsuarioResponse {
  clienteId: string;
  clienteRazaoSocial: string;
  clienteCnpj: string;
  usuarioId: string;
  usuarioNome: string;
  usuarioEmail: string;
  dataVinculo: string;
  ativo: boolean;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export const usersService = {
  async createUser(payload: UsuarioCreateRequest) {
    const res = await api.post('/api/v1/usuarios', payload);
    return res.data;
  },

  async getAllUsers(page = 0, size = 20, sortBy = 'nome', sortDir: 'asc' | 'desc' = 'asc'): Promise<Usuario[]> {
    try {
      // Tentar primeiro o endpoint normal
      const res = await api.get('/api/v1/usuarios', { params: { page, size, sortBy, sortDir } });
      // Handle paginated response
      if (res.data && res.data.content) {
        return res.data.content;
      }
      // Handle direct array response
      if (Array.isArray(res.data)) {
        return res.data;
      }
      // Fallback
      return [];
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
      // Se falhar, tentar endpoint de debug
      try {
        console.log('Tentando endpoint de debug...');
        const debugRes = await api.get('/api/v1/usuarios/debug');
        return Array.isArray(debugRes.data) ? debugRes.data : [];
      } catch (debugError) {
        console.error('Erro no endpoint de debug também:', debugError);
        throw error; // Lançar o erro original
      }
    }
  },

  async getUsuariosPaginated(
    page = 0,
    size = 10,
    sortBy = 'nome',
    sortDir: 'asc' | 'desc' = 'asc',
    search?: string
  ): Promise<PagedResponse<Usuario>> {
    const params: any = { page, size, sortBy, sortDir };
    if (search) {
      params.search = search;
    }
    const res = await api.get('/api/v1/usuarios', { params });
    return res.data;
  },

  async listUsuarios(page = 0, size = 20, sortBy = 'nome', sortDir: 'asc' | 'desc' = 'asc') {
    const res = await api.get('/api/v1/usuarios', { params: { page, size, sortBy, sortDir } });
    return res.data;
  },

  async listUsuariosByTipo(tipo: UsuarioTipo, page = 0, size = 50) {
    const res = await api.get(`/api/v1/usuarios/tipo/${tipo}`, { params: { page, size } });
    return res.data;
  },

  async deleteUser(id: string) {
    // Note: This endpoint might not exist yet in the backend
    const res = await api.delete(`/api/v1/usuarios/${id}`);
    return res.data;
  },

  async updateUser(id: string, payload: Partial<UsuarioCreateRequest>) {
    // Note: This endpoint might not exist yet in the backend
    const res = await api.put(`/api/v1/usuarios/${id}`, payload);
    return res.data;
  },

  async vincularUsuarioAoCliente(payload: VincularUsuarioClienteRequest): Promise<ClienteUsuarioResponse> {
    const res = await api.post('/api/v1/usuarios/vincular-cliente', payload);
    return res.data;
  },

  async desvincularUsuarioDoCliente(usuarioId: string, clienteId: string) {
    const res = await api.delete(`/api/v1/usuarios/${usuarioId}/desvincular-cliente/${clienteId}`);
    return res.data;
  },

  async listarVinculosDoUsuario(usuarioId: string): Promise<ClienteUsuarioResponse[]> {
    const res = await api.get(`/api/v1/usuarios/${usuarioId}/vinculos`);
    return res.data;
  },

  async contarVinculosDoUsuario(usuarioId: string): Promise<number> {
    const res = await api.get(`/api/v1/usuarios/${usuarioId}/vinculos/count`);
    return res.data;
  }
};



