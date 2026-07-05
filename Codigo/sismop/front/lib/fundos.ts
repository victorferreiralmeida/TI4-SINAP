import api from './api';

export interface FundoAtivo {
  id: string;
  cnpjFundo: string;
  nome: string;
  administrador?: string;
  classe?: string;
  urlCotaAnbima?: string;
  codigoAnbima?: string;
  isCef?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FundoAtivoRequest {
  cnpjFundo: string;
  nome: string;
  administrador?: string;
  classe?: string;
  urlCotaAnbima?: string;
  codigoAnbima?: string;
  isCef?: boolean;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export const fundosService = {
  // Buscar fundos com paginação, ordenação e filtro
  getFundosPaginated: async (
    page = 0,
    size = 10,
    sortBy = 'nome',
    sortDir: 'asc' | 'desc' = 'asc',
    search?: string
  ): Promise<PagedResponse<FundoAtivo>> => {
    const params: any = { page, size, sortBy, sortDir };
    if (search) {
      params.search = search;
    }
    const response = await api.get('/api/v1/fundos', { params });
    return response.data;
  },

  // Buscar todos os fundos (paginado)
  getAllFundos: async (page: number = 0, size: number = 10) => {
    const response = await api.get(`/api/v1/fundos?page=${page}&size=${size}`);
    return response.data;
  },

  // Buscar todos os fundos (lista completa)
  getAllFundosList: async () => {
    const response = await api.get('/api/v1/fundos/all');
    return response.data;
  },

  // Buscar fundo por ID
  getFundoById: async (id: string) => {
    const response = await api.get(`/api/v1/fundos/${id}`);
    return response.data;
  },

  // Buscar fundo por CNPJ
  getFundoByCnpj: async (cnpj: string) => {
    const response = await api.get(`/api/v1/fundos/cnpj/${cnpj}`);
    return response.data;
  },

  // Buscar fundos por nome
  searchByNome: async (nome: string) => {
    const response = await api.get(`/api/v1/fundos/search/nome?nome=${encodeURIComponent(nome)}`);
    return response.data;
  },

  // Buscar fundos por administrador
  searchByAdministrador: async (administrador: string) => {
    const response = await api.get(`/api/v1/fundos/search/administrador?administrador=${encodeURIComponent(administrador)}`);
    return response.data;
  },

  // Buscar fundos por classe
  searchByClasse: async (classe: string) => {
    const response = await api.get(`/api/v1/fundos/search/classe?classe=${encodeURIComponent(classe)}`);
    return response.data;
  },

  // Criar novo fundo
  createFundo: async (fundo: FundoAtivoRequest) => {
    const response = await api.post('/api/v1/fundos', fundo);
    return response.data;
  },

  // Atualizar fundo
  updateFundo: async (id: string, fundo: FundoAtivoRequest) => {
    const response = await api.put(`/api/v1/fundos/${id}`, fundo);
    return response.data;
  },

  // Deletar fundo
  deleteFundo: async (id: string) => {
    await api.delete(`/api/v1/fundos/${id}`);
  },

  // Importar fundos de CSV
  importFromCsv: async (file: File, updateExisting: boolean = false) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('updateExisting', updateExisting.toString());
    
    const response = await api.post('/api/v1/fundos/import-csv', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }
};

export interface ImportResult {
  totalLinhas: number;
  totalImportados: number;
  totalIgnorados: number;
  totalErros: number;
  mensagensErro: string[];
  fundosImportados: string[];
}
