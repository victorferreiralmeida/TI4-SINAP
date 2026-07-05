"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import BackofficeLayout from "@/components/Layout/BackofficeLayout";
import DataTable, { Column, PaginationData } from "@/components/DataTable";
import { useState, useEffect, useCallback } from 'react';
import { solicitacoesAcessoService, SolicitacaoAcesso, PagedResponse } from '@/lib/solicitacoes-acesso';
import toast from "react-hot-toast";
import { CheckCircle, XCircle, Clock, Trash2, Eye } from "lucide-react";

export default function SolicitacoesAcessoPage() {
  const [solicitacoes, setSolicitacoes] = useState<SolicitacaoAcesso[]>([]);
  const [pagination, setPagination] = useState<PaginationData>({
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [currentSort, setCurrentSort] = useState<{ field: string; direction: 'asc' | 'desc' }>({
    field: 'dataSolicitacao',
    direction: 'desc',
  });

  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedSolicitacao, setSelectedSolicitacao] = useState<SolicitacaoAcesso | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectingSolicitacao, setRejectingSolicitacao] = useState<SolicitacaoAcesso | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const loadSolicitacoes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response: PagedResponse<SolicitacaoAcesso> = await solicitacoesAcessoService.listarTodas(
        pagination.page,
        pagination.size,
        currentSort.field,
        currentSort.direction,
        searchTerm || undefined,
        statusFilter || undefined
      );
      
      setSolicitacoes(response.content || []);
      setPagination({
        page: response.page ?? 0,
        size: response.size ?? 10,
        totalElements: response.totalElements ?? 0,
        totalPages: response.totalPages ?? 0,
      });
    } catch (err: any) {
      console.error('Erro ao carregar solicitações:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Erro ao carregar solicitações';
      setError(errorMessage);
      setSolicitacoes([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.size, currentSort.field, currentSort.direction, searchTerm, statusFilter]);

  useEffect(() => {
    loadSolicitacoes();
  }, [loadSolicitacoes]);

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

  const handleAprovar = async (id: string) => {
    if (!confirm('Tem certeza que deseja aprovar esta solicitação?')) return;
    
    try {
      await solicitacoesAcessoService.aprovar(id);
      toast.success('Solicitação aprovada com sucesso!');
      loadSolicitacoes();
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Erro ao aprovar solicitação';
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  const handleRejeitar = async () => {
    if (!rejectingSolicitacao) return;
    
    try {
      await solicitacoesAcessoService.rejeitar(rejectingSolicitacao.id, rejectReason);
      setShowRejectModal(false);
      setRejectingSolicitacao(null);
      setRejectReason('');
      loadSolicitacoes();
      toast.success('Solicitação rejeitada');
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Erro ao rejeitar solicitação';
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  const handleDeletar = async (id: string, nome: string) => {
    if (!confirm(`Tem certeza que deseja deletar a solicitação de ${nome}?`)) return;
    
    try {
      await solicitacoesAcessoService.deletar(id);
      loadSolicitacoes();
      toast.success('Solicitação deletada com sucesso!');
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Erro ao deletar solicitação';
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  const formatDateTime = (dateTimeString: string) => {
    try {
      return new Date(dateTimeString).toLocaleString("pt-BR");
    } catch (error) {
      return "Data inválida";
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      PENDENTE: { color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200', icon: Clock, label: 'Pendente' },
      APROVADA: { color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200', icon: CheckCircle, label: 'Aprovada' },
      REJEITADA: { color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200', icon: XCircle, label: 'Rejeitada' },
      CANCELADA: { color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200', icon: XCircle, label: 'Cancelada' },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.PENDENTE;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon size={14} />
        {config.label}
      </span>
    );
  };

  // Define table columns
  const columns: Column<SolicitacaoAcesso>[] = [
    {
      key: 'nome',
      label: 'Nome',
      sortable: true,
      render: (sol) => <span className="font-medium">{sol.nome}</span>,
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
      render: (sol) => <span>{sol.email}</span>,
    },
    {
      key: 'telefone',
      label: 'Telefone',
      sortable: true,
      render: (sol) => <span className="whitespace-nowrap">{sol.telefone}</span>,
    },
    {
      key: 'dataSolicitacao',
      label: 'Data Solicitação',
      sortable: true,
      render: (sol) => (
        <span className="whitespace-nowrap text-sm">
          {formatDateTime(sol.dataSolicitacao)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (sol) => getStatusBadge(sol.status),
    },
    {
      key: 'actions',
      label: 'Ações',
      sortable: false,
      render: (sol) => (
        <div className="flex space-x-2">
          <button
            onClick={() => {
              setSelectedSolicitacao(sol);
              setShowDetailsModal(true);
            }}
            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
            title="Ver detalhes"
          >
            <Eye size={18} />
          </button>
          {sol.status === 'PENDENTE' && (
            <>
              <button
                onClick={() => handleAprovar(sol.id)}
                className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                title="Aprovar"
              >
                <CheckCircle size={18} />
              </button>
              <button
                onClick={() => {
                  setRejectingSolicitacao(sol);
                  setShowRejectModal(true);
                }}
                className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                title="Rejeitar"
              >
                <XCircle size={18} />
              </button>
            </>
          )}
          <button
            onClick={() => handleDeletar(sol.id, sol.nome)}
            className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-300"
            title="Deletar"
          >
            <Trash2 size={18} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <ProtectedRoute requiredRole="BACKOFFICE">
      <BackofficeLayout
        title="Solicitações de Acesso"
        searchPlaceholder="Buscar por nome, email ou telefone..."
        onSearch={handleSearch}
      >
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded dark:bg-red-900/20 dark:border-red-700 dark:text-red-200">
            {error}
          </div>
        )}

        {/* Filtro de Status */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Filtrar por Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPagination(prev => ({ ...prev, page: 0 }));
            }}
            className="rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-gray-900 dark:text-white"
          >
            <option value="">Todos</option>
            <option value="PENDENTE">Pendentes</option>
            <option value="APROVADA">Aprovadas</option>
            <option value="REJEITADA">Rejeitadas</option>
            <option value="CANCELADA">Canceladas</option>
          </select>
        </div>

        <DataTable
          columns={columns}
          data={solicitacoes}
          pagination={pagination}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onSort={handleSort}
          currentSort={currentSort}
          loading={loading}
          emptyMessage="Nenhuma solicitação encontrada"
          keyExtractor={(sol) => sol.id}
        />

        {/* Modal de Detalhes */}
        {showDetailsModal && selectedSolicitacao && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl mx-4 relative z-[10000] max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Detalhes da Solicitação</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome</label>
                  <p className="text-gray-900 dark:text-white">{selectedSolicitacao.nome}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                  <p className="text-gray-900 dark:text-white">{selectedSolicitacao.email}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Telefone</label>
                  <p className="text-gray-900 dark:text-white">{selectedSolicitacao.telefone}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                  <div>{getStatusBadge(selectedSolicitacao.status)}</div>
                </div>
                
                {/* Link de Ativação */}
                {selectedSolicitacao.status === 'APROVADA' && selectedSolicitacao.tokenAtivacao && (
                  <div className="bg-green-50 border border-green-200 dark:bg-green-900/20 dark:border-green-700 p-4 rounded-lg">
                    <label className="block text-sm font-medium text-green-800 dark:text-green-300 mb-2">
                      {selectedSolicitacao.senhaDefinida ? '✓ Senha já definida' : '🔗 Link de Ativação'}
                    </label>
                    {!selectedSolicitacao.senhaDefinida && (
                      <>
                        <p className="text-sm text-green-700 dark:text-green-400 mb-2">
                          Envie este link para o usuário criar sua senha:
                        </p>
                        <div className="bg-white dark:bg-gray-800 p-3 rounded border border-green-300 dark:border-green-600">
                          <code className="text-xs break-all text-gray-800 dark:text-gray-200">
                            {typeof window !== 'undefined' ? window.location.origin : ''}/definir-senha/{selectedSolicitacao.tokenAtivacao}
                          </code>
                        </div>
                        <button
                          onClick={() => {
                            const link = `${typeof window !== 'undefined' ? window.location.origin : ''}/definir-senha/${selectedSolicitacao.tokenAtivacao}`;
                            navigator.clipboard.writeText(link);
                            alert('Link copiado para a área de transferência!');
                          }}
                          className="mt-2 text-sm text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-medium"
                        >
                          📋 Copiar Link
                        </button>
                        {selectedSolicitacao.tokenExpiracao && (
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                            Expira em: {formatDateTime(selectedSolicitacao.tokenExpiracao)}
                          </p>
                        )}
                      </>
                    )}
                    {selectedSolicitacao.senhaDefinida && (
                      <p className="text-sm text-green-700 dark:text-green-400">
                        O usuário já definiu sua senha e pode fazer login no sistema.
                      </p>
                    )}
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Data da Solicitação</label>
                  <p className="text-gray-900 dark:text-white">{formatDateTime(selectedSolicitacao.dataSolicitacao)}</p>
                </div>
                
                {selectedSolicitacao.dataResposta && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Data da Resposta</label>
                    <p className="text-gray-900 dark:text-white">{formatDateTime(selectedSolicitacao.dataResposta)}</p>
                  </div>
                )}
                
                {selectedSolicitacao.usuarioRespostaNome && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Respondido por</label>
                    <p className="text-gray-900 dark:text-white">{selectedSolicitacao.usuarioRespostaNome}</p>
                  </div>
                )}
                
                {selectedSolicitacao.observacoes && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Observações</label>
                    <p className="text-gray-900 dark:text-white whitespace-pre-wrap">{selectedSolicitacao.observacoes}</p>
                  </div>
                )}
                
                {selectedSolicitacao.motivoRejeicao && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Motivo da Rejeição</label>
                    <p className="text-gray-900 dark:text-white whitespace-pre-wrap">{selectedSolicitacao.motivoRejeicao}</p>
                  </div>
                )}
              </div>
              
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => {
                    setShowDetailsModal(false);
                    setSelectedSolicitacao(null);
                  }}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 dark:bg-gray-600 dark:text-white dark:hover:bg-gray-500"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Rejeição */}
        {showRejectModal && rejectingSolicitacao && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4 relative z-[10000]">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Rejeitar Solicitação</h2>
              
              <p className="mb-4 text-gray-600 dark:text-gray-300">
                Tem certeza que deseja rejeitar a solicitação de <strong>{rejectingSolicitacao.nome}</strong>?
              </p>
              
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Motivo da Rejeição (opcional)
                </label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-gray-900 dark:text-white"
                  rows={4}
                  placeholder="Digite o motivo da rejeição..."
                />
              </div>
              
              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => {
                    setShowRejectModal(false);
                    setRejectingSolicitacao(null);
                    setRejectReason('');
                  }}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 dark:bg-gray-600 dark:text-white dark:hover:bg-gray-500"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleRejeitar}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Rejeitar
                </button>
              </div>
            </div>
          </div>
        )}
      </BackofficeLayout>
    </ProtectedRoute>
  );
}

