"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import BackofficeLayout from "@/components/Layout/BackofficeLayout";
import DataTable, { Column, PaginationData } from "@/components/DataTable";
import { useState, useEffect, useCallback } from 'react';
import { cotasService, HistoricoCotas, HistoricoCotasRequest, PagedResponse } from '@/lib/cotas';
import { fundosService, FundoAtivo } from '@/lib/fundos';
import toast from "react-hot-toast";
import { Pencil, Trash2, Plus } from "lucide-react";

export default function CotasPage() {
const [cotas, setCotas] = useState<HistoricoCotas[]>([]);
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
field: 'data',
direction: 'desc',
});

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
  
  const [valorCotaInput, setValorCotaInput] = useState<string>('');

const loadCotas = useCallback(async () => {
try {
setLoading(true);
setError(null);
const response: PagedResponse<HistoricoCotas> = await cotasService.getCotasPaginated(
pagination.page,
pagination.size,
currentSort.field,
currentSort.direction,
searchTerm || undefined
);

setCotas(response.content || []);
setPagination({
page: response.page ?? 0,
size: response.size ?? 10,
totalElements: response.totalElements ?? 0,
totalPages: response.totalPages ?? 0,
});
} catch (err: any) {
console.error('Erro ao carregar cotas:', err);
const errorMessage = err.response?.data?.message || err.message || 'Erro ao carregar cotas';
setError(errorMessage);
setCotas([]);
// Don't update pagination on error to prevent NaN values
} finally {
setLoading(false);
}
}, [pagination.page, pagination.size, currentSort.field, currentSort.direction, searchTerm]);

useEffect(() => {
loadCotas();
}, [loadCotas]);

useEffect(() => {
loadFundos();
}, []);

