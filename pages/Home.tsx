
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Home: React.FC = () => {
  const [joinCode, setJoinCode] = useState('');
  const navigate = useNavigate();

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (joinCode.trim()) {
      navigate(`/telao/${joinCode.trim().toUpperCase()}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-20 text-center">
      <div className="inline-block p-4 rounded-3xl bg-blue-100 text-blue-600 mb-6">
        <i className="fas fa-broadcast-tower text-4xl"></i>
      </div>
      <h1 className="text-5xl md:text-6xl font-black text-gray-900 mb-6 leading-tight">
        O Bingo do Futuro, <br/><span className="text-blue-600">Agora ao Vivo.</span>
      </h1>
      <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
        Controle o sorteio pelo celular e exiba os números no telão em tempo real. Perfeito para festas, igrejas e eventos beneficentes.
      </p>
      
      <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 max-w-lg mx-auto mb-10">
        <h2 className="text-xl font-bold mb-4">Entrar em uma Sala</h2>
        <form onSubmit={handleJoin} className="flex flex-col md:flex-row gap-3">
          <input 
            type="text" 
            placeholder="CÓDIGO DA SALA"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none uppercase font-black tracking-widest"
          />
          <button 
            type="submit"
            className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition"
          >
            ENTRAR
          </button>
        </form>
      </div>

      <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
        <Link 
          to="/admin" 
          className="w-full md:w-auto px-8 py-4 bg-gray-900 text-white rounded-2xl font-bold text-lg hover:bg-black transition transform hover:scale-105 shadow-xl"
        >
          Painel de Admin
        </Link>
      </div>

      <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
        <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <i className="fas fa-bolt text-2xl text-yellow-500 mb-4"></i>
          <h3 className="font-bold text-xl mb-2">Tempo Real</h3>
          <p className="text-gray-500">Sincronização instantânea entre dispositivos sem delay via Supabase.</p>
        </div>
        <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <i className="fas fa-magic text-2xl text-purple-500 mb-4"></i>
          <h3 className="font-bold text-xl mb-2">IA Integrada</h3>
          <p className="text-gray-500">Gere fundos temáticos personalizados usando IA Gemini.</p>
        </div>
        <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <i className="fas fa-tv text-2xl text-green-500 mb-4"></i>
          <h3 className="font-bold text-xl mb-2">Modo Telão</h3>
          <p className="text-gray-500">Visual limpo e elegante otimizado para TVs e projetores.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
