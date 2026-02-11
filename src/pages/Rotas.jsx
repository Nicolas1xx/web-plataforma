import React, { useState, useEffect } from 'react';
import { 
  Save, Navigation, Trash2, Edit2, TrendingUp, AlertCircle, 
  Calendar, Truck, User, ArrowRight, DollarSign, Search, MapPin, 
  Lock, CheckCircle2, XCircle, Filter, Download, Plus, 
  FileSpreadsheet, ShieldCheck, Clock, MoreHorizontal 
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';

const Rotas = () => {
  // ==================================================================================
  // 1. CONFIGURAÇÃO, ESTADO E CONTEXTO
  // ==================================================================================
  
  const { user } = useAuth(); // Identifica o usuário e seu cargo (Role)

  // Carrega lista de rotas (Persistence Layer)
  const [listaRotas, setListaRotas] = useState(() => {
    try {
      const saved = localStorage.getItem('logsystem_rotas');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Erro ao carregar dados", e);
      return [];
    }
  });

  // Cadastros Auxiliares (Foreign Keys simuladas)
  const [cadastros, setCadastros] = useState({ motoristas: [], veiculos: [], empresas: [] });
  
  // UI States
  const [showManagerForm, setShowManagerForm] = useState(false); // Modal do Gestor
  const [filtro, setFiltro] = useState(''); // Busca global
  const [statusFiltro, setStatusFiltro] = useState('Todos'); // Filtro por Status
  const [editando, setEditando] = useState(false); // Modo de edição

  // Estado do Formulário Unificado
  const [form, setForm] = useState({
    id: '', 
    cliente: '', 
    data: new Date().toISOString().split('T')[0], // Hoje
    motorista: user.role === 'driver' ? user.name : '', 
    veiculo: '', 
    status: 'Pendente', 
    valorFrete: '', 
    valorPedagio: '', 
    valorAjudante: '',
    observacoes: ''
  });

  // ==================================================================================
  // 2. EFEITOS E PERSISTÊNCIA
  // ==================================================================================

  useEffect(() => {
    // Carrega dados auxiliares
    const db = JSON.parse(localStorage.getItem('logsystem_cadastros') || '{ "motoristas": [], "veiculos": [], "empresas": [] }');
    setCadastros(db);
  }, []);
  
  useEffect(() => {
    // Salva automaticamente (Auto-Save)
    localStorage.setItem('logsystem_rotas', JSON.stringify(listaRotas));
  }, [listaRotas]);

  // ==================================================================================
  // 3. REGRAS DE NEGÓCIO E SEGURANÇA
  // ==================================================================================

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Motor de Cálculo Financeiro
  const calcularLiquido = () => {
    const frete = parseFloat(form.valorFrete) || 0;
    const pedagio = parseFloat(form.valorPedagio) || 0;
    const custo = parseFloat(form.valorAjudante) || 0;
    return (frete + pedagio - custo).toFixed(2);
  };
  
  const salvarRota = () => {
    // 1. Validação de Integridade
    if (!form.cliente) return toast.warn("Selecione o Cliente/Destino.");
    if (!form.data) return toast.warn("Informe a Data da Viagem.");
    if (!form.valorFrete) return toast.warn("O valor do Frete é obrigatório.");

    // 2. Segurança: Força o nome do motorista se for usuário comum
    const motoristaSeguro = user.role === 'driver' ? user.name : form.motorista;
    if (!motoristaSeguro) return toast.warn("Motorista não identificado.");

    // 3. Montagem do Payload
    const payload = { 
      ...form, 
      motorista: motoristaSeguro,
      liquido: calcularLiquido(),
      updatedAt: new Date().toISOString()
    };

    if (editando) {
      setListaRotas(listaRotas.map(r => r.id === form.id ? payload : r));
      toast.success('Registro atualizado com sucesso!');
    } else {
      const novaRota = { ...payload, id: Date.now(), createdAt: new Date().toISOString() };
      setListaRotas([novaRota, ...listaRotas]);
      toast.success('Nova rota registrada no sistema!');
    }
    
    resetForm();
  };

  const resetForm = () => {
    setEditando(false);
    setShowManagerForm(false);
    setForm({ 
      id: '', cliente: '', data: new Date().toISOString().split('T')[0], 
      motorista: user.role === 'driver' ? user.name : '', 
      veiculo: '', status: 'Pendente', 
      valorFrete: '', valorPedagio: '', valorAjudante: '', observacoes: '' 
    });
  };

  const aprovarRota = (id) => {
    setListaRotas(listaRotas.map(r => r.id === id ? { ...r, status: 'Concluída' } : r));
    toast.success('Viagem aprovada e finalizada!');
  };

  const deletar = (id) => { 
    // Regra: Motorista não pode deletar rota concluída
    const rota = listaRotas.find(r => r.id === id);
    if (user.role === 'driver' && rota.status === 'Concluída') {
      return toast.error("Você não pode excluir uma viagem já finalizada.");
    }

    if(confirm("Tem certeza? Esta ação removerá o registro financeiro.")) {
      setListaRotas(listaRotas.filter(r => r.id !== id));
      toast.info("Registro removido.");
    }
  };

  const exportarExcel = () => {
    if (user.role !== 'manager') return;
    const header = "ID,Data,Status,Cliente,Motorista,Veiculo,Frete,Pedagio,Despesas,Liquido\n";
    const rows = listaExibicao.map(r => 
      `${r.id},${r.data},${r.status},${r.cliente},${r.motorista},${r.veiculo},${r.valorFrete},${r.valorPedagio},${r.valorAjudante},${r.liquido}`
    ).join("\n");
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio_rotas_${new Date().toLocaleDateString().replace(/\//g,'-')}.csv`;
    a.click();
    toast.success("Download iniciado!");
  };

  // ==================================================================================
  // 4. LÓGICA DE FILTRAGEM AVANÇADA
  // ==================================================================================

  // 1. Filtro de Permissão (RBAC)
  const listaPermitida = user.role === 'manager' 
    ? listaRotas 
    : listaRotas.filter(r => r.motorista === user.name);

  // 2. Filtro de Busca e Status
  const listaExibicao = listaPermitida.filter(r => {
    const matchTexto = 
      r.cliente.toLowerCase().includes(filtro.toLowerCase()) || 
      (r.motorista && r.motorista.toLowerCase().includes(filtro.toLowerCase())) ||
      (r.veiculo && r.veiculo.toLowerCase().includes(filtro.toLowerCase()));
    
    const matchStatus = statusFiltro === 'Todos' ? true : r.status === statusFiltro;

    return matchTexto && matchStatus;
  });

  // KPIs Calculados em Tempo Real
  const totalLiquido = listaExibicao.reduce((acc, r) => acc + parseFloat(r.liquido || 0), 0);
  const totalViagens = listaExibicao.length;

  // ==================================================================================
  // 5. COMPONENTE INTERNO: FORMULÁRIO (Reutilizável)
  // ==================================================================================

  const FormularioOperacional = () => (
    <div className="card-premium p-8 border-t-4 border-t-slate-900 animate-fade-in shadow-2xl relative bg-white">
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100">
        <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
           <Navigation size={18} className="text-blue-600"/> 
           {editando ? 'Editar Lançamento' : 'Nova Viagem / Frete'}
        </h3>
        
        {user.role === 'manager' && (
          <button onClick={resetForm} className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors flex items-center gap-1">
            <XCircle size={14}/> FECHAR
          </button>
        )}
      </div>
      
      {/* Grid de Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
         {/* Cliente */}
         <div className="col-span-2 space-y-2">
           <label className="text-xs font-bold text-slate-500 uppercase">Cliente / Destino</label>
           <div className="relative group">
              <MapPin className="absolute left-4 top-4 text-slate-400" size={20}/>
              <select name="cliente" value={form.cliente} onChange={handleChange} className="input-field pl-12 cursor-pointer font-bold text-slate-700">
                <option value="">Selecione o Cliente...</option>
                {cadastros.empresas.map(e => <option key={e.id} value={e.nome}>{e.nome}</option>)}
              </select>
           </div>
         </div>

         {/* Data e Status */}
         <div className="space-y-2">
           <label className="text-xs font-bold text-slate-500 uppercase">Data da Viagem</label>
           <input type="date" name="data" value={form.data} onChange={handleChange} className="input-field font-medium"/>
         </div>

         <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase">Status Atual</label>
            <select name="status" value={form.status} onChange={handleChange} className="input-field">
               <option value="Pendente">🟡 Pendente</option>
               <option value="Em Rota">🔵 Em Rota</option>
               <option value="Concluída">🟢 Concluída</option>
               <option value="Cancelada">🔴 Cancelada</option>
            </select>
         </div>

         {/* Motorista (Segurança) */}
         <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
              Motorista {user.role === 'driver' && <Lock size={12} className="text-amber-500"/>}
            </label>
            {user.role === 'manager' ? (
              <select name="motorista" value={form.motorista} onChange={handleChange} className="input-field">
                <option value="">Selecione...</option>
                {cadastros.motoristas.map(m => <option key={m.id} value={m.nome}>{m.nome}</option>)}
              </select>
            ) : (
              <input value={user.name} readOnly className="input-field bg-slate-100 text-slate-500 cursor-not-allowed font-bold border-slate-200"/>
            )}
         </div>

         {/* Veículo */}
         <div className="space-y-2">
           <label className="text-xs font-bold text-slate-500 uppercase">Veículo</label>
           <select name="veiculo" value={form.veiculo} onChange={handleChange} className="input-field">
             <option value="">Selecione...</option>
             {cadastros.veiculos.map(v => <option key={v.id} value={`${v.modelo} (${v.placa})`}>{v.modelo} - {v.placa}</option>)}
           </select>
         </div>
      </div>

      {/* Grid Financeiro (Estilizado) */}
      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 relative">
         <div className="absolute -top-3 left-6 bg-slate-800 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest shadow-lg">
           Financeiro da Carga
         </div>
         
         <div className="space-y-2 mt-2">
           <label className="text-[10px] font-black text-green-600 uppercase flex items-center gap-1"><DollarSign size={12}/> Frete Bruto (+)</label>
           <input type="number" name="valorFrete" value={form.valorFrete} onChange={handleChange} className="input-field font-bold text-green-700 border-green-200 focus:ring-green-100 placeholder:text-green-700/30 text-lg" placeholder="0.00"/>
         </div>
         <div className="space-y-2 mt-2">
           <label className="text-[10px] font-black text-blue-600 uppercase flex items-center gap-1"><DollarSign size={12}/> Pedágio (+)</label>
           <input type="number" name="valorPedagio" value={form.valorPedagio} onChange={handleChange} className="input-field font-bold text-blue-700 border-blue-200 focus:ring-blue-100 placeholder:text-blue-700/30 text-lg" placeholder="0.00"/>
         </div>
         <div className="space-y-2 mt-2">
           <label className="text-[10px] font-black text-red-600 uppercase flex items-center gap-1"><DollarSign size={12}/> Custos Extras (-)</label>
           <input type="number" name="valorAjudante" value={form.valorAjudante} onChange={handleChange} className="input-field font-bold text-red-700 border-red-200 focus:ring-red-100 placeholder:text-red-700/30 text-lg" placeholder="0.00"/>
         </div>
      </div>
      
      {/* Footer do Form */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-4 border-t border-slate-100">
         <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Resultado Previsto</span>
            <span className={`text-3xl font-black ${parseFloat(calcularLiquido()) < 0 ? 'text-red-500' : 'text-slate-800'}`}>
              R$ {calcularLiquido()}
            </span>
         </div>
         <button onClick={salvarRota} className="btn-primary px-10 bg-slate-900 hover:bg-blue-600 shadow-xl w-full md:w-auto">
           {editando ? 'Salvar Alterações' : 'Confirmar Lançamento'} <ArrowRight size={20}/>
         </button>
      </div>
    </div>
  );

  // ==================================================================================
  // 6. RENDERIZAÇÃO PRINCIPAL (CONDICIONAL)
  // ==================================================================================

  // --- MODO GESTOR (TABELA) ---
  if (user.role === 'manager') {
    return (
      <div className="space-y-8 animate-fade-in pb-12">
        {/* Header Gestor */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-4">
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
              <ShieldCheck size={32} className="text-purple-600"/> Gestão de Transportes
            </h2>
            <p className="text-slate-500 text-lg mt-1 font-medium">Controle executivo de viagens e faturamento.</p>
          </div>
          
          <div className="flex gap-3">
             <button onClick={() => setShowManagerForm(!showManagerForm)} className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-600 transition-colors shadow-lg">
               {showManagerForm ? <XCircle size={18}/> : <Plus size={18}/>} {showManagerForm ? 'Fechar Painel' : 'Novo Lançamento'}
             </button>
             <button onClick={exportarExcel} className="bg-white border border-slate-200 text-green-700 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-green-50 transition-colors shadow-sm">
               <FileSpreadsheet size={18}/> Excel
             </button>
          </div>
        </div>

        {/* Formulário Condicional */}
        {showManagerForm && <div className="mb-8"><FormularioOperacional /></div>}

        {/* Tabela de Dados (Data Grid) */}
        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden flex flex-col">
           {/* Toolbar da Tabela */}
           <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col md:flex-row items-center gap-4">
              <div className="relative flex-1 w-full">
                 <Search className="absolute left-4 top-3.5 text-slate-400" size={20}/>
                 <input value={filtro} onChange={e=>setFiltro(e.target.value)} placeholder="Pesquisar..." className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-purple-100 font-medium text-slate-700"/>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto">
                 {['Todos', 'Pendente', 'Em Rota', 'Concluída'].map(st => (
                   <button 
                     key={st} 
                     onClick={()=>setStatusFiltro(st)}
                     className={`px-4 py-2 rounded-lg text-xs font-bold uppercase whitespace-nowrap transition-all ${
                       statusFiltro === st ? 'bg-slate-800 text-white shadow-md' : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-100'
                     }`}
                   >
                     {st}
                   </button>
                 ))}
              </div>
           </div>

           <div className="overflow-x-auto">
             <table className="w-full text-left border-collapse">
               <thead className="bg-white text-slate-500 font-bold text-xs uppercase tracking-widest border-b border-slate-200 sticky top-0 z-10">
                 <tr>
                   <th className="p-6">Status</th>
                   <th className="p-6">Data / ID</th>
                   <th className="p-6">Cliente</th>
                   <th className="p-6">Motorista</th>
                   <th className="p-6">Veículo</th>
                   <th className="p-6 text-right">Resultado</th>
                   <th className="p-6 text-center">Ações</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-50 text-sm">
                 {listaExibicao.map(r => (
                   <tr key={r.id} className="hover:bg-purple-50/30 transition-colors group">
                     <td className="p-6">
                        <span className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase border tracking-wide inline-flex items-center gap-1 ${
                          r.status === 'Concluída' ? 'bg-green-100 text-green-700 border-green-200' : 
                          r.status === 'Pendente' ? 'bg-amber-100 text-amber-700 border-amber-200' : 
                          r.status === 'Em Rota' ? 'bg-blue-100 text-blue-700 border-blue-200' : 
                          'bg-red-100 text-red-600 border-red-200'
                        }`}>
                          {r.status === 'Concluída' && <CheckCircle2 size={10}/>} {r.status}
                        </span>
                     </td>
                     <td className="p-6">
                       <div className="font-bold text-slate-700">{new Date(r.data).toLocaleDateString('pt-BR')}</div>
                       <div className="text-[10px] text-slate-400 font-mono">#{r.id.toString().slice(-6)}</div>
                     </td>
                     <td className="p-6 font-bold text-slate-800">{r.cliente}</td>
                     <td className="p-6 text-slate-600 flex items-center gap-2">
                       <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">
                         {r.motorista.charAt(0)}
                       </div>
                       {r.motorista}
                     </td>
                     <td className="p-6 text-slate-500 text-xs font-mono">{r.veiculo}</td>
                     <td className="p-6 text-right font-black text-slate-800 text-base">
                       R$ {parseFloat(r.liquido).toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                     </td>
                     <td className="p-6">
                        <div className="flex justify-center gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                          {r.status !== 'Concluída' && (
                            <button onClick={()=>aprovarRota(r.id)} title="Aprovar" className="p-2 bg-green-50 text-green-600 rounded-xl hover:bg-green-100 border border-green-100 transition-colors"><CheckCircle2 size={16}/></button>
                          )}
                          <button onClick={()=>{setForm(r); setEditando(true); setShowManagerForm(true)}} title="Editar" className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 border border-blue-100 transition-colors"><Edit2 size={16}/></button>
                          <button onClick={()=>deletar(r.id)} title="Excluir" className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 border border-red-100 transition-colors"><Trash2 size={16}/></button>
                        </div>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
           
           {/* Footer da Tabela */}
           <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-6 text-sm">
              <span className="text-slate-500">Viagens: <strong>{totalViagens}</strong></span>
              <span className="text-slate-500">Total Líquido: <strong className="text-emerald-600">R$ {totalLiquido.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</strong></span>
           </div>
        </div>
      </div>
    );
  }

  // --- MODO MOTORISTA (CARDS + FORM) ---
  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header Motorista */}
      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
            Minhas Viagens
            <span className="text-xs bg-amber-100 text-amber-700 px-3 py-1 rounded-full border border-amber-200 uppercase font-bold tracking-wide">Portal</span>
          </h2>
          <p className="text-slate-500 mt-1 font-medium">Gerencie suas rotas e prestação de contas.</p>
        </div>
        <div className="bg-blue-50 px-6 py-3 rounded-2xl text-blue-700 font-bold text-sm flex items-center gap-2 border border-blue-100">
          <Truck size={18}/> {listaExibicao.length} Viagens
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Lado Esquerdo: Formulário */}
        <div className="xl:col-span-2">
           <FormularioOperacional />
        </div>
        
        {/* Lado Direito: Lista de Cards */}
        <div className="space-y-4">
           {/* Busca Simples */}
           <div className="relative group">
              <Search className="absolute left-4 top-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20}/>
              <input value={filtro} onChange={e=>setFiltro(e.target.value)} placeholder="Pesquisar histórico..." className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl font-medium outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-300 transition-all shadow-sm"/>
           </div>

           <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden h-[700px] flex flex-col">
              <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                 <span className="font-bold text-slate-500 text-xs uppercase tracking-widest flex items-center gap-2"><Clock size={14}/> Últimos Envios</span>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-3">
                 {listaExibicao.length === 0 && (
                   <div className="flex flex-col items-center justify-center h-40 text-slate-400 text-center px-6">
                      <Navigation size={32} className="opacity-20 mb-2"/>
                      <p className="text-sm font-medium">Nenhuma viagem encontrada.</p>
                   </div>
                 )}

                 {listaExibicao.map(r => (
                   <div key={r.id} className="p-5 border border-slate-100 rounded-2xl bg-white hover:border-blue-300 transition-all shadow-sm group relative">
                      <div className="flex justify-between mb-2">
                        <span className="font-black text-slate-800 text-sm truncate max-w-[150px]">{r.cliente}</span>
                        <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase tracking-wide border ${
                          r.status === 'Concluída' ? 'bg-green-50 text-green-600 border-green-100' : 
                          'bg-amber-50 text-amber-600 border-amber-100'
                        }`}>
                          {r.status}
                        </span>
                      </div>
                      <div className="flex justify-between items-end text-xs text-slate-400">
                        <div className="space-y-1">
                          <span className="flex items-center gap-1.5 font-medium"><Calendar size={12}/> {new Date(r.data).toLocaleDateString('pt-BR')}</span>
                          <span className="flex items-center gap-1.5"><Truck size={12}/> {r.veiculo}</span>
                        </div>
                        <span className="font-black text-slate-800 text-base">R$ {parseFloat(r.liquido).toLocaleString('pt-BR')}</span>
                      </div>
                      
                      {/* Botão de Excluir (Motorista só exclui se não estiver concluída) */}
                      {r.status !== 'Concluída' && (
                        <button 
                          onClick={() => deletar(r.id)} 
                          className="absolute top-2 right-2 p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                          title="Excluir (Apenas se pendente)"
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

export default Rotas;