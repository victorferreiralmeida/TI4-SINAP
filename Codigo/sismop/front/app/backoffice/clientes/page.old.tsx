"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import BackofficeLayout from "@/components/Layout/BackofficeLayout";
import { useEffect, useState } from "react";
import { clientesService, Cliente, ClienteRequest } from "@/lib/clientes";
import toast from "react-hot-toast";
import Link from "next/link";
import { Pencil, Trash2, Plus, TrendingUp, PieChart, BarChart3, Building2, Banknote, X } from "lucide-react";

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingCliente, setDeletingCliente] = useState<Cliente | null>(null);
  const [showPatrimonioModal, setShowPatrimonioModal] = useState(false);
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null);
  const [formData, setFormData] = useState<ClienteRequest>({
    razaoSocial: "",
    cnpj: "",
    inscricaoEstadual: "",
    endereco: "",
  });

  useEffect(() => {
    loadClientes();
  }, []);

  const loadClientes = async () => {
    try {
      setLoading(true);
      const data = await clientesService.getAllClientes();
      console.log("Clientes carregados:", data);
      setClientes(data || []);
    } catch (error) {
      toast.error("Erro ao carregar clientes");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    if (!value.trim()) {
      loadClientes();
      return;
    }

    const filtered = clientes.filter(cliente =>
      cliente.razaoSocial.toLowerCase().includes(value.toLowerCase()) ||
      cliente.cnpj.includes(value) ||
      (cliente.inscricaoEstadual && cliente.inscricaoEstadual.toLowerCase().includes(value.toLowerCase()))
    );
    setClientes(filtered);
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

  const generatePatrimonioTotal = (clienteId: string) => {
    // Gera um valor baseado no ID do cliente para manter consistência
    const seed = clienteId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const random = (seed * 9301 + 49297) % 233280;
    const patrimonio = (random / 233280) * 10000000 + 100000; // Entre R$ 100.000 e R$ 10.100.000
    return patrimonio;
  };

  const generatePatrimonioDetalhado = (clienteId: string) => {
    const seed = clienteId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const patrimonioTotal = generatePatrimonioTotal(clienteId);
    
    // Gera valores proporcionais para cada tipo de patrimônio
    const fundos = patrimonioTotal * 0.65; // 65%
    const poupanca = patrimonioTotal * 0.15; // 15%
    const carteira = patrimonioTotal * 0.10; // 10%
    const contaCorrente = patrimonioTotal * 0.05; // 5%
    const endowment = patrimonioTotal * 0.05; // 5%

    return {
      fundos,
      poupanca,
      carteira,
      contaCorrente,
      endowment,
      total: patrimonioTotal
    };
  };

  const openPatrimonioModal = (cliente: Cliente) => {
    setSelectedCliente(cliente);
    setShowPatrimonioModal(true);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getRankingIcon = (position: number) => {
    return <span className="text-sm font-bold text-gray-600 dark:text-gray-400">#{position}</span>;
  };

  const getRankingColor = (position: number) => {
    return "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100";
  };

  const filteredClientes = clientes.filter(cliente =>
    cliente.razaoSocial.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cliente.cnpj.includes(searchTerm) ||
    (cliente.inscricaoEstadual && cliente.inscricaoEstadual.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Ordenar clientes por patrimônio (maior para menor) e adicionar ranking
  const rankedClientes = filteredClientes
    .map(cliente => ({
      ...cliente,
      patrimonio: generatePatrimonioTotal(cliente.id)
    }))
    .sort((a, b) => b.patrimonio - a.patrimonio)
    .map((cliente, index) => ({
      ...cliente,
      ranking: index + 1
    }));

  return (
    <ProtectedRoute requiredRole="BACKOFFICE">
      <BackofficeLayout
        title="Gerenciamento de Clientes"
        actionButton={{
          text: "Adicionar Cliente",
          onClick: () => window.location.href = "/backoffice/clientes/new",
          icon: "➕"
        }}
        searchPlaceholder="Buscar clientes..."
        onSearch={handleSearch}
      >
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600 dark:text-gray-300">Carregando...</span>
          </div>
        ) : (
          <>
            {/* Table */}
            <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Lista de Clientes</h3>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Ranking
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Nome
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        CNPJ
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Inscrição Estadual
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Criado em
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Patrimônio Total
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {rankedClientes.map((cliente) => (
                      <tr key={cliente.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${getRankingColor(cliente.ranking)}`}>
                            {getRankingIcon(cliente.ranking)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                          {cliente.razaoSocial}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          {formatCNPJ(cliente.cnpj)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          {cliente.inscricaoEstadual || "-"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            cliente.ativo 
                              ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100' 
                              : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'
                          }`}>
                            {cliente.ativo ? 'Ativo' : 'Inativo'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          {formatDate(cliente.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          <button
                            onClick={() => openPatrimonioModal(cliente)}
                            className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100 hover:bg-green-200 dark:hover:bg-green-600 transition-colors duration-200"
                            title="Clique para ver detalhes do patrimônio"
                          >
                            {formatCurrency(cliente.patrimonio)}
                          </button>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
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
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredClientes.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500 dark:text-gray-400">Nenhum cliente encontrado</p>
                </div>
              )}
            </div>
          </>
        )}

        {/* Modal de Edição */}
        {showEditModal && editingCliente && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4 relative z-[10000]">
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
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4 relative z-[10000]">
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
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl mx-4 relative z-[10000]">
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
                  const patrimonioDetalhado = generatePatrimonioDetalhado(selectedCliente.id);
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
      </BackofficeLayout>
    </ProtectedRoute>
  );
}