import React, { useState, useEffect } from 'react';
import { 
  Wrench, 
  Save, 
  Trash2, 
  FileText, 
  User, 
  Filter, 
  DollarSign, 
  Calendar, 
  TrendingDown, 
  Briefcase, 
  Tag, 
  Truck,
  AlertCircle,
  Search,
  Wallet
} from 'lucide-react';
import { toast } from 'react-toastify';

const Despesas = () => {
  // ==================================================================================
  // 1. GESTÃO DE ESTADOS
  // ==================================================================================

  // Lista Principal de Despesas
  const [lista, setLista] = useState(() => {
    const saved = localStorage.getItem('logsystem_despesas');
    return saved ? JSON.parse(saved) : [];
  });

  // Lista de Veículos (Para vincular manutenção)
  const [veiculos, setVeiculos] = useState([]);
  
  // Controle da Categoria Ativa (Abas)
  const [activeTab, setActiveTab] = useState('Manutenção');
  
  // Controle de Busca
  const [filtro, setFiltro] = useState('');
  
  // Estado do Formulário
  const [form, setForm] = useState({
    descricao: '',
    valor: '',
    data: new Date().toISOString().split('T')[0], // Data de hoje padrão
    veiculoRelacionado: ''
  });

  // Definição das Categorias disponíveis (Configuração)
  const categorias = [
    { id: 'Manutenção', icon: Wrench, color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200' },
    { id: 'Administrativo', icon: Briefcase, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' },
    { id: 'Motorista', icon: User, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
    { id: 'Impostos', icon: FileText, color: 'text-slate-600', bg: 'bg-slate-50', border: 'border-slate-200' }
  ];

  // ==================================================================================
  // 2. EFEITOS E PERSISTÊNCIA
  // ==================================================================================

  // Salvar despesas sempre que a lista mudar
  useEffect(() => {
    localStorage.setItem('logsystem_despesas', JSON.stringify(lista));
  }, [lista]);

  // Carregar veículos do cadastro geral
  useEffect(() => {
    const db = JSON.parse(localStorage.getItem('logsystem_cadastros') || '{}');
    if (db.veiculos) {
      setVeiculos(db.veiculos);
    }
  }, []);

  // ==================================================================================
  // 3. REGRAS DE NEGÓCIO E VALIDAÇÕES
  // ==================================================================================

  const handleChange = (e) => {
    setForm({ 
      ...form, 
      [e.target.name]: e.target.value 
    });
  };

  const salvarDespesa = () => {
    // 1. Validações Básicas
    if (!form.descricao) {
      return toast.warn("Por favor, descreva a despesa.");
    }
    if (!form.valor) {
      return toast.warn("O valor da despesa é obrigatório.");
    }
    if (!form.data) {
      return toast.warn("A data do pagamento é obrigatória.");
    }

    // 2. Validação Específica: Manutenção exige veículo
    if (activeTab === 'Manutenção' && !form.veiculoRelacionado) {
      return toast.warn("Para manutenção, selecione qual veículo recebeu o serviço.");
    }

    // 3. Criação do Objeto
    const novaDespesa = {
      ...form,
      id: Date.now(),
      tipo: activeTab,
      timestamp: new Date().toISOString()
    };

    // 4. Atualização do Estado (Adiciona no topo)
    setLista([novaDespesa, ...lista]);
    
    toast.success("Saída registrada no caixa com sucesso!");
    
    // 5. Limpeza do Formulário
    setForm({ 
      descricao: '', 
      valor: '', 
      data: new Date().toISOString().split('T')[0], 
      veiculoRelacionado: '' 
    });
  };

  const deletarItem = (id) => {
    const confirmacao = confirm("Tem certeza que deseja estornar/remover este lançamento?");
    
    if (confirmacao) {
      setLista(lista.filter(item => item.id !== id));
      toast.info("Lançamento removido.");
    }
  };

  // ==================================================================================
  // 4. CÁLCULOS E FILTROS (BI)
  // ==================================================================================

  // Cálculo de KPIs em Tempo Real
  const totalGeral = lista.reduce((acc, curr) => acc + parseFloat(curr.valor || 0), 0);
  
  const totalCategoriaAtiva = lista
    .filter(i => i.tipo === activeTab)
    .reduce((acc, curr) => acc + parseFloat(curr.valor || 0), 0);

  // Filtragem da Lista para Exibição
  const listaVisivel = lista.filter(item => 
    item.descricao.toLowerCase().includes(filtro.toLowerCase()) ||
    item.tipo.toLowerCase().includes(filtro.toLowerCase()) ||
    (item.veiculoRelacionado && item.veiculoRelacionado.toLowerCase().includes(filtro.toLowerCase()))
  );

  // Helper para pegar estilos da categoria
  const getCategoryStyle = (catName) => {
    return categorias.find(c => c.id === catName) || categorias[3];
  };

  // ==================================================================================
  // 5. RENDERIZAÇÃO
  // ==================================================================================

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      
      {/* SEÇÃO 1: CABEÇALHO E INDICADORES (KPIs) */}
      <div className="flex flex-col gap-6">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
              <Wallet className="text-red-600" size={32}/> Gestão de Despesas
            </h2>
            <p className="text-slate-500 font-medium text-lg mt-1">
              Controle de custos operacionais, manutenção e administrativo.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           {/* Card KPI: Total Geral (Vermelho) */}
           <div className="bg-gradient-to-r from-red-700 to-red-600 text-white p-8 rounded-3xl shadow-xl shadow-red-600/20 relative overflow-hidden group">
              <div className="relative z-10">
                <p className="text-red-100 font-bold text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
                  <TrendingDown size={16}/> Saídas Totais (Acumulado)
                </p>
                <h3 className="text-5xl font-black tracking-tight group-hover:scale-105 transition-transform duration-300">
                  R$ {totalGeral.toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                </h3>
              </div>
              <div className="absolute right-0 top-0 opacity-10 transform translate-x-4 -translate-y-4">
                <DollarSign size={140} />
              </div>
           </div>

           {/* Card KPI: Total da Categoria Selecionada */}
           <div className="bg-white border border-slate-200 p-8 rounded-3xl shadow-sm flex flex-col justify-center relative overflow-hidden">
              <div className="relative z-10">
                <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Tag size={14}/> Gasto em: <span className="text-slate-800 font-black border-b-2 border-slate-200">{activeTab}</span>
                </p>
                <h3 className="text-4xl font-black text-slate-800">
                  R$ {totalCategoriaAtiva.toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                </h3>
              </div>
              <div className="absolute right-6 top-1/2 -translate-y-1/2 opacity-5 text-slate-900">
                <Filter size={80} />
              </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
         
         {/* SEÇÃO 2: FORMULÁRIO DE LANÇAMENTO (Lado Esquerdo) */}
         <div className="xl:col-span-2 space-y-6">
            
            {/* Navegação de Abas (Tabs) */}
            <div className="bg-white p-2 rounded-2xl border border-slate-200 inline-flex flex-wrap shadow-sm w-full">
              {categorias.map(cat => (
                <button 
                  key={cat.id} 
                  onClick={() => setActiveTab(cat.id)}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-all duration-200 ${
                    activeTab === cat.id 
                      ? 'bg-slate-900 text-white shadow-md transform scale-105' 
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <cat.icon size={16} />
                  {cat.id}
                </button>
              ))}
            </div>

            {/* Card do Formulário */}
            <div className={`card-premium p-8 border-t-4 transition-colors duration-300 ${
              activeTab === 'Manutenção' ? 'border-t-orange-500' :
              activeTab === 'Administrativo' ? 'border-t-purple-500' :
              activeTab === 'Motorista' ? 'border-t-blue-500' :
              'border-t-slate-500'
            }`}>
               
               <div className="flex justify-between items-center mb-8">
                 <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                   <div className={`w-2 h-2 rounded-full ${
                      activeTab === 'Manutenção' ? 'bg-orange-500' :
                      activeTab === 'Administrativo' ? 'bg-purple-500' :
                      activeTab === 'Motorista' ? 'bg-blue-500' :
                      'bg-slate-500'
                   }`}></div>
                   Novo Lançamento
                 </h3>
                 <span className="text-xs font-bold bg-slate-100 text-slate-500 px-3 py-1 rounded-full border border-slate-200">
                   Categoria: {activeTab}
                 </span>
               </div>
               
               <div className="space-y-6">
                 
                 {/* Input: Descrição */}
                 <div className="space-y-2">
                   <label className="font-bold text-slate-700 text-xs uppercase tracking-wide">Descrição Detalhada</label>
                   <input 
                     name="descricao"
                     value={form.descricao} 
                     onChange={handleChange} 
                     className="input-field" 
                     placeholder={`Ex: ${activeTab === 'Manutenção' ? 'Troca de pastilhas de freio' : 'Pagamento de impostos...'}`}
                   />
                 </div>

                 {/* Input Condicional: Veículo (Só aparece em Manutenção) */}
                 {activeTab === 'Manutenção' && (
                   <div className="space-y-2 animate-fade-in">
                     <label className="font-bold text-slate-700 text-xs uppercase tracking-wide flex items-center gap-2">
                       <Truck size={14}/> Veículo Relacionado (Obrigatório)
                     </label>
                     <div className="relative group">
                        <select 
                          name="veiculoRelacionado"
                          value={form.veiculoRelacionado} 
                          onChange={handleChange} 
                          className="input-field cursor-pointer pl-4 appearance-none"
                        >
                          <option value="">Selecione um veículo...</option>
                          {veiculos.map(v => (
                            <option key={v.id} value={`${v.placa} - ${v.modelo}`}>
                              {v.placa} - {v.modelo}
                            </option>
                          ))}
                        </select>
                        <div className="absolute right-4 top-4 pointer-events-none text-slate-400">▼</div>
                     </div>
                     {veiculos.length === 0 && (
                        <p className="text-[10px] text-red-500 flex items-center gap-1 mt-1">
                          <AlertCircle size={10}/> Nenhum veículo cadastrado. Vá em Cadastros.
                        </p>
                     )}
                   </div>
                 )}

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   {/* Input: Data */}
                   <div className="space-y-2">
                     <label className="font-bold text-slate-700 text-xs uppercase tracking-wide">Data do Pagamento</label>
                     <div className="relative group">
                        <Calendar className="absolute left-4 top-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20}/>
                        <input 
                          type="date" 
                          name="data"
                          value={form.data} 
                          onChange={handleChange} 
                          className="input-field pl-12"
                        />
                     </div>
                   </div>

                   {/* Input: Valor */}
                   <div className="space-y-2">
                     <label className="font-bold text-slate-700 text-xs uppercase tracking-wide">Valor (R$)</label>
                     <div className="relative group">
                       <DollarSign className="absolute left-4 top-4 text-red-500" size={20}/>
                       <input 
                         type="number" 
                         name="valor"
                         value={form.valor} 
                         onChange={handleChange} 
                         className="input-field pl-12 text-red-600 font-bold bg-red-50/30 border-red-100 focus:ring-red-100 focus:border-red-300" 
                         placeholder="0.00"
                         min="0"
                         step="0.01"
                       />
                     </div>
                   </div>
                 </div>
               </div>

               {/* Rodapé: Botão de Salvar */}
               <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                 <button 
                   onClick={salvarDespesa} 
                   className="btn-primary bg-red-600 hover:bg-red-700 shadow-red-600/30 px-10 w-full md:w-auto"
                 >
                   <Save size={20}/> CONFIRMAR PAGAMENTO
                 </button>
               </div>
            </div>
         </div>

         {/* SEÇÃO 3: LISTA LATERAL (Histórico) */}
         <div className="space-y-4">
            
            {/* Barra de Busca */}
            <div className="relative group">
               <Search className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20}/>
               <input 
                 value={filtro} 
                 onChange={e => setFiltro(e.target.value)} 
                 placeholder="Pesquisar despesa..." 
                 className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl font-medium outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-300 transition-all shadow-sm"
               />
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden h-[600px] flex flex-col">
               <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center backdrop-blur-sm sticky top-0 z-10">
                  <span className="font-bold text-slate-500 text-xs uppercase tracking-widest flex items-center gap-2">
                    <Filter size={12}/> Histórico Geral
                  </span>
                  <span className="bg-white border border-slate-200 text-slate-400 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                    {listaVisivel.length}
                  </span>
               </div>
               
               <div className="flex-1 overflow-y-auto p-3 custom-scrollbar space-y-3">
                 
                 {/* Empty State */}
                 {listaVisivel.length === 0 && (
                   <div className="flex flex-col items-center justify-center h-48 text-slate-400 text-center px-4">
                     <div className="bg-slate-50 p-4 rounded-full mb-3">
                        <DollarSign size={24} className="opacity-20"/>
                     </div>
                     <p className="text-sm font-medium">Nenhuma despesa encontrada.</p>
                   </div>
                 )}

                 {/* Itens da Lista */}
                 {listaVisivel.map(d => {
                   const style = getCategoryStyle(d.tipo);
                   return (
                    <div 
                      key={d.id} 
                      className="p-5 border border-slate-100 rounded-2xl bg-white hover:border-red-200 hover:shadow-md transition-all group relative cursor-default"
                    >
                       <div className="flex justify-between items-start mb-3">
                         {/* Tag de Categoria */}
                         <span className={`text-[9px] font-bold px-2 py-1 rounded-md uppercase border tracking-wide flex items-center gap-1 ${style.bg} ${style.color} ${style.border}`}>
                           <style.icon size={10} />
                           {d.tipo}
                         </span>
                         <span className="text-[10px] text-slate-400 font-mono font-medium">
                           {d.data ? new Date(d.data).toLocaleDateString('pt-BR') : '-'}
                         </span>
                       </div>
                       
                       <div className="flex justify-between items-center">
                         <div>
                           <p className="font-bold text-slate-800 text-sm truncate max-w-[140px]" title={d.descricao}>
                             {d.descricao}
                           </p>
                           
                           {/* Veículo vinculado (se houver) */}
                           {d.veiculoRelacionado && (
                             <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-1 bg-slate-50 px-1.5 py-0.5 rounded w-fit">
                               <Truck size={10}/> {d.veiculoRelacionado.split(' - ')[0]}
                             </p>
                           )}
                         </div>
                         
                         <div className="text-right">
                           <p className="font-black text-red-600 text-sm whitespace-nowrap">
                             - R$ {parseFloat(d.valor).toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                           </p>
                         </div>
                       </div>

                       {/* Botão de Excluir (Hover) */}
                       <button 
                         onClick={() => deletarItem(d.id)} 
                         className="absolute top-2 right-2 p-1.5 bg-white border border-slate-100 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 hover:border-red-100 opacity-0 group-hover:opacity-100 transition-all shadow-sm z-10"
                         title="Excluir Lançamento"
                       >
                         <Trash2 size={14}/>
                       </button>
                    </div>
                   );
                 })}
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default Despesas;