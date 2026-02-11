import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Calendar, 
  Download, 
  Activity, 
  ArrowUpRight, 
  ArrowDownRight, 
  Wallet, 
  Truck, 
  Droplets,
  AlertOctagon,
  Printer
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  PieChart as RechartsPie, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';
import { toast } from 'react-toastify';

const Relatorios = () => {
  // ==================================================================================
  // 1. ESTADOS E DADOS
  // ==================================================================================
  
  const [loading, setLoading] = useState(true);
  
  // Objeto de KPIs (Key Performance Indicators)
  const [kpis, setKpis] = useState({
    receitaBruta: 0,
    custoOperacional: 0,  // Custos diretos da rota (Ajudante, etc)
    custoCombustivel: 0,  // Vindo do módulo Abastecimento
    custoManutencao: 0,   // Vindo do módulo Despesas
    custosTotais: 0,
    lucroLiquido: 0,
    margemLucro: 0,
    totalViagens: 0,
    ticketMedio: 0
  });

  // Dados formatados para os Gráficos
  const [graficoFluxo, setGraficoFluxo] = useState([]);
  const [graficoCustos, setGraficoCustos] = useState([]);
  const [topMotoristas, setTopMotoristas] = useState([]);

  // ==================================================================================
  // 2. PROCESSAMENTO DE INTELIGÊNCIA (BI CORE)
  // ==================================================================================

  useEffect(() => {
    // Simula tempo de processamento para cálculos pesados
    const timer = setTimeout(() => {
      processarInteligenciaDeNegocios();
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const processarInteligenciaDeNegocios = () => {
    try {
      // 1. EXTRAÇÃO DE DADOS (Data Mining do LocalStorage)
      const rotas = JSON.parse(localStorage.getItem('logsystem_rotas') || '[]');
      const abastecimentos = JSON.parse(localStorage.getItem('logsystem_abastecimentos') || '[]');
      const despesas = JSON.parse(localStorage.getItem('logsystem_despesas') || '[]');

      // 2. CÁLCULOS FINANCEIROS MACRO
      
      // Receita Total (Soma de Fretes + Reembolso Pedágio)
      const receita = rotas.reduce((acc, r) => {
        return acc + (parseFloat(r.valorFrete) || 0) + (parseFloat(r.valorPedagio) || 0);
      }, 0);
      
      // Custo 1: Operacional Direto (Ajudantes/Chapas/Despesas de Viagem)
      const custoOps = rotas.reduce((acc, r) => {
        return acc + (parseFloat(r.valorAjudante) || 0);
      }, 0);
      
      // Custo 2: Combustível (Soma total dos abastecimentos)
      const custoFuel = abastecimentos.reduce((acc, a) => {
        return acc + (parseFloat(a.valor) || 0);
      }, 0);
      
      // Custo 3: Manutenção e Administrativo (Soma das despesas gerais)
      const custoMaint = despesas.reduce((acc, d) => {
        return acc + (parseFloat(d.valor) || 0);
      }, 0);

      // Consolidação de Resultados
      const custosTotais = custoOps + custoFuel + custoMaint;
      const lucro = receita - custosTotais;
      
      // Cálculo de Margem e Ticket Médio
      const margem = receita > 0 ? ((lucro / receita) * 100).toFixed(1) : 0;
      const tktMedio = rotas.length > 0 ? (receita / rotas.length) : 0;

      setKpis({
        receitaBruta: receita,
        custoOperacional: custoOps,
        custoCombustivel: custoFuel,
        custoManutencao: custoMaint,
        custosTotais: custosTotais,
        lucroLiquido: lucro,
        margemLucro: margem,
        totalViagens: rotas.length,
        ticketMedio: tktMedio
      });

      // 3. PREPARAÇÃO PARA GRÁFICO DE PIZZA (Distribuição de Custos)
      // Só adiciona ao gráfico se o valor for maior que 0 para não quebrar a visualização
      const custosArray = [
        { name: 'Combustível', value: custoFuel, color: '#F59E0B' }, // Amber-500
        { name: 'Manutenção', value: custoMaint, color: '#EF4444' },   // Red-500
        { name: 'Operacional', value: custoOps, color: '#3B82F6' },    // Blue-500
      ].filter(item => item.value > 0);
      
      setGraficoCustos(custosArray);

      // 4. PREPARAÇÃO PARA GRÁFICO DE ÁREA (Fluxo Temporal)
      // Agrupa as rotas por data (Dia/Mês) para montar a linha do tempo
      const fluxoMap = rotas.reduce((acc, r) => {
        if (!r.data) return acc;
        
        const dataObj = new Date(r.data);
        // Chave de agrupamento: DD/MM
        const key = `${dataObj.getDate().toString().padStart(2, '0')}/${(dataObj.getMonth() + 1).toString().padStart(2, '0')}`;
        
        if (!acc[key]) {
          acc[key] = { 
            name: key, 
            receita: 0, 
            lucro: 0, 
            timestamp: dataObj.getTime() 
          };
        }
        
        // Acumula valores do dia
        const receitaDia = (parseFloat(r.valorFrete) || 0) + (parseFloat(r.valorPedagio) || 0);
        const custoDia = (parseFloat(r.valorAjudante) || 0);
        
        acc[key].receita += receitaDia;
        // Nota: Lucro diário aqui é estimado (Receita - Custo Direto da Rota), 
        // pois combustível e manutenção nem sempre são diários.
        acc[key].lucro += (receitaDia - custoDia);
        
        return acc;
      }, {});

      // Converte Mapa em Array e Ordena Cronologicamente
      const fluxoArray = Object.values(fluxoMap)
        .sort((a, b) => a.timestamp - b.timestamp)
        .slice(-14); // Pega apenas os últimos 14 dias com movimento para não poluir
      
      setGraficoFluxo(fluxoArray);

      // 5. PREPARAÇÃO DO RANKING (Top Drivers)
      const rankingMap = rotas.reduce((acc, r) => {
        if (!r.motorista) return acc;
        if (!acc[r.motorista]) acc[r.motorista] = 0;
        
        // Soma o Faturamento Bruto gerado pelo motorista
        acc[r.motorista] += (parseFloat(r.valorFrete) || 0);
        return acc;
      }, {});

      const rankingArray = Object.entries(rankingMap)
        .map(([nome, valor]) => ({ nome, valor }))
        .sort((a, b) => b.valor - a.valor) // Maior para menor
        .slice(0, 5); // Top 5
      
      setTopMotoristas(rankingArray);
      
      // Finaliza carregamento
      setLoading(false);

    } catch (error) {
      console.error("Erro Fatal no BI:", error);
      toast.error("Falha ao consolidar dados financeiros.");
      setLoading(false);
    }
  };

  // ==================================================================================
  // 3. COMPONENTES VISUAIS (SUB-COMPONENTS)
  // ==================================================================================

  // Card de Indicador (KPI)
  const KpiCard = ({ title, value, subtext, icon: Icon, trend, type = 'neutral' }) => {
    // Configuração de Cores Dinâmicas
    const colors = {
      primary: { bg: 'bg-blue-500', text: 'text-blue-900', iconBg: 'bg-blue-50', iconColor: 'text-blue-600' },
      success: { bg: 'bg-emerald-500', text: 'text-emerald-900', iconBg: 'bg-emerald-50', iconColor: 'text-emerald-600' },
      danger: { bg: 'bg-red-500', text: 'text-red-900', iconBg: 'bg-red-50', iconColor: 'text-red-600' },
      warning: { bg: 'bg-amber-500', text: 'text-slate-800', iconBg: 'bg-amber-50', iconColor: 'text-amber-600' }
    };

    const currentTheme = colors[type] || colors.primary;

    return (
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-lg transition-all duration-300">
        {/* Efeito de Fundo Hover */}
        <div className={`absolute top-0 right-0 p-10 opacity-0 group-hover:opacity-10 rounded-bl-[4rem] transition-all duration-500 ${currentTheme.bg}`}></div>
        
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-2xl ${currentTheme.iconBg} ${currentTheme.iconColor}`}>
              <Icon size={24}/>
            </div>
            {trend && (
               <span className={`text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1 border ${
                 parseFloat(trend) >= 0 
                   ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                   : 'bg-red-50 text-red-700 border-red-100'
               }`}>
                 {parseFloat(trend) >= 0 ? <ArrowUpRight size={12}/> : <ArrowDownRight size={12}/>} 
                 {Math.abs(trend)}%
               </span>
            )}
          </div>
          
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{title}</p>
          
          <h3 className={`text-3xl font-black mt-1 tracking-tight ${currentTheme.text}`}>
            {typeof value === 'number' 
              ? `R$ ${value.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}` 
              : value
            }
          </h3>
          
          {subtext && <p className="text-xs text-slate-400 mt-2 font-medium border-t border-slate-50 pt-2 inline-block w-full">{subtext}</p>}
        </div>
      </div>
    );
  };

  // ==================================================================================
  // 4. RENDERIZAÇÃO DA PÁGINA (MAIN RETURN)
  // ==================================================================================

  // Estado de Carregamento (Loading Skeleton)
  if (loading) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center space-y-6">
        <div className="relative">
           <div className="w-20 h-20 border-4 border-slate-100 rounded-full"></div>
           <div className="w-20 h-20 border-4 border-blue-600 rounded-full border-t-transparent animate-spin absolute top-0 left-0"></div>
        </div>
        <div className="text-center">
          <h3 className="text-slate-800 font-black text-xl">Processando Dados</h3>
          <p className="text-slate-400 text-sm">Consolidando informações de todas as filiais...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in pb-12 print:p-0">
      
      {/* SEÇÃO 1: CABEÇALHO */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 print:hidden">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
            <Activity className="text-blue-600" size={32}/> Dashboard Executivo
          </h2>
          <p className="text-slate-500 text-lg mt-1 font-medium">
            Análise em tempo real da saúde financeira da transportadora.
          </p>
        </div>
        
        <div className="flex gap-3">
           <button 
             onClick={() => window.location.reload()}
             className="bg-white border border-slate-200 text-slate-600 px-5 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-50 shadow-sm transition-all"
           >
             <Calendar size={18}/> Atualizar Dados
           </button>
           <button 
             onClick={() => window.print()} 
             className="bg-slate-900 text-white px-5 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-blue-800 shadow-lg shadow-slate-900/20 transition-all active:scale-95"
           >
             <Printer size={18}/> Imprimir Relatório
           </button>
        </div>
      </div>

      {/* SEÇÃO 2: GRID DE INDICADORES (KPIs) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <KpiCard 
          title="Receita Bruta" 
          value={kpis.receitaBruta} 
          icon={TrendingUp} 
          type="primary"
          subtext={`${kpis.totalViagens} viagens computadas`}
        />
        <KpiCard 
          title="Custos Totais" 
          value={kpis.custosTotais} 
          icon={Wallet} 
          type="danger"
          subtext="Soma de todas as despesas"
        />
        <KpiCard 
          title="Lucro Líquido" 
          value={kpis.lucroLiquido} 
          icon={DollarSign} 
          type={kpis.lucroLiquido >= 0 ? 'success' : 'danger'}
          trend={kpis.margemLucro}
          subtext="Resultado final em caixa"
        />
        <KpiCard 
          title="Custo Combustível" 
          value={kpis.custoCombustivel} 
          icon={Droplets} 
          type="warning"
          subtext="Maior ofensor operacional"
        />
      </div>

      {/* SEÇÃO 3: GRÁFICOS ANALÍTICOS */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* GRÁFICO PRINCIPAL: FLUXO DE CAIXA */}
        <div className="xl:col-span-2 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col h-[500px]">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                <BarChart3 className="text-blue-500" size={20}/> Performance Financeira
              </h3>
              <p className="text-slate-400 text-xs mt-1">Comparativo diário: Receita vs Estimativa de Lucro</p>
            </div>
            
            {/* Legenda do Gráfico */}
            <div className="flex gap-4 text-xs font-bold bg-slate-50 px-3 py-2 rounded-lg">
               <div className="flex items-center gap-2">
                 <span className="w-3 h-3 rounded-full bg-blue-500 shadow-sm"></span> Receita
               </div>
               <div className="flex items-center gap-2">
                 <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm"></span> Lucro
               </div>
            </div>
          </div>
          
          <div className="flex-1 w-full min-h-0">
             {graficoFluxo.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={graficoFluxo} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                   <defs>
                     <linearGradient id="colorReceita" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.15}/>
                       <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                     </linearGradient>
                     <linearGradient id="colorLucro" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="5%" stopColor="#10B981" stopOpacity={0.15}/>
                       <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                     </linearGradient>
                   </defs>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9"/>
                   <XAxis 
                     dataKey="name" 
                     axisLine={false} 
                     tickLine={false} 
                     tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 600}} 
                     dy={10}
                   />
                   <YAxis 
                     axisLine={false} 
                     tickLine={false} 
                     tick={{fill: '#94a3b8', fontSize: 11}} 
                     tickFormatter={(val) => `k${(val/1000).toFixed(0)}`}
                   />
                   <RechartsTooltip 
                     contentStyle={{
                       borderRadius: '16px', 
                       border: 'none', 
                       boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                       padding: '12px'
                     }}
                     formatter={(value) => [`R$ ${value.toLocaleString('pt-BR')}`, '']}
                     labelStyle={{color: '#64748b', marginBottom: '5px', fontWeight: 'bold'}}
                   />
                   <Area 
                     type="monotone" 
                     dataKey="receita" 
                     stroke="#3B82F6" 
                     strokeWidth={3} 
                     fillOpacity={1} 
                     fill="url(#colorReceita)" 
                     activeDot={{r: 6, strokeWidth: 0}}
                   />
                   <Area 
                     type="monotone" 
                     dataKey="lucro" 
                     stroke="#10B981" 
                     strokeWidth={3} 
                     fillOpacity={1} 
                     fill="url(#colorLucro)" 
                     activeDot={{r: 6, strokeWidth: 0}}
                   />
                 </AreaChart>
               </ResponsiveContainer>
             ) : (
               <div className="h-full flex flex-col items-center justify-center text-slate-300 border-2 border-dashed border-slate-100 rounded-2xl">
                 <div className="bg-slate-50 p-4 rounded-full mb-3">
                    <Activity size={32} className="opacity-30"/>
                 </div>
                 <p className="font-bold">Dados insuficientes para gerar gráfico.</p>
                 <p className="text-xs">Lance rotas e despesas para visualizar a evolução.</p>
               </div>
             )}
          </div>
        </div>

        {/* COLUNA LATERAL: DISTRIBUIÇÃO E RANKING */}
        <div className="flex flex-col gap-8">
           
           {/* GRÁFICO DE DONUT (Distribuição de Custos) */}
           <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm h-[350px] flex flex-col">
              <h3 className="font-bold text-slate-800 text-sm mb-2 flex items-center gap-2 border-b border-slate-50 pb-3">
                <PieChart size={18} className="text-amber-500"/> Composição de Custos
              </h3>
              <div className="flex-1 relative">
                {graficoCustos.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPie>
                      <Pie
                        data={graficoCustos}
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={85}
                        paddingAngle={4}
                        dataKey="value"
                        stroke="none"
                      >
                        {graficoCustos.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip 
                        formatter={(value) => `R$ ${value.toLocaleString()}`}
                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} 
                      />
                      <Legend 
                        verticalAlign="bottom" 
                        height={36} 
                        iconSize={8} 
                        iconType="circle"
                        wrapperStyle={{fontSize: '11px', fontWeight: '600', color: '#64748b'}}
                      />
                    </RechartsPie>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-300 text-xs italic">
                    Sem lançamentos de despesa
                  </div>
                )}
                
                {/* Texto Central do Donut (KPI Destaque) */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8">
                   <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">MARGEM</span>
                   <span className={`text-3xl font-black ${kpis.margemLucro > 0 ? 'text-emerald-500' : 'text-slate-300'}`}>
                     {kpis.margemLucro}%
                   </span>
                </div>
              </div>
           </div>

           {/* LISTA DE RANKING (Top Drivers) */}
           <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex-1 flex flex-col">
              <div className="flex justify-between items-center mb-4 border-b border-slate-50 pb-3">
                 <h3 className="font-bold text-slate-800 text-sm uppercase tracking-widest flex items-center gap-2">
                   <Truck size={14} className="text-slate-400"/> Top Faturamento
                 </h3>
                 <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded">MÊS ATUAL</span>
              </div>
              
              <div className="space-y-4 overflow-y-auto custom-scrollbar pr-2 flex-1">
                 {topMotoristas.length === 0 && (
                   <div className="text-center py-6">
                     <AlertOctagon size={24} className="mx-auto text-slate-200 mb-2"/>
                     <p className="text-xs text-slate-400">Sem dados suficientes.</p>
                   </div>
                 )}
                 
                 {topMotoristas.map((m, index) => (
                   <div key={index} className="flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                         {/* Medalha / Posição */}
                         <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black shadow-sm transition-transform group-hover:scale-110 ${
                           index === 0 ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                           index === 1 ? 'bg-slate-200 text-slate-600 border border-slate-300' :
                           index === 2 ? 'bg-orange-100 text-orange-700 border border-orange-200' :
                           'bg-slate-50 text-slate-400 border border-slate-100'
                         }`}>
                           {index + 1}º
                         </div>
                         
                         {/* Info Motorista */}
                         <div>
                            <span className="text-sm font-bold text-slate-700 block">{m.nome}</span>
                            {/* Barra de Progresso Relativa */}
                            <div className="w-24 h-1.5 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                               <div 
                                 className="h-full bg-blue-500 rounded-full transition-all duration-1000" 
                                 style={{width: `${(m.valor / (topMotoristas[0].valor || 1)) * 100}%`}}
                               ></div>
                            </div>
                         </div>
                      </div>
                      
                      {/* Valor Formatado */}
                      <span className="text-xs font-bold text-slate-600 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100 group-hover:border-blue-200 group-hover:text-blue-700 transition-colors">
                        R$ {(m.valor / 1000).toFixed(1)}k
                      </span>
                   </div>
                 ))}
              </div>
           </div>

        </div>
      </div>
    </div>
  );
};

export default Relatorios;