"use client";

import { useAuth } from "@/contexts/AuthContext";
import PageLoading from "@/components/Common/PageLoading";
import ProtectedRoute from "@/components/Common/ProtectedRoute";
import { useState, useEffect } from 'react';
import { dashboardService, DashboardData } from '@/lib/dashboard';
import { 
  TrendingUp, 
  PieChart, 
  BarChart3,
  Calendar,
  Building2,
  Banknote
} from "lucide-react";
import { 
  PieChart as RechartsPieChart, 
  Pie,
  Cell, 
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

const DashboardPage = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await dashboardService.getDashboard();
      setDashboardData(data);
    } catch (err: any) {
      console.error('Erro ao carregar dashboard:', err);
      setError('Erro ao carregar dados do dashboard');
    } finally {
      setLoading(false);
    }
  };

  // Preparar dados dos cards de métricas
  const metrics = dashboardData ? [
    {
      title: "PL Total",
      value: formatCurrency(dashboardData.metricas.plTotal),
      description: "Patrimônio Líquido Total",
      icon: TrendingUp,
      color: "bg-blue-500"
    },
    {
      title: "Fundos",
      value: formatCurrency(dashboardData.metricas.fundos),
      description: "Aplicações em Fundos",
      icon: PieChart,
      color: "bg-blue-600"
    },
    {
      title: "Poupança",
      value: formatCurrency(dashboardData.metricas.poupanca),
      description: "Aplicações em Poupança",
      icon: Banknote,
      color: "bg-green-500"
    },
    {
      title: "Conta Corrente",
      value: formatCurrency(dashboardData.metricas.contaCorrente),
      description: "Saldo em Conta Corrente",
      icon: Building2,
      color: "bg-orange-500"
    },
    {
      title: "Outros",
      value: formatCurrency(dashboardData.metricas.outros),
      description: "Outras Aplicações",
      icon: BarChart3,
      color: "bg-red-500"
    }
  ] : [];

  // Dados para o gráfico de alocação por tipo (filtrar valores zero)
  const allocationByType = dashboardData?.alocacaoPorTipo
    .filter(item => item.percentual > 0 && item.valor > 0) // Filtrar apenas valores zero
    .map(item => ({
      name: item.nome,
      value: Math.max(item.percentual, 0.1), // Garantir valor mínimo para exibição
      color: item.color
    })) || [];

  // Dados para o gráfico de alocação por custodiante (filtrar valores zero)
  const allocationByCustodian = dashboardData?.alocacaoPorCustodiante
    .filter(item => item.percentual > 0 && item.valor > 0) // Filtrar apenas valores zero
    .map(item => ({
      name: item.nome,
      value: Math.max(item.percentual, 0.1), // Garantir valor mínimo para exibição
      color: item.color
    })) || [];

  // Dados para o gráfico de evolução histórica
  const historicalData = dashboardData?.evolucaoHistorica
    .filter(item => item.valor != null && item.valor !== 0)
    .map(item => ({
      month: item.periodo,
      value: Math.abs(item.valor) / 1000000 // Converter para milhões para exibição (usar valor absoluto)
    })) || [];

  return (
    <ProtectedRoute requiredRole="CLIENTE">
      <PageLoading delay={2000}>
        <section className="dark:bg-gray-dark relative z-10 overflow-hidden bg-white pb-16 pt-32">
        <div className="container">
        {/* Dashboard Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Status Info */}
            <div className="text-sm">
              <p className="text-gray-700 dark:text-gray-300">
                PL Total atualizado em {dashboardData?.dataAtualizacao 
                  ? new Date(dashboardData.dataAtualizacao).toLocaleDateString('pt-BR')
                  : new Date().toLocaleDateString('pt-BR')}
              </p>
              <p className={`font-medium ${
                dashboardData?.statusIntegridade === 'OK' 
                  ? 'text-green-600 dark:text-green-400' 
                  : 'text-red-600 dark:text-red-400'
              }`}>
                Status da Integridade dos Dados: {dashboardData?.statusIntegridade || 'Carregando...'}
              </p>
            </div>
            
          </div>
        </div>

        {/* Main Content */}
        <div className="-mx-4 flex flex-wrap">
          <div className="w-full px-4">
          {/* Metrics Cards */}
          {loading ? (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400">Carregando dados do dashboard...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-red-600 dark:text-red-400">{error}</p>
              <button 
                onClick={loadDashboard}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Tentar novamente
              </button>
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
            {metrics.map((metric, index) => {
              const IconComponent = metric.icon;
              return (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 p-4">
                  <div className="flex items-center mb-3">
                    <div className={`p-2 rounded-lg ${metric.color}`}>
                      <IconComponent className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">{metric.title}</h3>
                  <p className="text-xl font-bold text-gray-900 dark:text-white mb-1">{metric.value}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight">{metric.description}</p>
                </div>
              );
            })}
          </div>
          )}

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Alocação dos Recursos por Tipo */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                Alocação dos Recursos por Tipo
              </h3>
              <div className="h-64 mb-4">
                {allocationByType.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie
                        data={allocationByType}
                        cx="50%"
                        cy="50%"
                        innerRadius={allocationByType.length > 1 ? 35 : 0}
                        outerRadius={55}
                        paddingAngle={allocationByType.length > 1 ? 2 : 0}
                        dataKey="value"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                        labelLine={{ stroke: '#888', strokeWidth: 1, length: 15, length2: 10 }}
                      >
                        {allocationByType.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </RechartsPieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-gray-500 dark:text-gray-400 text-sm">Nenhum dado disponível para exibição</p>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                {allocationByType.length > 0 ? (
                  allocationByType.slice(0, 5).map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: item.color }}
                        ></div>
                        <span className="text-sm text-gray-600 dark:text-gray-300">{item.name}</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {item.value > 0.01 ? item.value.toFixed(1) : '<0.1'}%
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 dark:text-gray-400">Nenhum dado disponível</p>
                )}
              </div>
            </div>

            {/* Alocação por Custodiante */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                Alocação por Custodiante
              </h3>
              <div className="h-64 mb-4">
                {allocationByCustodian.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie
                        data={allocationByCustodian}
                        cx="50%"
                        cy="50%"
                        innerRadius={allocationByCustodian.length > 1 ? 35 : 0}
                        outerRadius={55}
                        paddingAngle={allocationByCustodian.length > 1 ? 2 : 0}
                        dataKey="value"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                        labelLine={{ stroke: '#888', strokeWidth: 1, length: 15, length2: 10 }}
                      >
                        {allocationByCustodian.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </RechartsPieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-gray-500 dark:text-gray-400 text-sm">Nenhum dado disponível para exibição</p>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                {allocationByCustodian.length > 0 ? (
                  allocationByCustodian.slice(0, 5).map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: item.color }}
                        ></div>
                        <span className="text-sm text-gray-600 dark:text-gray-300">{item.name}</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {item.value > 0.01 ? item.value.toFixed(1) : '<0.1'}%
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 dark:text-gray-400">Nenhum dado disponível</p>
                )}
              </div>
            </div>
          </div>

          {/* Evolução Histórica do PL */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6" >
              Evolução Histórica do PL
            </h3>
            <div className="h-64">
              {historicalData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={historicalData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="month" 
                        tick={{ fontSize: 12 }}
                      />
                      <YAxis 
                        tickFormatter={(value) => {
                          if (value >= 1000) return `R$${(value / 1000).toFixed(1)}B`;
                          if (value >= 1) return `R$${value.toFixed(0)}M`;
                          return `R$${(value * 1000).toFixed(0)}K`;
                        }}
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip 
                        formatter={(value: number) => [formatCurrency(value * 1000000), 'PL']}
                        labelFormatter={(label) => `Mês: ${label}`}
                        contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #ccc' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#3B82F6" 
                        fill="#3B82F6" 
                        fillOpacity={0.3}
                        strokeWidth={2}
                      />
                    </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-gray-500 dark:text-gray-400">Nenhum dado histórico disponível</p>
                </div>
              )}
            </div>
          </div>
          </div>
        </div>
      </div>
      
      {/* Background Decorations - Same as Home */}
      <div className="absolute right-0 top-0 z-[-1] opacity-30 lg:opacity-100">
        <svg
          width="450"
          height="556"
          viewBox="0 0 450 556"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="277"
            cy="63"
            r="225"
            fill="url(#paint0_linear_25:217)"
          />
          <circle
            cx="17.9997"
            cy="182"
            r="18"
            fill="url(#paint1_radial_25:217)"
          />
          <circle
            cx="76.9997"
            cy="288"
            r="34"
            fill="url(#paint2_radial_25:217)"
          />
          <circle
            cx="325.486"
            cy="302.87"
            r="180"
            transform="rotate(-37.6852 325.486 302.87)"
            fill="url(#paint3_linear_25:217)"
          />
          <circle
            opacity="0.8"
            cx="184.521"
            cy="315.521"
            r="132.862"
            transform="rotate(114.874 184.521 315.521)"
            stroke="url(#paint4_linear_25:217)"
          />
          <circle
            opacity="0.8"
            cx="356"
            cy="290"
            r="179.5"
            transform="rotate(-30 356 290)"
            stroke="url(#paint5_linear_25:217)"
          />
          <circle
            opacity="0.8"
            cx="191.659"
            cy="302.659"
            r="133.362"
            transform="rotate(133.319 191.659 302.659)"
            fill="url(#paint6_linear_25:217)"
          />
          <defs>
            <linearGradient
              id="paint0_linear_25:217"
              x1="-54.5003"
              y1="-178"
              x2="222"
              y2="288"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#4A6CF7" />
              <stop offset="1" stopColor="#4A6CF7" stopOpacity="0" />
            </linearGradient>
            <radialGradient
              id="paint1_radial_25:217"
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(17.9997 182) rotate(90) scale(18)"
            >
              <stop offset="0.145833" stopColor="#4A6CF7" stopOpacity="0" />
              <stop offset="1" stopColor="#4A6CF7" stopOpacity="0.08" />
            </radialGradient>
            <radialGradient
              id="paint2_radial_25:217"
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(76.9997 288) rotate(90) scale(34)"
            >
              <stop offset="0.145833" stopColor="#4A6CF7" stopOpacity="0" />
              <stop offset="1" stopColor="#4A6CF7" stopOpacity="0.08" />
            </radialGradient>
            <linearGradient
              id="paint3_linear_25:217"
              x1="226.775"
              y1="-66.1548"
              x2="292.157"
              y2="351.421"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#4A6CF7" />
              <stop offset="1" stopColor="#4A6CF7" stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id="paint4_linear_25:217"
              x1="184.521"
              y1="182.159"
              x2="184.521"
              y2="448.882"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#4A6CF7" />
              <stop offset="1" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id="paint5_linear_25:217"
              x1="356"
              y1="110"
              x2="356"
              y2="470"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#4A6CF7" />
              <stop offset="1" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id="paint6_linear_25:217"
              x1="118.524"
              y1="29.2497"
              x2="166.965"
              y2="338.63"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#4A6CF7" />
              <stop offset="1" stopColor="#4A6CF7" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <div className="absolute bottom-0 left-0 z-[-1] opacity-30 lg:opacity-100">
        <svg
          width="364"
          height="201"
          viewBox="0 0 364 201"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M5.88928 72.3303C33.6599 66.4798 101.397 64.9086 150.178 105.427C211.155 156.076 229.59 162.093 264.333 166.607C299.076 171.12 337.718 183.657 362.889 212.24"
            stroke="url(#paint0_linear_25:218)"
          />
          <path
            d="M-22.1107 72.3303C5.65989 66.4798 73.3965 64.9086 122.178 105.427C183.155 156.076 201.59 162.093 236.333 166.607C271.076 171.12 309.718 183.657 334.889 212.24"
            stroke="url(#paint1_linear_25:218)"
          />
          <path
            d="M-53.1107 72.3303C-25.3401 66.4798 42.3965 64.9086 91.1783 105.427C152.155 156.076 170.59 162.093 205.333 166.607C240.076 171.12 278.718 186.165 303.889 212.24"
            stroke="url(#paint2_linear_25:218)"
          />
          <path
            d="M-98.1618 65.0889C-68.1416 60.0601 4.73364 60.4882 56.0734 102.431C120.248 154.86 139.905 161.419 177.137 166.956C214.37 172.493 255.575 186.165 281.856 215.481"
            stroke="url(#paint3_linear_25:218)"
          />
          <circle
            opacity="0.8"
            cx="214.505"
            cy="60.5054"
            r="49.7205"
            transform="rotate(-13.421 214.505 60.5054)"
            stroke="url(#paint4_linear_25:218)"
          />
          <circle cx="220" cy="63" r="43" fill="url(#paint5_radial_25:218)" />
          <defs>
            <linearGradient
              id="paint0_linear_25:218"
              x1="184.389"
              y1="69.2405"
              x2="184.389"
              y2="212.24"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#4A6CF7" stopOpacity="0" />
              <stop offset="1" stopColor="#4A6CF7" />
            </linearGradient>
            <linearGradient
              id="paint1_linear_25:218"
              x1="156.389"
              y1="69.2405"
              x2="156.389"
              y2="212.24"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#4A6CF7" stopOpacity="0" />
              <stop offset="1" stopColor="#4A6CF7" />
            </linearGradient>
            <linearGradient
              id="paint2_linear_25:218"
              x1="125.389"
              y1="69.2405"
              x2="125.389"
              y2="212.24"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#4A6CF7" stopOpacity="0" />
              <stop offset="1" stopColor="#4A6CF7" />
            </linearGradient>
            <linearGradient
              id="paint3_linear_25:218"
              x1="93.8507"
              y1="67.2674"
              x2="89.9278"
              y2="210.214"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#4A6CF7" stopOpacity="0" />
              <stop offset="1" stopColor="#4A6CF7" />
            </linearGradient>
            <linearGradient
              id="paint4_linear_25:218"
              x1="214.505"
              y1="10.2849"
              x2="212.684"
              y2="99.5816"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#4A6CF7" />
              <stop offset="1" stopColor="#4A6CF7" stopOpacity="0" />
            </linearGradient>
            <radialGradient
              id="paint5_radial_25:218"
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(220 63) rotate(90) scale(43)"
            >
              <stop offset="0.145833" stopColor="white" stopOpacity="0" />
              <stop offset="1" stopColor="white" stopOpacity="0.08" />
            </radialGradient>
          </defs>
        </svg>
        </div>
      </section>
      </PageLoading>
    </ProtectedRoute>
  );
};

export default DashboardPage;