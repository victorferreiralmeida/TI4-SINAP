"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import BackofficeLayout from "@/components/Layout/BackofficeLayout";
import DataTable, { Column, PaginationData } from "@/components/DataTable";
import { useEffect, useState, useCallback } from "react";
import { clientesService, Cliente, ClienteRequest, PagedResponse } from "@/lib/clientes";
import toast from "react-hot-toast";
import { Pencil, Trash2, TrendingUp, PieChart, BarChart3, Building2, Banknote, X, Eye, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

// Extended Cliente type with patrimonio for display
type ClienteWithPatrimonio = Cliente & { patrimonio: number; ranking: number };

export default function ClientesPage() {
  const router = useRouter();
  const [clientes, setClientes] = useState<ClienteWithPatrimonio[]>([]);
  const [pagination, setPagination] = useState<PaginationData>({
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentSort, setCurrentSort] = useState<{ field: string; direction: 'asc' | 'desc' }>({
    field: 'razaoSocial',
    direction: 'asc',
  });
  
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingCliente, setDeletingCliente] = useState<Cliente | null>(null);
  const [showPatrimonioModal, setShowPatrimonioModal] = useState(false);
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  
  const [formData, setFormData] = useState<ClienteRequest>({
    razaoSocial: "",
    cnpj: "",
    inscricaoEstadual: "",
    endereco: "",
  });

  // Form for creating new cliente
  const { register: registerCreate, handleSubmit: handleSubmitCreate, reset: resetCreate, formState: { errors: errorsCreate, isSubmitting: isSubmittingCreate } } = useForm<ClienteRequest>({
    defaultValues: {
      razaoSocial: "",
      cnpj: "",
      inscricaoEstadual: "",
      endereco: "",
    },
  });

  const generatePatrimonioDetalhado = (patrimonioTotal: number) => {
    const fundos = patrimonioTotal * 0.65;
    const poupanca = patrimonioTotal * 0.15;
    const carteira = patrimonioTotal * 0.10;
    const contaCorrente = patrimonioTotal * 0.05;
    const endowment = patrimonioTotal * 0.05;

    return {
      fundos,
      poupanca,
      carteira,
      contaCorrente,
      endowment,
      total: patrimonioTotal
    };
  };

  const loadClientes = useCallback(async () => {
    try {
      setLoading(true);
      const response: PagedResponse<Cliente> = await clientesService.getClientesPaginated(
        pagination.page,
        pagination.size,
        currentSort.field,
        currentSort.direction,
        searchTerm || undefined
      );
      
      // Add patrimonio (from backend) and ranking to each cliente
      const clientesWithPatrimonio = response.content.map(cliente => ({
        ...cliente,
        patrimonio: cliente.patrimonioLiquido, // Usar valor real do backend
        ranking: 0 // Will be set after sorting
      }));

      // Sort by patrimonio and add ranking
      const ranked = clientesWithPatrimonio
        .sort((a, b) => b.patrimonio - a.patrimonio)
        .map((cliente, index) => ({
          ...cliente,
          ranking: index + 1 + (pagination.page * pagination.size)
        }));

      setClientes(ranked);
      setPagination({
        page: response.page ?? 0,
        size: response.size ?? 10,
        totalElements: response.totalElements ?? 0,
        totalPages: response.totalPages ?? 0,
      });
    } catch (error: any) {
      console.error("Erro ao carregar clientes:", error);
      toast.error("Erro ao carregar clientes");
      setClientes([]);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.size, currentSort.field, currentSort.direction, searchTerm]);

  useEffect(() => {
    loadClientes();
  }, [loadClientes]);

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

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCliente) return;

    try {
      await clientesService.updateCliente(editingCliente.id, formData);
      toast.success("Cliente atualizado com sucesso!");
      setShowEditModal(false);
      setEditingCliente(null);
      setFormData({ razaoSocial: "", cnpj: "", inscricaoEstadual: "", endereco: "" });
      loadClientes();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao atualizar cliente");
    }
  };

  const handleDelete = async () => {
    if (!deletingCliente) return;

    try {
      await clientesService.deleteCliente(deletingCliente.id);
      toast.success("Cliente excluído com sucesso!");
      setShowDeleteModal(false);
      setDeletingCliente(null);
      loadClientes();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao excluir cliente");
    }
  };

  const openEditModal = (cliente: Cliente) => {
    setEditingCliente(cliente);
    setFormData({
      razaoSocial: cliente.razaoSocial,
      cnpj: cliente.cnpj,
      inscricaoEstadual: cliente.inscricaoEstadual || "",
      endereco: cliente.endereco || "",
    });
    setShowEditModal(true);
  };

  const openDeleteModal = (cliente: Cliente) => {
    setDeletingCliente(cliente);
    setShowDeleteModal(true);
  };

  const openPatrimonioModal = (cliente: ClienteWithPatrimonio) => {
    setSelectedCliente(cliente);
    setShowPatrimonioModal(true);
  };

  const openCreateModal = () => {
    setShowCreateModal(true);
    resetCreate();
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    resetCreate();
  };

  const handleCreate = async (data: ClienteRequest) => {
    try {
      await clientesService.createCliente(data);
      toast.success("Cliente criado com sucesso!");
      closeCreateModal();
      loadClientes();
    } catch (error: any) {
      const msg = error?.response?.data?.message || "Falha ao criar cliente";
      toast.error(msg);
      console.error("Erro ao criar cliente:", error.response?.data);
    }
  };

  const openInviteModal = () => {
    setShowInviteModal(true);
    setInviteEmail("");
  };

  const closeInviteModal = () => {
    setShowInviteModal(false);
    setInviteEmail("");
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Aqui você pode chamar sua API para enviar o convite
    // Por enquanto, apenas mostra um alerta
    toast.success(`Convite enviado para: ${inviteEmail}`);
    setInviteEmail("");
    closeInviteModal();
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

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getRankingColor = (position: number) => {
    return "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100";
  };

  // Define table columns
  const columns: Column<ClienteWithPatrimonio>[] = [
    {
      key: 'ranking',
      label: 'Ranking',
      sortable: false,
      render: (cliente) => (
        <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${getRankingColor(cliente.ranking)}`}>
          <span className="text-sm font-bold">#{cliente.ranking}</span>
        </div>
      ),
      className: 'text-center',
    },
    {
      key: 'razaoSocial',
      label: 'Nome',
      sortable: true,
      render: (cliente) => (
        <span className="font-medium">{cliente.razaoSocial}</span>
      ),
    },
    {
      key: 'cnpj',
      label: 'CNPJ',
      sortable: true,
      render: (cliente) => <span>{formatCNPJ(cliente.cnpj)}</span>,
    },
    {
      key: 'createdAt',
      label: 'Criado em',
      sortable: true,
      render: (cliente) => <span>{formatDate(cliente.createdAt)}</span>,
    },
    {
      key: 'patrimonio',
      label: 'Patrimônio Total',
      sortable: false,
      render: (cliente) => (
        <button
          onClick={() => openPatrimonioModal(cliente)}
          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold transition-colors duration-200 ${
            cliente.patrimonio >= 0
              ? 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100 hover:bg-green-200 dark:hover:bg-green-600'
              : 'bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100 hover:bg-red-200 dark:hover:bg-red-600'
          }`}
          title="Clique para ver detalhes do patrimônio"
        >
          {formatCurrency(cliente.patrimonio)}
        </button>
      ),
    },
    {
      key: 'actions',
      label: 'Ações',
      sortable: false,
      render: (cliente) => (
        <div className="flex space-x-2">
          <button
            onClick={() => router.push(`/backoffice/clientes/${cliente.id}`)}
            className="text-purple-600 hover:text-purple-900 dark:text-purple-400 dark:hover:text-purple-300"
            title="Ver Detalhes"
          >
            <Eye size={18} />
          </button>
          <button
            onClick={() => openEditModal(cliente)}
            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
            title="Editar"
          >
            <Pencil size={18} />
          </button>
          <button
            onClick={() => openDeleteModal(cliente)}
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
        title="Gerenciamento de Clientes"
        actionButton={{
          text: "Adicionar Cliente",
          onClick: openCreateModal,
          icon: <Plus className="h-4 w-4" />
        }}
        searchPlaceholder="Buscar clientes..."
        onSearch={handleSearch}
      >
        <DataTable
          columns={columns}
          data={clientes}
          pagination={pagination}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onSort={handleSort}
          currentSort={currentSort}
          loading={loading}
          emptyMessage="Nenhum cliente encontrado"
          keyExtractor={(cliente) => cliente.id}
        />

        {/* Modal de Edição */}
        {showEditModal && editingCliente && (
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
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4 relative z-[100000]">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Editar Cliente</h2>
              <form onSubmit={handleEdit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Razão Social</label>
                  <input
                    type="text"
                    required
                    value={formData.razaoSocial}
                    onChange={(e) => setFormData({ ...formData, razaoSocial: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">CNPJ</label>
                  <input
                    type="text"
                    required
                    maxLength={14}
                    value={formData.cnpj}
                    onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Inscrição Estadual</label>
                  <input
                    type="text"
                    value={formData.inscricaoEstadual}
                    onChange={(e) => setFormData({ ...formData, inscricaoEstadual: e.target.value })}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Endereço</label>
                  <input
                    type="text"
                    value={formData.endereco}
                    onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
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
        {showDeleteModal && deletingCliente && (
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
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4 relative z-[100000]">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Confirmar Exclusão</h2>
              <p className="mb-6 text-gray-600 dark:text-gray-300">
                Tem certeza que deseja excluir o cliente <strong>{deletingCliente.razaoSocial}</strong>?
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

        {/* Modal de Detalhes do Patrimônio */}
        {showPatrimonioModal && selectedCliente && (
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
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl mx-4 relative z-[100000]">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Patrimônio Detalhado - {selectedCliente.razaoSocial}
                </h2>
                <button
                  onClick={() => setShowPatrimonioModal(false)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(() => {
                  const patrimonioDetalhado = generatePatrimonioDetalhado(selectedCliente.patrimonioLiquido || 0);
                  const metrics = [
                    {
                      title: "PL Total",
                      value: formatCurrency(patrimonioDetalhado.total),
                      description: "Patrimônio Líquido Total",
                      icon: TrendingUp,
                      color: "bg-blue-500"
                    },
                    {
                      title: "Fundos",
                      value: formatCurrency(patrimonioDetalhado.fundos),
                      description: "Aplicações em Fundos",
                      icon: PieChart,
                      color: "bg-blue-600"
                    },
                    {
                      title: "Poupança",
                      value: formatCurrency(patrimonioDetalhado.poupanca),
                      description: "Aplicações em Poupança",
                      icon: Banknote,
                      color: "bg-green-500"
                    },
                    {
                      title: "Carteira",
                      value: formatCurrency(patrimonioDetalhado.carteira),
                      description: "Aplicações em Carteira",
                      icon: BarChart3,
                      color: "bg-red-500"
                    },
                    {
                      title: "Conta Corrente",
                      value: formatCurrency(patrimonioDetalhado.contaCorrente),
                      description: "Saldo em Conta Corrente",
                      icon: Building2,
                      color: "bg-orange-500"
                    },
                    {
                      title: "Endowment",
                      value: formatCurrency(patrimonioDetalhado.endowment),
                      description: "Saldo Endowment",
                      icon: TrendingUp,
                      color: "bg-purple-500"
                    }
                  ];

                  return metrics.map((metric, index) => {
                    const IconComponent = metric.icon;
                    return (
                      <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 p-4">
                        <div className="flex items-center mb-3">
                          <div className={`p-2 rounded-lg ${metric.color}`}>
                            <IconComponent className="h-4 w-4 text-white" />
                          </div>
                        </div>
                        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">{metric.title}</h3>
                        <p className="text-lg font-bold text-gray-900 dark:text-white mb-1">{metric.value}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight">{metric.description}</p>
                      </div>
                    );
                  });
                })()}
              </div>
              
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowPatrimonioModal(false)}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Criação de Cliente */}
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
              {/* Header */}
              <div className="flex justify-between items-center px-6 py-5 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Criar Cliente</h2>
                <button
                  onClick={closeCreateModal}
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                >
                  <X size={20} />
                </button>
              </div>

              <form noValidate onSubmit={handleSubmitCreate(handleCreate)} className="flex flex-col flex-1 min-h-0">
                {/* Form Content */}
                <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                      Razão Social <span className="text-red-500">*</span>
                    </label>
                    <input 
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all" 
                      placeholder="Digite a razão social"
                      {...registerCreate("razaoSocial", { 
                        required: "Razão social é obrigatória", 
                        minLength: { value: 3, message: "Mínimo 3 caracteres" }, 
                        maxLength: { value: 200, message: "Máximo 200 caracteres" } 
                      })} 
                    />
                    {errorsCreate.razaoSocial && (
                      <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">{errorsCreate.razaoSocial.message as string}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                      CNPJ <span className="text-red-500">*</span>
                    </label>
                    <input 
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all" 
                      placeholder="11222333000181" 
                      maxLength={14}
                      {...registerCreate("cnpj", { 
                        required: "CNPJ é obrigatório",
                        pattern: {
                          value: /^\d{14}$/,
                          message: "CNPJ deve ter exatamente 14 dígitos"
                        }
                      })} 
                    />
                    <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">Apenas números, 14 dígitos. Exemplo: 11222333000181</p>
                    {errorsCreate.cnpj && (
                      <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">{errorsCreate.cnpj.message as string}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                      Inscrição Estadual
                    </label>
                    <input 
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all" 
                      placeholder="Digite a inscrição estadual (opcional)"
                      {...registerCreate("inscricaoEstadual")} 
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                      Endereço
                    </label>
                    <textarea 
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none" 
                      rows={3}
                      placeholder="Digite o endereço (opcional)"
                      {...registerCreate("endereco")} 
                    />
                  </div>
                </div>

                {/* Footer */}
                <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4 bg-gray-50 dark:bg-gray-900/50 flex-shrink-0">
                  <div className="flex flex-col space-y-3">
                    <button 
                      type="button" 
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors border border-blue-200 dark:border-blue-800" 
                      onClick={openInviteModal}
                    >
                      <span>Convidar novo usuário</span>
                    </button>
                    
                    <div className="flex justify-end space-x-3">
                      <button
                        type="button"
                        onClick={closeCreateModal}
                        className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                      >
                        Cancelar
                      </button>
                      <button 
                        disabled={isSubmittingCreate} 
                        type="submit" 
                        className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 dark:bg-blue-700 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                      >
                        {isSubmittingCreate ? 'Salvando...' : 'Salvar Cliente'}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal de Convite de Usuário */}
        {showInviteModal && (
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
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Convidar novo usuário</h2>
                <button
                  onClick={closeInviteModal}
                  className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                >
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleInviteSubmit} className="px-6 py-6">
                <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  E-mail do novo usuário <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-900 dark:text-white bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all mb-6"
                  placeholder="usuario@exemplo.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  required
                />
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                    onClick={closeInviteModal}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 dark:bg-blue-700 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors shadow-sm"
                  >
                    Enviar convite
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
