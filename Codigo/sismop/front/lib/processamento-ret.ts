import api from './api';

// Interfaces atualizadas para match com o backend
export interface ProcessarRetRequest {
  arquivo: File;
  clienteId: string;
  codigoBanco: string;
}

export interface ProcessarRetResponse {
  sucesso: boolean;
  mensagem: string;
  arquivoId?: string;
  nomeArquivo: string;
  bancoOrigem: string;
  dataReferencia?: string;
  totalLinhasProcessadas: number;
  totalMovimentosImportados: number;
  totalSaldosImportados: number;
  totalContasProcessadas: number;
  erros: string[];
  avisos: string[];
  dataProcessamento: string;
}

export interface ArquivoRecebido {
  id: string;
  bancoOrigem: string;
  formato: string;
  dataReferencia: string;
  hash: string;
  caminho: string;
  versao?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ArquivoRecebido {
  id: string;
  bancoOrigem: string;
  formato: string;
  dataReferencia: string;
  hash: string;
  caminho: string;
  versao?: string;
  createdAt: string;
  updatedAt: string;
  totalLinhas?: number;
  totalErros?: number;
  totalAvisos?: number;
  totalMovimentos?: number;
}

export interface LinhaProcessamento {
  id: string;
  numeroLinha: number;
  conteudoLinha: string;
  tipoRegistro: string;
  codigoBanco: string;
  codigoAgencia: string;
  numeroConta: string;
  sucesso: boolean;
  mensagemErro?: string;
  tipoMensagem: string;
}

class ProcessamentoRetService {
  private baseUrl = '/api/processamento-ret';

  /**
   * Upload e processamento de arquivo RET
   */
  async processarArquivoRet(
    arquivo: File,
    clienteId: string,
    codigoBanco: string
  ): Promise<ProcessarRetResponse> {
    const formData = new FormData();
    formData.append('arquivo', arquivo);
    formData.append('clienteId', clienteId);
    formData.append('codigoBanco', codigoBanco);

    const response = await api.post(`${this.baseUrl}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  }

  /**
   * Health check do serviço
   */
  async healthCheck(): Promise<{ message: string }> {
    const response = await api.get(`${this.baseUrl}/health`);
    return response.data;
  }

  /**
   * Buscar histórico de arquivos processados
   */
  async buscarHistorico(): Promise<ArquivoRecebido[]> {
    const response = await api.get(`${this.baseUrl}/historico`);
    return response.data;
  }

  /**
   * Buscar arquivo por ID
   */
  async buscarArquivo(arquivoId: string): Promise<ArquivoRecebido> {
    const response = await api.get(`${this.baseUrl}/${arquivoId}`);
    return response.data;
  }

  /**
   * Buscar detalhes linha por linha de um arquivo
   */
  async buscarDetalhes(arquivoId: string): Promise<LinhaProcessamento[]> {
    const response = await api.get(`${this.baseUrl}/${arquivoId}/detalhes`);
    return response.data;
  }
}

export const processamentoRetService = new ProcessamentoRetService();
