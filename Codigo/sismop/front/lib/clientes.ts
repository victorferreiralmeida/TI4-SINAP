import api from './api';

export interface ClientePageQuery {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

export interface Cliente {
  id: string;
  razaoSocial: string;
  cnpj: string;
  inscricaoEstadual?: string;
  endereco?: string;
  ativo: boolean;
  patrimonioLiquido: number;
  createdAt: string;
  updatedAt: string;
}

export interface ClienteRequest {
  razaoSocial: string;
  cnpj: string;
  inscricaoEstadual?: string;
  endereco?: string;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface ContaBancaria {
  id: string;
  numero: string;
  dv?: string;
  tipo?: string;
  moeda: string;
  ativa: boolean;
  saldo: number;
  categoria?: 'FUNDOS_INVESTIMENTO' | 'POUPANCA' | 'CONTA_CORRENTE' | 'OUTROS';
  categoriaDescricao?: string;
  bancoId: string;
  bancoNome: string;
  bancoCompe: string;
  agenciaId: string;
  agenciaNumero: string;
  agenciaDv?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MovimentoBancario {
  id: string;
  dataHora: string;
  valor: number;
  natureza: 'C' | 'D' | 'A' | 'R';
  historicoTxt?: string;
  nossoNumero?: string;
  nsu?: string;
  origem: 'CNAB' | 'MANUAL';
  contaId: string;
  contaNumero: string;
  bancoNome: string;
  bancoCompe: string;
  createdAt: string;
}

export interface ClienteUsuario {
  usuarioId: string;
  nome: string;
  email: string;
  dataVinculo: string;
}

export interface ClienteDetalhes {
  cliente: Cliente;
  overview: {
    totalContas: number;
    contasAtivas: number;
    totalUsuarios: number;
    totalMovimentos: number;
    saldoTotal: number;
    movimentosUltimos30Dias: number;
  };
}

export const clientesService = {
  async listClientes(params: ClientePageQuery = { page: 0, size: 100, sortBy: 'razaoSocial', sortDir: 'asc' }) {
    const res = await api.get('/api/v1/clientes', { params });
    return res.data;
  },
  
  async getClientesPaginated(
    page = 0,
    size = 10,
    sortBy = 'razaoSocial',
    sortDir: 'asc' | 'desc' = 'asc',
    search?: string
  ): Promise<PagedResponse<Cliente>> {
    const params: any = { page, size, sortBy, sortDir };
    if (search) {
      params.search = search;
    }
    const res = await api.get('/api/v1/clientes', { params });
    return res.data;
  },
  
  async getAllClientes() {
    const res = await api.get('/api/v1/clientes/all');
    return res.data;
  },
  
  async getClienteById(id: string) {
    const res = await api.get(`/api/v1/clientes/${id}`);
    return res.data;
  },
  
  async createCliente(payload: ClienteRequest) {
    const res = await api.post('/api/v1/clientes', payload);
    return res.data;
  },
  async convidarUsuario(clienteId: string, payload: { email: string; nome?: string; telefone?: string; }) {
    const res = await api.post(`/api/v1/clientes/${clienteId}/usuarios-convidados`, payload);
    return res.data;
  },
  async listarUsuariosConvidados(clienteId: string) {
    const res = await api.get(`/api/v1/clientes/${clienteId}/usuarios-convidados`);
    return res.data;
  },
  
  async updateCliente(id: string, payload: ClienteRequest) {
    const res = await api.put(`/api/v1/clientes/${id}`, payload);
    return res.data;
  },
  
  async deleteCliente(id: string) {
    const res = await api.delete(`/api/v1/clientes/${id}`);
    return res.data;
  },
  
  async searchClientes(razaoSocial: string) {
    const res = await api.get('/api/v1/clientes/search', { params: { razaoSocial } });
    return res.data;
  },
  
  async getDetalhes(id: string): Promise<ClienteDetalhes> {
    const res = await api.get(`/api/v1/clientes/${id}/detalhes`);
    return res.data;
  },
  
  async getContas(id: string): Promise<ContaBancaria[]> {
    const res = await api.get(`/api/v1/clientes/${id}/contas`);
    return res.data;
  },
  
  async getUsuarios(id: string): Promise<ClienteUsuario[]> {
    const res = await api.get(`/api/v1/clientes/${id}/usuarios`);
    return res.data;
  },
  
  async getMovimentosRecentes(id: string, limit = 10): Promise<MovimentoBancario[]> {
    const res = await api.get(`/api/v1/clientes/${id}/movimentos-recentes`, { params: { limit } });
    return res.data;
  },

  async atualizarCategoriaConta(clienteId: string, contaId: string, categoria: 'FUNDOS_INVESTIMENTO' | 'POUPANCA' | 'CONTA_CORRENTE' | 'OUTROS'): Promise<ContaBancaria> {
    const res = await api.put(`/api/v1/clientes/${clienteId}/contas/${contaId}/categoria`, { categoria });
    return res.data;
  }
};


