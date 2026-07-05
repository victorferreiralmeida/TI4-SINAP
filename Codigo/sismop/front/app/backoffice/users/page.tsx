"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import BackofficeLayout from "@/components/Layout/BackofficeLayout";
import DataTable, { Column, PaginationData } from "@/components/DataTable";
import { useState, useEffect, useCallback } from 'react';
import { usersService, Usuario, UsuarioCreateRequest, PagedResponse } from '@/lib/users';
import { clientesService, Cliente } from '@/lib/clientes';
import { Pencil, Trash2, X, Plus, Link as LinkIcon } from "lucide-react";
import toast from "react-hot-toast";

export default function UsersPage() {
  const [users, setUsers] = useState<Usuario[]>([]);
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
  const [editingUser, setEditingUser] = useState<Usuario | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingUser, setDeletingUser] = useState<Usuario | null>(null);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [selectedUsuarioId, setSelectedUsuarioId] = useState<string>('');
  const [selectedClienteId, setSelectedClienteId] = useState<string>('');

  const [formData, setFormData] = useState<UsuarioCreateRequest>({
    nome: '',
    email: '',
    senha: '',
    telefone: '',
    tipo: 'CLIENTE'
  });

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data: PagedResponse<Usuario> = await usersService.getUsuariosPaginated(
        pagination.page,
        pagination.size,
        currentSort.field,
        currentSort.direction,
        searchTerm || undefined
      );
      
      setUsers(data.content || []);
      setPagination({
        page: data.page ?? 0,
        size: data.size ?? 10,
        totalElements: data.totalElements ?? 0,
        totalPages: data.totalPages ?? 0,
      });
    } catch (err: any) {
      console.error('Erro ao carregar usuários:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Erro ao carregar usuários';
      setError(errorMessage);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.size, currentSort.field, currentSort.direction, searchTerm]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    loadClientes();
  }, []);

  const loadClientes = async () => {
    try {
      const data = await clientesService.getAllClientes();
      setClientes(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('Erro ao carregar clientes:', err);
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
    setPagination(prev => ({ ...prev, page: 0 })); // Reset to first page on sort
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setPagination(prev => ({ ...prev, page: 0 })); // Reset to first page on search
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await usersService.createUser(formData);
      setShowCreateModal(false);
      setFormData({ nome: '', email: '', senha: '', telefone: '', tipo: 'CLIENTE' });
      loadUsers();
      toast.success('Usuário criado com sucesso!');
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Erro ao criar usuário';
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    
    try {
      await usersService.updateUser(editingUser.id, formData);
      setShowEditModal(false);
      setEditingUser(null);
      setFormData({ nome: '', email: '', senha: '', telefone: '', tipo: 'CLIENTE' });
      loadUsers();
      toast.success('Usuário atualizado com sucesso!');
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Erro ao atualizar usuário';
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  const handleDelete = async () => {
    if (!deletingUser) return;
    
    try {
      await usersService.deleteUser(deletingUser.id);
      setShowDeleteModal(false);
      setDeletingUser(null);
      loadUsers();
      toast.success('Usuário excluído com sucesso!');
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Erro ao deletar usuário';
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  const openEditModal = (user: Usuario) => {
    setEditingUser(user);
    setFormData({
      nome: user.nome,
      email: user.email,
      senha: '',
      telefone: user.telefone || '',
      tipo: user.tipo
    });
    setShowEditModal(true);
  };

  const openDeleteModal = (user: Usuario) => {
    setDeletingUser(user);
    setShowDeleteModal(true);
  };

  const openLinkModal = () => {
    setSelectedUsuarioId('');
    setSelectedClienteId('');
    setShowLinkModal(true);
  };

  const handleLinkUsuarioCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUsuarioId || !selectedClienteId) {
      toast.error('Selecione um usuário e um cliente');
      return;
    }

    try {
      await usersService.vincularUsuarioAoCliente({
        usuarioId: selectedUsuarioId,
        clienteId: selectedClienteId
      });
      setShowLinkModal(false);
      setError(null);
      setSelectedUsuarioId('');
      setSelectedClienteId('');
      toast.success('Usuário vinculado ao cliente com sucesso!');
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Erro ao vincular usuário ao cliente';
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString("pt-BR");
    } catch (error) {
      return "Data inválida";
    }
  };

  // Define table columns
  const columns: Column<Usuario>[] = [
    {
      key: 'nome',
      label: 'Nome',
      sortable: true,
      render: (user) => <span className="font-medium">{user.nome || 'N/A'}</span>,
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
      render: (user) => <span>{user.email || 'N/A'}</span>,
    },
    {
      key: 'tipo',
      label: 'Cargo',
      sortable: true,
      render: (user) => <span>{user.tipo || 'N/A'}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (user) => (
        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
          user.status === 'ATIVO' 
            ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100' 
            : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'
        }`}>
          {user.status}
        </span>
      ),
    },
    {
      key: 'ultimoAcesso',
      label: 'Último Acesso',
      sortable: false,
      render: (user) => <span>{user.ultimoAcesso ? formatDate(user.ultimoAcesso) : '-'}</span>,
    },
    {
      key: 'actions',
      label: 'Ações',
      sortable: false,
      render: (user) => (
        <div className="flex space-x-2">
          <button
            onClick={() => openEditModal(user)}
            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
            title="Editar"
          >
            <Pencil size={18} />
          </button>
          <button
            onClick={() => openDeleteModal(user)}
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
        title="Gerenciamento de Usuários"
        actionButton={{
          text: "Adicionar Usuário",
          onClick: () => setShowCreateModal(true),
          icon: <Plus className="h-4 w-4" />
        }}
        customButton={{
          text: "Vincular Usuário",
          onClick: openLinkModal,
          icon: <LinkIcon className="h-4 w-4" />
        }}
        searchPlaceholder="Buscar usuários..."
        onSearch={handleSearch}
      >
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <DataTable
          columns={columns}
          data={users}
          pagination={pagination}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onSort={handleSort}
          currentSort={currentSort}
          loading={loading}
          emptyMessage="Nenhum usuário encontrado"
          keyExtractor={(user) => user.id}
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
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md mx-4 relative z-[100000] max-h-[90vh] flex flex-col">
              <div className="flex justify-between items-center px-6 py-5 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Criar Usuário</h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                >
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleCreate} className="flex flex-col flex-1 min-h-0">
                <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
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
                      placeholder="Digite o nome do usuário"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="usuario@exemplo.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                      Senha <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="password"
                      required
                      value={formData.senha}
                      onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Digite a senha"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                      Telefone
                    </label>
                    <input
                      type="text"
                      value={formData.telefone}
                      onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Digite o telefone (opcional)"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                      Tipo de Usuário <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={formData.tipo}
                      onChange={(e) => setFormData({ ...formData, tipo: e.target.value as 'BACKOFFICE' | 'CLIENTE' })}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    >
                      <option value="CLIENTE">Cliente</option>
                      <option value="BACKOFFICE">Backoffice</option>
                    </select>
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
                      Criar Usuário
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal de Edição */}
        {showEditModal && editingUser && (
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
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md mx-4 relative z-[100000] max-h-[90vh] flex flex-col">
              <div className="flex justify-between items-center px-6 py-5 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Editar Usuário</h2>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                >
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleEdit} className="flex flex-col flex-1 min-h-0">
                <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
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
                      placeholder="Digite o nome do usuário"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="usuario@exemplo.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                      Nova Senha
                    </label>
                    <input
                      type="password"
                      value={formData.senha}
                      onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Deixe em branco para manter a senha atual"
                    />
                    <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">Deixe em branco para manter a senha atual</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                      Telefone
                    </label>
                    <input
                      type="text"
                      value={formData.telefone}
                      onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Digite o telefone (opcional)"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                      Tipo de Usuário <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={formData.tipo}
                      onChange={(e) => setFormData({ ...formData, tipo: e.target.value as 'BACKOFFICE' | 'CLIENTE' })}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    >
                      <option value="CLIENTE">Cliente</option>
                      <option value="BACKOFFICE">Backoffice</option>
                    </select>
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
        {showDeleteModal && deletingUser && (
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
                  Tem certeza que deseja excluir o usuário <strong>{deletingUser.nome}</strong>?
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

        {/* Modal de Vincular Usuário ao Cliente */}
        {showLinkModal && (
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
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md mx-4 relative z-[100000] max-h-[90vh] flex flex-col">
              <div className="flex justify-between items-center px-6 py-5 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Vincular Usuário ao Cliente</h2>
                <button
                  onClick={() => setShowLinkModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                >
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleLinkUsuarioCliente} className="flex flex-col flex-1 min-h-0">
                <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                      Selecione o Usuário <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={selectedUsuarioId}
                      onChange={(e) => setSelectedUsuarioId(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    >
                      <option value="">Selecione um usuário...</option>
                      {users.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.nome} - {user.email} ({user.tipo})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                      Selecione o Cliente <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={selectedClienteId}
                      onChange={(e) => setSelectedClienteId(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    >
                      <option value="">Selecione um cliente...</option>
                      {clientes.map((cliente) => (
                        <option key={cliente.id} value={cliente.id}>
                          {cliente.razaoSocial} - {cliente.cnpj}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4 bg-gray-50 dark:bg-gray-900/50 flex-shrink-0">
                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => setShowLinkModal(false)}
                      className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 dark:bg-blue-700 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors shadow-sm"
                    >
                      Vincular
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}
      </BackofficeLayout>
    </ProtectedRoute>
  );
}

