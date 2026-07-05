// Tipos para Replicação de Dados
export interface TabelaPendente {
  id: string;
  nome: string;
  ultimaAtualizacao: string;
  tamanho?: number;
  registros?: number;
}

export interface TabelaReplicada {
  id: string;
  nome: string;
  ultimaReplicacao: string;
  status: 'SUCESSO' | 'FALHA' | 'EM_PROGRESSO';
  registrosReplicados?: number;
  tempoReplicacao?: string;
  erro?: string;
}

export interface EstatisticasReplicacao {
  totalTabelas: number;
  tabelasPendentes: number;
  tabelasReplicadas: number;
  tabelasComErro: number;
  ultimaReplicacao: string;
}

// Serviço para Replicação de Dados
class ReplicacaoDadosService {
  private baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

  async obterTabelasPendentes(): Promise<TabelaPendente[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/replicacao-dados/tabelas-pendentes`);
      
      if (!response.ok) {
        throw new Error(`Erro ao obter tabelas pendentes: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Erro ao obter tabelas pendentes:', error);
      throw error;
    }
  }

  async obterTabelasReplicadas(): Promise<TabelaReplicada[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/replicacao-dados/tabelas-replicadas`);
      
      if (!response.ok) {
        throw new Error(`Erro ao obter tabelas replicadas: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Erro ao obter tabelas replicadas:', error);
      throw error;
    }
  }

  async replicarTabela(tabelaId: string): Promise<TabelaReplicada> {
    try {
      const response = await fetch(`${this.baseUrl}/api/replicacao-dados/replicar/${tabelaId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Erro ao replicar tabela: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Erro ao replicar tabela:', error);
      throw error;
    }
  }

  async replicarTodasTabelas(): Promise<TabelaReplicada[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/replicacao-dados/replicar-todas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Erro ao replicar todas as tabelas: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Erro ao replicar todas as tabelas:', error);
      throw error;
    }
  }

  async obterEstatisticas(): Promise<EstatisticasReplicacao> {
    try {
      const response = await fetch(`${this.baseUrl}/api/replicacao-dados/estatisticas`);
      
      if (!response.ok) {
        throw new Error(`Erro ao obter estatísticas: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Erro ao obter estatísticas:', error);
      throw error;
    }
  }

  // Métodos para simular dados mockados (para demonstração)
  async obterTabelasPendentesMock(): Promise<TabelaPendente[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          {
            id: '1',
            nome: 'FAT_VENDAS_DETALHE',
            ultimaAtualizacao: '2024-07-28T10:30:00Z',
            tamanho: 2.5,
            registros: 15000
          },
          {
            id: '2',
            nome: 'CAD_CLIENTES',
            ultimaAtualizacao: '2024-07-28T09:15:00Z',
            tamanho: 0.8,
            registros: 5000
          },
          {
            id: '3',
            nome: 'MOV_ESTOQUE',
            ultimaAtualizacao: '2024-07-27T18:00:00Z',
            tamanho: 1.2,
            registros: 8000
          },
          {
            id: '4',
            nome: 'DIM_TEMPO',
            ultimaAtualizacao: '2024-07-26T23:59:00Z',
            tamanho: 0.3,
            registros: 1000
          },
          {
            id: '5',
            nome: 'AGR_PRODUTOS_MES',
            ultimaAtualizacao: '2024-07-28T11:45:00Z',
            tamanho: 1.8,
            registros: 12000
          }
        ]);
      }, 500);
    });
  }

  async obterTabelasReplicadasMock(): Promise<TabelaReplicada[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          {
            id: '1',
            nome: 'DASH_KPI_VENDAS',
            ultimaReplicacao: '2024-07-28T12:05:00Z',
            status: 'SUCESSO',
            registrosReplicados: 5000,
            tempoReplicacao: '00:02:30'
          },
          {
            id: '2',
            nome: 'DASH_ANALISE_CLIENTES',
            ultimaReplicacao: '2024-07-28T09:30:00Z',
            status: 'SUCESSO',
            registrosReplicados: 3000,
            tempoReplicacao: '00:01:45'
          },
          {
            id: '3',
            nome: 'DASH_INVENTARIO',
            ultimaReplicacao: '2024-07-27T19:10:00Z',
            status: 'FALHA',
            registrosReplicados: 0,
            tempoReplicacao: '00:00:00',
            erro: 'Timeout na conexão com o banco de dados'
          },
          {
            id: '4',
            nome: 'DASH_PERFORMANCE',
            ultimaReplicacao: '2024-07-28T10:00:00Z',
            status: 'EM_PROGRESSO',
            registrosReplicados: 2500,
            tempoReplicacao: '00:01:20'
          },
          {
            id: '5',
            nome: 'DASH_GESTAO_RH',
            ultimaReplicacao: '2024-07-27T15:00:00Z',
            status: 'SUCESSO',
            registrosReplicados: 1500,
            tempoReplicacao: '00:00:45'
          }
        ]);
      }, 500);
    });
  }

  async obterEstatisticasMock(): Promise<EstatisticasReplicacao> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          totalTabelas: 10,
          tabelasPendentes: 5,
          tabelasReplicadas: 4,
          tabelasComErro: 1,
          ultimaReplicacao: '2024-07-28T12:05:00Z'
        });
      }, 500);
    });
  }
}

export const replicacaoDadosService = new ReplicacaoDadosService();
