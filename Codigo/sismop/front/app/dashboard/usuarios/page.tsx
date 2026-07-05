'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/Common/ProtectedRoute';
import { clienteUsuariosService, UsuarioDoCliente, ClienteInfo } from '@/lib/cliente-usuarios';
import { usuariosConvidadosService, UsuarioConvidado } from '@/lib/usuarios-convidados';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';

interface ConviteForm {
  nome: string;
  email: string;
  telefone: string;
}

export default function GerenciarUsuariosPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [usuarios, setUsuarios] = useState<UsuarioDoCliente[]>([]);
  const [convites, setConvites] = useState<UsuarioConvidado[]>([]);
  const [cliente, setCliente] = useState<ClienteInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [showConviteModal, setShowConviteModal] = useState(false);
  const [linkConvite, setLinkConvite] = useState<string | null>(null);
  const [alterandoStatus, setAlterandoStatus] = useState<string | null>(null);
  
  // Filtros
  const [filtroUsuarios, setFiltroUsuarios] = useState<'todos' | 'ativos' | 'inativos'>('todos');
  const [filtroConvites, setFiltroConvites] = useState<'todos' | 'pendentes' | 'aceitos'>('todos');
  const [buscaNome, setBuscaNome] = useState('');
  
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<ConviteForm>();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Primeiro obter dados do cliente
      let clienteData;
      try {
        clienteData = await clienteUsuariosService.getMeuCliente();
        setCliente(clienteData);
      } catch (error: any) {
        // Se usuário não está vinculado, tentar vincular automaticamente
        if (error.response?.data?.message?.includes('não está vinculado')) {
          try {
            await clienteUsuariosService.vincularMeuCliente();
            // Tentar novamente após vincular
            clienteData = await clienteUsuariosService.getMeuCliente();
            setCliente(clienteData);
            toast.success('Usuário vinculado ao cliente automaticamente');
          } catch (vinculoError: any) {
            toast.error('Erro ao vincular usuário ao cliente. Entre em contato com o administrador.');
            console.error('Erro ao vincular:', vinculoError);
            return;
          }
        } else {
          throw error;
        }
      }
      
      // Depois buscar usuários e convites usando o clienteId obtido
      const [usuariosData, convitesData] = await Promise.all([
        clienteUsuariosService.getMeusUsuarios(),
        usuariosConvidadosService.meusConvites()
      ]);
      
      setUsuarios(usuariosData);
      setConvites(convitesData); // Todos os convites (filtro será aplicado na renderização)
      
      // Salvar clienteId para uso no convite
      localStorage.setItem('clienteId', clienteData.id);
    } catch (error: any) {
      console.error('Erro ao carregar dados:', error);
      
      // Se for erro 403 (Forbidden), não fazer logout, apenas mostrar mensagem
      if (error.response?.status === 403) {
        toast.error('Você não tem permissão para acessar esta página.');
        router.push('/dashboard');
        return;
      }
      
      // Se for erro 401 (Unauthorized), o interceptor já trata
      if (error.response?.status === 401) {
        // O interceptor já vai redirecionar para login
        return;
      }
      
      // Para outros erros, mostrar mensagem genérica
      const errorMessage = error.response?.data?.message || 'Erro ao carregar dados';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const onSubmitConvite = async (data: ConviteForm) => {
    try {
      // Para CLIENTE, o backend obtém automaticamente o clienteId
      // Mas tentamos enviar se tivermos para melhorar performance
      const requestData: any = {
        nome: data.nome,
        email: data.email,
        telefone: data.telefone
      };
      
      // Se cliente estiver carregado, enviar clienteId (opcional)
      if (cliente?.id) {
        requestData.clienteId = cliente.id;
      } else {
        // Tentar obter cliente antes de criar convite
        try {
          const clienteData = await clienteUsuariosService.getMeuCliente();
          requestData.clienteId = clienteData.id;
          setCliente(clienteData);
        } catch (error) {
          // Se falhar, ainda tentar criar (backend obtém automaticamente para CLIENTE)
          console.log('Não foi possível obter cliente, backend obterá automaticamente');
        }
      }

      const convite = await usuariosConvidadosService.criar(requestData);

      // Gerar link do convite
      const link = `${window.location.origin}/aceitar-convite/${convite.tokenAtivacao}`;
      setLinkConvite(link);
      
      toast.success('Convite criado com sucesso!');
      reset();
      loadData();
    } catch (error: any) {
      const msg = error?.response?.data?.message || 'Erro ao criar convite';
      toast.error(msg);
    }
  };

  const copiarLink = () => {
    if (linkConvite) {
      navigator.clipboard.writeText(linkConvite);
      toast.success('Link copiado para a área de transferência!');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const handleAlterarStatus = async (usuarioId: string, ativo: boolean) => {
    try {
      setAlterandoStatus(usuarioId);
      await clienteUsuariosService.alterarStatusUsuario(usuarioId, ativo);
      toast.success(ativo ? 'Usuário ativado com sucesso!' : 'Usuário desativado com sucesso!');
      // Recarregar dados
      await loadData();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Erro ao alterar status do usuário';
      toast.error(errorMessage);
    } finally {
      setAlterandoStatus(null);
    }
  };

  // Verificar se o usuário é o próprio usuário logado
  const isCurrentUser = (usuarioId: string) => {
    if (!user) return false;
    const usuario = usuarios.find(u => u.id === usuarioId);
    if (!usuario) return false;
    
    // Tentar comparar por ID primeiro (convertendo para string)
    if (user.id && String(user.id) === usuarioId) {
      return true;
    }
    
    // Fallback: comparar por email
    return usuario.email === user.email;
  };

  // Filtrar usuários
  const usuariosFiltrados = usuarios.filter(usuario => {
    // Filtro por status
    if (filtroUsuarios === 'ativos' && !usuario.ativo) return false;
    if (filtroUsuarios === 'inativos' && usuario.ativo) return false;
    
    // Filtro por nome
    if (buscaNome && !usuario.nome.toLowerCase().includes(buscaNome.toLowerCase())) {
      return false;
    }
    
    return true;
  });

  // Filtrar convites
  const convitesFiltrados = convites.filter(convite => {
    // Filtro por status
    if (filtroConvites === 'pendentes' && convite.senhaDefinida) return false;
    if (filtroConvites === 'aceitos' && !convite.senhaDefinida) return false;
    
    // Filtro por nome
    if (buscaNome && !convite.nome.toLowerCase().includes(buscaNome.toLowerCase())) {
      return false;
    }
    
    return true;
  });

  if (loading) {
    return (
      <ProtectedRoute requiredRole="CLIENTE">
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requiredRole="CLIENTE">
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-24 pb-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Gerenciar Usuários
            </h1>
            {cliente && (
              <p className="text-gray-600 dark:text-gray-400">
                <strong>Cliente:</strong> {cliente.razaoSocial} - {cliente.cnpj}
              </p>
            )}
          </div>

          {/* Filtros e Busca */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Busca por Nome */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  🔍 Buscar por Nome
                </label>
                <input
                  type="text"
                  value={buscaNome}
                  onChange={(e) => setBuscaNome(e.target.value)}
                  placeholder="Digite o nome..."
                  className="w-full h-10 px-4 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Filtro de Usuários */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  👥 Status Usuários
                </label>
                <select
                  value={filtroUsuarios}
                  onChange={(e) => setFiltroUsuarios(e.target.value as 'todos' | 'ativos' | 'inativos')}
                  className="w-full h-10 px-4 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="todos">Todos</option>
                  <option value="ativos">Apenas Ativos</option>
                  <option value="inativos">Apenas Inativos</option>
                </select>
              </div>

              {/* Filtro de Convites */}
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  📧 Status Convites
                </label>
                <select
                  value={filtroConvites}
                  onChange={(e) => setFiltroConvites(e.target.value as 'todos' | 'pendentes' | 'aceitos')}
                  className="w-full h-10 px-4 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="todos">Todos</option>
                  <option value="pendentes">Apenas Pendentes</option>
                  <option value="aceitos">Apenas Aceitos</option>
                </select>
              </div>
            </div>

            {/* Botão Limpar Filtros */}
            {(buscaNome || filtroUsuarios !== 'todos' || filtroConvites !== 'todos') && (
              <div className="mt-4">
                <button
                  onClick={() => {
                    setBuscaNome('');
                    setFiltroUsuarios('todos');
                    setFiltroConvites('todos');
                  }}
                  className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  ✕ Limpar Filtros
                </button>
              </div>
            )}
          </div>

          {/* Botão Convidar */}
          <div className="mb-6">
            <button
              onClick={() => setShowConviteModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center space-x-2 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Convidar Novo Usuário</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Usuários Ativos */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                Usuários ({usuariosFiltrados.length} de {usuarios.length})
              </h2>
              
              {usuariosFiltrados.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                  {usuarios.length === 0 
                    ? 'Nenhum usuário cadastrado'
                    : 'Nenhum usuário encontrado com os filtros aplicados'}
                </p>
              ) : (
                <div className="space-y-3">
                  {usuariosFiltrados.map((usuario) => {
                    const isOwnUser = isCurrentUser(usuario.id);
                    const isChanging = alterandoStatus === usuario.id;
                    
                    return (
                      <div
                        key={usuario.id}
                        className={`border rounded-lg p-4 transition-colors ${
                          usuario.ativo 
                            ? 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700' 
                            : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-gray-900 dark:text-white">
                                {usuario.nome}
                              </h3>
                              {isOwnUser && (
                                <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full dark:bg-blue-900 dark:text-blue-200">
                                  Você
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {usuario.email}
                            </p>
                            {usuario.telefone && (
                              <p className="text-sm text-gray-500 dark:text-gray-500">
                                {usuario.telefone}
                              </p>
                            )}
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                              Vinculado em: {formatDate(usuario.dataVinculo)}
                            </p>
                          </div>
                          <div className="ml-4 flex flex-col items-end gap-2">
                            {usuario.ativo ? (
                              <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full dark:bg-green-900 dark:text-green-200">
                                Ativo
                              </span>
                            ) : (
                              <span className="px-3 py-1 bg-gray-100 text-gray-800 text-xs font-semibold rounded-full dark:bg-gray-700 dark:text-gray-300">
                                Inativo
                              </span>
                            )}
                            <button
                              onClick={() => handleAlterarStatus(usuario.id, !usuario.ativo)}
                              disabled={(isOwnUser && usuario.ativo) || isChanging}
                              className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
                                (isOwnUser && usuario.ativo) || isChanging
                                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed dark:bg-gray-700 dark:text-gray-500'
                                  : usuario.ativo
                                  ? 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900 dark:text-red-200 dark:hover:bg-red-800'
                                  : 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900 dark:text-green-200 dark:hover:bg-green-800'
                              }`}
                              title={isOwnUser && usuario.ativo ? 'Você não pode desativar a si mesmo' : ''}
                            >
                              {isChanging ? (
                                <span className="flex items-center gap-1">
                                  <svg className="animate-spin h-3 w-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                  </svg>
                                  Processando...
                                </span>
                              ) : usuario.ativo ? (
                                'Desativar'
                              ) : (
                                'Ativar'
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Convites Pendentes */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Convites ({convitesFiltrados.length} de {convites.length})
              </h2>
              
              {convitesFiltrados.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                  {convites.length === 0 
                    ? 'Nenhum convite cadastrado'
                    : 'Nenhum convite encontrado com os filtros aplicados'}
                </p>
              ) : (
                <div className="space-y-3">
                  {convitesFiltrados.map((convite) => (
                    <div
                      key={convite.id}
                      className={`border rounded-lg p-4 ${
                        convite.senhaDefinida
                          ? 'border-green-200 dark:border-green-700 bg-green-50 dark:bg-green-900/20'
                          : 'border-yellow-200 dark:border-yellow-700 bg-yellow-50 dark:bg-yellow-900/20'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {convite.nome}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {convite.email}
                          </p>
                          {convite.telefone && (
                            <p className="text-sm text-gray-500 dark:text-gray-500">
                              {convite.telefone}
                            </p>
                          )}
                          {convite.tokenExpiracao && !convite.senhaDefinida && (
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                              Expira em: {formatDate(convite.tokenExpiracao)}
                            </p>
                          )}
                          {convite.senhaDefinida && convite.usuarioCriadoId && (
                            <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                              ✓ Convite aceito
                            </p>
                          )}
                        </div>
                        <div className="ml-4">
                          {convite.senhaDefinida ? (
                            <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full dark:bg-green-900 dark:text-green-200">
                              Aceito
                            </span>
                          ) : (
                            <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full dark:bg-yellow-900 dark:text-yellow-200">
                              Pendente
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Modal de Convite */}
          {showConviteModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
                {linkConvite ? (
                  // Exibir link gerado
                  <div>
                    <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
                      Convite Criado!
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      Envie este link para o usuário:
                    </p>
                    <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg mb-4">
                      <code className="text-xs break-all text-gray-800 dark:text-gray-200">
                        {linkConvite}
                      </code>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={copiarLink}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                      >
                        Copiar Link
                      </button>
                      <button
                        onClick={() => {
                          setLinkConvite(null);
                          setShowConviteModal(false);
                        }}
                        className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition-colors"
                      >
                        Fechar
                      </button>
                    </div>
                  </div>
                ) : (
                  // Formulário de convite
                  <form onSubmit={handleSubmit(onSubmitConvite)}>
                    <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
                      Convidar Novo Usuário
                    </h2>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                          Nome *
                        </label>
                        <input
                          {...register('nome', { required: 'Nome é obrigatório' })}
                          className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          placeholder="Nome completo"
                        />
                        {errors.nome && (
                          <p className="text-red-500 text-sm mt-1">{errors.nome.message}</p>
                        )}
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                          Email *
                        </label>
                        <input
                          {...register('email', {
                            required: 'Email é obrigatório',
                            pattern: {
                              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                              message: 'Email inválido'
                            }
                          })}
                          type="email"
                          className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          placeholder="email@exemplo.com"
                        />
                        {errors.email && (
                          <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
                        )}
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                          Telefone
                        </label>
                        <input
                          {...register('telefone')}
                          type="tel"
                          className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          placeholder="(11) 99999-9999"
                        />
                      </div>
                    </div>
                    
                    <div className="mt-6 flex space-x-2">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg disabled:bg-gray-400 transition-colors"
                      >
                        {isSubmitting ? 'Criando...' : 'Criar Convite'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowConviteModal(false);
                          reset();
                        }}
                        className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition-colors"
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}

