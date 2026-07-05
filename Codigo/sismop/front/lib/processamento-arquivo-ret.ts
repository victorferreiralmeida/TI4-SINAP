// Tipos para Processamento de Arquivo .RET
export interface ProcessamentoStatus {
  progresso: number;
  status: 'EM_PROGRESSO' | 'CONCLUIDO' | 'CONCLUIDO_COM_AVISOS' | 'INTERROMPIDO' | 'FALHA';
  atividadeAtual: string;
  inicio: string;
  duracaoEstimada: string;
  totalRegistros: number;
  errosEncontrados: number;
  registrosProcessados: number;
  avisos: number;
}

export interface ErroAviso {
  linha: number;
  tipo: 'ERRO' | 'AVISO';
  descricao: string;
}

export interface RelatorioProcessamento {
  id: string;
  nomeArquivo: string;
  status: string;
  totalRegistros: number;
  errosEncontrados: number;
  registrosProcessados: number;
  avisos: number;
  dataInicio: string;
  dataFim?: string;
  errosAvisos: ErroAviso[];
}

// Serviço para Processamento de Arquivo .RET
class ProcessamentoArquivoRetService {
  private baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

  async obterStatusProcessamento(processamentoId: string): Promise<ProcessamentoStatus> {
    try {
      const response = await fetch(`${this.baseUrl}/api/processamento-arquivo-ret/${processamentoId}/status`);
      
      if (!response.ok) {
        throw new Error(`Erro ao obter status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Erro ao obter status do processamento:', error);
      throw error;
    }
  }

  async obterRelatorioProcessamento(processamentoId: string): Promise<RelatorioProcessamento> {
    try {
      const response = await fetch(`${this.baseUrl}/api/processamento-arquivo-ret/${processamentoId}/relatorio`);
      
      if (!response.ok) {
        throw new Error(`Erro ao obter relatório: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Erro ao obter relatório do processamento:', error);
      throw error;
    }
  }

  async pararProcessamento(processamentoId: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/api/processamento-arquivo-ret/${processamentoId}/parar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Erro ao parar processamento: ${response.status}`);
      }
    } catch (error) {
      console.error('Erro ao parar processamento:', error);
      throw error;
    }
  }

  async baixarRelatorio(processamentoId: string): Promise<Blob> {
    try {
      const response = await fetch(`${this.baseUrl}/api/processamento-arquivo-ret/${processamentoId}/relatorio/download`);
      
      if (!response.ok) {
        throw new Error(`Erro ao baixar relatório: ${response.status}`);
      }
      
      return await response.blob();
    } catch (error) {
      console.error('Erro ao baixar relatório:', error);
      throw error;
    }
  }

  // Método para simular dados mockados (para demonstração)
  async obterStatusProcessamentoMock(): Promise<ProcessamentoStatus> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          progresso: 75,
          status: 'EM_PROGRESSO',
          atividadeAtual: 'Processando Registros de Valores',
          inicio: '2024-07-26T10:30:00Z',
          duracaoEstimada: '00:05:45',
          totalRegistros: 12500,
          errosEncontrados: 0,
          registrosProcessados: 12480,
          avisos: 20
        });
      }, 500);
    });
  }

  async obterRelatorioProcessamentoMock(): Promise<RelatorioProcessamento> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          id: '1',
          nomeArquivo: 'Relatorio_Julho_2024.ret',
          status: 'CONCLUIDO_COM_AVISOS',
          totalRegistros: 12500,
          errosEncontrados: 0,
          registrosProcessados: 12480,
          avisos: 20,
          dataInicio: '2024-07-26T10:30:00Z',
          dataFim: '2024-07-26T10:35:45Z',
          errosAvisos: [
            {
              linha: 125,
              tipo: 'AVISO',
              descricao: "Campo 'Código Cliente' vazio, usando valor padrão."
            },
            {
              linha: 201,
              tipo: 'AVISO',
              descricao: "Data de referência inválida, ajustada para final do mês."
            },
            {
              linha: 345,
              tipo: 'AVISO',
              descricao: "Valor monetário formatado incorretamente, corrigido automaticamente."
            },
            {
              linha: 512,
              tipo: 'AVISO',
              descricao: "Duplicidade de registro detectada e ignorada para evitar redundância."
            }
          ]
        });
      }, 500);
    });
  }
}

export const processamentoArquivoRetService = new ProcessamentoArquivoRetService();
