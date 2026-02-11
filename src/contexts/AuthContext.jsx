import React, { createContext, useState, useContext, useEffect } from 'react';

// Criação do Contexto de Autenticação
const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  // Estado do usuário logado
  const [user, setUser] = useState(null);
  
  // Estado de carregamento (para não mostrar a tela antes de verificar o login)
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Ao abrir o site, verifica se já existe um usuário salvo no navegador
    const recoveredUser = localStorage.getItem('logsystem_user');

    if (recoveredUser) {
      setUser(JSON.parse(recoveredUser));
    }

    // Finaliza o carregamento
    setLoading(false);
  }, []);

  // Função de Login (Simulando Backend)
  const login = (email, password) => {
    
    // BANCO DE DADOS DE USUÁRIOS (Simulação)
    // No futuro, isso será substituído por uma chamada API (ex: Supabase, Firebase)
    const USERS_DB = [
      { 
        id: 1, 
        name: 'Administrador', 
        email: 'admin@log.com', 
        password: '123', 
        role: 'manager', // ACESSO TOTAL
        avatar: 'https://ui-avatars.com/api/?name=Admin+Master&background=0D8ABC&color=fff'
      },
      { 
        id: 2, 
        name: 'João Silva', // Deve bater com o nome cadastrado em "Motoristas"
        email: 'joao@driver.com', 
        password: '123', 
        role: 'driver', // ACESSO RESTRITO
        avatar: 'https://ui-avatars.com/api/?name=Joao+Silva&background=F59E0B&color=fff'
      },
      { 
        id: 3, 
        name: 'Pedro Santos', 
        email: 'pedro@driver.com', 
        password: '123', 
        role: 'driver',
        avatar: 'https://ui-avatars.com/api/?name=Pedro+Santos&background=10B981&color=fff'
      }
    ];

    // Busca o usuário pelo email e senha
    const foundUser = USERS_DB.find(u => u.email === email && u.password === password);

    if (foundUser) {
      // Cria o objeto de sessão (sem a senha por segurança)
      const userData = {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
        role: foundUser.role,
        avatar: foundUser.avatar
      };

      // Salva no navegador e no estado
      localStorage.setItem('logsystem_user', JSON.stringify(userData));
      setUser(userData);
      
      return { success: true };
    }

    return { success: false, message: 'E-mail ou senha incorretos.' };
  };

  // Função de Logout
  const logout = () => {
    localStorage.removeItem('logsystem_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      signed: !!user, // Converte o objeto user em booleano (true se existir, false se null)
      login, 
      logout, 
      loading 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personalizado para facilitar o uso
export const useAuth = () => useContext(AuthContext);