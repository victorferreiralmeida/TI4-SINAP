import api from './api';

export interface SolicitacaoAcesso {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  status: 'PENDENTE' | 'APROVADA' | 'REJEITADA' | 'CANCELADA';
  dataSolicitacao: string;
  dataResposta?: string;
  usuarioRespostaNome?: string;
  motivoRejeicao?: string;
  observacoes?: string;
  tokenAtivacao?: string;
  tokenExpiracao?: string;
  senhaDefinida?: boolean;
}

export interface SolicitacaoAcessoRequest {
  nome: string;
  email: string;
  telefone: string;
  observacoes?: string;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export const solicitacoesAcessoService = {
  // Criar nova solicitação (público - sem autenticação)
  criar: async (dados: SolicitacaoAcessoRequest): Promise<SolicitacaoAcesso> => {
    const response = await api.post('/api/v1/solicitacoes-acesso', dados);
    return response.data;
  },

  // Listar todas as solicitações (backoffice)
  listarTodas: async (
    page = 0,
    size = 10,
    sortBy = 'dataSolicitacao',
    sortDir: 'asc' | 'desc' = 'desc',
    search?: string,
    status?: string
  ): Promise<PagedResponse<SolicitacaoAcesso>> => {
    const params: any = { page, size, sortBy, sortDir };
    if (search) params.search = search;
    if (status) params.status = status;
    
    const response = await api.get('/api/v1/solicitacoes-acesso', { params });
    return response.data;
  },

  // Buscar por ID
  buscarPorId: async (id: string): Promise<SolicitacaoAcesso> => {
    const response = await api.get(`/api/v1/solicitacoes-acesso/${id}`);
    return response.data;
  },

  // Aprovar solicitação
  aprovar: async (id: string): Promise<SolicitacaoAcesso> => {
    const response = await api.put(`/api/v1/solicitacoes-acesso/${id}/aprovar`);
    return response.data;
  },

  // Rejeitar solicitação
  rejeitar: async (id: string, motivo?: string): Promise<SolicitacaoAcesso> => {
    const params = motivo ? { motivo } : {};
    const response = await api.put(`/api/v1/solicitacoes-acesso/${id}/rejeitar`, null, { params });
    return response.data;
  },

  // Deletar solicitação
  deletar: async (id: string): Promise<void> => {
    await api.delete(`/api/v1/solicitacoes-acesso/${id}`);
  },

  // Contar por status
  contarPorStatus: async (status: string): Promise<number> => {
    const response = await api.get('/api/v1/solicitacoes-acesso/count', {
      params: { status }
    });
    return response.data;
  },

  // Definir senha (público)
  definirSenha: async (token: string, senha: string, confirmacaoSenha: string): Promise<SolicitacaoAcesso> => {
    const response = await api.post('/api/v1/solicitacoes-acesso/definir-senha', {
      token,
      senha,
      confirmacaoSenha
    });
    return response.data;
  }
};

