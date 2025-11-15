import React, { useEffect } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import Register from './pages/Register'
import Login from './pages/Login'
import Admin from './pages/Admin'
import Manager from './pages/Manager'
import User from './pages/User'
import ProtectedRoute from './components/ProtectedRoute'
import './styles.css';

export default function App() {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const userRole = JSON.parse(atob(token.split('.')[1])).role; // Decode JWT to get role
      if (window.location.pathname === '/login' || window.location.pathname === '/register') {
        if (userRole === 'user') navigate('/user');
        else if (userRole === 'manager') navigate('/manager');
      }
    }
  }, [navigate]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Aquí podrías agregar lógica adicional para verificar el rol del usuario
      // y redirigir a la página correspondiente (admin, manager, user)
      // Por ejemplo:
      // const userRole = getUserRoleFromToken(token);
      // if (userRole === 'admin') {
      //   navigate('/admin');
      // } else if (userRole === 'manager') {
      //   navigate('/manager');
      // } else {
      //   navigate('/user');
      // }
    }
  }, [navigate]);

  return (
    <div>
      <nav style={{ padding: '16px 70px', borderBottom: '1px solid #ddd', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', color: '#2563eb' }}>TimeTracker Pro</h1>
        </div>
        <div>
          {localStorage.getItem('token') ? (
            <button onClick={() => {
              localStorage.removeItem('token');
                window.location.href = '/login';
              }}>Cerrar Sesión</button>
              ) : (
              <div
                style={{
                display: 'flex',
                flexDirection: 'row',
                gap: 8,
                }}
                className="nav-links"
              >
                <Link style={{ marginRight: 8 }} to="/register">Registrarse</Link>
                <Link to="/login">Iniciar Sesión</Link>
              </div>
              )}
            </div>
            </nav>

            <style>
            {`
              @media (max-width: 600px) {
              .nav-links {
                flex-direction: column !important;
                gap: 4px;
              }
              }
            `}
            </style>

            <main style={{ padding: 16 }}>
            <Routes>
              <Route path="/register" element={<Register />} />
              <Route path="/login" element={<Login />} />
              <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><Admin /></ProtectedRoute>} />
              <Route path="/manager" element={<ProtectedRoute allowedRoles={["manager"]}><Manager /></ProtectedRoute>} />
              <Route path="/user" element={<ProtectedRoute allowedRoles={["user"]}><User /></ProtectedRoute>} />
              <Route path="/" element={
              localStorage.getItem('token') ? (
                (() => {
                const userRole = JSON.parse(atob(localStorage.getItem('token').split('.')[1])).role;
                if (userRole === 'user') return <User />;
                if (userRole === 'manager') return <Manager />;
                if (userRole === 'admin') return <Admin />;
                return <div><h1>Error</h1><p>Rol no reconocido.</p></div>;
              })()
            ) : (
              <Login />
            )
          } />
        </Routes>
      </main>
    </div>
  )
}
