import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Truck, Fuel, Wrench, 
  Building2, Users, BarChart3, LogOut, Navigation 
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  // Se não estiver logado, não mostra menu
  if (!user) return null;

  // Itens de Menu baseados no Cargo (Role)
  const menuItems = [
    { 
      path: '/', 
      label: 'Painel Inicial', 
      icon: LayoutDashboard, 
      roles: ['manager', 'driver'] 
    },
    { 
      path: '/rotas', 
      label: user.role === 'manager' ? 'Gestão de Viagens' : 'Minhas Viagens', 
      icon: Navigation, 
      roles: ['manager', 'driver'] 
    },
    { 
      path: '/abastecimento', 
      label: 'Abastecimento', 
      icon: Fuel, 
      roles: ['manager', 'driver'] 
    },
    { 
      path: '/manutencao', 
      label: 'Manutenção', 
      icon: Wrench, 
      roles: ['manager', 'driver'] 
    },
    { 
      path: '/administrativo', 
      label: 'Administrativo', 
      icon: Building2, 
      roles: ['manager'] // Só Gestor
    },
    { 
      path: '/cadastros', 
      label: 'Cadastros Gerais', 
      icon: Users, 
      roles: ['manager'] // Só Gestor
    },
    { 
      path: '/relatorios', 
      label: 'Relatórios BI', 
      icon: BarChart3, 
      roles: ['manager'] // Só Gestor
    }
  ];

  // Filtra itens permitidos para o usuário atual
  const allowedItems = menuItems.filter(item => item.roles.includes(user.role));

  return (
    <aside className="w-64 bg-white border-r border-slate-200 h-screen fixed left-0 top-0 flex flex-col z-40 shadow-sm hidden md:flex">
      
      {/* Logo Area */}
      <div className="p-8 border-b border-slate-100 flex items-center gap-3">
        <div className="bg-amber-500 p-2 rounded-lg text-slate-900">
          <Truck size={24} strokeWidth={2.5}/>
        </div>
        <div>
          <h1 className="font-black text-xl text-slate-900 tracking-tight leading-none">LOG<span className="text-amber-500">SYSTEM</span></h1>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Enterprise</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
        <p className="px-4 text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Menu Principal</p>
        
        {allowedItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold text-sm transition-all ${
                isActive 
                  ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <item.icon size={20} className={isActive ? 'text-amber-400' : 'text-slate-400'} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-slate-100 bg-slate-50">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center font-black text-slate-500 border-2 border-white shadow-sm">
            {user.name.charAt(0)}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
            <p className="text-xs text-slate-500 capitalize">{user.role === 'manager' ? 'Gestor de Frota' : 'Motorista'}</p>
          </div>
        </div>
        <button 
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 bg-white border border-slate-200 text-red-500 font-bold py-2.5 rounded-xl hover:bg-red-50 hover:border-red-100 transition-all text-sm"
        >
          <LogOut size={16}/> Sair do Sistema
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;