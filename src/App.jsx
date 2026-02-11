import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Páginas
import Layout from './Layout';
import Login from './pages/Login';
import Rotas from './pages/Rotas';
import Abastecimento from './pages/Abastecimento';
import Despesas from './pages/Despesas';
import Cadastros from './pages/Cadastros';
import Relatorios from './pages/Relatorios';

// Guardião de Rotas (HOC)
const PrivateRoute = ({ children }) => {
  const { signed, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600"></div>
      </div>
    );
  }
  
  return signed ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<Rotas />} />
            <Route path="abastecimento" element={<Abastecimento />} />
            <Route path="despesas" element={<Despesas />} />
            <Route path="cadastros" element={<Cadastros />} />
            <Route path="relatorios" element={<Relatorios />} />
          </Route>
          
          {/* Rota Coringa (404) */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        
        <ToastContainer 
          position="top-right" 
          autoClose={4000} 
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
          toastStyle={{ borderRadius: '12px', fontWeight: 'bold' }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;