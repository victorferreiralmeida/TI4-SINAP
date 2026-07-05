"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import BackofficeLayout from "@/components/Layout/BackofficeLayout";
import { useState, useEffect } from 'react';
import { bancosService, Banco, BancoRequest } from '@/lib/bancos';
import toast from "react-hot-toast";
import { X, Plus } from "lucide-react";

export default function BancosPage() {
  const [bancos, setBancos] = useState<Banco[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBanco, setEditingBanco] = useState<Banco | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState<BancoRequest>({
    ispb: '',
    compe: '',
    nome: '',
    cnpj: '',
  });

  useEffect(() => {
    loadBancos();
  }, []);

  const loadBancos = async () => {
    try {
      setLoading(true);
      const data = await bancosService.listAll();
      setBancos(data);
    } catch (err: any) {
      console.error('Erro ao carregar bancos:', err);
      toast.error('Erro ao carregar bancos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      if (editingBanco) {
        await bancosService.update(editingBanco.id, formData);
        toast.success('Banco atualizado com sucesso!');
      } else {
        await bancosService.create(formData);
        toast.success('Banco criado com sucesso!');
      }
      await loadBancos();
      closeModal();
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Erro ao salvar banco';
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (banco: Banco) => {
    setEditingBanco(banco);
    setFormData({
      ispb: banco.ispb,
      compe: banco.compe,
      nome: banco.nome,
      cnpj: banco.cnpj || '',
    });
    setShowModal(true);
  };

  const openModal = () => {
    setEditingBanco(null);
    setFormData({ ispb: '', compe: '', nome: '', cnpj: '' });
    setShowModal(true);
  };

  const closeModal = () => {
    setFormData({ ispb: '', compe: '', nome: '', cnpj: '' });
    setEditingBanco(null);
    setShowModal(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este banco?')) return;
    try {
      await bancosService.delete(id);
      toast.success('Banco excluído com sucesso!');
      await loadBancos();
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Erro ao excluir banco';
      toast.error(errorMsg);
    }
  };

  const filteredBancos = bancos.filter(banco =>
    banco.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    banco.compe.includes(searchTerm) ||
    banco.ispb.includes(searchTerm)
  );

  return (
    <ProtectedRoute>
      <BackofficeLayout 
        title="Gerenciamento de Bancos"
        onSearch={setSearchTerm}
        actionButton={{
          text: "Novo Banco",
          onClick: openModal,
          icon: <Plus className="h-4 w-4" />
        }}
        searchPlaceholder="Buscar bancos..."
      >
        <div className="space-y-6">

          {/* Tabela de Bancos */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Bancos Cadastrados ({filteredBancos.length})
              </h2>
            </div>

            {loading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-500 dark:text-gray-400">Carregando...</p>
              </div>
            ) : filteredBancos.length === 0 ? (
              <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                <p>Nenhum banco encontrado</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">COMPE</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Nome</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">ISPB</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">CNPJ</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredBancos.map((banco) => (
                      <tr key={banco.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 py-1 text-xs font-semibold rounded bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100">
                            {banco.compe}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                          {banco.nome}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {banco.ispb}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {banco.cnpj || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => handleEdit(banco)}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 mr-4"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(banco.id)}
                            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                          >
                            Excluir
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Modal de Criação/Edição de Banco */}
          {showModal && (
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
                {/* Header */}
                <div className="flex justify-between items-center px-6 py-5 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                  <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                    {editingBanco ? 'Editar Banco' : 'Novo Banco'}
                  </h2>
                  <button
                    onClick={closeModal}
                    className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Form Content */}
                <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
                  <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                          ISPB <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.ispb}
                          onChange={(e) => setFormData({...formData, ispb: e.target.value})}
                          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="Digite o ISPB (8 dígitos)"
                          maxLength={8}
                          required
                        />
                        <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">Código ISPB do banco</p>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                          Código COMPE <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.compe}
                          onChange={(e) => setFormData({...formData, compe: e.target.value})}
                          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="Digite o código COMPE (3 dígitos)"
                          maxLength={3}
                          required
                        />
                        <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">Código COMPE do banco</p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                        Nome do Banco <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.nome}
                        onChange={(e) => setFormData({...formData, nome: e.target.value})}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="Digite o nome do banco"
                        maxLength={100}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                        CNPJ
                      </label>
                      <input
                        type="text"
                        value={formData.cnpj}
                        onChange={(e) => setFormData({...formData, cnpj: e.target.value})}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="Digite o CNPJ (14 dígitos, opcional)"
                        maxLength={14}
                      />
                      <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">Apenas números, 14 dígitos</p>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4 bg-gray-50 dark:bg-gray-900/50 flex-shrink-0">
                    <div className="flex justify-end space-x-3">
                      <button
                        type="button"
                        onClick={closeModal}
                        className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 dark:bg-blue-700 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                      >
                        {isSubmitting ? 'Salvando...' : editingBanco ? 'Atualizar Banco' : 'Criar Banco'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </BackofficeLayout>
    </ProtectedRoute>
  );
}

