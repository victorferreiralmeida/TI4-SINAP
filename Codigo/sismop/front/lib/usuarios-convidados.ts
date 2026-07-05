import api from './api';

export interface UsuarioConvidado {
  id: string;
  clienteId: string;
  clienteRazaoSocial: string;
  conviteId?: string;
  email: string;
  nome: string;
  telefone?: string;
  aceito: boolean;
  tokenAtivacao?: string;
  tokenExpiracao?: string;
  senhaDefinida?: boolean;
  usuarioCriadoId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UsuarioConvidadoRequest {
  clienteId: string;
  email: string;
  nome: string;
  telefone?: string;
}

export interface AceitarConviteRequest {
  token: string;
  senha: string;
  confirmacaoSenha: string;
}

export const usuariosConvidadosService = {
  criar: async (dados: UsuarioConvidadoRequest): Promise<UsuarioConvidado> => {
    const response = await api.post('/api/v1/usuarios-convidados', dados);
    return response.data;
  },

  listarTodos: async (): Promise<UsuarioConvidado[]> => {
    const response = await api.get('/api/v1/usuarios-convidados');
    return response.data;
  },

  buscarPorId: async (id: string): Promise<UsuarioConvidado> => {
    const response = await api.get(`/api/v1/usuarios-convidados/${id}`);
    return response.data;
  },

  buscarPorCliente: async (clienteId: string): Promise<UsuarioConvidado[]> => {
    const response = await api.get(`/api/v1/usuarios-convidados/cliente/${clienteId}`);
    return response.data;
  },

  listarPorCliente: async (clienteId: string): Promise<UsuarioConvidado[]> => {
    const response = await api.get(`/api/v1/usuarios-convidados/cliente/${clienteId}`);
    return response.data;
  },

  meusConvites: async (): Promise<UsuarioConvidado[]> => {
    const response = await api.get('/api/v1/usuarios-convidados/meus-convites');
    return response.data;
  },

  deletar: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/usuarios-convidados/${id}`);
  },

  aceitarConvite: async (dados: AceitarConviteRequest): Promise<UsuarioConvidado> => {
    const response = await api.post('/api/v1/usuarios-convidados/aceitar', dados);
    return response.data;
  }
};

