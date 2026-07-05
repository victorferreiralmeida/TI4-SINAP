import api from './api';

export interface UsuarioDoCliente {
  id: string;
  nome: string;
  email: string;
  telefone?: string;
  dataVinculo: string;
  ativo: boolean;
}

export interface ClienteInfo {
  id: string;
  razaoSocial: string;
  cnpj: string;
}

export const clienteUsuariosService = {
  getMeusUsuarios: async (): Promise<UsuarioDoCliente[]> => {
    const response = await api.get('/api/v1/cliente-usuarios/meus-usuarios');
    return response.data;
  },

  getMeuCliente: async (): Promise<ClienteInfo> => {
    const response = await api.get('/api/v1/cliente-usuarios/meu-cliente');
    return response.data;
  },

  vincularMeuCliente: async (): Promise<void> => {
    await api.post('/api/v1/cliente-usuarios/vincular-meu-cliente');
  },

  alterarStatusUsuario: async (usuarioId: string, ativo: boolean): Promise<void> => {
    await api.put(`/api/v1/cliente-usuarios/usuarios/${usuarioId}/ativar?ativo=${ativo}`);
  }
};

