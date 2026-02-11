import React, { useState, useEffect } from 'react';
import { 
  User, 
  Truck, 
  Building2, 
  Save, 
  Trash2, 
  Search, 
  ShieldCheck, 
  AlertCircle, 
  Filter, 
  Plus, 
  Users, 
  Briefcase, 
  LayoutGrid,
  CheckCircle2
} from 'lucide-react';
import { toast } from 'react-toastify';

const Cadastros = () => {
  // ==================================================================================
  // 1. GESTÃO DE ESTADOS (DATA & UI)
  // ==================================================================================
  
  // Controle da aba ativa (Navegação lateral)
  const [activeTab, setActiveTab] = useState('motorista');
  
  // Controle da barra de busca
  const [busca, setBusca] = useState('');
  
  // Banco de Dados Local (Carrega do Storage ou inicia vazio)
  const [db, setDb] = useState(() => {
    const savedData = localStorage.getItem('logsystem_cadastros');
    return savedData ? JSON.parse(savedData) : { 
      motoristas: [], 
      veiculos: [], 
      empresas: [] 
    };
  });

  // --- ESTADOS DOS FORMULÁRIOS INDIVIDUAIS ---
  
  const [formMotorista, setFormMotorista] = useState({ 
    nome: '', 
    cpf: '', 
    cel: '', 
    cnh: '' 
  });

  const [formVeiculo, setFormVeiculo] = useState({ 
    placa: '', 
    modelo: '', 
    tipo: 'Carreta LS', 
    ano: '' 
  });

  const [formEmpresa, setFormEmpresa] = useState({ 
    nome: '', 
    cnpj: '', 
    contato: '' 
  });

  // ==================================================================================
  // 2. EFEITOS E PERSISTÊNCIA
  // ==================================================================================
  
  // Salva automaticamente qualquer alteração no 'db' para o navegador
  useEffect(() => {
    localStorage.setItem('logsystem_cadastros', JSON.stringify(db));
  }, [db]);

  // ==================================================================================
  // 3. HANDLERS DE FORMULÁRIO (INPUTS)
  // ==================================================================================

  // Atualiza dados do Motorista
  const handleMotoristaChange = (e) => {
    const { value, name } = e.target; // Destructuring para clareza
    setFormMotorista(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  // Atualiza dados do Veículo
  const handleVeiculoChange = (e) => {
    const { value, name } = e.target;
    // Se for placa, força maiúsculas
    const finalValue = name === 'placa' ? value.toUpperCase() : value;
    
    setFormVeiculo(prevState => ({
      ...prevState,
      [name]: finalValue
    }));
  };

  // Atualiza dados da Empresa
  const handleEmpresaChange = (e) => {
    const { value, name } = e.target;
    setFormEmpresa(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  // ==================================================================================
  // 4. LÓGICA DE SALVAMENTO (SAVE HANDLERS)
  // ==================================================================================

  const salvarMotorista = () => {
    // 1. Validação
    if (!formMotorista.nome) {
      return toast.warn("O campo Nome é obrigatório.");
    }
    if (!formMotorista.cel) {
      return toast.warn("O campo Celular é obrigatório para contato.");
    }
    
    // 2. Verificação de Duplicidade
    const jaExiste = db.motoristas.some(m => m.nome.toLowerCase() === formMotorista.nome.toLowerCase());
    if (jaExiste) {
      return toast.error("Erro: Já existe um motorista cadastrado com este nome.");
    }

    // 3. Criação do Objeto
    const novoRegistro = { 
      ...formMotorista, 
      id: Date.now(), 
      dataCadastro: new Date().toISOString() 
    };

    // 4. Atualização do Banco
    setDb(prevDb => ({ 
      ...prevDb, 
      motoristas: [novoRegistro, ...prevDb.motoristas] 
    }));
    
    // 5. Limpeza e Feedback
    setFormMotorista({ nome: '', cpf: '', cel: '', cnh: '' });
    toast.success("Motorista cadastrado com sucesso!");
  };

  const salvarVeiculo = () => {
    // 1. Validação
    if (!formVeiculo.placa) {
      return toast.warn("A Placa do veículo é obrigatória.");
    }
    if (!formVeiculo.modelo) {
      return toast.warn("O Modelo do veículo é obrigatório.");
    }
    
    // 2. Validação de Placa
    const placaLimpa = formVeiculo.placa.toUpperCase().replace('-', '');
    if (placaLimpa.length < 7) {
      return toast.warn("A placa parece incompleta. Verifique.");
    }

    // 3. Verificação de Duplicidade
    const jaExiste = db.veiculos.some(v => v.placa === formVeiculo.placa);
    if (jaExiste) {
      return toast.error("Erro: Esta placa já consta na frota.");
    }

    // 4. Criação do Objeto
    const novoRegistro = { 
      ...formVeiculo, 
      placa: formVeiculo.placa, // Já está em uppercase pelo handleChange
      id: Date.now(), 
      status: 'Ativo' 
    };

    // 5. Atualização do Banco
    setDb(prevDb => ({ 
      ...prevDb, 
      veiculos: [novoRegistro, ...prevDb.veiculos] 
    }));
    
    // 6. Limpeza e Feedback
    setFormVeiculo({ placa: '', modelo: '', tipo: 'Carreta LS', ano: '' });
    toast.success("Veículo adicionado à frota!");
  };

  const salvarEmpresa = () => {
    // 1. Validação
    if (!formEmpresa.nome) {
      return toast.warn("A Razão Social da empresa é obrigatória.");
    }

    // 2. Criação do Objeto
    const novoRegistro = { 
      ...formEmpresa, 
      id: Date.now() 
    };

    // 3. Atualização do Banco
    setDb(prevDb => ({ 
      ...prevDb, 
      empresas: [novoRegistro, ...prevDb.empresas] 
    }));
    
    // 4. Limpeza e Feedback
    setFormEmpresa({ nome: '', cnpj: '', contato: '' });
    toast.success("Parceiro comercial registrado!");
  };

  // Função Genérica de Exclusão
  const deletarItem = (tipoColecao, idItem) => {
    const confirmacao = confirm("ATENÇÃO: A exclusão é permanente e pode afetar relatórios antigos. Deseja continuar?");
    
    if (confirmacao) {
      setDb(prevDb => ({
        ...prevDb,
        [tipoColecao]: prevDb[tipoColecao].filter(item => item.id !== idItem)
      }));
      toast.info("Registro removido do banco de dados.");
    }
  };

  // ==================================================================================
  // 5. LÓGICA DE FILTRAGEM E EXIBIÇÃO
  // ==================================================================================

  // Retorna a lista correta baseada na aba selecionada
  const getListaAtiva = () => {
    if (activeTab === 'motorista') return db.motoristas;
    if (activeTab === 'veiculo') return db.veiculos;
    return db.empresas;
  };

  // Retorna o nome da chave no objeto DB para a função de deletar
  const getNomeColecao = () => {
    if (activeTab === 'motorista') return 'motoristas';
    if (activeTab === 'veiculo') return 'veiculos';
    return 'empresas';
  };

  // Aplica o filtro de busca na lista ativa
  const listaFiltrada = getListaAtiva().filter(item => {
    // Converte todos os valores do objeto para string e busca o termo
    return Object.values(item).some(val => 
      String(val).toLowerCase().includes(busca.toLowerCase())
    );
  });

  // Handler para troca de abas (limpa a busca ao trocar)
  const handleTabChange = (novaAba) => {
    setActiveTab(novaAba);
    setBusca('');
  };

  // ==================================================================================
  // 6. COMPONENTES VISUAIS (SUB-COMPONENTES)
  // ==================================================================================

  // Card de Estatística (Topo)
  const StatCard = ({ label, value, icon: Icon, color, bg }) => (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 transition-transform hover:-translate-y-1 duration-300">
      <div className={`p-4 rounded-xl ${bg} ${color}`}>
        <Icon size={24}/>
      </div>
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
        <p className="text-3xl font-black text-slate-800">{value}</p>
      </div>
    </div>
  );

  // Botão do Menu Lateral
  const MenuButton = ({ id, label, icon: Icon }) => {
    const isActive = activeTab === id;
    
    return (
      <button 
        onClick={() => handleTabChange(id)}
        className={`w-full flex items-center gap-4 px-6 py-4 rounded-xl font-bold transition-all duration-300 mb-2 text-left group relative overflow-hidden ${
          isActive 
            ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' 
            : 'bg-white text-slate-500 hover:bg-slate-50 border border-transparent hover:border-slate-200'
        }`}
      >
        <Icon 
          size={20} 
          className={`transition-colors ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} 
        />
        <span className="relative z-10 text-sm">
          {label}
        </span>
        
        {/* Indicador lateral ativo */}
        {isActive && (
          <div className="absolute right-0 top-0 bottom-0 w-1 bg-blue-500"></div>
        )}
      </button>
    );
  };

  // ==================================================================================
  // 7. RENDERIZAÇÃO DA PÁGINA (MAIN RETURN)
  // ==================================================================================

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      
      {/* SEÇÃO 1: HEADER E INDICADORES (KPIs) */}
      <div className="flex flex-col gap-8">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
            <LayoutGrid className="text-blue-600" size={32}/> Central de Cadastros
          </h2>
          <p className="text-slate-500 text-lg mt-1 font-medium">
            Gerencie os ativos, pessoas e parceiros comerciais da sua operação logística.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard 
            label="Motoristas Ativos" 
            value={db.motoristas.length} 
            icon={Users} 
            color="text-blue-600" 
            bg="bg-blue-50" 
          />
          <StatCard 
            label="Frota Registrada" 
            value={db.veiculos.length} 
            icon={Truck} 
            color="text-amber-600" 
            bg="bg-amber-50" 
          />
          <StatCard 
            label="Parceiros / Clientes" 
            value={db.empresas.length} 
            icon={Briefcase} 
            color="text-purple-600" 
            bg="bg-purple-50" 
          />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        
        {/* SEÇÃO 2: MENU LATERAL DE NAVEGAÇÃO */}
        <div className="w-full lg:w-80 flex-shrink-0 space-y-6 sticky top-6">
          
          <div className="bg-slate-50 p-2 rounded-3xl border border-slate-200 shadow-inner">
            <p className="px-4 py-3 text-xs font-black text-slate-400 uppercase tracking-widest">
              Categorias
            </p>
            <MenuButton id="motorista" label="Gestão de Motoristas" icon={User} />
            <MenuButton id="veiculo" label="Frota de Veículos" icon={Truck} />
            <MenuButton id="empresa" label="Empresas Parceiras" icon={Building2} />
          </div>

          <div className="bg-blue-600 text-white p-6 rounded-3xl shadow-xl shadow-blue-600/20 relative overflow-hidden">
             <div className="relative z-10">
               <div className="flex items-center gap-2 mb-3 font-bold text-lg">
                 <ShieldCheck size={20}/> Base Unificada
               </div>
               <p className="text-xs text-blue-100 leading-relaxed font-medium opacity-90">
                 Todos os dados cadastrados aqui são sincronizados instantaneamente com as telas de Lançamento de Rotas e Controle de Despesas.
               </p>
             </div>
             {/* Elemento Decorativo */}
             <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl"></div>
          </div>
        </div>

        {/* SEÇÃO 3: ÁREA PRINCIPAL (Formulário + Lista) */}
        <div className="flex-1 w-full space-y-8">
          
          {/* CARD DE CADASTRO (Formulário Dinâmico) */}
          <div className={`card-premium p-8 border-t-4 shadow-lg transition-colors duration-300 ${
            activeTab === 'motorista' ? 'border-t-blue-600' : 
            activeTab === 'veiculo' ? 'border-t-amber-500' : 
            'border-t-purple-600'
          }`}>
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Plus size={16} className="text-slate-800"/> 
              Novo Registro: <span className="text-slate-800 underline decoration-2 decoration-slate-200 select-none">{activeTab.toUpperCase()}</span>
            </h3>
            
            {/* --- Formulário: MOTORISTA --- */}
            {activeTab === 'motorista' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                 <div className="col-span-2 space-y-2">
                   <label className="text-xs font-bold text-slate-500 uppercase">Nome Completo</label>
                   <input 
                     name="nome" 
                     value={formMotorista.nome} 
                     onChange={handleMotoristaChange} 
                     className="input-field" 
                     placeholder="Ex: João da Silva"
                   />
                 </div>
                 <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-500 uppercase">CPF</label>
                   <input 
                     name="cpf" 
                     value={formMotorista.cpf} 
                     onChange={handleMotoristaChange} 
                     className="input-field" 
                     placeholder="000.000.000-00"
                   />
                 </div>
                 <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-500 uppercase">Celular / WhatsApp</label>
                   <input 
                     name="cel" 
                     value={formMotorista.cel} 
                     onChange={handleMotoristaChange} 
                     className="input-field" 
                     placeholder="(00) 00000-0000"
                   />
                 </div>
                 <div className="col-span-2 mt-4">
                   <button 
                     onClick={salvarMotorista} 
                     className="btn-primary w-full bg-blue-600 hover:bg-blue-700 shadow-blue-600/20"
                   >
                     <Save size={18}/> Salvar Motorista
                   </button>
                 </div>
              </div>
            )}

            {/* --- Formulário: VEÍCULO --- */}
            {activeTab === 'veiculo' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                 <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-500 uppercase">Placa</label>
                   <input 
                     name="placa" 
                     value={formVeiculo.placa} 
                     onChange={handleVeiculoChange} 
                     className="input-field uppercase font-black tracking-wider" 
                     placeholder="ABC-1234" 
                     maxLength={8}
                   />
                 </div>
                 <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-500 uppercase">Tipo de Veículo</label>
                   <select 
                     name="tipo" 
                     value={formVeiculo.tipo} 
                     onChange={handleVeiculoChange} 
                     className="input-field cursor-pointer"
                   >
                     <option>Carreta LS</option>
                     <option>Cavalo Mecânico</option>
                     <option>Truck</option>
                     <option>Bitruck</option>
                     <option>VUC / 3/4</option>
                     <option>Utilitário</option>
                   </select>
                 </div>
                 <div className="col-span-2 space-y-2">
                   <label className="text-xs font-bold text-slate-500 uppercase">Modelo / Marca</label>
                   <input 
                     name="modelo" 
                     value={formVeiculo.modelo} 
                     onChange={handleVeiculoChange} 
                     className="input-field" 
                     placeholder="Ex: Scania R450 Highline"
                   />
                 </div>
                 <div className="col-span-2 mt-4">
                   <button 
                     onClick={salvarVeiculo} 
                     className="btn-primary w-full bg-amber-500 hover:bg-amber-600 shadow-amber-500/20 text-white border-0"
                   >
                     <Save size={18}/> Salvar Veículo
                   </button>
                 </div>
              </div>
            )}

            {/* --- Formulário: EMPRESA --- */}
            {activeTab === 'empresa' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                 <div className="col-span-2 space-y-2">
                   <label className="text-xs font-bold text-slate-500 uppercase">Razão Social / Nome Fantasia</label>
                   <input 
                     name="nome" 
                     value={formEmpresa.nome} 
                     onChange={handleEmpresaChange} 
                     className="input-field" 
                     placeholder="Nome da Empresa"
                   />
                 </div>
                 <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-500 uppercase">CNPJ</label>
                   <input 
                     name="cnpj" 
                     value={formEmpresa.cnpj} 
                     onChange={handleEmpresaChange} 
                     className="input-field" 
                     placeholder="00.000.000/0001-00"
                   />
                 </div>
                 <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-500 uppercase">Contato / Responsável</label>
                   <input 
                     name="contato" 
                     value={formEmpresa.contato} 
                     onChange={handleEmpresaChange} 
                     className="input-field" 
                     placeholder="Nome ou Telefone"
                   />
                 </div>
                 <div className="col-span-2 mt-4">
                   <button 
                     onClick={salvarEmpresa} 
                     className="btn-primary w-full bg-purple-600 hover:bg-purple-700 shadow-purple-600/20"
                   >
                     <Save size={18}/> Salvar Empresa
                   </button>
                 </div>
              </div>
            )}
          </div>

          {/* LISTA DE REGISTROS CADASTRADOS */}
          <div className="space-y-6">
            
            {/* Barra de Busca da Lista */}
            <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm focus-within:ring-4 focus-within:ring-blue-50 transition-all">
               <Search className="text-slate-400" size={20}/>
               <input 
                 value={busca}
                 onChange={(e) => setBusca(e.target.value)}
                 placeholder={`Pesquisar ${activeTab}s cadastrados...`}
                 className="flex-1 outline-none text-slate-700 font-medium bg-transparent placeholder:text-slate-400"
               />
               {busca && (
                 <button 
                   onClick={() => setBusca('')} 
                   className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors"
                 >
                   LIMPAR
                 </button>
               )}
            </div>

            {/* Grid de Cards dos Itens */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Empty State (Se não encontrar nada) */}
              {listaFiltrada.length === 0 && (
                <div className="col-span-2 py-16 text-center border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50 flex flex-col items-center justify-center text-slate-400">
                   <div className="bg-white p-4 rounded-full shadow-sm mb-3">
                     <AlertCircle size={24} className="text-slate-300"/>
                   </div>
                   <p className="font-bold text-slate-500">Nenhum registro encontrado.</p>
                   <p className="text-sm mt-1">Utilize o formulário acima para adicionar um novo.</p>
                </div>
              )}

              {/* Mapeamento dos Itens */}
              {listaFiltrada.map(item => (
                <div 
                  key={item.id} 
                  className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-blue-100 transition-all group relative overflow-hidden"
                >
                   {/* Faixa lateral colorida indicativa */}
                   <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                     activeTab === 'motorista' ? 'bg-blue-500' : 
                     activeTab === 'veiculo' ? 'bg-amber-500' : 
                     'bg-purple-500'
                   }`}></div>

                   <div className="flex justify-between items-start mb-4 pl-2">
                      <div>
                        {/* Tag de Tipo (Se houver) */}
                        {item.tipo && (
                          <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded uppercase mb-2 inline-block tracking-wider">
                            {item.tipo}
                          </span>
                        )}
                        
                        {/* Nome ou Placa (Título Principal) */}
                        <h4 className="font-black text-slate-800 text-lg leading-tight truncate max-w-[200px]" title={item.nome || item.placa}>
                          {item.nome || item.placa}
                        </h4>
                        
                        {/* Subtítulo dinâmico */}
                        <p className="text-sm text-slate-500 font-medium mt-1">
                          {activeTab === 'veiculo' ? item.modelo : (item.contato || 'Sem contato extra')}
                        </p>
                      </div>
                      
                      {/* Botão de Excluir */}
                      <button 
                        onClick={() => deletarItem(getNomeColecao(), item.id)} 
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"
                        title="Excluir Registro Permanentemente"
                      >
                        <Trash2 size={16}/>
                      </button>
                   </div>
                   
                   {/* Detalhes do Footer do Card */}
                   <div className="pl-2 pt-4 border-t border-slate-50 flex flex-col gap-1.5">
                      {item.cpf && (
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span> 
                          <span className="font-mono">{item.cpf}</span>
                        </div>
                      )}
                      {item.cel && (
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-400"></span> 
                          {item.cel}
                        </div>
                      )}
                      {item.cnpj && (
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span> 
                          <span className="font-mono">{item.cnpj}</span>
                        </div>
                      )}
                      
                      {/* Indicador de Status (Visual) */}
                      <div className="flex justify-end mt-2">
                         <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                           <CheckCircle2 size={10}/> Ativo
                         </div>
                      </div>
                   </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Cadastros;