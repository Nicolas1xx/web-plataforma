import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { 
  Truck, Fuel, Wrench, BarChart3, Settings, LogOut, 
  LayoutDashboard, ChevronRight, UserCircle, Bell, Search, 
  ClipboardCheck, Wallet, Users
} from 'lucide-react';

const Layout = () => {
  const { logout, user } = useAuth();
  const location = useLocation();

  const MenuItem = ({ to, icon: Icon, label }) => {
    const active = location.pathname === to;
    return (
      <Link 
        to={to} 
        className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 group relative overflow-hidden mb-1 ${
          active 
            ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50 font-semibold' 
            : 'text-slate-400 hover:bg-white/5 hover:text-white'
        }`}
      >
        <Icon size={20} className={`z-10 transition-colors ${active ? 'text-white' : 'text-slate-500 group-hover:text-blue-400'}`} />
        <span className="flex-1 text-sm z-10">{label}</span>
        {active && <ChevronRight size={16} className="text-white/70 z-10" />}
        {active && <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-500 z-0"></div>}
      </Link>
    );
  };

  return (
    <div className="flex h-screen bg-[#F1F5F9] font-sans overflow-hidden">
      
      {/* SIDEBAR */}
      <aside className="w-72 bg-slate-900 text-white flex flex-col shadow-2xl z-50 hidden md:flex border-r border-slate-800">
        <div className="p-8">
          <div className="flex items-center gap-3">
            <div className="bg-amber-400 p-2.5 rounded-xl shadow-[0_0_20px_rgba(251,191,36,0.2)]">
              <Truck size={24} className="text-slate-900" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight leading-none text-white">LOG<span className="text-amber-400">SYSTEM</span></h1>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1">{user?.role === 'manager' ? 'Corporate' : 'Mobile App'}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 overflow-y-auto custom-scrollbar space-y-6">
          
          {/* === MENU DO MOTORISTA (Operacional) === */}
          {user?.role === 'driver' && (
            <div>
              <p className="px-4 text-[10px] font-black text-slate-600 uppercase tracking-widest mb-3">Minhas Tarefas</p>
              <MenuItem to="/" icon={Truck} label="Minhas Rotas" />
              <MenuItem to="/abastecimento" icon={Fuel} label="Lançar Abastecimento" />
              <MenuItem to="/despesas" icon={Wrench} label="Reportar Despesa" />
            </div>
          )}
          
          {/* === MENU DO GESTOR (Estratégico) === */}
          {user?.role === 'manager' && (
            <>
              <div>
                <p className="px-4 text-[10px] font-black text-slate-600 uppercase tracking-widest mb-3 text-amber-500">Visão Geral</p>
                <MenuItem to="/relatorios" icon={BarChart3} label="Dashboard Financeiro" />
              </div>

              <div>
                <p className="px-4 text-[10px] font-black text-slate-600 uppercase tracking-widest mb-3 mt-6">Gestão de Frota</p>
                <MenuItem to="/" icon={ClipboardCheck} label="Auditoria de Fretes" />
                <MenuItem to="/abastecimento" icon={Fuel} label="Controle de Combustível" />
                <MenuItem to="/despesas" icon={Wallet} label="Contas a Pagar" />
              </div>

              <div>
                <p className="px-4 text-[10px] font-black text-slate-600 uppercase tracking-widest mb-3 mt-6">Administrativo</p>
                <MenuItem to="/cadastros" icon={Users} label="Cadastro de Motoristas" />
                <MenuItem to="/cadastros" icon={Settings} label="Configurações da Frota" />
              </div>
            </>
          )}
        </nav>

        {/* Perfil & Logout */}
        <div className="p-4 m-4 bg-slate-800/50 rounded-2xl border border-white/5 backdrop-blur-sm">
           <div className="flex items-center gap-3 mb-4">
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-0.5 rounded-full">
                <img src={user?.avatar} alt="Avatar" className="w-10 h-10 rounded-full bg-slate-900 object-cover" />
              </div>
              <div className="overflow-hidden">
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">{user?.role === 'manager' ? 'CEO / GESTOR' : 'MOTORISTA'}</p>
                <p className="font-bold text-sm text-white truncate">{user?.name}</p>
              </div>
           </div>
           <button onClick={logout} className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-red-500/10 text-red-400 text-xs font-bold hover:bg-red-500 hover:text-white transition-all">
             <LogOut size={14} /> Encerrar Acesso
           </button>
        </div>
      </aside>

      {/* ÁREA PRINCIPAL */}
      <main className="flex-1 flex flex-col h-screen relative bg-[#F8FAFC]">
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm z-40">
           <div className="flex items-center gap-4 text-slate-500">
             {user?.role === 'manager' ? (
                <><Search size={20} /><span className="text-sm font-medium">Pesquisar ID, placa ou motorista...</span></>
             ) : (
                <span className="text-sm font-bold text-blue-600 flex items-center gap-2"><Truck size={16}/> Portal do Motorista</span>
             )}
           </div>
           <div className="flex items-center gap-6">
             <button className="relative text-slate-400 hover:text-blue-600 transition-colors">
               <Bell size={22} />
               {user?.role === 'manager' && <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>}
             </button>
           </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-10 scroll-smooth">
           <div className="max-w-7xl mx-auto animate-fade-in">
              <Outlet />
           </div>
        </div>
      </main>
    </div>
  );
};
export default Layout;