const loadFundos = async () => {
try {
const fundosData = await fundosService.getAllFundosList();
setFundos(fundosData);
} catch (err: any) {
console.error('Erro ao carregar fundos:', err);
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
setPagination(prev => ({ ...prev, page: 0 }));
};

const handleSearch = (value: string) => {
setSearchTerm(value);
setPagination(prev => ({ ...prev, page: 0 }));
};

const handleCreate = async (e: React.FormEvent) => {
e.preventDefault();
try {
await cotasService.createCota(formData);
setShowCreateModal(false);
setFormData({ fundoId: '', data: '', valorCota: 0, fonte: '', obtencao: '' });
      setValorCotaInput('');
loadCotas();
toast.success('Cota criada com sucesso!');
} catch (err: any) {
const errorMsg = err.response?.data?.message || 'Erro ao criar cota';
setError(errorMsg);
toast.error(errorMsg);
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
      setValorCotaInput('');
loadCotas();
toast.success('Cota atualizada com sucesso!');
} catch (err: any) {
const errorMsg = err.response?.data?.message || 'Erro ao atualizar cota';
setError(errorMsg);
toast.error(errorMsg);
}
};

const handleDelete = async () => {
if (!deletingCota) return;

try {
await cotasService.deleteCota(deletingCota.fundoId, deletingCota.data);
setShowDeleteModal(false);
setDeletingCota(null);
loadCotas();
toast.success('Cota deletada com sucesso!');
} catch (err: any) {
const errorMsg = err.response?.data?.message || 'Erro ao deletar cota';
setError(errorMsg);
toast.error(errorMsg);
}
};

const openEditModal = (cota: HistoricoCotas) => {
setEditingCota(cota);
    const valorFormatado = cota.valorCota.toString().replace('.', ',');
setFormData({
fundoId: cota.fundoId,
data: cota.data,
valorCota: cota.valorCota,
fonte: cota.fonte || '',
obtencao: cota.obtencao || ''
});
    setValorCotaInput(valorFormatado);
setShowEditModal(true);
};
  
  const handleValorCotaChange = (value: string) => {
    // Permite apenas números, vírgula e ponto
    const sanitized = value.replace(/[^\d.,]/g, '');
    setValorCotaInput(sanitized);
    
    // Converte vírgula para ponto para o valor numérico
    const numericValue = parseFloat(sanitized.replace(',', '.')) || 0;
    setFormData({ ...formData, valorCota: numericValue });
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
  
  const formatDateTime = (dateTimeString: string) => {
    try {
      return new Date(dateTimeString).toLocaleString("pt-BR");
    } catch (error) {
      return "Data inválida";
    }
  };

const getFundoNome = (fundoId: string) => {
const fundo = fundos.find(f => f.id === fundoId);
return fundo ? fundo.nome : 'Fundo não encontrado';
};

// Define table columns
const columns: Column<HistoricoCotas>[] = [
{
key: 'fundo',
label: 'Fundo',
sortable: false,
render: (cota) => (
<span className="font-medium">{getFundoNome(cota.fundoId)}</span>
),
},
{
key: 'data',
label: 'Data',
sortable: true,
render: (cota) => <span className="whitespace-nowrap">{formatDate(cota.data)}</span>,
},
{
key: 'valorCota',
label: 'Valor da Cota',
sortable: true,
render: (cota) => (
        <div className="flex items-center gap-2">
          <span className="font-mono">{cota.valorCota.toFixed(5).replace('.', ',')}</span>
          {cota.editadoManualmente && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200" title={`Editado por ${cota.usuarioUltimaAlteracao || 'N/A'} em ${cota.dataUltimaAlteracao ? formatDateTime(cota.dataUltimaAlteracao) : 'N/A'}`}>
              ✏️ Manual
            </span>
          )}
        </div>
),
},
{
key: 'fonte',
label: 'Fonte',
sortable: true,
render: (cota) => <span>{cota.fonte || '-'}</span>,
},
{
key: 'obtencao',
label: 'Obtenção',
sortable: true,
render: (cota) => <span>{cota.obtencao || '-'}</span>,
},
{
key: 'actions',
label: 'Ações',
sortable: false,
render: (cota) => (
<div className="flex space-x-2">
<button
onClick={() => openEditModal(cota)}
className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
title="Editar"
>
<Pencil size={18} />
</button>
<button
onClick={() => openDeleteModal(cota)}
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
title="Gerenciamento de Histórico de Cotas"
actionButton={{
text: "Adicionar Cota",
          onClick: () => {
            setFormData({ fundoId: '', data: '', valorCota: 0, fonte: '', obtencao: '' });
            setValorCotaInput('');
            setShowCreateModal(true);
          },
icon: <Plus className="h-4 w-4" />
}}
searchPlaceholder="Buscar por fundo, data, fonte..."
onSearch={handleSearch}
>
{error && (
<div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
{error}
</div>
)}

<DataTable
columns={columns}
data={cotas}
pagination={pagination}
onPageChange={handlePageChange}
onPageSizeChange={handlePageSizeChange}
onSort={handleSort}
currentSort={currentSort}
loading={loading}
emptyMessage="Nenhuma cota encontrada"
keyExtractor={(cota) => `${cota.fundoId}-${cota.data}`}
/>

{/* Modal de Criação */}
{showCreateModal && (
<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
<div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4 relative z-[10000]">
<h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Criar Cota</h2>
<form onSubmit={handleCreate}>
<div className="mb-4">
<label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Fundo</label>
<select required value={formData.fundoId}
onChange={(e) => setFormData({ ...formData, fundoId: e.target.value })}
className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
<option value="">Selecione um fundo</option>
{fundos.map((fundo) => (
<option key={fundo.id} value={fundo.id}>{fundo.nome}</option>
))}
</select>
</div>
<div className="mb-4">
<label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Data</label>
<input type="date" required value={formData.data}
onChange={(e) => setFormData({ ...formData, data: e.target.value })}
className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
</div>
<div className="mb-4">
<label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Valor da Cota</label>
                  <input type="text" required value={valorCotaInput}
                    onChange={(e) => handleValorCotaChange(e.target.value)}
className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white font-mono"
                    placeholder="1,12345 ou 1.12345"
                    inputMode="decimal" />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Use vírgula ou ponto como separador decimal</p>
</div>
<div className="mb-4">
<label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Fonte</label>
<input type="text" value={formData.fonte}
onChange={(e) => setFormData({ ...formData, fonte: e.target.value })}
className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
</div>
<div className="mb-6">
<label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Obtenção</label>
<input type="text" value={formData.obtencao}
onChange={(e) => setFormData({ ...formData, obtencao: e.target.value })}
className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
</div>
<div className="flex justify-end space-x-2">
<button type="button" onClick={() => setShowCreateModal(false)}
className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400">
Cancelar
</button>
<button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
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
              <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  ⚠️ Esta edição será registrada como <strong>alteração manual</strong> e ficará identificada no sistema com seu usuário e data/hora.
                </p>
              </div>
<form onSubmit={handleEdit}>
<div className="mb-4">
<label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Fundo</label>
<select required value={formData.fundoId}
onChange={(e) => setFormData({ ...formData, fundoId: e.target.value })}
className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
{fundos.map((fundo) => (
<option key={fundo.id} value={fundo.id}>{fundo.nome}</option>
))}
</select>
</div>
<div className="mb-4">
<label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Data</label>
<input type="date" required value={formData.data}
onChange={(e) => setFormData({ ...formData, data: e.target.value })}
className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
</div>
<div className="mb-4">
<label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Valor da Cota</label>
                  <input type="text" required value={valorCotaInput}
                    onChange={(e) => handleValorCotaChange(e.target.value)}
                    className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white font-mono"
                    placeholder="1,12345 ou 1.12345"
                    inputMode="decimal" />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Use vírgula ou ponto como separador decimal</p>
</div>
<div className="mb-4">
<label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Fonte</label>
<input type="text" value={formData.fonte}
onChange={(e) => setFormData({ ...formData, fonte: e.target.value })}
className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
</div>
<div className="mb-6">
<label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Obtenção</label>
<input type="text" value={formData.obtencao}
onChange={(e) => setFormData({ ...formData, obtencao: e.target.value })}
className="w-full rounded border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
</div>
<div className="flex justify-end space-x-2">
<button type="button" onClick={() => setShowEditModal(false)}
className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400">
Cancelar
</button>
<button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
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
<button onClick={() => setShowDeleteModal(false)}
className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400">
Cancelar
</button>
<button onClick={handleDelete}
className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">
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