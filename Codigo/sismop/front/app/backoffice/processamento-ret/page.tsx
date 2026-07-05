"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import BackofficeLayout from "@/components/Layout/BackofficeLayout";
import { useState, useEffect } from 'react';
import { processamentoRetService, ProcessarRetResponse } from '@/lib/processamento-ret';
import { clientesService, Cliente } from '@/lib/clientes';

// Bancos suportados
const BANCOS = [
  { codigo: '001', nome: 'Banco do Brasil' },
  { codigo: '104', nome: 'Caixa Econômica Federal' },
];

export default function ProcessamentoRetPage() {
  // Estados
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [selectedCliente, setSelectedCliente] = useState<string>('');
  const [selectedBanco, setSelectedBanco] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<ProcessarRetResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingClientes, setLoadingClientes] = useState(true);
  const [dragActive, setDragActive] = useState(false);

  // Carregar clientes
  useEffect(() => {
    loadClientes();
  }, []);

  const loadClientes = async () => {
    try {
      setLoadingClientes(true);
      const data = await clientesService.getAllClientes();
      setClientes(data);
    } catch (err: any) {
      console.error('Erro ao carregar clientes:', err);
      setError('Erro ao carregar lista de clientes');
    } finally {
      setLoadingClientes(false);
    }
  };

  // Handler para seleção de arquivo
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith('.ret') && !file.name.toLowerCase().endsWith('.txt')) {
        setError('Por favor, selecione um arquivo com extensão .ret ou .txt');
        return;
      }
      setSelectedFile(file);
      setError(null);
      setResult(null);
    }
  };

  // Handler para drag and drop
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      const file = files[0];
      if (!file.name.toLowerCase().endsWith('.ret') && !file.name.toLowerCase().endsWith('.txt')) {
        setError('Por favor, selecione um arquivo com extensão .ret ou .txt');
        return;
      }
      setSelectedFile(file);
      setError(null);
      setResult(null);
    }
  };

  // Handler para processar arquivo
  const handleProcessar = async () => {
    // Validações
    if (!selectedFile) {
      setError('Por favor, selecione um arquivo');
      return;
    }
    if (!selectedCliente) {
      setError('Por favor, selecione um cliente');
      return;
    }
    if (!selectedBanco) {
      setError('Por favor, selecione um banco');
      return;
    }

    try {
      setUploading(true);
      setError(null);
      setResult(null);

      const response = await processamentoRetService.processarArquivoRet(
        selectedFile,
        selectedCliente,
        selectedBanco
      );

      setResult(response);

      // Se sucesso, limpar formulário após 2 segundos
      if (response.sucesso) {
        setTimeout(() => {
          setSelectedFile(null);
          const fileInput = document.getElementById('file-input') as HTMLInputElement;
          if (fileInput) fileInput.value = '';
        }, 2000);
      }

    } catch (err: any) {
      console.error('Erro ao processar arquivo:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Erro ao processar arquivo';
      setError(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  // Handler para limpar formulário
  const handleLimpar = () => {
    setSelectedFile(null);
    setSelectedCliente('');
    setSelectedBanco('');
    setResult(null);
    setError(null);
    const fileInput = document.getElementById('file-input') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  return (
    <ProtectedRoute>
      <BackofficeLayout title="Processamento de Arquivo RET">
        <div className="space-y-6">
          {/* Descrição */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex items-start">
              <svg className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <div>
                <h3 className="text-sm font-medium text-blue-800 dark:text-blue-300">
                  Sobre o Processamento RET
                </h3>
                <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
                  Faça upload de arquivos .ret (CNAB 240 - Segmento E) para processar movimentações bancárias. 
                  O sistema suporta Banco do Brasil e Caixa Econômica Federal.
                </p>
              </div>
            </div>
          </div>

          {/* Formulário de Upload */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Novo Processamento
              </h2>
            </div>

            <div className="p-6 space-y-6">
              {/* Seleção de Cliente */}
              <div>
                <label htmlFor="cliente" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Cliente *
                </label>
                {loadingClientes ? (
                  <div className="flex items-center text-gray-500 dark:text-gray-400">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                    Carregando clientes...
                  </div>
                ) : (
                  <select
                    id="cliente"
                    value={selectedCliente}
                    onChange={(e) => setSelectedCliente(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    disabled={uploading}
                  >
                    <option value="">Selecione um cliente</option>
                    {clientes.map((cliente) => (
                      <option key={cliente.id} value={cliente.id}>
                        {cliente.razaoSocial} - {cliente.cnpj}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Seleção de Banco */}
              <div>
                <label htmlFor="banco" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Banco *
                </label>
                <select
                  id="banco"
                  value={selectedBanco}
                  onChange={(e) => setSelectedBanco(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  disabled={uploading}
                >
                  <option value="">Selecione um banco</option>
                  {BANCOS.map((banco) => (
                    <option key={banco.codigo} value={banco.codigo}>
                      {banco.codigo} - {banco.nome}
                    </option>
                  ))}
                </select>
              </div>

              {/* Upload de Arquivo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Arquivo RET *
                </label>
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    dragActive
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-300 dark:border-gray-600 hover:border-blue-400'
                  } ${uploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => !uploading && document.getElementById('file-input')?.click()}
                >
                  <svg className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Arraste e solte o arquivo aqui ou clique para selecionar
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500">
                    Arquivos .ret ou .txt (CNAB 240)
                  </p>
                  {selectedFile && (
                    <div className="mt-4 flex items-center justify-center text-sm text-blue-600 dark:text-blue-400">
                      <svg className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                      </svg>
                      <span className="font-medium">{selectedFile.name}</span>
                      <span className="ml-2 text-gray-500">
                        ({(selectedFile.size / 1024).toFixed(1)} KB)
                      </span>
                    </div>
                  )}
                </div>
                <input
                  id="file-input"
                  type="file"
                  accept=".ret,.txt"
                  onChange={handleFileSelect}
                  className="hidden"
                  disabled={uploading}
                />
              </div>

              {/* Botões de Ação */}
              <div className="flex gap-3">
                <button
                  onClick={handleProcessar}
                  disabled={uploading || !selectedFile || !selectedCliente || !selectedBanco}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium flex items-center justify-center"
                >
                  {uploading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Processando...
                    </>
                  ) : (
                    <>
                      <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                      </svg>
                      Processar Arquivo
                    </>
                  )}
                </button>
                <button
                  onClick={handleLimpar}
                  disabled={uploading}
                  className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                >
                  Limpar
                </button>
              </div>
            </div>
          </div>

          {/* Mensagem de Erro */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <div className="flex items-start">
                <svg className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-red-800 dark:text-red-300">Erro no Processamento</h3>
                  <p className="text-sm text-red-700 dark:text-red-400 mt-1">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Resultado do Processamento */}
          {result && (
            <div className={`rounded-lg shadow-lg ${
              result.sucesso 
                ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' 
                : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
            }`}>
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                    {result.sucesso ? (
                      <svg className="h-6 w-6 text-green-600 dark:text-green-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <svg className="h-6 w-6 text-red-600 dark:text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    )}
                    Resultado do Processamento
                  </h2>
                  <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                    result.sucesso 
                      ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'
                      : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'
                  }`}>
                    {result.sucesso ? 'SUCESSO' : 'FALHA'}
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-4">
                {/* Mensagem */}
                <p className="text-gray-800 dark:text-gray-200 font-medium">
                  {result.mensagem}
                </p>

                {/* Estatísticas */}
                {result.sucesso && (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Linhas Processadas</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{result.totalLinhasProcessadas}</p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Movimentos</p>
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{result.totalMovimentosImportados}</p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Saldos</p>
                      <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{result.totalSaldosImportados}</p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Contas</p>
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">{result.totalContasProcessadas}</p>
                    </div>
                  </div>
                )}

                {/* Detalhes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Arquivo:</span>
                    <span className="ml-2 text-gray-600 dark:text-gray-400">{result.nomeArquivo}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Banco:</span>
                    <span className="ml-2 text-gray-600 dark:text-gray-400">
                      {BANCOS.find(b => b.codigo === result.bancoOrigem)?.nome || result.bancoOrigem}
                    </span>
                  </div>
                  {result.dataReferencia && (
                    <div>
                      <span className="font-medium text-gray-700 dark:text-gray-300">Data Referência:</span>
                      <span className="ml-2 text-gray-600 dark:text-gray-400">
                        {new Date(result.dataReferencia).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  )}
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Processado em:</span>
                    <span className="ml-2 text-gray-600 dark:text-gray-400">
                      {new Date(result.dataProcessamento).toLocaleString('pt-BR')}
                    </span>
                  </div>
                </div>

                {/* Avisos */}
                {result.avisos && result.avisos.length > 0 && (
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-yellow-800 dark:text-yellow-300 mb-2">Avisos:</h4>
                    <ul className="list-disc list-inside text-sm text-yellow-700 dark:text-yellow-400 space-y-1">
                      {result.avisos.map((aviso, index) => (
                        <li key={index}>{aviso}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Erros */}
                {result.erros && result.erros.length > 0 && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-red-800 dark:text-red-300 mb-2">Erros:</h4>
                    <ul className="list-disc list-inside text-sm text-red-700 dark:text-red-400 space-y-1">
                      {result.erros.map((erro, index) => (
                        <li key={index}>{erro}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </BackofficeLayout>
    </ProtectedRoute>
  );
}
