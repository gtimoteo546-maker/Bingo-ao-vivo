
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import Login from './pages/Login';
import Admin from './pages/Admin';
import Telao from './pages/Telao';
import Home from './pages/Home';

const App: React.FC = () => {
  const [user, setUser] = useState<any>(() => {
    const saved = localStorage.getItem('bingo_user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogout = () => {
    localStorage.removeItem('bingo_user');
    setUser(null);
  };

  return (
    <HashRouter>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white border-b border-gray-200 px-4 py-3 flex justify-between items-center sticky top-0 z-50">
          <Link to="/" className="flex items-center gap-2 font-black text-xl text-blue-600">
            <i className="fas fa-dice"></i>
            <span>BINGO AO VIVO</span>
          </Link>
          <div className="flex gap-4 items-center">
            {user ? (
              <>
                <Link to="/admin" className="text-gray-600 hover:text-blue-600 font-medium">Admin</Link>
                <button 
                  onClick={handleLogout}
                  className="bg-red-50 text-red-600 px-3 py-1 rounded-full text-sm font-semibold hover:bg-red-100 transition"
                >
                  Sair
                </button>
              </>
            ) : (
              <Link to="/login" className="bg-blue-600 text-white px-4 py-1.5 rounded-full font-semibold hover:bg-blue-700 transition">
                Entrar
              </Link>
            )}
          </div>
        </nav>

        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login onLogin={setUser} />} />
            <Route path="/admin" element={user ? <Admin /> : <Navigate to="/login" />} />
            <Route path="/telao/:roomCode" element={<Telao />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
};

export default App;
