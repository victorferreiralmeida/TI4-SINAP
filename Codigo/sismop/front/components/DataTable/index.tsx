"use client";

import { useState } from "react";
import { ChevronUp, ChevronDown, ChevronsUpDown, ChevronLeft, ChevronRight } from "lucide-react";

export interface Column<T> {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
  className?: string;
}

export interface PaginationData {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  pagination: PaginationData;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSort?: (field: string, direction: 'asc' | 'desc') => void;
  currentSort?: { field: string; direction: 'asc' | 'desc' };
  loading?: boolean;
  emptyMessage?: string;
  keyExtractor: (row: T) => string;
}

export default function DataTable<T>({
  columns,
  data,
  pagination,
  onPageChange,
  onPageSizeChange,
  onSort,
  currentSort,
  loading = false,
  emptyMessage = "Nenhum registro encontrado",
  keyExtractor,
}: DataTableProps<T>) {
  const { page, size, totalElements, totalPages } = pagination;

  const pageSizeOptions = [10, 25, 50, 100];

  const handleSort = (field: string) => {
    if (!onSort) return;

    const newDirection =
      currentSort?.field === field && currentSort?.direction === 'asc'
        ? 'desc'
        : 'asc';

    onSort(field, newDirection);
  };

  const renderSortIcon = (columnKey: string) => {
    if (!onSort) return null;

    if (currentSort?.field === columnKey) {
      return currentSort.direction === 'asc' ? (
        <ChevronUp className="inline-block w-4 h-4 ml-1" />
      ) : (
        <ChevronDown className="inline-block w-4 h-4 ml-1" />
      );
    }

    return <ChevronsUpDown className="inline-block w-4 h-4 ml-1 text-gray-400" />;
  };

  const startEntry = totalElements === 0 ? 0 : page * size + 1;
  const endEntry = Math.min((page + 1) * size, totalElements);

  // Generate page numbers
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxPagesToShow = 5;
    
    // Validate pagination values
    if (isNaN(totalPages) || totalPages <= 0) {
      return [0];
    }
    
    if (totalPages <= maxPagesToShow) {
      for (let i = 0; i < totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(0);
      
      if (page > 2) {
        pages.push('...');
      }
      
      // Show pages around current page
      for (let i = Math.max(1, page - 1); i <= Math.min(totalPages - 2, page + 1); i++) {
        pages.push(i);
      }
      
      if (page < totalPages - 3) {
        pages.push('...');
      }
      
      // Always show last page
      if (totalPages > 1) {
        pages.push(totalPages - 1);
      }
    }
    
    return pages;
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider ${
                    column.sortable && onSort ? 'cursor-pointer select-none hover:bg-gray-100 dark:hover:bg-gray-600' : ''
                  } ${column.className || ''}`}
                  onClick={() => column.sortable && handleSort(column.key)}
                >
                  <div className="flex items-center">
                    {column.label}
                    {column.sortable && renderSortIcon(column.key)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12">
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-2 text-gray-600 dark:text-gray-300">Carregando...</span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr key={keyExtractor(row)} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  {columns.map((column) => (
                    <td
                      key={`${keyExtractor(row)}-${column.key}`}
                      className={`px-6 py-4 text-sm text-gray-900 dark:text-white ${column.className || ''}`}
                    >
                      {column.render
                        ? column.render(row)
                        : String((row as any)[column.key] ?? '-')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalElements > 0 && (
        <div className="bg-white dark:bg-gray-800 px-6 py-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Results info */}
            <div className="text-sm text-gray-700 dark:text-gray-300">
              Mostrando <span className="font-medium">{startEntry}</span> a{' '}
              <span className="font-medium">{endEntry}</span> de{' '}
              <span className="font-medium">{totalElements}</span> resultados
            </div>

            {/* Page size selector */}
            <div className="flex items-center gap-2">
              <label htmlFor="pageSize" className="text-sm text-gray-700 dark:text-gray-300">
                Itens por página:
              </label>
              <select
                id="pageSize"
                value={size}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                className="border border-gray-300 dark:border-gray-600 rounded-md px-2 py-1 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {pageSizeOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            {/* Page navigation */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  const newPage = page - 1;
                  if (!isNaN(newPage) && newPage >= 0) {
                    onPageChange(newPage);
                  }
                }}
                disabled={page === 0 || isNaN(page)}
                className="p-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {getPageNumbers().map((pageNum, index) => (
                pageNum === '...' ? (
                  <span key={`ellipsis-${index}`} className="px-3 py-2 text-gray-500">
                    ...
                  </span>
                ) : (
                  <button
                    key={pageNum}
                    onClick={() => {
                      const newPage = pageNum as number;
                      if (!isNaN(newPage) && newPage >= 0) {
                        onPageChange(newPage);
                      }
                    }}
                    className={`px-3 py-2 rounded-md border text-sm font-medium ${
                      page === pageNum
                        ? 'border-blue-500 bg-blue-500 text-white'
                        : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
                    }`}
                  >
                    {(pageNum as number) + 1}
                  </button>
                )
              ))}

              <button
                onClick={() => {
                  const newPage = page + 1;
                  if (!isNaN(newPage) && newPage < totalPages) {
                    onPageChange(newPage);
                  }
                }}
                disabled={page >= totalPages - 1 || isNaN(page)}
                className="p-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

