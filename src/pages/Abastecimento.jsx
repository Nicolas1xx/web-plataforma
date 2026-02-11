import React, { useState, useEffect } from 'react';
import { 
  Fuel, Download, Save, TrendingUp, Gauge, Droplets, 
  Banknote, Calendar, AlertCircle, Trash2, History, Search,
  ArrowRight, Filter, ShieldCheck
} from 'lucide-react';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Abastecimento = () => {
  // ==================================================================================
  // 1. CONFIGURAÇÃO E ESTADOS
  // ==================================================================================
  
  const { user } = useAuth(); // Identifica quem está lançando (Auditoria)

  // Banco de Dados Local
  const [lista, setLista] = useState(() => {
    const saved = localStorage.getItem('logsystem_abastecimentos');
    return saved ? JSON.parse(saved) : [];
  });

  const [veiculos, setVeiculos] = useState([]);
  const [combustivel, setCombustivel] = useState('Diesel S10');
  const [filtro, setFiltro] = useState('');
  
  // Estado do Formulário
  const [form, setForm] = useState({
    data: new Date().toISOString().split('T')[0], // Já inicia com a data de hoje
    valor: '',
    litros: '',
    km: '',
    placa: ''
  });

  // ==================================================================================
  // 2. EFEITOS (DATA FETCHING)
  // ==================================================================================
  
  // Persistência automática
  useEffect(() => {
    localStorage.setItem('logsystem_abastecimentos', JSON.stringify(lista));
  }, [lista]);

  // Carrega veículos cadastrados
  useEffect(() => {
    const db = JSON.parse(localStorage.getItem('logsystem_cadastros') || '{}');
    if (db.veiculos) {
      setVeiculos(db.veiculos);
    }
  }, []);

  // ==================================================================================
  // 3. REGRAS DE NEGÓCIO (O CÉREBRO)
  // ==================================================================================

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Cálculo Inteligente de Média
  const calcularMedia = () => {
    if (!form.placa || !form.km || !form.litros) return 0;
    
    // Filtra histórico APENAS deste veículo específico
    const historicoVeiculo = lista.filter(item => item.placa === form.placa);
    
    // Se não tem histórico, é o primeiro abastecimento (não dá pra calcular média ainda)
    if (historicoVeiculo.length === 0) return 0;

    // Pega o último registro (assumindo ordem cronológica inversa na lista)
    const ultimoRegistro = historicoVeiculo[0]; 

    const kmAtual = parseFloat(form.km);
    const kmAnterior = parseFloat(ultimoRegistro.km);
    const litros = parseFloat(form.litros);
    
    // Validações de Segurança
    if (kmAtual <= kmAnterior) return 0; // Erro: KM não pode ser menor que o anterior
    if (litros <= 0) return 0;

    const media = (kmAtual - kmAnterior) / litros;
    return media.toFixed(2);
  };

  const salvarAbastecimento = () => {
    // 1. Validações de Robustez
    if (!form.valor || !form.litros || !form.km || !form.placa || !form.data) {
      return toast.warn("Todos os campos são obrigatórios para o controle financeiro.");
    }
    
    if (parseFloat(form.valor) <= 0 || parseFloat(form.litros) <= 0) {
      return toast.error("Valores e Litros devem ser positivos.");
    }

    const mediaCalculada = calcularMedia();
    
    // Alerta de Média Suspeita (Robustez)
    if (mediaCalculada > 0 && (mediaCalculada < 1 || mediaCalculada > 6)) {
      toast.warn(`Atenção: Média de ${mediaCalculada} Km/L parece fora do padrão.`);
    }

    // 2. Criação do Objeto Seguro
    const novoRegistro = { 
      ...form, 
      id: Date.now(), 
      tipo: combustivel, 
      media: mediaCalculada,
      responsavel: user.name, // Auditoria: Quem lançou
      timestamp: new Date().toISOString()
    };
    
    // 3. Salvar
    setLista([novoRegistro, ...lista]);
    
    // 4. Feedback
    if (mediaCalculada > 0) {
        toast.success(`Abastecimento registrado! Média: ${mediaCalculada} Km/L`);
    } else {
        toast.success("Abastecimento inicial registrado com sucesso.");
    }

    // 5. Reset Inteligente (Mantém placa para facilitar lançamentos em lote)
    setForm(prev => ({ ...prev, valor: '', litros: '', km: '' }));
  };

  const deletarItem = (id) => {
    // Apenas Gestores podem deletar (Regra de Negócio)
    if (user.role !== 'manager') {
      return toast.error("Apenas gestores podem remover registros financeiros.");
    }

    if(confirm("ATENÇÃO: Remover este registro pode afetar o cálculo de média futura. Continuar?")) {
      setLista(lista.filter(item => item.id !== id));
      toast.info("Registro removido da auditoria.");
    }
  };

  const exportarCSV = () => {
    if (lista.length === 0) return toast.info("Sem dados para exportar.");
    
    const header = "Data,Responsavel,Veiculo,Combustivel,KM,Litros,Valor,Media\n";
    const rows = lista.map(i => 
      `${i.data},${i.responsavel},${i.placa},${i.tipo},${i.km},${i.litros},${i.valor},${i.media}`
    ).join("\n");
    
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `controle_combustivel_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    toast.success("Relatório gerado!");
  };

  // KPI em Tempo Real (Baseado no filtro ou total)
  const totalGasto = lista.reduce((acc, item) => acc + parseFloat(item.valor), 0);
  const totalLitros = lista.reduce((acc, item) => acc + parseFloat(item.litros), 0);

  // Lista Filtrada para exibição
  const listaVisivel = lista.filter(item => 
    item.placa.toLowerCase().includes(filtro.toLowerCase()) ||
    item.responsavel.toLowerCase().includes(filtro.toLowerCase())
  );

  // ==================================================================================
  // 4. RENDERIZAÇÃO
  // ==================================================================================

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      
      {/* HEADER E KPIS */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
            <Fuel className="text-blue-600" size={32} /> Gestão de Combustível
          </h2>
          <p className="text-slate-500 font-medium text-lg mt-1">
            Controle de custos e eficiência energética da frota.
          </p>
        </div>
        
        {/* Botão de Exportar (Só Gestor vê) */}
        {user.role === 'manager' && (
          <button 
            onClick={exportarCSV} 
            className="bg-slate-900 text-white font-bold px-6 py-3 rounded-xl hover:bg-blue-700 shadow-lg shadow-slate-900/20 transition-all flex items-center gap-2"
          >
            <Download size={18}/> Relatório de Auditoria
          </button>
        )}
      </div>

      {/* CARDS DE INDICADORES (KPIs) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
           <div className="p-4 bg-green-50 rounded-2xl text-green-600"><Banknote size={28}/></div>
           <div>
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Custo Total</p>
             <h3 className="text-2xl font-black text-slate-800">R$ {totalGasto.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</h3>
           </div>
        </div>
        
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
           <div className="p-4 bg-blue-50 rounded-2xl text-blue-600"><Droplets size={28}/></div>
           <div>
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Volume Total</p>
             <h3 className="text-2xl font-black text-slate-800">{totalLitros.toLocaleString('pt-BR', {maximumFractionDigits: 0})} Litros</h3>
           </div>
        </div>

        <div className="bg-gradient-to-br from-slate-800 to-slate-900 text-white p-6 rounded-3xl shadow-lg flex items-center gap-4 relative overflow-hidden">
           <div className="relative z-10">
             <p className="text-xs font-bold text-blue-300 uppercase tracking-widest flex items-center gap-2">
               <TrendingUp size={14}/> Última Média
             </p>
             <h3 className="text-3xl font-black mt-1">
               {lista.length > 0 ? lista[0].media : '0.0'} <span className="text-base font-medium text-slate-400">Km/L</span>
             </h3>
           </div>
           {/* Gráfico decorativo de fundo */}
           <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-4 translate-y-4">
              <Gauge size={100}/>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* === FORMULÁRIO ROBUSTO === */}
        <div className="xl:col-span-2 space-y-6">
          <div className="card-premium p-8 border-t-4 border-t-blue-600">
             
             {/* Header do Form */}
             <div className="flex justify-between items-center mb-8">
               <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-blue-600"></div> Novo Lançamento
               </h3>
               <div className="text-xs font-bold bg-slate-100 px-3 py-1 rounded-full text-slate-500 border border-slate-200 flex items-center gap-1">
                 <ShieldCheck size={12}/> Resp: {user.name.split(' ')[0]}
               </div>
             </div>

             {/* Seletor de Combustível Visual */}
             <div className="mb-8">
               <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 block">Tipo de Combustível</label>
               <div className="flex flex-wrap gap-2">
                 {['Diesel S10', 'Diesel S500', 'Arla 32', 'Gasolina', 'Etanol'].map(type => (
                   <button 
                     key={type} 
                     onClick={() => setCombustivel(type)} 
                     className={`px-5 py-3 rounded-xl font-bold text-sm transition-all border-2 ${
                       combustivel === type 
                       ? 'bg-blue-50 text-blue-700 border-blue-600 shadow-sm' 
                       : 'bg-white text-slate-400 border-slate-100 hover:border-slate-300'
                     }`}
                   >
                     {type}
                   </button>
                 ))}
               </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               
               {/* Veículo */}
               <div className="md:col-span-2 space-y-2">
                 <label className="text-xs font-bold text-slate-500 uppercase">Veículo da Frota</label>
                 <select name="placa" value={form.placa} onChange={handleChange} className="input-field cursor-pointer font-bold text-slate-700">
                   <option value="">Selecione a Placa...</option>
                   {veiculos.map(v => (
                     <option key={v.id} value={v.placa}>{v.placa} - {v.modelo} ({v.tipo})</option>
                   ))}
                 </select>
                 {veiculos.length === 0 && (
                   <div className="flex items-center gap-2 text-[11px] text-amber-600 bg-amber-50 p-2 rounded-lg mt-1 font-bold">
                     <AlertCircle size={14}/> Nenhum veículo encontrado. Cadastre primeiro.
                   </div>
                 )}
               </div>

               {/* Data */}
               <div className="space-y-2">
                 <label className="text-xs font-bold text-slate-500 uppercase">Data</label>
                 <input type="date" name="data" value={form.data} onChange={handleChange} className="input-field" />
               </div>
               
               {/* KM */}
               <div className="space-y-2">
                 <label className="text-xs font-bold text-slate-500 uppercase">KM Painel (Odômetro)</label>
                 <div className="relative group">
                   <Gauge className="absolute left-4 top-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20}/>
                   <input type="number" name="km" value={form.km} onChange={handleChange} placeholder="Ex: 154000" className="input-field pl-12" min="0"/>
                 </div>
               </div>

               {/* Litros */}
               <div className="space-y-2">
                 <label className="text-xs font-bold text-slate-500 uppercase">Litros Abastecidos</label>
                 <div className="relative group">
                   <Droplets className="absolute left-4 top-4 text-blue-400" size={20}/>
                   <input type="number" name="litros" value={form.litros} onChange={handleChange} placeholder="0.00" className="input-field pl-12" min="0" step="0.1"/>
                 </div>
               </div>

               {/* Valor */}
               <div className="space-y-2">
                 <label className="text-xs font-bold text-slate-500 uppercase">Valor Total (R$)</label>
                 <div className="relative group">
                   <Banknote className="absolute left-4 top-4 text-green-600" size={20}/>
                   <input 
                     type="number" name="valor" value={form.valor} onChange={handleChange} placeholder="0.00" 
                     className="input-field pl-12 bg-green-50/50 border-green-200 text-green-800 font-bold focus:ring-green-100 focus:border-green-300" 
                     min="0" step="0.01"
                   />
                 </div>
               </div>
             </div>

             <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                <button onClick={salvarAbastecimento} className="btn-primary w-full md:w-auto px-10 bg-slate-900 hover:bg-blue-600 shadow-xl">
                  <Save size={20}/> CONFIRMAR REGISTRO
                </button>
             </div>
          </div>
        </div>

        {/* === LISTA LATERAL (AUDITORIA) === */}
        <div className="space-y-4">
           
           {/* Barra de Busca */}
           <div className="relative group">
              <Search className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20}/>
              <input 
                value={filtro} 
                onChange={e=>setFiltro(e.target.value)} 
                placeholder="Buscar placa ou responsável..." 
                className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl font-medium outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-300 transition-all shadow-sm"
              />
           </div>

           <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden h-[600px] flex flex-col">
              <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <h4 className="font-bold text-slate-500 text-xs uppercase tracking-widest flex items-center gap-2">
                  <History size={14}/> Últimos Registros
                </h4>
                <span className="bg-white border border-slate-200 text-slate-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {listaVisivel.length}
                </span>
              </div>
              
              <div className="flex-1 overflow-y-auto p-3 custom-scrollbar space-y-2">
                 {listaVisivel.length === 0 && (
                   <div className="flex flex-col items-center justify-center h-40 text-slate-400 text-center">
                     <p className="text-sm font-medium">Nenhum registro encontrado.</p>
                   </div>
                 )}

                 {listaVisivel.map(item => (
                   <div key={item.id} className="p-4 border border-slate-100 rounded-2xl bg-white hover:border-blue-300 transition-all group relative">
                      {/* Linha 1: Tipo e Data */}
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded uppercase border border-slate-200">
                          {item.tipo}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {item.data ? new Date(item.data).toLocaleDateString('pt-BR') : '-'}
                        </span>
                      </div>
                      
                      {/* Linha 2: Veículo e Detalhes */}
                      <div className="flex justify-between items-end">
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{item.placa}</p>
                          <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                             <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span> {item.litros}L
                             <span className="text-slate-300">|</span>
                             {parseFloat(item.media) > 0 ? (
                               <span className="text-blue-600 font-bold">{item.media} km/l</span>
                             ) : (
                               <span className="text-slate-400">1º abastecimento</span>
                             )}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-green-700 text-sm">R$ {parseFloat(item.valor).toFixed(2)}</p>
                          <p className="text-[10px] text-slate-400 mt-1">Por: {item.responsavel}</p>
                        </div>
                      </div>

                      {/* Botão Deletar (Só Gestor vê no Hover) */}
                      {user.role === 'manager' && (
                        <button 
                          onClick={() => deletarItem(item.id)} 
                          className="absolute top-2 right-2 p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                          title="Remover Registro"
                        >
                          <Trash2 size={14}/>
                        </button>
                      )}
                   </div>
                 ))}
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default Abastecimento;