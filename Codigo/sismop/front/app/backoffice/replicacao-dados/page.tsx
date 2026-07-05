"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import BackofficeLayout from "@/components/Layout/BackofficeLayout";
import { useState, useEffect } from 'react';

interface TabelaPendente {
  id: string;
  nome: string;
  ultimaAtualizacao: string;
}

interface TabelaReplicada {
  id: string;
  nome: string;
  ultimaReplicacao: string;
  status: 'SUCESSO' | 'FALHA' | 'EM_PROGRESSO';
}

export default function ReplicacaoDadosPage() {
  const [tabelasPendentes, setTabelasPendentes] = useState<TabelaPendente[]>([
    {
      id: '1',
      nome: 'FAT_VENDAS_DETALHE',
      ultimaAtualizacao: '2024-07-28T10:30:00Z'
    },
    {
      id: '2',
      nome: 'CAD_CLIENTES',
      ultimaAtualizacao: '2024-07-28T09:15:00Z'
    },
    {
      id: '3',
      nome: 'MOV_ESTOQUE',
      ultimaAtualizacao: '2024-07-27T18:00:00Z'
    },
    {
      id: '4',
      nome: 'DIM_TEMPO',
      ultimaAtualizacao: '2024-07-26T23:59:00Z'
    },
    {
      id: '5',
      nome: 'AGR_PRODUTOS_MES',
      ultimaAtualizacao: '2024-07-28T11:45:00Z'
    }
  ]);

  const [tabelasReplicadas, setTabelasReplicadas] = useState<TabelaReplicada[]>([
    {
      id: '1',
      nome: 'DASH_KPI_VENDAS',
      ultimaReplicacao: '2024-07-28T12:05:00Z',
      status: 'SUCESSO'
    },
    {
      id: '2',
      nome: 'DASH_ANALISE_CLIENTES',
      ultimaReplicacao: '2024-07-28T09:30:00Z',
      status: 'SUCESSO'
    },
    {
      id: '3',
      nome: 'DASH_INVENTARIO',
      ultimaReplicacao: '2024-07-27T19:10:00Z',
      status: 'FALHA'
    },
    {
      id: '4',
      nome: 'DASH_PERFORMANCE',
      ultimaReplicacao: '2024-07-28T10:00:00Z',
      status: 'EM_PROGRESSO'
    },
    {
      id: '5',
      nome: 'DASH_GESTAO_RH',
      ultimaReplicacao: '2024-07-27T15:00:00Z',
      status: 'SUCESSO'
    }
  ]);

  const [replicando, setReplicando] = useState(false);
  const [replicandoTodas, setReplicandoTodas] = useState(false);

  const handleReplicarTabela = async (tabelaId: string) => {
    setReplicando(true);
    
    try {
      // Simular processo de replicação
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mover tabela de pendentes para replicadas
      const tabelaPendente = tabelasPendentes.find(t => t.id === tabelaId);
      if (tabelaPendente) {
        const novaTabelaReplicada: TabelaReplicada = {
          id: tabelaId,
          nome: tabelaPendente.nome,
          ultimaReplicacao: new Date().toISOString(),
          status: 'SUCESSO'
        };
        
        setTabelasReplicadas(prev => [novaTabelaReplicada, ...prev]);
        setTabelasPendentes(prev => prev.filter(t => t.id !== tabelaId));
      }
    } catch (error) {
      console.error('Erro ao replicar tabela:', error);
    } finally {
      setReplicando(false);
    }
  };

  const handleReplicarTodas = async () => {
    setReplicandoTodas(true);
    
    try {
      // Simular processo de replicação de todas as tabelas
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mover todas as tabelas pendentes para replicadas
      const novasTabelasReplicadas: TabelaReplicada[] = tabelasPendentes.map(tabela => ({
        id: tabela.id,
        nome: tabela.nome,
        ultimaReplicacao: new Date().toISOString(),
        status: 'SUCESSO' as const
      }));
      
      setTabelasReplicadas(prev => [...novasTabelasReplicadas, ...prev]);
      setTabelasPendentes([]);
    } catch (error) {
      console.error('Erro ao replicar todas as tabelas:', error);
    } finally {
      setReplicandoTodas(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUCESSO':
        return 'text-green-600 bg-green-100';
      case 'FALHA':
        return 'text-red-600 bg-red-100';
      case 'EM_PROGRESSO':
        return 'text-blue-600 bg-blue-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'SUCESSO':
        return 'Sucesso';
      case 'FALHA':
        return 'Falha';
      case 'EM_PROGRESSO':
        return 'Em Progresso';
      default:
        return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'SUCESSO':
        return (
          <svg className="h-4 w-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        );
      case 'FALHA':
        return (
          <svg className="h-4 w-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        );
      case 'EM_PROGRESSO':
        return (
          <svg className="h-4 w-4 text-blue-600 animate-spin" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <ProtectedRoute>
      <BackofficeLayout 
        title="Replicação de Dados"
        onSearch={() => {}}
      >
        <div className="space-y-6">
          {/* Descrição da página */}
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Gerencie o processo de replicação de dados para o banco de dados do dashboard.
          </p>

          {/* Botão Replicar Todas */}
          <div className="flex justify-end">
            <button
              onClick={handleReplicarTodas}
              disabled={replicandoTodas || tabelasPendentes.length === 0}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              {replicandoTodas ? (
                <>
                  <svg className="h-5 w-5 animate-spin" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                  </svg>
                  <span>Replicando...</span>
                </>
              ) : (
                <>
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                  </svg>
                  <span>Replicar Todas as Tabelas Pendentes</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Tabelas Pendentes */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Tabelas Pendentes
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Tabelas que aguardam replicação para o banco de dados do dashboard.
                </p>
              </div>
              
              {tabelasPendentes.length === 0 ? (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  <svg className="mx-auto h-12 w-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p>Todas as tabelas foram replicadas</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                          Nome da Tabela
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                          Última Atualização
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                          Ação
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                      {tabelasPendentes.map((tabela) => (
                        <tr key={tabela.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                            {tabela.nome}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {new Date(tabela.ultimaAtualizacao).toLocaleString('pt-BR')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() => handleReplicarTabela(tabela.id)}
                              disabled={replicando}
                              className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center space-x-1"
                            >
                              {replicando ? (
                                <svg className="h-4 w-4 animate-spin" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                                </svg>
                              ) : (
                                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.293l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" />
                                </svg>
                              )}
                              <span>Replicar</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Tabelas Replicadas */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Tabelas Replicadas
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Histórico de tabelas que já foram replicadas para o dashboard.
                </p>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Nome da Tabela
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Última Replicação
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {tabelasReplicadas.map((tabela) => (
                      <tr key={tabela.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                          {tabela.nome}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {new Date(tabela.ultimaReplicacao).toLocaleString('pt-BR')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(tabela.status)}
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(tabela.status)}`}>
                              {getStatusText(tabela.status)}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </BackofficeLayout>
    </ProtectedRoute>
  );
}
