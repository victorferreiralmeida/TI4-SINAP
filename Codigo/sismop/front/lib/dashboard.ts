import api from './api';

export interface DashboardMetricas {
  plTotal: number;
  fundos: number;
  poupanca: number;
  outros: number;
  contaCorrente: number;
}

export interface AlocacaoPorTipo {
  nome: string;
  valor: number;
  percentual: number;
  color: string;
}

export interface AlocacaoPorCustodiante {
  nome: string;
  valor: number;
  percentual: number;
  color: string;
}

export interface DadoHistorico {
  periodo: string;
  valor: number;
}

export interface DashboardData {
  metricas: DashboardMetricas;
  alocacaoPorTipo: AlocacaoPorTipo[];
  alocacaoPorCustodiante: AlocacaoPorCustodiante[];
  evolucaoHistorica: DadoHistorico[];
  dataAtualizacao: string;
  statusIntegridade: string;
}

export const dashboardService = {
  async getDashboard(): Promise<DashboardData> {
    const res = await api.get('/api/v1/dashboard');
    return res.data;
  }
};

