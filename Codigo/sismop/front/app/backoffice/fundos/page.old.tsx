"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import BackofficeLayout from "@/components/Layout/BackofficeLayout";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { fundosService, FundoAtivo, FundoAtivoRequest, ImportResult } from '@/lib/fundos';

export default function FundosPage() {
  const router = useRouter();
  const [fundos, setFundos] = useState<FundoAtivo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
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

  useEffect(() => {
    loadFundos();
  }, []);

  const loadFundos = async () => {
    try {
      setLoading(true);
      const data = await fundosService.getAllFundosList();
      setFundos(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar fundos');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fundosService.createFundo(formData);
      setShowCreateModal(false);
      setFormData({ cnpjFundo: '', nome: '', administrador: '', classe: '', urlCotaAnbima: '', codigoAnbima: '', isCef: false });
      loadFundos();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao criar fundo');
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
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao atualizar fundo');
    }
  };

  const handleDelete = async () => {
    if (!deletingFundo) return;
    
    try {
      await fundosService.deleteFundo(deletingFundo.id);
      setShowDeleteModal(false);
      setDeletingFundo(null);
      loadFundos();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao deletar fundo');
    }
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
      }
    } catch (err: any) {
      console.error('Erro ao importar CSV:', err);
      setError(err.response?.data?.message || 'Erro ao importar arquivo CSV');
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

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const filteredFundos = fundos.filter(fundo =>
    fundo.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    fundo.cnpjFundo.includes(searchTerm) ||
    (fundo.administrador && fundo.administrador.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (fundo.classe && fundo.classe.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <ProtectedRoute requiredRole="BACKOFFICE">
      <BackofficeLayout
        title="Gerenciamento de Fundos Ativos"
        actionButton={{
          text: "Adicionar Fundo",
          onClick: () => setShowCreateModal(true),
          icon: "➕"
        }}
        customButton={{
          text: "Importar CSV",
          onClick: () => setShowImportModal(true),
          icon: "📄"
        }}
        searchPlaceholder="Buscar por nome, CNPJ, administrador ou classe..."
        onSearch={handleSearch}
      >
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600 dark:text-gray-300">Carregando fundos...</span>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">Lista de Fundos Ativos</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Nome
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      CNPJ
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Administrador
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Configuração Scraper
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Criado em
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredFundos.map((fundo) => (
                    <tr key={fundo.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                        {fundo.nome}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                        {formatCNPJ(fundo.cnpjFundo)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                        {fundo.administrador || '-'}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="space-y-1">
                          {fundo.isCef && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                              </svg>
                              CEF
                            </span>
                          )}
                          {fundo.urlCotaAnbima && (
                            <div className="flex items-start space-x-1">
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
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
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                        {formatDate(fundo.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => openEditModal(fundo)}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => openDeleteModal(fundo)}
                            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                          >
                            Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredFundos.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">Nenhum fundo encontrado</p>
              </div>
            )}
          </div>
        )}

        {/* Modal de Criação */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl mx-4 relative z-[10000] max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Criar Fundo</h2>
              <form onSubmit={handleCreate}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">CNPJ do Fundo</label>
                  <input
                    type="text"
                    required
                    maxLength={14}
                    value={formData.cnpjFundo}
                    onChange={(e) => setFormData({ ...formData, cnpjFundo: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="11222333000181"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Nome</label>
                  <input
                    type="text"
                    required
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Administrador</label>
                  <input
                    type="text"
                    value={formData.administrador}
                    onChange={(e) => setFormData({ ...formData, administrador: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Classe</label>
                  <input
                    type="text"
                    value={formData.classe}
                    onChange={(e) => setFormData({ ...formData, classe: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>

                {/* Scraper Configuration Section */}
                <div className="mb-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                  <h3 className="text-sm font-semibold mb-3 text-gray-900 dark:text-white flex items-center">
                    <svg className="w-4 h-4 mr-1 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                    </svg>
                    Configuração de Scrapers
                  </h3>
                  
                  {/* CEF Flag */}
                  <div className="mb-4">
                    <label className="flex items-center space-x-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isCef || false}
                        onChange={(e) => setFormData({ ...formData, isCef: e.target.checked })}
                        className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                      />
                      <span className="flex items-center">
                        <svg className="w-4 h-4 mr-1 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        Fundo da Caixa Econômica Federal
                      </span>
                    </label>
                  </div>

                  {/* ANBIMA Configuration */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                      <span className="flex items-center">
                        <svg className="w-4 h-4 mr-1 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        URL ANBIMA
                      </span>
                    </label>
                    <input
                      type="url"
                      value={formData.urlCotaAnbima}
                      onChange={(e) => setFormData({ ...formData, urlCotaAnbima: e.target.value })}
                      placeholder="https://data.anbima.com.br/fundos/C0000187534/dados-periodicos"
                      className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      URL completa da página de cotas no site da ANBIMA
                    </p>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                      Código ANBIMA (opcional)
                    </label>
                    <input
                      type="text"
                      value={formData.codigoAnbima}
                      onChange={(e) => setFormData({ ...formData, codigoAnbima: e.target.value })}
                      placeholder="187534"
                      className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Criar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal de Edição */}
        {showEditModal && editingFundo && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl mx-4 relative z-[10000] max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Editar Fundo</h2>
              <form onSubmit={handleEdit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">CNPJ do Fundo</label>
                  <input
                    type="text"
                    required
                    maxLength={14}
                    value={formData.cnpjFundo}
                    onChange={(e) => setFormData({ ...formData, cnpjFundo: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Nome</label>
                  <input
                    type="text"
                    required
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Administrador</label>
                  <input
                    type="text"
                    value={formData.administrador}
                    onChange={(e) => setFormData({ ...formData, administrador: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Classe</label>
                  <input
                    type="text"
                    value={formData.classe}
                    onChange={(e) => setFormData({ ...formData, classe: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>

                {/* Scraper Configuration Section */}
                <div className="mb-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                  <h3 className="text-sm font-semibold mb-3 text-gray-900 dark:text-white flex items-center">
                    <svg className="w-4 h-4 mr-1 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                    </svg>
                    Configuração de Scrapers
                  </h3>
                  
                  {/* CEF Flag */}
                  <div className="mb-4">
                    <label className="flex items-center space-x-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isCef || false}
                        onChange={(e) => setFormData({ ...formData, isCef: e.target.checked })}
                        className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                      />
                      <span className="flex items-center">
                        <svg className="w-4 h-4 mr-1 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        Fundo da Caixa Econômica Federal
                      </span>
                    </label>
                  </div>

                  {/* ANBIMA Configuration */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                      <span className="flex items-center">
                        <svg className="w-4 h-4 mr-1 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        URL ANBIMA
                      </span>
                    </label>
                    <input
                      type="url"
                      value={formData.urlCotaAnbima}
                      onChange={(e) => setFormData({ ...formData, urlCotaAnbima: e.target.value })}
                      placeholder="https://data.anbima.com.br/fundos/C0000187534/dados-periodicos"
                      className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      URL completa da página de cotas no site da ANBIMA
                    </p>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                      Código ANBIMA (opcional)
                    </label>
                    <input
                      type="text"
                      value={formData.codigoAnbima}
                      onChange={(e) => setFormData({ ...formData, codigoAnbima: e.target.value })}
                      placeholder="187534"
                      className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Salvar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal de Confirmação de Exclusão */}
        {showDeleteModal && deletingFundo && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4 relative z-[10000]">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Confirmar Exclusão</h2>
              <p className="mb-6 text-gray-600 dark:text-gray-300">
                Tem certeza que deseja excluir o fundo <strong>{deletingFundo.nome}</strong>?
              </p>
              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Excluir
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Importação CSV */}
        {showImportModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl mx-4 relative z-[10000] max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Importar Fundos de CSV</h2>
              
              {/* File upload section */}
              {!importResult && (
                <div>
                  <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded">
                    <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-2">Formato do CSV</h3>
                    <p className="text-xs text-blue-800 dark:text-blue-400 mb-2">O arquivo deve conter as seguintes colunas:</p>
                    <code className="text-xs bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded block">
                      nome_ativo,cnpj_ativo,cod_anbima,url_cota_fundo,url_cota_cvm,url_cota_anbima
                    </code>
                    <p className="text-xs text-blue-800 dark:text-blue-400 mt-2">
                      • <strong>nome_ativo</strong> e <strong>cnpj_ativo</strong> são obrigatórios
                      <br />• <strong>url_cota_anbima</strong> será usado pelo scraper ANBIMA
                      <br />• Fundos com "CAIXA" no nome serão marcados automaticamente como CEF
                    </p>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                      Selecione o arquivo CSV
                    </label>
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleFileSelect}
                      className="w-full text-sm text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer bg-gray-50 dark:bg-gray-700 focus:outline-none p-2"
                    />
                    {importFile && (
                      <p className="mt-2 text-sm text-green-600 dark:text-green-400">
                        ✓ Arquivo selecionado: {importFile.name}
                      </p>
                    )}
                  </div>

                  <div className="mb-6">
                    <label className="flex items-center space-x-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={updateExisting}
                        onChange={(e) => setUpdateExisting(e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span>Atualizar fundos existentes (se desmarcado, fundos existentes serão ignorados)</span>
                    </label>
                  </div>

                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={closeImportModal}
                      className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                      disabled={importing}
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleImportCsv}
                      disabled={!importFile || importing}
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center"
                    >
                      {importing ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Importando...
                        </>
                      ) : (
                        'Importar'
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Results section */}
              {importResult && (
                <div>
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Resultado da Importação</h3>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded">
                        <p className="text-xs text-gray-500 dark:text-gray-400">Total de Linhas</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">{importResult.totalLinhas}</p>
                      </div>
                      <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded">
                        <p className="text-xs text-green-600 dark:text-green-400">Importados</p>
                        <p className="text-2xl font-bold text-green-600 dark:text-green-400">{importResult.totalImportados}</p>
                      </div>
                      <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded">
                        <p className="text-xs text-yellow-600 dark:text-yellow-400">Ignorados</p>
                        <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{importResult.totalIgnorados}</p>
                      </div>
                      <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded">
                        <p className="text-xs text-red-600 dark:text-red-400">Erros</p>
                        <p className="text-2xl font-bold text-red-600 dark:text-red-400">{importResult.totalErros}</p>
                      </div>
                    </div>

                    {importResult.fundosImportados.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-semibold text-green-600 dark:text-green-400 mb-2">
                          Fundos Importados ({importResult.fundosImportados.length})
                        </h4>
                        <div className="max-h-40 overflow-y-auto bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded p-3">
                          <ul className="text-xs text-green-800 dark:text-green-300 space-y-1">
                            {importResult.fundosImportados.map((fundo, index) => (
                              <li key={index}>✓ {fundo}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {importResult.mensagensErro.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-semibold text-red-600 dark:text-red-400 mb-2">
                          Avisos e Erros ({importResult.mensagensErro.length})
                        </h4>
                        <div className="max-h-60 overflow-y-auto bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded p-3">
                          <ul className="text-xs text-red-800 dark:text-red-300 space-y-1">
                            {importResult.mensagensErro.map((msg, index) => (
                              <li key={index}>• {msg}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={closeImportModal}
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Fechar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </BackofficeLayout>
    </ProtectedRoute>
  );
}