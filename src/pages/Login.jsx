import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Truck, Lock, Mail, ArrowRight, Eye, EyeOff, 
  ShieldCheck, AlertTriangle, AlertOctagon, Map, BarChart 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const Login = () => {
  // --- ESTADOS DE DADOS & UI ---
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  
  // --- ESTADOS DE SEGURANÇA ---
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  // Bloqueio temporário por segurança
  useEffect(() => {
    if (failedAttempts >= 5) {
      setIsLocked(true);
      toast.error("Muitas tentativas falhas. Acesso bloqueado por 30s.");
      
      const timer = setTimeout(() => {
        setIsLocked(false);
        setFailedAttempts(0);
        toast.info("Bloqueio removido. Tente novamente.");
      }, 30000);

      return () => clearTimeout(timer);
    }
  }, [failedAttempts]);

  // Detector de Caps Lock
  const handleKeyDown = (e) => {
    const capsLockState = e.getModifierState && e.getModifierState('CapsLock');
    setCapsLockOn(capsLockState);
  };

  // Validador de formato de e-mail
  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (isLocked) return toast.error("Aguarde o desbloqueio do terminal.");
    if (!email || !password) return toast.warn("Credenciais obrigatórias.");

    const cleanEmail = email.trim();
    if (!isValidEmail(cleanEmail)) return toast.warn("Formato de e-mail corporativo inválido.");

    setLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      const result = login(cleanEmail, password);

      if (result.success) {
        setFailedAttempts(0);
        const user = JSON.parse(localStorage.getItem('logsystem_user'));
        
        toast.success(
          <div className="flex flex-col">
            <span className="font-bold text-sm">Autenticado</span>
            <span className="text-xs mt-1">Sessão segura iniciada.</span>
          </div>
        );

        if (user.role === 'manager') {
          navigate('/relatorios');
        } else {
          navigate('/');
        }
      } else {
        setFailedAttempts(prev => prev + 1);
        throw new Error(result.message || "Credenciais não conferem.");
      }
    } catch (error) {
      console.error("Auth Error:", error);
      toast.error(error.message);
      setPassword(''); 
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex font-sans bg-white overflow-hidden" onKeyDown={handleKeyDown}>
      
      {/* === LADO ESQUERDO: PAINEL INSTITUCIONAL === */}
      <div className="hidden lg:flex lg:w-[55%] relative bg-slate-900 overflow-hidden flex-col justify-between p-20">
        
        {/* NOVA IMAGEM: Vista externa de CD com caminhões nas docas */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-35 scale-105"
          style={{ 
            backgroundImage: "url('https://images.unsplash.com/photo-1587293852726-70cdb56c2866?q=80&w=2072&auto=format&fit=crop')",
            backgroundPosition: "center center"
          }}
        ></div>
        
        {/* Gradiente para facilitar a leitura do texto */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/70 to-slate-900/30"></div>
        
        <div className="relative z-10 h-full flex flex-col justify-between">
          
          {/* Header Marca */}
          <div className="flex items-center gap-4">
            <div className="bg-amber-500 p-3 rounded-2xl shadow-[0_0_30px_rgba(245,158,11,0.4)]">
              <Truck className="text-slate-950" size={32} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white tracking-tight leading-none">LOG<span className="text-amber-500">SYSTEM</span></h1>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.3em] mt-1">Gestão Inteligente</p>
            </div>
          </div>
          
          {/* Mensagem Principal */}
          <div className="space-y-8 max-w-2xl mb-12">
            <h2 className="text-6xl font-black text-white leading-tight tracking-tight">
              Eficiência que move <br/>
              <span className="text-slate-400">o seu negócio.</span>
            </h2>
            <p className="text-xl text-slate-300 leading-relaxed font-light border-l-4 border-amber-500 pl-6">
              Plataforma unificada para rastreamento de cargas, controle de custos operacionais e auditoria de frotas em tempo real.
            </p>
          </div>
          
          {/* Footer de Features */}
          <div className="flex gap-8 text-slate-400 font-medium text-xs uppercase tracking-widest">
             <div className="flex items-center gap-2"><Map size={16} className="text-amber-500"/> Rastreamento em Tempo Real</div>
             <div className="flex items-center gap-2"><BarChart size={16} className="text-amber-500"/> BI Financeiro</div>
          </div>

        </div>
      </div>

      {/* === LADO DIREITO: LOGIN === */}
      <div className="w-full lg:w-[45%] flex flex-col justify-center items-center p-12 bg-slate-50 relative">
        
        <div className="w-full max-w-lg bg-white p-12 rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-slate-100 relative overflow-hidden">
          
          {isLocked && (
            <div className="absolute inset-0 bg-white/95 z-50 flex flex-col items-center justify-center text-center p-8 animate-in fade-in zoom-in duration-300">
               <AlertOctagon size={56} className="text-red-500 mb-6"/>
               <h3 className="text-2xl font-black text-slate-800">Acesso Suspenso</h3>
               <p className="text-slate-500 mt-2 max-w-xs mx-auto">Detectamos múltiplas tentativas incorretas. Por segurança, aguarde o desbloqueio automático.</p>
            </div>
          )}

          <div className="mb-10">
            <h2 className="text-3xl font-black text-slate-800 mb-3">Portal do Colaborador</h2>
            <p className="text-slate-500 text-base">Entre com suas credenciais corporativas para acessar o painel de operações.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-500 ml-1 uppercase tracking-widest flex items-center gap-2">
                <Mail size={14} className="text-slate-400"/> E-mail Corporativo
              </label>
              <div className="relative group">
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-200 rounded-xl text-lg outline-none focus:bg-white focus:border-slate-800 focus:ring-4 focus:ring-slate-100 transition-all font-bold text-slate-800 placeholder:text-slate-300 placeholder:font-normal" 
                  placeholder="usuario@logsystem.com.br"
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center ml-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Lock size={14} className="text-slate-400"/> Senha de Acesso
                </label>
                {capsLockOn && (
                   <span className="text-[10px] font-black text-amber-600 flex items-center gap-1 animate-pulse uppercase">
                     <AlertTriangle size={10}/> Caps Lock Ativado
                   </span>
                )}
              </div>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full px-5 py-4 bg-slate-50 border-2 rounded-xl text-lg outline-none focus:bg-white focus:border-slate-800 focus:ring-4 focus:ring-slate-100 transition-all font-bold text-slate-800 placeholder:text-slate-300 placeholder:font-normal ${capsLockOn ? 'border-amber-400' : 'border-slate-200'}`} 
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-800 transition-colors p-1"
                  tabIndex="-1"
                >
                  {showPassword ? <EyeOff size={22}/> : <Eye size={22}/>}
                </button>
              </div>
            </div>

            <button 
              disabled={loading || isLocked} 
              className={`w-full bg-slate-900 text-white font-bold text-lg py-5 rounded-xl shadow-xl shadow-slate-900/20 hover:bg-black hover:-translate-y-1 active:scale-95 transition-all flex items-center justify-center gap-3 mt-8 ${loading ? 'opacity-80 cursor-wait' : ''}`}
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-slate-500 border-t-white rounded-full animate-spin"></div>
                  Validando Acesso...
                </>
              ) : (
                <>ACESSAR SISTEMA <ArrowRight size={20}/></>
              )}
            </button>
          </form>

          <div className="pt-8 mt-8 border-t border-slate-100 text-center">
             <div className="flex flex-col items-center gap-2">
               <div className="flex items-center gap-2 text-xs font-bold text-slate-400 select-none bg-slate-50 px-3 py-1.5 rounded-full">
                 <ShieldCheck size={14} className={isLocked ? "text-red-500" : "text-green-500"}/> 
                 Conexão Segura TLS 1.3 • End-to-End Encryption
               </div>
               <p className="text-[10px] text-slate-300 mt-2">© 2026 LogSystem Enterprise. Todos os direitos reservados.</p>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Login;