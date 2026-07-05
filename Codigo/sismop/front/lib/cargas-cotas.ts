import api from './api';

export interface CargaCotas {
  id: string;
  tipoCarga: string;
  status: 'EM_PROCESSAMENTO' | 'SUCESSO' | 'FALHA' | 'CONCLUIDO_COM_AVISOS';
  mensagem?: string;
  dataInicio: string;
  dataFim?: string;
  totalCotasProcessadas?: number;
  totalCotasSucesso?: number;
  totalCotasErro?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CargaCotasRequest {
  tipoCarga: string;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export const cargasCotasService = {
  async getCargasCotasPaginated(
    page = 0,
    size = 10,
    sortBy = 'dataInicio',
    sortDir: 'asc' | 'desc' = 'desc',
    search?: string
  ): Promise<PagedResponse<CargaCotas>> {
    const params: any = { page, size, sortBy, sortDir };
    if (search) {
      params.search = search;
    }
    const response = await api.get('/api/v1/cargas-cotas', { params });
    return response.data;
  },

  async getAllCargas(): Promise<CargaCotas[]> {
    const response = await api.get<CargaCotas[]>('/api/v1/cargas-cotas/all');
    return response.data;
  },

  async getCargaById(id: string): Promise<CargaCotas> {
    const response = await api.get<CargaCotas>(`/api/v1/cargas-cotas/${id}`);
    return response.data;
  },

  async iniciarCarga(request: CargaCotasRequest): Promise<CargaCotas> {
    const response = await api.post<CargaCotas>('/api/v1/cargas-cotas', request);
    return response.data;
  },

  async deleteCarga(id: string): Promise<void> {
    await api.delete(`/api/v1/cargas-cotas/${id}`);
  },

  async getCargasByTipo(tipoCarga: string): Promise<CargaCotas[]> {
    const response = await api.get<CargaCotas[]>(`/api/v1/cargas-cotas/tipo/${tipoCarga}`);
    return response.data;
  },

  async getCargasByStatus(status: string): Promise<CargaCotas[]> {
    const response = await api.get<CargaCotas[]>(`/api/v1/cargas-cotas/status/${status}`);
    return response.data;
  },

  async iniciarCargaSimulada(request: CargaCotasRequest): Promise<CargaCotas> {
    const response = await api.post<CargaCotas>('/api/v1/cargas-cotas-simuladas/iniciar', request);
    return response.data;
  },

  async corrigirCargasTravadas(): Promise<string> {
    const response = await api.post<string>('/api/v1/cargas-cotas/monitor/corrigir-travadas');
    return response.data;
  },

  async cancelarCargaTravada(cargaId: string): Promise<string> {
    const response = await api.post<string>(`/api/v1/cargas-cotas/monitor/cancelar/${cargaId}`);
    return response.data;
  }
};
