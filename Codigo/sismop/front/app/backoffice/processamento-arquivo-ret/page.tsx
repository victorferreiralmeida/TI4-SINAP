"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import BackofficeLayout from "@/components/Layout/BackofficeLayout";
import { useState, useEffect } from 'react';
import { processamentoRetService, ArquivoRecebido, LinhaProcessamento } from '@/lib/processamento-ret';

export default function HistoricoProcessamentoRetPage() {
  const [arquivos, setArquivos] = useState<ArquivoRecebido[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [selectedArquivo, setSelectedArquivo] = useState<ArquivoRecebido | null>(null);
  const [detalhes, setDetalhes] = useState<LinhaProcessamento[]>([]);
  const [loadingDetalhes, setLoadingDetalhes] = useState(false);
  const [filtroTipo, setFiltroTipo] = useState<'TODOS' | 'ERRO' | 'AVISO' | 'INFO'>('TODOS');

  useEffect(() => {
    loadHistorico();
  }, []);

  const loadHistorico = async () => {
    try {
      setLoading(true);
      const data = await processamentoRetService.buscarHistorico();
      setArquivos(data);
      setError(null);
    } catch (err: any) {
      console.error('Erro ao carregar histórico:', err);
      setError('Erro ao carregar histórico de arquivos');
    } finally {
      setLoading(false);
    }
  };

  const handleVerDetalhes = async (arquivo: ArquivoRecebido) => {
    try {
      setSelectedArquivo(arquivo);
      setShowModal(true);
      setLoadingDetalhes(true);
      
      const linhas = await processamentoRetService.buscarDetalhes(arquivo.id);
      setDetalhes(linhas);
    } catch (err: any) {
      console.error('Erro ao carregar detalhes:', err);
      setError('Erro ao carregar detalhes do arquivo');
    } finally {
      setLoadingDetalhes(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedArquivo(null);
    setDetalhes([]);
    setFiltroTipo('TODOS');
  };

  const getStatusBadge = (arquivo: ArquivoRecebido) => {
    if (arquivo.totalErros && arquivo.totalErros > 0) {
      return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100">ERRO</span>;
    } else if (arquivo.totalAvisos && arquivo.totalAvisos > 0) {
      return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100">AVISOS</span>;
    } else {
      return <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100">SUCESSO</span>;
    }
  };

  const getTipoColor = (tipo: string) => {
    switch (tipo) {
      case 'ERRO':
        return 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300';
      case 'AVISO':
        return 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300';
      default:
        return 'bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-300';
    }
  };

  const filteredArquivos = arquivos.filter(arquivo =>
    arquivo.caminho.toLowerCase().includes(searchTerm.toLowerCase()) ||
    arquivo.bancoOrigem.includes(searchTerm)
  );

  const detalhesFiltrados = detalhes.filter(linha => {
    if (filtroTipo === 'TODOS') return true;
    return linha.tipoMensagem === filtroTipo;
  });

  return (
    <ProtectedRoute>
      <BackofficeLayout 
        title="Histórico de Processamento"
        onSearch={setSearchTerm}
      >
        <div className="space-y-6">
          {/* Descrição */}
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Visualize o histórico de arquivos .RET processados e acompanhe detalhes linha por linha.
          </p>

          {/* Mensagem de erro */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <p className="text-red-700 dark:text-red-400">{error}</p>
            </div>
          )}

          {/* Tabela de Histórico */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Arquivos Processados ({filteredArquivos.length})
                </h2>
                <button
                  onClick={loadHistorico}
                  className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-2"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Atualizar
                </button>
              </div>
            </div>

            {loading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-500 dark:text-gray-400">Carregando histórico...</p>
              </div>
            ) : filteredArquivos.length === 0 ? (
              <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                <svg className="mx-auto h-12 w-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p>Nenhum arquivo foi processado ainda</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Arquivo</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Banco</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Data Ref.</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Linhas</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Movimentos</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Erros</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Avisos</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredArquivos.map((arquivo) => (
                      <tr key={arquivo.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                          <div className="font-medium">{arquivo.caminho}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(arquivo.createdAt).toLocaleString('pt-BR')}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {arquivo.bancoOrigem}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {new Date(arquivo.dataReferencia).toLocaleDateString('pt-BR')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-900 dark:text-white">
                          {arquivo.totalLinhas || 0}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-blue-600 dark:text-blue-400 font-medium">
                          {arquivo.totalMovimentos || 0}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm">
                          <span className={arquivo.totalErros && arquivo.totalErros > 0 ? 'text-red-600 dark:text-red-400 font-bold' : 'text-gray-500 dark:text-gray-400'}>
                            {arquivo.totalErros || 0}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm">
                          <span className={arquivo.totalAvisos && arquivo.totalAvisos > 0 ? 'text-yellow-600 dark:text-yellow-400 font-medium' : 'text-gray-500 dark:text-gray-400'}>
                            {arquivo.totalAvisos || 0}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          {getStatusBadge(arquivo)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <button
                            onClick={() => handleVerDetalhes(arquivo)}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 font-medium text-sm"
                          >
                            Ver Detalhes
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Modal de Detalhes */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] flex flex-col">
              {/* Header do Modal */}
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Detalhes do Processamento
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {selectedArquivo?.caminho}
                  </p>
                </div>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Estatísticas */}
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <div className="grid grid-cols-4 gap-4">
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      {selectedArquivo?.totalLinhas || 0}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Total Linhas</div>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {selectedArquivo?.totalMovimentos || 0}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Movimentos</div>
                  </div>
                  <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
                    <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                      {selectedArquivo?.totalErros || 0}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Erros</div>
                  </div>
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
                    <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                      {selectedArquivo?.totalAvisos || 0}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Avisos</div>
                  </div>
                </div>
              </div>

              {/* Filtros */}
              <div className="px-6 py-3 border-b border-gray-200 dark:border-gray-700 flex gap-2">
                <button
                  onClick={() => setFiltroTipo('TODOS')}
                  className={`px-3 py-1 text-sm rounded ${filtroTipo === 'TODOS' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                >
                  Todos ({detalhes.length})
                </button>
                <button
                  onClick={() => setFiltroTipo('ERRO')}
                  className={`px-3 py-1 text-sm rounded ${filtroTipo === 'ERRO' ? 'bg-red-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                >
                  Erros ({detalhes.filter(d => d.tipoMensagem === 'ERRO').length})
                </button>
                <button
                  onClick={() => setFiltroTipo('AVISO')}
                  className={`px-3 py-1 text-sm rounded ${filtroTipo === 'AVISO' ? 'bg-yellow-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                >
                  Avisos ({detalhes.filter(d => d.tipoMensagem === 'AVISO').length})
                </button>
                <button
                  onClick={() => setFiltroTipo('INFO')}
                  className={`px-3 py-1 text-sm rounded ${filtroTipo === 'INFO' ? 'bg-gray-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                >
                  Info ({detalhes.filter(d => d.tipoMensagem === 'INFO').length})
                </button>
              </div>

              {/* Corpo do Modal - Detalhes */}
              <div className="flex-1 overflow-y-auto p-6">
                {loadingDetalhes ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-3 text-gray-500 dark:text-gray-400">Carregando detalhes...</span>
                  </div>
                ) : detalhes.length === 0 ? (
                  <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                    Nenhum detalhe disponível
                  </p>
                ) : (
                  <div className="space-y-2">
                    {detalhesFiltrados.map((linha) => (
                      <div
                        key={linha.id}
                        className={`p-4 rounded-lg border ${getTipoColor(linha.tipoMensagem)}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span className="text-xs font-mono bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">
                                Linha {linha.numeroLinha}
                              </span>
                              <span className="text-xs font-semibold px-2 py-1 rounded bg-white dark:bg-gray-800">
                                Tipo: {linha.tipoRegistro || 'N/A'}
                              </span>
                              {linha.codigoBanco && (
                                <span className="text-xs text-gray-600 dark:text-gray-400">
                                  Banco: {linha.codigoBanco}
                                </span>
                              )}
                              {linha.codigoAgencia && (
                                <span className="text-xs text-gray-600 dark:text-gray-400">
                                  Ag: {linha.codigoAgencia}
                                </span>
                              )}
                              {linha.numeroConta && (
                                <span className="text-xs text-gray-600 dark:text-gray-400">
                                  Conta: {linha.numeroConta}
                                </span>
                              )}
                            </div>
                            
                            {linha.mensagemErro && (
                              <p className="text-sm font-medium mb-2">
                                {linha.mensagemErro}
                              </p>
                            )}
                            
                            <details className="mt-2">
                              <summary className="text-xs text-gray-500 dark:text-gray-400 cursor-pointer hover:text-gray-700 dark:hover:text-gray-300">
                                Ver conteúdo da linha
                              </summary>
                              <pre className="mt-2 text-xs bg-gray-100 dark:bg-gray-900 p-2 rounded overflow-x-auto">
                                {linha.conteudoLinha}
                              </pre>
                            </details>
                          </div>
                          
                          <span className={`ml-4 px-2 py-1 text-xs font-semibold rounded ${
                            linha.sucesso 
                              ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'
                              : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'
                          }`}>
                            {linha.sucesso ? '✓' : '✗'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer do Modal */}
              <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                <button
                  onClick={closeModal}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        )}
      </BackofficeLayout>
    </ProtectedRoute>
  );
}
