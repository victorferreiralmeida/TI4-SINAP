"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import BackofficeLayout from "@/components/Layout/BackofficeLayout";
import DataTable, { Column, PaginationData } from "@/components/DataTable";
import { useState, useEffect, useCallback } from 'react';
import { fundosService, FundoAtivo, FundoAtivoRequest, ImportResult, PagedResponse } from '@/lib/fundos';
import toast from "react-hot-toast";
import { Pencil, Trash2, X, Plus, FileText } from "lucide-react";

export default function FundosPage() {
  const [fundos, setFundos] = useState<FundoAtivo[]>([]);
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
    field: 'nome',
    direction: 'asc',
  });

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingFundo, setEditingFundo] = useState<FundoAtivo | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingFundo, setDeletingFundo] = useState<FundoAtivo | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [updateExisting, setUpdateExisting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  const [formData, setFormData] = useState<FundoAtivoRequest>({
    cnpjFundo: '',
    nome: '',
    administrador: '',
    classe: '',
    urlCotaAnbima: '',
    codigoAnbima: '',
    isCef: false
  });

  const loadFundos = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response: PagedResponse<FundoAtivo> = await fundosService.getFundosPaginated(
        pagination.page,
        pagination.size,
        currentSort.field,
        currentSort.direction,
        searchTerm || undefined
      );
      
      setFundos(response.content || []);
      setPagination({
        page: response.page ?? 0,
        size: response.size ?? 10,
        totalElements: response.totalElements ?? 0,
        totalPages: response.totalPages ?? 0,
      });
    } catch (err: any) {
      console.error('Erro ao carregar fundos:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Erro ao carregar fundos';
      setError(errorMessage);
      setFundos([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.size, currentSort.field, currentSort.direction, searchTerm]);

  useEffect(() => {
    loadFundos();
  }, [loadFundos]);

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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fundosService.createFundo(formData);
      setShowCreateModal(false);
      setFormData({ cnpjFundo: '', nome: '', administrador: '', classe: '', urlCotaAnbima: '', codigoAnbima: '', isCef: false });
      loadFundos();
      toast.success('Fundo criado com sucesso!');
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Erro ao criar fundo';
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFundo) return;
    
    try {
      await fundosService.updateFundo(editingFundo.id, formData);
      setShowEditModal(false);
      setEditingFundo(null);
      setFormData({ cnpjFundo: '', nome: '', administrador: '', classe: '', urlCotaAnbima: '', codigoAnbima: '', isCef: false });
      loadFundos();
      toast.success('Fundo atualizado com sucesso!');
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Erro ao atualizar fundo';
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  const handleDelete = async () => {
    if (!deletingFundo) return;
    
    try {
      await fundosService.deleteFundo(deletingFundo.id);
      setShowDeleteModal(false);
      setDeletingFundo(null);
      loadFundos();
      toast.success('Fundo deletado com sucesso!');
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Erro ao deletar fundo';
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  const handleImportCsv = async () => {
    if (!importFile) {
      setError('Selecione um arquivo CSV');
      return;
    }

    try {
      setImporting(true);
      setError(null);
      const result = await fundosService.importFromCsv(importFile, updateExisting);
      setImportResult(result);
      
      if (result.totalImportados > 0) {
        await loadFundos();
        toast.success(`${result.totalImportados} fundos importados com sucesso!`);
      }
    } catch (err: any) {
      console.error('Erro ao importar CSV:', err);
      const errorMsg = err.response?.data?.message || 'Erro ao importar arquivo CSV';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setImporting(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImportFile(e.target.files[0]);
      setImportResult(null);
    }
  };

  const closeImportModal = () => {
    setShowImportModal(false);
    setImportFile(null);
    setImportResult(null);
    setUpdateExisting(false);
  };

  const openEditModal = (fundo: FundoAtivo) => {
    setEditingFundo(fundo);
    setFormData({
      cnpjFundo: fundo.cnpjFundo,
      nome: fundo.nome,
      administrador: fundo.administrador || '',
      classe: fundo.classe || '',
      urlCotaAnbima: fundo.urlCotaAnbima || '',
      codigoAnbima: fundo.codigoAnbima || '',
      isCef: fundo.isCef || false
    });
    setShowEditModal(true);
  };

  const openDeleteModal = (fundo: FundoAtivo) => {
    setDeletingFundo(fundo);
    setShowDeleteModal(true);
  };

  const formatCNPJ = (cnpj: string) => {
    if (!cnpj || cnpj.length !== 14) {
      return cnpj || "CNPJ inválido";
    }
    return cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString("pt-BR");
    } catch (error) {
      return "Data inválida";
    }
  };

  // Define table columns
  const columns: Column<FundoAtivo>[] = [
    {
      key: 'nome',
      label: 'Nome',
      sortable: true,
      render: (fundo) => <span className="font-medium">{fundo.nome}</span>,
    },
    {
      key: 'cnpjFundo',
      label: 'CNPJ',
      sortable: true,
      render: (fundo) => <span className="whitespace-nowrap">{formatCNPJ(fundo.cnpjFundo)}</span>,
    },
    {
      key: 'administrador',
      label: 'Administrador',
      sortable: true,
      render: (fundo) => <span>{fundo.administrador || '-'}</span>,
    },
    {
      key: 'scraper',
      label: 'Configuração Scraper',
      sortable: false,
      render: (fundo) => (
        <div className="space-y-1">
          {fundo.isCef && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
              CEF
            </span>
          )}
          {fundo.urlCotaAnbima && (
            <div className="flex items-start space-x-1">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                ANBIMA
              </span>
              <a
                href={fundo.urlCotaAnbima}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                title={fundo.urlCotaAnbima}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>
          )}
          {!fundo.isCef && !fundo.urlCotaAnbima && (
            <span className="text-xs text-gray-400 dark:text-gray-500">Não configurado</span>
          )}
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Criado em',
      sortable: true,
      render: (fundo) => <span className="whitespace-nowrap">{formatDate(fundo.createdAt)}</span>,
    },
    {
      key: 'actions',
      label: 'Ações',
      sortable: false,
      render: (fundo) => (
        <div className="flex space-x-2">
          <button
            onClick={() => openEditModal(fundo)}
            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
            title="Editar"
          >
            <Pencil size={18} />
          </button>
          <button
            onClick={() => openDeleteModal(fundo)}
            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
            title="Excluir"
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
        title="Gerenciamento de Fundos Ativos"
        actionButton={{
          text: "Adicionar Fundo",
          onClick: () => setShowCreateModal(true),
          icon: <Plus className="h-4 w-4" />
        }}
        customButton={{
          text: "Importar CSV",
          onClick: () => setShowImportModal(true),
          icon: <FileText className="h-4 w-4" />
        }}
        searchPlaceholder="Buscar por nome, CNPJ, administrador..."
        onSearch={handleSearch}
      >
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <DataTable
          columns={columns}
          data={fundos}
          pagination={pagination}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onSort={handleSort}
          currentSort={currentSort}
          loading={loading}
          emptyMessage="Nenhum fundo encontrado"
          keyExtractor={(fundo) => fundo.id}
        />

        {/* Modal de Criação */}
        {showCreateModal && (
          <div 
            className="fixed bg-black bg-opacity-50 flex items-center justify-center z-[99999]" 
            style={{ 
              position: 'fixed',
              top: 0, 
              left: 0, 
              right: 0, 
              bottom: 0,
              width: '100vw',
              height: '100vh',
              margin: 0,
              padding: 0
            }}
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl mx-4 relative z-[100000] max-h-[90vh] flex flex-col">
              <div className="flex justify-between items-center px-6 py-5 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Criar Fundo</h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                >
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleCreate} className="flex flex-col flex-1 min-h-0">
                <div className="flex-1 overflow-y-auto px-6 py-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                        CNPJ <span className="text-red-500">*</span>
                      </label>
                      <input 
                        type="text" 
                        required 
                        maxLength={14} 
                        value={formData.cnpjFundo}
                        onChange={(e) => setFormData({ ...formData, cnpjFundo: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="Digite o CNPJ (14 dígitos)"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                        Nome <span className="text-red-500">*</span>
                      </label>
                      <input 
                        type="text" 
                        required 
                        value={formData.nome}
                        onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="Digite o nome do fundo"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                        Administrador
                      </label>
                      <input 
                        type="text" 
                        value={formData.administrador}
                        onChange={(e) => setFormData({ ...formData, administrador: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="Digite o administrador (opcional)"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                        Classe
                      </label>
                      <input 
                        type="text" 
                        value={formData.classe}
                        onChange={(e) => setFormData({ ...formData, classe: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="Digite a classe (opcional)"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="flex items-center space-x-2">
                        <input 
                          type="checkbox" 
                          checked={formData.isCef || false}
                          onChange={(e) => setFormData({ ...formData, isCef: e.target.checked })}
                          className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500" 
                        />
                        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Fundo CEF</span>
                      </label>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                        URL ANBIMA
                      </label>
                      <input 
                        type="url" 
                        value={formData.urlCotaAnbima}
                        onChange={(e) => setFormData({ ...formData, urlCotaAnbima: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
                        placeholder="https://exemplo.com/cota (opcional)"
                      />
                    </div>
                  </div>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4 bg-gray-50 dark:bg-gray-900/50 flex-shrink-0">
                  <div className="flex justify-end space-x-3">
                    <button 
                      type="button" 
                      onClick={() => setShowCreateModal(false)}
                      className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                    >
                      Cancelar
                    </button>
                    <button 
                      type="submit" 
                      className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 dark:bg-blue-700 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors shadow-sm"
                    >
                      Criar Fundo
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal de Edição */}
        {showEditModal && editingFundo && (
          <div 
            className="fixed bg-black bg-opacity-50 flex items-center justify-center z-[99999]" 
            style={{ 
              position: 'fixed',
              top: 0, 
              left: 0, 
              right: 0, 
              bottom: 0,
              width: '100vw',
              height: '100vh',
              margin: 0,
              padding: 0
            }}
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl mx-4 relative z-[100000] max-h-[90vh] flex flex-col">
              <div className="flex justify-between items-center px-6 py-5 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Editar Fundo</h2>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                >
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleEdit} className="flex flex-col flex-1 min-h-0">
                <div className="flex-1 overflow-y-auto px-6 py-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                        CNPJ <span className="text-red-500">*</span>
                      </label>
                      <input 
                        type="text" 
                        required 
                        maxLength={14} 
                        value={formData.cnpjFundo}
                        onChange={(e) => setFormData({ ...formData, cnpjFundo: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="Digite o CNPJ (14 dígitos)"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                        Nome <span className="text-red-500">*</span>
                      </label>
                      <input 
                        type="text" 
                        required 
                        value={formData.nome}
                        onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="Digite o nome do fundo"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                        Administrador
                      </label>
                      <input 
                        type="text" 
                        value={formData.administrador}
                        onChange={(e) => setFormData({ ...formData, administrador: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="Digite o administrador (opcional)"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                        Classe
                      </label>
                      <input 
                        type="text" 
                        value={formData.classe}
                        onChange={(e) => setFormData({ ...formData, classe: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="Digite a classe (opcional)"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="flex items-center space-x-2">
                        <input 
                          type="checkbox" 
                          checked={formData.isCef || false}
                          onChange={(e) => setFormData({ ...formData, isCef: e.target.checked })}
                          className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500" 
                        />
                        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Fundo CEF</span>
                      </label>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                        URL ANBIMA
                      </label>
                      <input 
                        type="url" 
                        value={formData.urlCotaAnbima}
                        onChange={(e) => setFormData({ ...formData, urlCotaAnbima: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
                        placeholder="https://exemplo.com/cota (opcional)"
                      />
                    </div>
                  </div>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4 bg-gray-50 dark:bg-gray-900/50 flex-shrink-0">
                  <div className="flex justify-end space-x-3">
                    <button 
                      type="button" 
                      onClick={() => setShowEditModal(false)}
                      className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                    >
                      Cancelar
                    </button>
                    <button 
                      type="submit" 
                      className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 dark:bg-blue-700 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors shadow-sm"
                    >
                      Salvar Alterações
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal de Confirmação de Exclusão */}
        {showDeleteModal && deletingFundo && (
          <div 
            className="fixed bg-black bg-opacity-50 flex items-center justify-center z-[99999]" 
            style={{ 
              position: 'fixed',
              top: 0, 
              left: 0, 
              right: 0, 
              bottom: 0,
              width: '100vw',
              height: '100vh',
              margin: 0,
              padding: 0
            }}
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md mx-4 relative z-[100000]">
              <div className="flex justify-between items-center px-6 py-5 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Confirmar Exclusão</h2>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="px-6 py-6">
                <p className="mb-6 text-gray-600 dark:text-gray-300">
                  Tem certeza que deseja excluir o fundo <strong>{deletingFundo.nome}</strong>?
                </p>
                <div className="flex justify-end space-x-3">
                  <button 
                    onClick={() => setShowDeleteModal(false)}
                    className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={handleDelete}
                    className="px-5 py-2.5 text-sm font-medium text-white bg-red-600 dark:bg-red-700 rounded-lg hover:bg-red-700 dark:hover:bg-red-600 transition-colors shadow-sm"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Importação CSV */}
        {showImportModal && (
          <div 
            className="fixed bg-black bg-opacity-50 flex items-center justify-center z-[99999]" 
            style={{ 
              position: 'fixed',
              top: 0, 
              left: 0, 
              right: 0, 
              bottom: 0,
              width: '100vw',
              height: '100vh',
              margin: 0,
              padding: 0
            }}
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl mx-4 relative z-[100000] max-h-[90vh] flex flex-col">
              <div className="flex justify-between items-center px-6 py-5 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Importar Fundos CSV</h2>
                <button
                  onClick={closeImportModal}
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-6">
                {!importResult ? (
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                        Selecione o arquivo CSV <span className="text-red-500">*</span>
                      </label>
                      <input 
                        type="file" 
                        accept=".csv" 
                        onChange={handleFileSelect}
                        className="w-full text-sm border border-gray-300 dark:border-gray-600 rounded-lg p-2 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                    <div>
                      <label className="flex items-center space-x-2">
                        <input 
                          type="checkbox" 
                          checked={updateExisting}
                          onChange={(e) => setUpdateExisting(e.target.checked)}
                          className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Atualizar fundos existentes</span>
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">{importResult.totalLinhas}</p>
                      </div>
                      <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <p className="text-xs text-green-600 dark:text-green-400 mb-1">Importados</p>
                        <p className="text-2xl font-bold text-green-600 dark:text-green-400">{importResult.totalImportados}</p>
                      </div>
                      <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                        <p className="text-xs text-yellow-600 dark:text-yellow-400 mb-1">Ignorados</p>
                        <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{importResult.totalIgnorados}</p>
                      </div>
                      <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                        <p className="text-xs text-red-600 dark:text-red-400 mb-1">Erros</p>
                        <p className="text-2xl font-bold text-red-600 dark:text-red-400">{importResult.totalErros}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4 bg-gray-50 dark:bg-gray-900/50 flex-shrink-0">
                <div className="flex justify-end space-x-3">
                  {!importResult ? (
                    <>
                      <button 
                        onClick={closeImportModal} 
                        disabled={importing}
                        className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
                      >
                        Cancelar
                      </button>
                      <button 
                        onClick={handleImportCsv} 
                        disabled={!importFile || importing}
                        className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 dark:bg-blue-700 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {importing ? 'Importando...' : 'Importar'}
                      </button>
                    </>
                  ) : (
                    <button 
                      onClick={closeImportModal}
                      className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 dark:bg-blue-700 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors shadow-sm"
                    >
                      Fechar
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </BackofficeLayout>
    </ProtectedRoute>
  );
}
