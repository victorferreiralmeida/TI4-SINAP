import api from './api';

export interface Banco {
  id: string;
  ispb: string;
  compe: string;
  nome: string;
  cnpj?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BancoRequest {
  ispb: string;
  compe: string;
  nome: string;
  cnpj?: string;
}

class BancosService {
  private baseUrl = '/api/v1/bancos';

  async listAll(): Promise<Banco[]> {
    const response = await api.get(this.baseUrl);
    return response.data;
  }

  async getById(id: string): Promise<Banco> {
    const response = await api.get(`${this.baseUrl}/${id}`);
    return response.data;
  }

  async getByCompe(compe: string): Promise<Banco> {
    const response = await api.get(`${this.baseUrl}/compe/${compe}`);
    return response.data;
  }

  async search(nome: string): Promise<Banco[]> {
    const response = await api.get(`${this.baseUrl}/search`, { params: { nome } });
    return response.data;
  }

  async create(data: BancoRequest): Promise<Banco> {
    const response = await api.post(this.baseUrl, data);
    return response.data;
  }

  async update(id: string, data: BancoRequest): Promise<Banco> {
    const response = await api.put(`${this.baseUrl}/${id}`, data);
    return response.data;
  }

  async delete(id: string): Promise<void> {
    await api.delete(`${this.baseUrl}/${id}`);
  }
}

export const bancosService = new BancosService();

