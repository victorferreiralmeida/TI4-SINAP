import api from './api';

export interface HistoricoCotas {
  fundoId: string;
  data: string;
  valorCota: number;
  fonte?: string;
  obtencao?: string;
  editadoManualmente?: boolean;
  dataUltimaAlteracao?: string;
  usuarioUltimaAlteracao?: string;
  fundo?: {
    id: string;
    cnpjFundo: string;
    nome: string;
    administrador?: string;
    classe?: string;
  };
}

export interface HistoricoCotasRequest {
  fundoId: string;
  data: string;
  valorCota: number;
  fonte?: string;
  obtencao?: string;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export const cotasService = {
  // Buscar cotas com paginação, ordenação e filtro
  getCotasPaginated: async (
    page = 0,
    size = 10,
    sortBy = 'data',
    sortDir: 'asc' | 'desc' = 'desc',
    search?: string
  ): Promise<PagedResponse<HistoricoCotas>> => {
    const params: any = { page, size, sortBy, sortDir };
    if (search) {
      params.search = search;
    }
    const response = await api.get('/api/v1/historico-cotas', { params });
    return response.data;
  },

  // Buscar todas as cotas (paginado)
  getAllCotas: async (page: number = 0, size: number = 10) => {
    const response = await api.get(`/api/v1/historico-cotas?page=${page}&size=${size}`);
    return response.data;
  },

  // Buscar cotas por fundo
  getCotasByFundo: async (fundoId: string) => {
    const response = await api.get(`/api/v1/historico-cotas/fundo/${fundoId}`);
    return response.data;
  },

  // Buscar cotas por fundo e período
  getCotasByFundoAndPeriodo: async (fundoId: string, dataInicio: string, dataFim: string) => {
    const response = await api.get(`/api/v1/historico-cotas/fundo/${fundoId}/periodo?startDate=${dataInicio}&endDate=${dataFim}`);
    return response.data;
  },

  // Buscar cotas por data
  getCotasByData: async (data: string) => {
    const response = await api.get(`/api/v1/historico-cotas/data/${data}`);
    return response.data;
  },

  // Buscar cotas por período
  getCotasByPeriodo: async (dataInicio: string, dataFim: string, page: number = 0, size: number = 10) => {
    const response = await api.get(`/api/v1/historico-cotas/periodo?dataInicio=${dataInicio}&dataFim=${dataFim}&page=${page}&size=${size}`);
    return response.data;
  },

  // Buscar cotas por CNPJ do fundo
  getCotasByCnpjFundo: async (cnpjFundo: string) => {
    const response = await api.get(`/api/v1/historico-cotas/cnpj/${cnpjFundo}`);
    return response.data;
  },

  // Buscar cotas por fonte
  getCotasByFonte: async (fonte: string) => {
    const response = await api.get(`/api/v1/historico-cotas/fonte/${encodeURIComponent(fonte)}`);
    return response.data;
  },

  // Buscar cotas por obtenção
  getCotasByObtencao: async (obtencao: string) => {
    const response = await api.get(`/api/v1/historico-cotas/obtencao/${encodeURIComponent(obtencao)}`);
    return response.data;
  },

  // Criar nova cota
  createCota: async (cota: HistoricoCotasRequest) => {
    const response = await api.post('/api/v1/historico-cotas', cota);
    return response.data;
  },

  // Atualizar cota
  updateCota: async (fundoId: string, data: string, cota: HistoricoCotasRequest) => {
    const response = await api.put(`/api/v1/historico-cotas/fundo/${fundoId}/data/${data}`, cota);
    return response.data;
  },

  // Deletar cota
  deleteCota: async (fundoId: string, data: string) => {
    await api.delete(`/api/v1/historico-cotas/fundo/${fundoId}/data/${data}`);
  },

  // Atualizar cotas em lote
  updateCotasBatch: async (cotas: HistoricoCotasRequest[]) => {
    const response = await api.put('/api/v1/historico-cotas/batch', cotas);
    return response.data;
  }
};
