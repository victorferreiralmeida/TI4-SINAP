"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import BackofficeLayout from "@/components/Layout/BackofficeLayout";
import DataTable, { Column, PaginationData } from "@/components/DataTable";
import { useState, useEffect, useCallback } from 'react';
import { usersService, Usuario, UsuarioCreateRequest, PagedResponse } from '@/lib/users';
import { clientesService, Cliente } from '@/lib/clientes';
import { Pencil, Trash2 } from "lucide-react";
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
        page: data.page,
        size: data.size,
        totalElements: data.totalElements,
        totalPages: data.totalPages,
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
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handlePageSizeChange = (newSize: number) => {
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
          icon: "➕"
        }}
        customButton={{
          text: "Vincular Usuário",
          onClick: openLinkModal,
          icon: "🔗"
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
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4 relative z-[10000]">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Criar Usuário</h2>
              <form onSubmit={handleCreate}>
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
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Email</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Senha</label>
                  <input
                    type="password"
                    required
                    value={formData.senha}
                    onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Telefone</label>
                  <input
                    type="text"
                    value={formData.telefone}
                    onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Tipo de Usuário</label>
                  <select
                    required
                    value={formData.tipo}
                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value as 'BACKOFFICE' | 'CLIENTE' })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="CLIENTE">Cliente</option>
                    <option value="BACKOFFICE">Backoffice</option>
                  </select>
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
        {showEditModal && editingUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4 relative z-[10000]">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Editar Usuário</h2>
              <form onSubmit={handleEdit}>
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
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Email</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Nova Senha (deixe em branco para manter)</label>
                  <input
                    type="password"
                    value={formData.senha}
                    onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Telefone</label>
                  <input
                    type="text"
                    value={formData.telefone}
                    onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Tipo de Usuário</label>
                  <select
                    required
                    value={formData.tipo}
                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value as 'BACKOFFICE' | 'CLIENTE' })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="CLIENTE">Cliente</option>
                    <option value="BACKOFFICE">Backoffice</option>
                  </select>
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
        {showDeleteModal && deletingUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4 relative z-[10000]">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Confirmar Exclusão</h2>
              <p className="mb-6 text-gray-600 dark:text-gray-300">
                Tem certeza que deseja excluir o usuário <strong>{deletingUser.nome}</strong>?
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

        {/* Modal de Vincular Usuário ao Cliente */}
        {showLinkModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4 relative z-[10000]">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Vincular Usuário ao Cliente</h2>
              <form onSubmit={handleLinkUsuarioCliente}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Selecione o Usuário
                  </label>
                  <select
                    required
                    value={selectedUsuarioId}
                    onChange={(e) => setSelectedUsuarioId(e.target.value)}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="">Selecione um usuário...</option>
                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.nome} - {user.email} ({user.tipo})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Selecione o Cliente
                  </label>
                  <select
                    required
                    value={selectedClienteId}
                    onChange={(e) => setSelectedClienteId(e.target.value)}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="">Selecione um cliente...</option>
                    {clientes.map((cliente) => (
                      <option key={cliente.id} value={cliente.id}>
                        {cliente.razaoSocial} - {cliente.cnpj}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowLinkModal(false)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Vincular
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









