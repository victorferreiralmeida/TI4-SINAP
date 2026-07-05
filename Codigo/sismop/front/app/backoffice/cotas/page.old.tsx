"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import BackofficeLayout from "@/components/Layout/BackofficeLayout";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { cotasService, HistoricoCotas, HistoricoCotasRequest } from '@/lib/cotas';
import { fundosService, FundoAtivo } from '@/lib/fundos';

export default function CotasPage() {
  const router = useRouter();
  const [cotas, setCotas] = useState<HistoricoCotas[]>([]);
  const [fundos, setFundos] = useState<FundoAtivo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCota, setEditingCota] = useState<HistoricoCotas | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingCota, setDeletingCota] = useState<HistoricoCotas | null>(null);

  const [formData, setFormData] = useState<HistoricoCotasRequest>({
    fundoId: '',
    data: '',
    valorCota: 0,
    fonte: '',
    obtencao: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [cotasData, fundosData] = await Promise.all([
        cotasService.getAllCotas(0, 100), // Carregar mais cotas para demonstração
        fundosService.getAllFundosList()
      ]);
      setCotas(cotasData.content || cotasData);
      setFundos(fundosData);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await cotasService.createCota(formData);
      setShowCreateModal(false);
      setFormData({ fundoId: '', data: '', valorCota: 0, fonte: '', obtencao: '' });
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao criar cota');
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCota) return;
    
    try {
      await cotasService.updateCota(editingCota.fundoId, editingCota.data, formData);
      setShowEditModal(false);
      setEditingCota(null);
      setFormData({ fundoId: '', data: '', valorCota: 0, fonte: '', obtencao: '' });
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao atualizar cota');
    }
  };

  const handleDelete = async () => {
    if (!deletingCota) return;
    
    try {
      await cotasService.deleteCota(deletingCota.fundoId, deletingCota.data);
      setShowDeleteModal(false);
      setDeletingCota(null);
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao deletar cota');
    }
  };

  const openEditModal = (cota: HistoricoCotas) => {
    setEditingCota(cota);
    setFormData({
      fundoId: cota.fundoId,
      data: cota.data,
      valorCota: cota.valorCota,
      fonte: cota.fonte || '',
      obtencao: cota.obtencao || ''
    });
    setShowEditModal(true);
  };

  const openDeleteModal = (cota: HistoricoCotas) => {
    setDeletingCota(cota);
    setShowDeleteModal(true);
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString("pt-BR");
    } catch (error) {
      return "Data inválida";
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getFundoNome = (fundoId: string) => {
    const fundo = fundos.find(f => f.id === fundoId);
    return fundo ? fundo.nome : 'Fundo não encontrado';
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const filteredCotas = cotas.filter(cota => {
    const fundoNome = getFundoNome(cota.fundoId).toLowerCase();
    return (
      fundoNome.includes(searchTerm.toLowerCase()) ||
      cota.data.includes(searchTerm) ||
      (cota.fonte && cota.fonte.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (cota.obtencao && cota.obtencao.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  return (
    <ProtectedRoute requiredRole="BACKOFFICE">
      <BackofficeLayout
        title="Gerenciamento de Histórico de Cotas"
        actionButton={{
          text: "Adicionar Cota",
          onClick: () => setShowCreateModal(true),
          icon: "➕"
        }}
        searchPlaceholder="Buscar por fundo, data, fonte ou obtenção..."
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
            <span className="ml-2 text-gray-600 dark:text-gray-300">Carregando cotas...</span>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">Lista de Histórico de Cotas</h3>
            </div>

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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredCotas.map((cota, index) => (
                    <tr key={`${cota.fundoId}-${cota.data}-${index}`} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                        {getFundoNome(cota.fundoId)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                        {formatDate(cota.data)}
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
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => openEditModal(cota)}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => openDeleteModal(cota)}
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

            {filteredCotas.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">Nenhuma cota encontrada</p>
              </div>
            )}
          </div>
        )}

        {/* Modal de Criação */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4 relative z-[10000]">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Criar Cota</h2>
              <form onSubmit={handleCreate}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Fundo</label>
                  <select
                    required
                    value={formData.fundoId}
                    onChange={(e) => setFormData({ ...formData, fundoId: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="">Selecione um fundo</option>
                    {fundos.map((fundo) => (
                      <option key={fundo.id} value={fundo.id}>
                        {fundo.nome}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Data</label>
                  <input
                    type="date"
                    required
                    value={formData.data}
                    onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Valor da Cota (9 decimais)</label>
                  <input
                    type="number"
                    step="0.000000001"
                    required
                    value={formData.valorCota}
                    onChange={(e) => setFormData({ ...formData, valorCota: parseFloat(e.target.value) || 0 })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white font-mono"
                    placeholder="1.123456789"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Fonte</label>
                  <input
                    type="text"
                    value={formData.fonte}
                    onChange={(e) => setFormData({ ...formData, fonte: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Obtenção</label>
                  <input
                    type="text"
                    value={formData.obtencao}
                    onChange={(e) => setFormData({ ...formData, obtencao: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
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
        {showEditModal && editingCota && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4 relative z-[10000]">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Editar Cota</h2>
              <form onSubmit={handleEdit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Fundo</label>
                  <select
                    required
                    value={formData.fundoId}
                    onChange={(e) => setFormData({ ...formData, fundoId: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    {fundos.map((fundo) => (
                      <option key={fundo.id} value={fundo.id}>
                        {fundo.nome}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Data</label>
                  <input
                    type="date"
                    required
                    value={formData.data}
                    onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Valor da Cota (9 decimais)</label>
                  <input
                    type="number"
                    step="0.000000001"
                    required
                    value={formData.valorCota}
                    onChange={(e) => setFormData({ ...formData, valorCota: parseFloat(e.target.value) || 0 })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Fonte</label>
                  <input
                    type="text"
                    value={formData.fonte}
                    onChange={(e) => setFormData({ ...formData, fonte: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Obtenção</label>
                  <input
                    type="text"
                    value={formData.obtencao}
                    onChange={(e) => setFormData({ ...formData, obtencao: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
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
        {showDeleteModal && deletingCota && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4 relative z-[10000]">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Confirmar Exclusão</h2>
              <p className="mb-6 text-gray-600 dark:text-gray-300">
                Tem certeza que deseja excluir a cota do fundo <strong>{getFundoNome(deletingCota.fundoId)}</strong> 
                na data <strong>{formatDate(deletingCota.data)}</strong>?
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
      </BackofficeLayout>
    </ProtectedRoute>
  );
}