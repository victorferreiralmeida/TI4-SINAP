"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import BackofficeLayout from "@/components/Layout/BackofficeLayout";
import { useState, useEffect, useCallback } from 'react';
import { cargasCotasService, CargaCotas, CargaCotasRequest } from '@/lib/cargas-cotas';
import { cotasService, HistoricoCotas } from '@/lib/cotas';
import { fundosService, FundoAtivo } from '@/lib/fundos';
import { scrapersService, ScraperResultResponse } from '@/lib/scrapers';

export default function CargaCotasPage() {
  const [cargas, setCargas] = useState<CargaCotas[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tipoCarga, setTipoCarga] = useState('ANBIMA');
  const [iniciandoCarga, setIniciandoCarga] = useState(false);
  
  // Estados para o modal de detalhes
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedCarga, setSelectedCarga] = useState<CargaCotas | null>(null);
  const [cargasCotas, setCargasCotas] = useState<HistoricoCotas[]>([]);
  const [fundos, setFundos] = useState<FundoAtivo[]>([]);
  const [loadingCotas, setLoadingCotas] = useState(false);
  
  // Estados para scrapers
  const [loadingScrapers, setLoadingScrapers] = useState<{ [key: string]: boolean }>({});
  const [scraperResults, setScraperResults] = useState<{ [key: string]: ScraperResultResponse | null }>({});
  const [scraperSuccess, setScraperSuccess] = useState<string | null>(null);

  const tiposCarga = [
    { value: 'ANBIMA', label: 'ANBIMA' },
    { value: 'CAIXA ECONÔMICA FEDERAL', label: 'Caixa Econômica Federal' },
    { value: 'AVULSAS', label: 'Avulsas' }
  ];

  const loadCargas = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await cargasCotasService.getAllCargas();
      setCargas(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('Erro ao carregar cargas:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Erro ao carregar cargas';
      setError(errorMessage);
      setCargas([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadFundos = useCallback(async () => {
    try {
      const fundosData = await fundosService.getAllFundosList();
      setFundos(fundosData);
    } catch (err: any) {
      console.error('Erro ao carregar fundos:', err);
    }
  }, []);

  // Carregar dados apenas uma vez quando o componente montar
  useEffect(() => {
    loadCargas();
    loadFundos();
  }, [loadCargas, loadFundos]);

  // Atualização automática apenas quando há cargas em processamento
  useEffect(() => {
    const hasProcessingCargas = cargas.some(carga => carga.status === 'EM_PROCESSAMENTO');
    
    if (hasProcessingCargas) {
      const interval = setInterval(() => {
        loadCargas();
      }, 2000); // Atualiza a cada 2 segundos
      
      return () => clearInterval(interval);
    }
  }, [cargas, loadCargas]);

  const handleIniciarCarga = async () => {
    try {
      setIniciandoCarga(true);
      setError(null);
      
      const request: CargaCotasRequest = { tipoCarga };
      await cargasCotasService.iniciarCarga(request);
      
      // Recarregar a lista após iniciar a carga
      await loadCargas();
      
    } catch (err: any) {
      console.error('Erro ao iniciar carga:', err);
      setError(err.response?.data?.message || 'Erro ao iniciar carga');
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
      
      // Recarregar a lista após iniciar a carga simulada
      await loadCargas();
      
    } catch (err: any) {
      console.error('Erro ao iniciar carga simulada:', err);
      setError(err.response?.data?.message || 'Erro ao iniciar carga simulada');
    } finally {
      setIniciandoCarga(false);
    }
  };

  const handleCorrigirCargasTravadas = async () => {
    try {
      setError(null);
      await cargasCotasService.corrigirCargasTravadas();
      
      // Recarregar a lista após corrigir cargas travadas
      await loadCargas();
      
    } catch (err: any) {
      console.error('Erro ao corrigir cargas travadas:', err);
      setError(err.response?.data?.message || 'Erro ao corrigir cargas travadas');
    }
  };

  const handleRunScraper = async (scraperType: 'anbima' | 'cef', isSync: boolean = false) => {
    const key = `${scraperType}-${isSync ? 'sync' : 'async'}`;
    
    try {
      setLoadingScrapers(prev => ({ ...prev, [key]: true }));
      setError(null);
      setScraperSuccess(null);
      setScraperResults(prev => ({ ...prev, [key]: null }));

      if (scraperType === 'anbima') {
        if (isSync) {
          const result = await scrapersService.runAnbimaScraperSync();
          setScraperResults(prev => ({ ...prev, [key]: result }));
          setScraperSuccess(`Scraper ANBIMA concluído! Processados: ${result.totalProcessed}, Sucesso: ${result.totalSuccess}, Falhas: ${result.totalFailed}`);
        } else {
          const cargaResponse = await scrapersService.runAnbimaScraper();
          setScraperSuccess(`Scraper ANBIMA iniciado! ID da carga: ${cargaResponse.id.substring(0, 8)}`);
        }
      } else {
        if (isSync) {
          const result = await scrapersService.runCefScraperSync();
          setScraperResults(prev => ({ ...prev, [key]: result }));
          setScraperSuccess(`Scraper CEF concluído! Processados: ${result.totalProcessed}, Sucesso: ${result.totalSuccess}, Falhas: ${result.totalFailed}`);
        } else {
          const cargaResponse = await scrapersService.runCefScraper();
          setScraperSuccess(`Scraper CEF iniciado! ID da carga: ${cargaResponse.id.substring(0, 8)}`);
        }
      }
      
      // Recarregar a lista de cargas após executar scraper
      await loadCargas();
      
    } catch (err: any) {
      console.error(`Erro ao executar scraper ${scraperType}:`, err);
      const errorMessage = err.response?.data?.message || err.message || `Erro ao executar scraper ${scraperType.toUpperCase()}`;
      setError(errorMessage);
    } finally {
      setLoadingScrapers(prev => ({ ...prev, [key]: false }));
    }
  };

  const getStatusBadgeForScraper = (success: boolean) => {
    const baseClasses = "inline-flex px-2 py-1 text-xs font-semibold rounded-full";
    return success
      ? `${baseClasses} bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100`
      : `${baseClasses} bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100`;
  };

  const handleRowClick = async (carga: CargaCotas) => {
    try {
      setSelectedCarga(carga);
      setLoadingCotas(true);
      setShowDetailsModal(true);
      setError(null); // Limpar erros anteriores
      
      // Check if this is a scraper load
      const isScraperLoad = carga.tipoCarga.includes('Web Scraper');
      
      console.log('Buscando cotas para carga:', { 
        cargaId: carga.id, 
        tipoCarga: carga.tipoCarga,
        isScraperLoad 
      });
      
      if (isScraperLoad) {
        // For scrapers, search by fonte/obtencao since they save cotas with business day date
        try {
          const fonte = carga.tipoCarga.includes('ANBIMA') ? 'ANBIMA' : 'CEF';
          console.log('Buscando cotas de scraper por fonte:', fonte);
          const cotasData = await cotasService.getCotasByFonte(fonte);
          console.log('Cotas encontradas por fonte:', cotasData);
          
          // Filter to only show recent cotas (last 7 days from carga start)
          const cargaDate = new Date(carga.dataInicio);
          const sevenDaysAgo = new Date(cargaDate);
          sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
          
          const cotasRecentes = cotasData.filter((cota: HistoricoCotas) => {
            const cotaDate = new Date(cota.data);
            return cotaDate >= sevenDaysAgo && cotaDate <= cargaDate;
          });
          
          setCargasCotas(cotasRecentes);
        } catch (fonteError: any) {
          console.error('Erro ao buscar cotas por fonte:', fonteError);
          setCargasCotas([]);
        }
      } else {
        // For regular loads, use date range
        const dataInicio = new Date(carga.dataInicio).toISOString().split('T')[0];
        const dataFim = carga.dataFim 
          ? new Date(carga.dataFim).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0];
        
        console.log('Buscando cotas para período:', { dataInicio, dataFim });
        
        // Tentar buscar cotas por período primeiro
        try {
          const cotasData = await cotasService.getCotasByPeriodo(dataInicio, dataFim, 0, 1000);
          console.log('Cotas encontradas por período:', cotasData);
          setCargasCotas(cotasData.content || cotasData);
        } catch (periodoError: any) {
          console.warn('Erro ao buscar por período, tentando buscar todas as cotas:', periodoError);
          
          // Se falhar, buscar todas as cotas e filtrar no frontend
          try {
            const todasCotas = await cotasService.getAllCotas(0, 1000);
            
            const cotasFiltradas = (todasCotas.content || todasCotas).filter((cota: HistoricoCotas) => {
              const cotaData = new Date(cota.data).toISOString().split('T')[0];
              return cotaData >= dataInicio && cotaData <= dataFim;
            });
            
            setCargasCotas(cotasFiltradas);
          } catch (allCotasError: any) {
            console.error('Erro ao buscar todas as cotas:', allCotasError);
            setCargasCotas([]);
          }
        }
      }
      
    } catch (err: any) {
      console.error('Erro ao carregar cotas da carga:', err);
      console.error('Status do erro:', err.response?.status);
      console.error('Dados do erro:', err.response?.data);
      
      // Não definir erro global se for erro de autenticação (401)
      if (err.response?.status !== 401) {
        setError('Erro ao carregar detalhes da carga: ' + (err.response?.data?.message || err.message));
      }
      setCargasCotas([]);
    } finally {
      setLoadingCotas(false);
    }
  };

  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedCarga(null);
    setCargasCotas([]);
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
    switch (status) {
      case 'SUCESSO':
        return 'Sucesso';
      case 'FALHA':
        return 'Falha';
      case 'EM_PROCESSAMENTO':
        return 'Em Processamento';
      case 'CONCLUIDO_COM_AVISOS':
        return 'Concluído com Avisos';
      default:
        return status;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDateOnly = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString("pt-BR");
    } catch (error) {
      return "Data inválida";
    }
  };

  const getFundoNome = (fundoId: string) => {
    const fundo = fundos.find(f => f.id === fundoId);
    return fundo ? fundo.nome : 'Fundo não encontrado';
  };


  return (
    <ProtectedRoute requiredRole="BACKOFFICE">
      <BackofficeLayout
        title="Carga de Cotas"
        searchPlaceholder="Buscar cargas..."
        onSearch={() => {}} // Implementar busca se necessário
      >
        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          </div>
        )}

        {scraperSuccess && (
          <div className="mb-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 px-4 py-3 rounded">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              {scraperSuccess}
            </div>
          </div>
        )}

        <div className="space-y-6">
          {/* Seção 1: Configuração da Carga de Cotas */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Configuração da Carga de Cotas
            </h2>
            
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tipo de Carga
                </label>
                <select
                  value={tipoCarga}
                  onChange={(e) => setTipoCarga(e.target.value)}
                  className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-gray-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  {tiposCarga.map((tipo) => (
                    <option key={tipo.value} value={tipo.value}>
                      {tipo.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="pt-6 flex space-x-3">
                <button
                  onClick={handleIniciarCarga}
                  disabled={iniciandoCarga}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {iniciandoCarga ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Iniciando...
                    </>
                  ) : (
                    'Iniciar Carga'
                  )}
                </button>
                
                <button
                  onClick={handleIniciarCargaSimulada}
                  disabled={iniciandoCarga}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Carga simulada para testes e demonstrações"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  Carga Simulada
                </button>

                {cargas.some(carga => carga.status === 'EM_PROCESSAMENTO') && (
                  <button
                    onClick={handleCorrigirCargasTravadas}
                    className="inline-flex items-center px-4 py-2 border border-red-300 dark:border-red-600 text-sm font-medium rounded-md shadow-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    title="Corrigir cargas que estão travadas em processamento"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                    Corrigir Travadas
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Seção 2: Web Scrapers */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
              </svg>
              Web Scrapers de Cotas
            </h2>

            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
              <div className="flex items-start">
                <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="flex-1 text-sm text-blue-700 dark:text-blue-400">
                  <p className="font-medium mb-1">Scrapers buscam cotas automaticamente do último dia útil</p>
                  <p>• <strong>Assíncrono:</strong> Rápido, executa em background • <strong>Síncrono:</strong> Aguarda e mostra resultados detalhados</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* ANBIMA Scraper */}
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-center mb-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mr-3">
                    <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">ANBIMA</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Site da ANBIMA</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={() => handleRunScraper('anbima', false)}
                    disabled={loadingScrapers['anbima-async']}
                    className="w-full inline-flex items-center justify-center px-3 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loadingScrapers['anbima-async'] ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Executando...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Executar
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleRunScraper('anbima', true)}
                    disabled={loadingScrapers['anbima-sync']}
                    className="w-full inline-flex items-center justify-center px-3 py-2 border border-blue-300 dark:border-blue-600 text-sm font-medium rounded-md shadow-sm text-blue-700 dark:text-blue-300 bg-white dark:bg-gray-700 hover:bg-blue-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loadingScrapers['anbima-sync'] ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Aguardando...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                        Ver Resultados
                      </>
                    )}
                  </button>
                </div>

                {/* Results for ANBIMA sync */}
                {scraperResults['anbima-sync'] && (
                  <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-900/50 rounded border border-gray-200 dark:border-gray-700 text-xs">
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Sucesso:</span>
                        <span className="ml-1 font-semibold text-green-600">{scraperResults['anbima-sync'].totalSuccess}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Falhas:</span>
                        <span className="ml-1 font-semibold text-red-600">{scraperResults['anbima-sync'].totalFailed}</span>
                      </div>
                    </div>
                    {scraperResults['anbima-sync'].errors.length > 0 && (
                      <div className="text-red-600 dark:text-red-400">
                        {scraperResults['anbima-sync'].errors.length} erro(s)
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* CEF Scraper */}
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-center mb-3">
                  <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center mr-3">
                    <svg className="w-5 h-5 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">CEF</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Caixa Econômica Federal</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={() => handleRunScraper('cef', false)}
                    disabled={loadingScrapers['cef-async']}
                    className="w-full inline-flex items-center justify-center px-3 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loadingScrapers['cef-async'] ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Executando...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Executar
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleRunScraper('cef', true)}
                    disabled={loadingScrapers['cef-sync']}
                    className="w-full inline-flex items-center justify-center px-3 py-2 border border-orange-300 dark:border-orange-600 text-sm font-medium rounded-md shadow-sm text-orange-700 dark:text-orange-300 bg-white dark:bg-gray-700 hover:bg-orange-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loadingScrapers['cef-sync'] ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Aguardando...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                        Ver Resultados
                      </>
                    )}
                  </button>
                </div>

                {/* Results for CEF sync */}
                {scraperResults['cef-sync'] && (
                  <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-900/50 rounded border border-gray-200 dark:border-gray-700 text-xs">
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Sucesso:</span>
                        <span className="ml-1 font-semibold text-green-600">{scraperResults['cef-sync'].totalSuccess}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Falhas:</span>
                        <span className="ml-1 font-semibold text-red-600">{scraperResults['cef-sync'].totalFailed}</span>
                      </div>
                    </div>
                    {scraperResults['cef-sync'].errors.length > 0 && (
                      <div className="text-red-600 dark:text-red-400">
                        {scraperResults['cef-sync'].errors.length} erro(s)
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Seção 3: Histórico de Cargas de Cotas */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Histórico de Cargas de Cotas
                  </h2>
                  {cargas.some(carga => carga.status === 'EM_PROCESSAMENTO') && (
                    <div className="flex items-center text-sm text-blue-600 dark:text-blue-400">
                      <svg className="animate-spin h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Atualizando automaticamente...
                    </div>
                  )}
                </div>
                <button
                  onClick={loadCargas}
                  disabled={loading}
                  className="inline-flex items-center px-3 py-1 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Atualizar
                </button>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600 dark:text-gray-300">Carregando cargas...</span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Data
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Tipo de Carga
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Mensagem
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {cargas.length > 0 ? (
                      cargas.map((carga) => (
                        <tr 
                          key={carga.id} 
                          className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors duration-200"
                          onClick={() => handleRowClick(carga)}
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                            {carga.id.substring(0, 8).toUpperCase()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                            {formatDate(carga.dataInicio)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                            {carga.tipoCarga}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={getStatusBadge(carga.status)}>
                              {getStatusLabel(carga.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                            {carga.mensagem || '-'}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300 text-center">
                          Nenhuma carga encontrada
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Modal de Detalhes da Carga */}
        {showDetailsModal && selectedCarga && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-6xl mx-4 max-h-[90vh] overflow-hidden relative z-[10000]">
              {/* Header do Modal */}
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Detalhes da Carga - {selectedCarga.id.substring(0, 8).toUpperCase()}
                </h2>
                <button
                  onClick={closeDetailsModal}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Conteúdo do Modal */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                {/* Informações da Carga */}
                <div className="mb-6 bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Informações da Carga
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Tipo de Carga
                      </label>
                      <p className="text-sm text-gray-900 dark:text-white">{selectedCarga.tipoCarga}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Status
                      </label>
                      <span className={getStatusBadge(selectedCarga.status)}>
                        {getStatusLabel(selectedCarga.status)}
                      </span>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Data de Início
                      </label>
                      <p className="text-sm text-gray-900 dark:text-white">
                        {formatDate(selectedCarga.dataInicio)}
                      </p>
                    </div>
                    {selectedCarga.dataFim && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Data de Fim
                        </label>
                        <p className="text-sm text-gray-900 dark:text-white">
                          {formatDate(selectedCarga.dataFim)}
                        </p>
                      </div>
                    )}
                    {selectedCarga.totalCotasProcessadas && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Total Processadas
                        </label>
                        <p className="text-sm text-gray-900 dark:text-white">
                          {selectedCarga.totalCotasProcessadas}
                        </p>
                      </div>
                    )}
                    {selectedCarga.totalCotasSucesso && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Sucessos
                        </label>
                        <p className="text-sm text-green-600 dark:text-green-400">
                          {selectedCarga.totalCotasSucesso}
                        </p>
                      </div>
                    )}
                    {selectedCarga.totalCotasErro && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Erros
                        </label>
                        <p className="text-sm text-red-600 dark:text-red-400">
                          {selectedCarga.totalCotasErro}
                        </p>
                      </div>
                    )}
                    {selectedCarga.mensagem && (
                      <div className="md:col-span-2 lg:col-span-3">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Mensagem
                        </label>
                        <p className="text-sm text-gray-900 dark:text-white">
                          {selectedCarga.mensagem}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tabela de Cotas Processadas */}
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
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                              Fundo
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                              Data
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                              Valor da Cota
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                              Fonte
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                              Obtenção
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                          {cargasCotas.map((cota, index) => (
                            <tr key={`${cota.fundoId}-${cota.data}-${index}`} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                                {getFundoNome(cota.fundoId)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                {formatDateOnly(cota.data)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300 font-mono">
                                {cota.valorCota.toFixed(9)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                {cota.fonte || '-'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                {cota.obtencao || '-'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500 dark:text-gray-400">
                        Nenhuma cota encontrada para este período
                      </p>
                      <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                        Período: {selectedCarga && formatDateOnly(selectedCarga.dataInicio)} até {selectedCarga && (selectedCarga.dataFim ? formatDateOnly(selectedCarga.dataFim) : 'agora')}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer do Modal */}
              <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                <button
                  onClick={closeDetailsModal}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500"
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
