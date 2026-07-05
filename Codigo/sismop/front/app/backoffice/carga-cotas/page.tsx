"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import BackofficeLayout from "@/components/Layout/BackofficeLayout";
import DataTable, { Column, PaginationData } from "@/components/DataTable";
import { useState, useEffect, useCallback } from 'react';
import { cargasCotasService, CargaCotas, CargaCotasRequest, PagedResponse } from '@/lib/cargas-cotas';
import { cotasService, HistoricoCotas } from '@/lib/cotas';
import { fundosService, FundoAtivo } from '@/lib/fundos';
import { scrapersService, ScraperResultResponse } from '@/lib/scrapers';
import toast from "react-hot-toast";

export default function CargaCotasPage() {
  const [cargas, setCargas] = useState<CargaCotas[]>([]);
  const [pagination, setPagination] = useState<PaginationData>({
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentSort, setCurrentSort] = useState<{ field: string; direction: 'asc' | 'desc' }>({
    field: 'dataInicio',
    direction: 'desc',
  });

  const [tipoCarga, setTipoCarga] = useState('ANBIMA');
  const [iniciandoCarga, setIniciandoCarga] = useState(false);
  
  // Estados para scrapers
  const [loadingScrapers, setLoadingScrapers] = useState<{ [key: string]: boolean }>({});
  const [scraperSuccess, setScraperSuccess] = useState<string | null>(null);
  
  // Estados para o modal de detalhes
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedCarga, setSelectedCarga] = useState<CargaCotas | null>(null);
  const [cargasCotas, setCargasCotas] = useState<HistoricoCotas[]>([]);
  const [fundos, setFundos] = useState<FundoAtivo[]>([]);
  const [loadingCotas, setLoadingCotas] = useState(false);

  const tiposCarga = [
    { value: 'ANBIMA', label: 'ANBIMA' },
    { value: 'CAIXA ECONÔMICA FEDERAL', label: 'Caixa Econômica Federal' },
    { value: 'AVULSAS', label: 'Avulsas' }
  ];

  const loadCargas = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response: PagedResponse<CargaCotas> = await cargasCotasService.getCargasCotasPaginated(
        pagination.page,
        pagination.size,
        currentSort.field,
        currentSort.direction,
        searchTerm || undefined
      );
      
      setCargas(response.content || []);
      setPagination({
        page: response.page ?? 0,
        size: response.size ?? 10,
        totalElements: response.totalElements ?? 0,
        totalPages: response.totalPages ?? 0,
      });
    } catch (err: any) {
      console.error('Erro ao carregar cargas:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Erro ao carregar cargas';
      setError(errorMessage);
      setCargas([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.size, currentSort.field, currentSort.direction, searchTerm]);

  useEffect(() => {
    loadCargas();
    loadFundos();
  }, [loadCargas]);

  // Auto-refresh when there are processing cargas
  useEffect(() => {
    const hasProcessingCargas = cargas.some(carga => carga.status === 'EM_PROCESSAMENTO');
    
    if (hasProcessingCargas) {
      const interval = setInterval(() => {
        loadCargas();
      }, 3000);
      
      return () => clearInterval(interval);
    }
  }, [cargas, loadCargas]);

  const loadFundos = async () => {
    try {
      const fundosData = await fundosService.getAllFundosList();
      setFundos(fundosData);
    } catch (err: any) {
      console.error('Erro ao carregar fundos:', err);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (isNaN(newPage) || newPage < 0) {
      console.error('Invalid page number:', newPage);
      return;
    }
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handlePageSizeChange = (newSize: number) => {
    if (isNaN(newSize) || newSize < 1) {
      console.error('Invalid page size:', newSize);
      return;
    }
    setPagination(prev => ({ ...prev, page: 0, size: newSize }));
  };

  const handleSort = (field: string, direction: 'asc' | 'desc') => {
    setCurrentSort({ field, direction });
    setPagination(prev => ({ ...prev, page: 0 }));
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setPagination(prev => ({ ...prev, page: 0 }));
  };

  const handleIniciarCarga = async () => {
    try {
      setIniciandoCarga(true);
      setError(null);
      
      const request: CargaCotasRequest = { tipoCarga };
      await cargasCotasService.iniciarCarga(request);
      
      await loadCargas();
      toast.success('Carga iniciada com sucesso!');
    } catch (err: any) {
      console.error('Erro ao iniciar carga:', err);
      const errorMsg = err.response?.data?.message || 'Erro ao iniciar carga';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIniciandoCarga(false);
    }
  };

  const handleIniciarCargaSimulada = async () => {
    try {
      setIniciandoCarga(true);
      setError(null);
      
      const request: CargaCotasRequest = { tipoCarga };
      await cargasCotasService.iniciarCargaSimulada(request);
      
      await loadCargas();
      toast.success('Carga simulada iniciada!');
    } catch (err: any) {
      console.error('Erro ao iniciar carga simulada:', err);
      const errorMsg = err.response?.data?.message || 'Erro ao iniciar carga simulada';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIniciandoCarga(false);
    }
  };

  const handleCorrigirCargasTravadas = async () => {
    try {
      setError(null);
      await cargasCotasService.corrigirCargasTravadas();
      await loadCargas();
      toast.success('Cargas travadas corrigidas!');
    } catch (err: any) {
      console.error('Erro ao corrigir cargas travadas:', err);
      const errorMsg = err.response?.data?.message || 'Erro ao corrigir cargas travadas';
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  const handleRunScraper = async (scraperType: 'anbima' | 'cef', isSync: boolean = false) => {
    const key = `${scraperType}-${isSync ? 'sync' : 'async'}`;
    
    try {
      setLoadingScrapers(prev => ({ ...prev, [key]: true }));
      setError(null);
      setScraperSuccess(null);

      if (scraperType === 'anbima') {
        if (isSync) {
          const result = await scrapersService.runAnbimaScraperSync();
          setScraperSuccess(`Scraper ANBIMA concluído! Sucesso: ${result.totalSuccess}, Falhas: ${result.totalFailed}`);
        } else {
          await scrapersService.runAnbimaScraper();
          setScraperSuccess(`Scraper ANBIMA iniciado!`);
        }
      } else {
        if (isSync) {
          const result = await scrapersService.runCefScraperSync();
          setScraperSuccess(`Scraper CEF concluído! Sucesso: ${result.totalSuccess}, Falhas: ${result.totalFailed}`);
        } else {
          await scrapersService.runCefScraper();
          setScraperSuccess(`Scraper CEF iniciado!`);
        }
      }
      
      await loadCargas();
      toast.success(scraperSuccess || 'Scraper executado!');
    } catch (err: any) {
      console.error(`Erro ao executar scraper ${scraperType}:`, err);
      const errorMessage = err.response?.data?.message || err.message || `Erro ao executar scraper ${scraperType.toUpperCase()}`;
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoadingScrapers(prev => ({ ...prev, [key]: false }));
    }
  };

  const handleRowClick = async (carga: CargaCotas) => {
    setSelectedCarga(carga);
    setLoadingCotas(true);
    setShowDetailsModal(true);
    
    try {
      // Load cotas related to this carga (simplified version)
      const allCotas = await cotasService.getAllCotas(0, 100);
      setCargasCotas(allCotas.content || allCotas);
    } catch (err: any) {
      console.error('Erro ao carregar cotas da carga:', err);
      setCargasCotas([]);
    } finally {
      setLoadingCotas(false);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString("pt-BR");
    } catch (error) {
      return "Data inválida";
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "inline-flex px-2 py-1 text-xs font-semibold rounded-full";
    
    switch (status) {
      case 'SUCESSO':
        return `${baseClasses} bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100`;
      case 'FALHA':
        return `${baseClasses} bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100`;
      case 'EM_PROCESSAMENTO':
        return `${baseClasses} bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100`;
      case 'CONCLUIDO_COM_AVISOS':
        return `${baseClasses} bg-orange-100 text-orange-800 dark:bg-orange-800 dark:text-orange-100`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100`;
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: { [key: string]: string } = {
      'SUCESSO': 'Sucesso',
      'FALHA': 'Falha',
      'EM_PROCESSAMENTO': 'Em Processamento',
      'CONCLUIDO_COM_AVISOS': 'Concluído com Avisos'
    };
    return labels[status] || status;
  };

  // Define table columns
  const columns: Column<CargaCotas>[] = [
    {
      key: 'id',
      label: 'ID',
      sortable: false,
      render: (carga) => (
        <span className="font-medium">{carga.id.substring(0, 8).toUpperCase()}</span>
      ),
    },
    {
      key: 'dataInicio',
      label: 'Data',
      sortable: true,
      render: (carga) => <span className="whitespace-nowrap">{formatDate(carga.dataInicio)}</span>,
    },
    {
      key: 'tipoCarga',
      label: 'Tipo de Carga',
      sortable: true,
      render: (carga) => <span>{carga.tipoCarga}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (carga) => (
        <span className={getStatusBadge(carga.status)}>
          {getStatusLabel(carga.status)}
        </span>
      ),
    },
    {
      key: 'mensagem',
      label: 'Mensagem',
      sortable: false,
      render: (carga) => (
        <span className="max-w-xs truncate" title={carga.mensagem}>
          {carga.mensagem || '-'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Detalhes',
      sortable: false,
      render: (carga) => (
        <button
          onClick={() => handleRowClick(carga)}
          className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
        >
          Ver Detalhes
        </button>
      ),
    },
  ];

  return (
    <ProtectedRoute requiredRole="BACKOFFICE">
      <BackofficeLayout
        title="Carga de Cotas"
        searchPlaceholder="Buscar cargas..."
        onSearch={handleSearch}
      >
        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {scraperSuccess && (
          <div className="mb-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 px-4 py-3 rounded">
            {scraperSuccess}
          </div>
        )}

        {/* Configuração da Carga de Cotas */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Configuração da Carga de Cotas
          </h2>
          
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tipo de Carga
              </label>
              <select value={tipoCarga} onChange={(e) => setTipoCarga(e.target.value)}
                className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-gray-900 dark:text-white">
                {tiposCarga.map((tipo) => (
                  <option key={tipo.value} value={tipo.value}>{tipo.label}</option>
                ))}
              </select>
            </div>
            
            <div className="pt-6 flex space-x-3">
              <button onClick={handleIniciarCarga} disabled={iniciandoCarga}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">
                {iniciandoCarga ? 'Iniciando...' : 'Iniciar Carga'}
              </button>
              
              <button onClick={handleIniciarCargaSimulada} disabled={iniciandoCarga}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50">
                Carga Simulada
              </button>

              {cargas.some(carga => carga.status === 'EM_PROCESSAMENTO') && (
                <button onClick={handleCorrigirCargasTravadas}
                  className="px-4 py-2 border border-red-300 bg-red-50 text-red-700 rounded hover:bg-red-100">
                  Corrigir Travadas
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Web Scrapers */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Web Scrapers de Cotas
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* ANBIMA Scraper */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">ANBIMA</h3>
              <div className="space-y-2">
                <button onClick={() => handleRunScraper('anbima', false)}
                  disabled={loadingScrapers['anbima-async']}
                  className="w-full px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">
                  {loadingScrapers['anbima-async'] ? 'Executando...' : 'Executar'}
                </button>
                <button onClick={() => handleRunScraper('anbima', true)}
                  disabled={loadingScrapers['anbima-sync']}
                  className="w-full px-3 py-2 border border-blue-300 bg-white text-blue-700 rounded hover:bg-blue-50 disabled:opacity-50">
                  {loadingScrapers['anbima-sync'] ? 'Aguardando...' : 'Ver Resultados'}
                </button>
              </div>
            </div>

            {/* CEF Scraper */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">CEF</h3>
              <div className="space-y-2">
                <button onClick={() => handleRunScraper('cef', false)}
                  disabled={loadingScrapers['cef-async']}
                  className="w-full px-3 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 disabled:opacity-50">
                  {loadingScrapers['cef-async'] ? 'Executando...' : 'Executar'}
                </button>
                <button onClick={() => handleRunScraper('cef', true)}
                  disabled={loadingScrapers['cef-sync']}
                  className="w-full px-3 py-2 border border-orange-300 bg-white text-orange-700 rounded hover:bg-orange-50 disabled:opacity-50">
                  {loadingScrapers['cef-sync'] ? 'Aguardando...' : 'Ver Resultados'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Histórico de Cargas */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Histórico de Cargas de Cotas
            </h2>
            {cargas.some(carga => carga.status === 'EM_PROCESSAMENTO') && (
              <span className="text-sm text-blue-600 dark:text-blue-400 flex items-center">
                <svg className="animate-spin h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Atualizando...
              </span>
            )}
          </div>

          <DataTable
            columns={columns}
            data={cargas}
            pagination={pagination}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            onSort={handleSort}
            currentSort={currentSort}
            loading={loading}
            emptyMessage="Nenhuma carga encontrada"
            keyExtractor={(carga) => carga.id}
          />
        </div>

        {/* Modal de Detalhes da Carga */}
        {showDetailsModal && selectedCarga && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-6xl mx-4 max-h-[90vh] overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Detalhes da Carga - {selectedCarga.id.substring(0, 8).toUpperCase()}
                </h2>
                <button onClick={() => setShowDetailsModal(false)}
                  className="text-gray-400 hover:text-gray-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                <div className="mb-6 bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Informações</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo</label>
                      <p className="text-sm text-gray-900 dark:text-white">{selectedCarga.tipoCarga}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                      <span className={getStatusBadge(selectedCarga.status)}>
                        {getStatusLabel(selectedCarga.status)}
                      </span>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Data Início</label>
                      <p className="text-sm text-gray-900 dark:text-white">{formatDate(selectedCarga.dataInicio)}</p>
                    </div>
                    {selectedCarga.dataFim && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Data Fim</label>
                        <p className="text-sm text-gray-900 dark:text-white">{formatDate(selectedCarga.dataFim)}</p>
                      </div>
                    )}
                    {selectedCarga.totalCotasProcessadas !== undefined && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Processadas</label>
                          <p className="text-sm text-gray-900 dark:text-white">{selectedCarga.totalCotasProcessadas}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Sucessos</label>
                          <p className="text-sm text-green-600">{selectedCarga.totalCotasSucesso}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Erros</label>
                          <p className="text-sm text-red-600">{selectedCarga.totalCotasErro}</p>
                        </div>
                      </>
                    )}
                  </div>
                  {selectedCarga.mensagem && (
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Mensagem</label>
                      <p className="text-sm text-gray-900 dark:text-white mt-1">{selectedCarga.mensagem}</p>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Cotas Processadas ({cargasCotas.length})
                  </h3>
                  
                  {loadingCotas ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                      <span className="ml-2 text-gray-600 dark:text-gray-300">Carregando cotas...</span>
                    </div>
                  ) : cargasCotas.length > 0 ? (
                    <div className="overflow-x-auto max-h-96">
                      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Fundo</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Data</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Valor</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Fonte</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                          {cargasCotas.slice(0, 50).map((cota, index) => (
                            <tr key={`${cota.fundoId}-${cota.data}-${index}`}>
                              <td className="px-4 py-2 text-sm">{fundos.find(f => f.id === cota.fundoId)?.nome || cota.fundoId}</td>
                              <td className="px-4 py-2 text-sm whitespace-nowrap">{new Date(cota.data).toLocaleDateString("pt-BR")}</td>
                              <td className="px-4 py-2 text-sm font-mono">{cota.valorCota.toFixed(9)}</td>
                              <td className="px-4 py-2 text-sm">{cota.fonte || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                      Nenhuma cota encontrada para esta carga
                    </div>
                  )}
                </div>
              </div>

              <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                <button onClick={() => setShowDetailsModal(false)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400">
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
