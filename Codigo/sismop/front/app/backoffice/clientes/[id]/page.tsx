"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import BackofficeLayout from "@/components/Layout/BackofficeLayout";
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  clientesService, 
  ClienteDetalhes, 
  ContaBancaria, 
  ClienteUsuario, 
  MovimentoBancario 
} from '@/lib/clientes';

type TabType = 'overview' | 'contas' | 'usuarios' | 'movimentos';

export default function ClienteDetalhesPage() {
  const params = useParams();
  const router = useRouter();
  const clienteId = params.id as string;
  
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [detalhes, setDetalhes] = useState<ClienteDetalhes | null>(null);
  const [contas, setContas] = useState<ContaBancaria[]>([]);
  const [usuarios, setUsuarios] = useState<ClienteUsuario[]>([]);
  const [movimentos, setMovimentos] = useState<MovimentoBancario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [addingUser, setAddingUser] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    nome: '',
    telefone: ''
  });
  const [editandoCategoria, setEditandoCategoria] = useState<string | null>(null);
  const [atualizandoCategoria, setAtualizandoCategoria] = useState(false);

  useEffect(() => {
    loadDetalhes();
  }, [clienteId]);

  useEffect(() => {
    // Carregar dados conforme aba ativa
    switch (activeTab) {
      case 'contas':
        loadContas();
        break;
      case 'usuarios':
        loadUsuarios();
        break;
      case 'movimentos':
        loadMovimentos();
        break;
    }
  }, [activeTab]);

  const loadDetalhes = async () => {
    try {
      setLoading(true);
      const data = await clientesService.getDetalhes(clienteId);
      setDetalhes(data);
      setError(null);
    } catch (err: any) {
      console.error('Erro ao carregar detalhes:', err);
      setError('Erro ao carregar detalhes do cliente');
    } finally {
      setLoading(false);
    }
  };

  const loadContas = async () => {
    try {
      const data = await clientesService.getContas(clienteId);
      setContas(data);
    } catch (err: any) {
      console.error('Erro ao carregar contas:', err);
    }
  };

  const loadUsuarios = async () => {
    try {
      const data = await clientesService.getUsuarios(clienteId);
      setUsuarios(data);
    } catch (err: any) {
      console.error('Erro ao carregar usuários:', err);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setAddingUser(true);
      await clientesService.convidarUsuario(clienteId, formData);
      setShowAddUserModal(false);
      setFormData({ email: '', nome: '', telefone: '' });
      await loadUsuarios(); // Recarregar lista
      setError(null);
    } catch (err: any) {
      console.error('Erro ao adicionar usuário:', err);
      setError(err.response?.data?.message || 'Erro ao adicionar usuário');
    } finally {
      setAddingUser(false);
    }
  };

  const loadMovimentos = async () => {
    try {
      const data = await clientesService.getMovimentosRecentes(clienteId, 50);
      setMovimentos(data);
    } catch (err: any) {
      console.error('Erro ao carregar movimentos:', err);
    }
  };

  const getNaturezaColor = (natureza: string) => {
    switch (natureza) {
      case 'C': return 'text-green-600 bg-green-100 dark:bg-green-800 dark:text-green-100';
      case 'D': return 'text-red-600 bg-red-100 dark:bg-red-800 dark:text-red-100';
      case 'A': return 'text-blue-600 bg-blue-100 dark:bg-blue-800 dark:text-blue-100';
      case 'R': return 'text-purple-600 bg-purple-100 dark:bg-purple-800 dark:text-purple-100';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-gray-100';
    }
  };

  const getNaturezaTexto = (natureza: string) => {
    switch (natureza) {
      case 'C': return 'Crédito';
      case 'D': return 'Débito';
      case 'A': return 'Aplicação';
      case 'R': return 'Resgate';
      default: return natureza;
    }
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <BackofficeLayout title="Detalhes do Cliente">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-500 dark:text-gray-400">Carregando...</span>
          </div>
        </BackofficeLayout>
      </ProtectedRoute>
    );
  }

  if (error || !detalhes) {
    return (
      <ProtectedRoute>
        <BackofficeLayout title="Detalhes do Cliente">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <p className="text-red-700 dark:text-red-400">{error || 'Cliente não encontrado'}</p>
            <button
              onClick={() => router.push('/backoffice/clientes')}
              className="mt-4 text-blue-600 hover:text-blue-800 dark:text-blue-400"
            >
              ← Voltar para lista
            </button>
          </div>
        </BackofficeLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <BackofficeLayout title={detalhes.cliente.razaoSocial}>
        <div className="space-y-6">
          {/* Header com informações básicas e Patrimônio Líquido */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                      {detalhes.cliente.razaoSocial}
                    </h1>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Patrimônio Líquido</p>
                    <p className={`text-3xl font-bold ${
                      detalhes.overview.saldoTotal >= 0
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}>
                      R$ {detalhes.overview.saldoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">CNPJ:</span>
                    <span className="ml-2 font-medium text-gray-900 dark:text-white">{detalhes.cliente.cnpj}</span>
                  </div>
                  {detalhes.cliente.inscricaoEstadual && (
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Inscrição Estadual:</span>
                      <span className="ml-2 font-medium text-gray-900 dark:text-white">{detalhes.cliente.inscricaoEstadual}</span>
                    </div>
                  )}
                  {detalhes.cliente.endereco && (
                    <div className="md:col-span-2">
                      <span className="text-gray-600 dark:text-gray-400">Endereço:</span>
                      <span className="ml-2 text-gray-900 dark:text-white">{detalhes.cliente.endereco}</span>
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={() => router.push('/backoffice/clientes')}
                className="ml-4 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
            <div className="border-b border-gray-200 dark:border-gray-700">
              <nav className="flex -mb-px">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`px-6 py-3 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'overview'
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    Overview
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab('contas')}
                  className={`px-6 py-3 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'contas'
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                    Contas ({detalhes.overview.totalContas})
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab('usuarios')}
                  className={`px-6 py-3 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'usuarios'
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                    Usuários ({detalhes.overview.totalUsuarios})
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab('movimentos')}
                  className={`px-6 py-3 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'movimentos'
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                    </svg>
                    Movimentos
                  </span>
                </button>
              </nav>
            </div>

            {/* Conteúdo das Tabs */}
            <div className="p-6">
              {/* Tab: Overview */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Visão Geral
                  </h2>
                  
                  {/* Cards de Estatísticas */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Total de Contas</p>
                          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{detalhes.overview.totalContas}</p>
                        </div>
                        <svg className="h-12 w-12 text-blue-600 dark:text-blue-400 opacity-20" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                          <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        {detalhes.overview.contasAtivas} ativas
                      </p>
                    </div>

                    <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Usuários Vinculados</p>
                          <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">{detalhes.overview.totalUsuarios}</p>
                        </div>
                        <svg className="h-12 w-12 text-purple-600 dark:text-purple-400 opacity-20" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                        </svg>
                      </div>
                    </div>

                    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Total Movimentos</p>
                          <p className="text-3xl font-bold text-green-600 dark:text-green-400">{detalhes.overview.totalMovimentos}</p>
                        </div>
                        <svg className="h-12 w-12 text-green-600 dark:text-green-400 opacity-20" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        {detalhes.overview.movimentosUltimos30Dias} nos últimos 30 dias
                      </p>
                    </div>
                  </div>

                  {/* Informações Adicionais */}
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Informações</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-gray-600 dark:text-gray-400">Cadastrado em:</span>
                        <span className="ml-2 text-gray-900 dark:text-white">
                          {new Date(detalhes.cliente.createdAt).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600 dark:text-gray-400">Última atualização:</span>
                        <span className="ml-2 text-gray-900 dark:text-white">
                          {new Date(detalhes.cliente.updatedAt).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600 dark:text-gray-400">Status:</span>
                        <span className="ml-2">
                          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100">
                            Ativo
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: Contas */}
              {activeTab === 'contas' && (
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Contas Bancárias
                  </h2>
                  
                  {contas.length === 0 ? (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                      Nenhuma conta cadastrada
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {contas.map((conta) => (
                        <div
                          key={conta.id}
                          className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <p className="font-semibold text-gray-900 dark:text-white">
                                {conta.bancoNome}
                              </p>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                Banco {conta.bancoCompe}
                              </p>
                            </div>
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              conta.ativa
                                ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'
                                : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100'
                            }`}>
                              {conta.ativa ? 'Ativa' : 'Inativa'}
                            </span>
                          </div>
                          
                          <div className="space-y-2 text-sm">
                            <div>
                              <span className="text-gray-600 dark:text-gray-400">Agência:</span>
                              <span className="ml-2 font-mono text-gray-900 dark:text-white">
                                {conta.agenciaNumero}{conta.agenciaDv ? `-${conta.agenciaDv}` : ''}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-600 dark:text-gray-400">Conta:</span>
                              <span className="ml-2 font-mono text-gray-900 dark:text-white">
                                {conta.numero}{conta.dv ? `-${conta.dv}` : ''}
                              </span>
                            </div>
                            {conta.tipo && (
                              <div>
                                <span className="text-gray-600 dark:text-gray-400">Tipo:</span>
                                <span className="ml-2 text-gray-900 dark:text-white">{conta.tipo}</span>
                              </div>
                            )}
                            <div>
                              <span className="text-gray-600 dark:text-gray-400">Categoria:</span>
                              {editandoCategoria === conta.id ? (
                                <div className="mt-1 flex items-center gap-2">
                                  <select
                                    value={conta.categoria || 'OUTROS'}
                                    onChange={async (e) => {
                                      const novaCategoria = e.target.value as 'FUNDOS_INVESTIMENTO' | 'POUPANCA' | 'CONTA_CORRENTE' | 'OUTROS';
                                      try {
                                        setAtualizandoCategoria(true);
                                        const contaAtualizada = await clientesService.atualizarCategoriaConta(
                                          clienteId,
                                          conta.id,
                                          novaCategoria
                                        );
                                        setContas(contas.map(c => c.id === conta.id ? contaAtualizada : c));
                                        setEditandoCategoria(null);
                                      } catch (err: any) {
                                        console.error('Erro ao atualizar categoria:', err);
                                        alert('Erro ao atualizar categoria da conta');
                                      } finally {
                                        setAtualizandoCategoria(false);
                                      }
                                    }}
                                    disabled={atualizandoCategoria}
                                    className="px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  >
                                    <option value="FUNDOS_INVESTIMENTO">Fundos de investimento</option>
                                    <option value="POUPANCA">Poupança</option>
                                    <option value="CONTA_CORRENTE">Conta Corrente</option>
                                    <option value="OUTROS">Outros</option>
                                  </select>
                                  <button
                                    onClick={() => setEditandoCategoria(null)}
                                    className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                                    disabled={atualizandoCategoria}
                                  >
                                    ✕
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                             <span className={`ml-2 font-semibold ${
                               conta.categoria === 'FUNDOS_INVESTIMENTO'
                                 ? 'text-blue-600 dark:text-blue-400'
                                 : conta.categoria === 'POUPANCA'
                                 ? 'text-green-600 dark:text-green-400'
                                 : conta.categoria === 'CONTA_CORRENTE'
                                 ? 'text-cyan-600 dark:text-cyan-400'
                                 : 'text-gray-600 dark:text-gray-400'
                             }`}>
                                    {conta.categoriaDescricao || 'Outros'}
                                  </span>
                                  <button
                                    onClick={() => setEditandoCategoria(conta.id)}
                                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                                    title="Editar categoria"
                                  >
                                    Editar
                                  </button>
                                </div>
                              )}
                            </div>
                            <div>
                              <span className="text-gray-600 dark:text-gray-400">Moeda:</span>
                              <span className="ml-2 text-gray-900 dark:text-white">{conta.moeda}</span>
                            </div>
                          </div>
                          
                          {/* Saldo da Conta */}
                          <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Saldo Atual:</span>
                              <span className={`text-lg font-bold ${
                                conta.saldo >= 0 
                                  ? 'text-green-600 dark:text-green-400' 
                                  : 'text-red-600 dark:text-red-400'
                              }`}>
                                R$ {conta.saldo.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab: Usuários */}
              {activeTab === 'usuarios' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Usuários Vinculados
                    </h2>
                    <button
                      onClick={() => setShowAddUserModal(true)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                      </svg>
                      Adicionar Usuário
                    </button>
                  </div>
                  
                  {usuarios.length === 0 ? (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                      Nenhum usuário vinculado
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Nome</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Data Vínculo</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                          {usuarios.map((usuario) => (
                            <tr key={usuario.usuarioId} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                              <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                                {usuario.nome}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                                {usuario.email}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                                {new Date(usuario.dataVinculo).toLocaleDateString('pt-BR')}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Tab: Movimentos */}
              {activeTab === 'movimentos' && (
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Movimentos Recentes
                  </h2>
                  
                  {movimentos.length === 0 ? (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                      Nenhum movimento encontrado
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {movimentos.map((movimento) => (
                        <div
                          key={movimento.id}
                          className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getNaturezaColor(movimento.natureza)}`}>
                                  {getNaturezaTexto(movimento.natureza)}
                                </span>
                                <span className="text-sm text-gray-500 dark:text-gray-400">
                                  {new Date(movimento.dataHora).toLocaleString('pt-BR')}
                                </span>
                                <span className="text-xs text-gray-400 dark:text-gray-500">
                                  {movimento.origem}
                                </span>
                              </div>
                              
                              <p className="text-sm text-gray-900 dark:text-white mb-2">
                                {movimento.historicoTxt || 'Sem descrição'}
                              </p>
                              
                              <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                                <span>
                                  Banco: {movimento.bancoCompe} - {movimento.bancoNome}
                                </span>
                                <span>
                                  Conta: {movimento.contaNumero}
                                </span>
                                {movimento.nsu && (
                                  <span>NSU: {movimento.nsu}</span>
                                )}
                              </div>
                            </div>
                            
                            <div className="ml-4 text-right">
                              <p className={`text-lg font-bold ${
                                movimento.natureza === 'C' || movimento.natureza === 'R'
                                  ? 'text-green-600 dark:text-green-400'
                                  : 'text-red-600 dark:text-red-400'
                              }`}>
                                {movimento.natureza === 'C' || movimento.natureza === 'R' ? '+' : '-'}
                                R$ {movimento.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal: Adicionar Usuário */}
        {showAddUserModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Adicionar Usuário
                </h2>
                <button
                  onClick={() => setShowAddUserModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleAddUser} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Nome
                  </label>
                  <input
                    type="text"
                    value={formData.nome}
                    onChange={(e) => setFormData({...formData, nome: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Telefone
                  </label>
                  <input
                    type="tel"
                    value={formData.telefone}
                    onChange={(e) => setFormData({...formData, telefone: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
                    placeholder="(00) 00000-0000"
                  />
                </div>

                {error && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                    <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={addingUser}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                  >
                    {addingUser ? 'Adicionando...' : 'Adicionar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddUserModal(false)}
                    disabled={addingUser}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </BackofficeLayout>
    </ProtectedRoute>
  );
}

