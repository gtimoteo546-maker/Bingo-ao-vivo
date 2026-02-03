
import React, { useState, useEffect } from 'react';
import { bingoSync } from '../services/bingoService';
import { GameState } from '../types';
import { editBingoBackground, getComplexBingoAdvice } from '../services/geminiService';
import { Link } from 'react-router-dom';

const Admin: React.FC = () => {
  const [roomCode, setRoomCode] = useState('SALA777');
  const [gameState, setGameState] = useState<GameState>(() => bingoSync.getState(roomCode));
  const [manualNumber, setManualNumber] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingBg, setIsGeneratingBg] = useState(false);
  const [aiAdvice, setAiAdvice] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  useEffect(() => {
    const unsub = bingoSync.subscribe(roomCode, (newState) => {
      if (newState.rangeMax) {
        setGameState(newState);
      }
    });
    return unsub;
  }, [roomCode]);

  const handleCallRandom = () => {
    const available = [];
    for (let i = 1; i <= gameState.rangeMax; i++) {
      if (!gameState.calledNumbers.includes(i)) available.push(i);
    }
    if (available.length === 0) return alert('Todos os números já foram chamados!');
    const randomIndex = Math.floor(Math.random() * available.length);
    bingoSync.callNumber(roomCode, available[randomIndex], gameState);
  };

  const handleCallManual = (e: React.FormEvent) => {
    e.preventDefault();
    const n = parseInt(manualNumber);
    if (isNaN(n) || n < 1 || n > gameState.rangeMax) return alert(`Número inválido! Deve ser entre 1 e ${gameState.rangeMax}`);
    if (gameState.calledNumbers.includes(n)) return alert('Número já chamado!');
    bingoSync.callNumber(roomCode, n, gameState);
    setManualNumber('');
  };

  const handleUpdateBackground = async () => {
    if (!aiPrompt) return;
    setIsGeneratingBg(true);
    try {
      const url = await editBingoBackground(aiPrompt);
      if (url) {
        const newState = { ...gameState, backgroundUrl: url };
        bingoSync.publish(roomCode, newState);
        setGameState(newState);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingBg(false);
    }
  };

  const askAiAdvice = async () => {
    setIsThinking(true);
    try {
      const query = `Based on the current bingo game state in room ${roomCode}: Range 1-${gameState.rangeMax}, Called: [${gameState.calledNumbers.join(',')}]. What are some fun facts or engagement tips for the host?`;
      const advice = await getComplexBingoAdvice(query);
      setAiAdvice(advice || 'Sem sugestões no momento.');
    } catch (err) {
      setAiAdvice('Erro ao consultar IA.');
    } finally {
      setIsThinking(false);
    }
  };

  const getLetter = (n: number) => {
    if (gameState.rangeMax !== 75) return '';
    if (n <= 15) return 'B';
    if (n <= 30) return 'I';
    if (n <= 45) return 'N';
    if (n <= 60) return 'G';
    return 'O';
  };

  const handleToggleSound = () => {
    const newState = bingoSync.toggleSound(roomCode, gameState);
    setGameState(newState);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left Column: Stats & Main Controls */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="text-sm font-black text-gray-400 uppercase tracking-widest">Número Atual</h2>
            <div className="text-7xl font-black text-blue-600 mt-2">
              {gameState.currentNumber ? (
                <span>{getLetter(gameState.currentNumber)}{gameState.currentNumber}</span>
              ) : (
                <span className="text-gray-200">--</span>
              )}
            </div>
          </div>
          <div className="text-right">
            <h2 className="text-sm font-black text-gray-400 uppercase tracking-widest">Chamados</h2>
            <div className="text-4xl font-black text-gray-800 mt-2">
              {gameState.calledCount} <span className="text-lg text-gray-300">/ {gameState.rangeMax}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button 
            onClick={handleCallRandom}
            className="h-40 bg-blue-600 text-white rounded-3xl font-black text-2xl shadow-xl hover:bg-blue-700 transition transform active:scale-95 flex flex-col items-center justify-center gap-2"
          >
            <i className="fas fa-random text-3xl"></i>
            SORTEAR PRÓXIMO
          </button>
          
          <form onSubmit={handleCallManual} className="h-40 bg-white border-2 border-dashed border-gray-200 rounded-3xl p-6 flex flex-col justify-center">
            <h3 className="font-bold text-gray-500 mb-2">Chamar Manualmente</h3>
            <div className="flex gap-2">
              <input 
                type="number" 
                value={manualNumber}
                onChange={(e) => setManualNumber(e.target.value)}
                placeholder="Ex: 42"
                className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button className="bg-gray-800 text-white px-6 rounded-xl font-bold hover:bg-gray-900 transition">OK</button>
            </div>
          </form>
        </div>

        <div className="flex flex-wrap gap-3">
          <button onClick={() => bingoSync.repeat(roomCode, gameState.currentNumber)} className="flex-1 min-w-[140px] bg-gray-100 py-4 rounded-2xl font-bold hover:bg-gray-200 transition">
            <i className="fas fa-redo mr-2"></i>REPETIR
          </button>
          <button onClick={() => bingoSync.undoLast(roomCode, gameState)} className="flex-1 min-w-[140px] bg-orange-50 text-orange-600 py-4 rounded-2xl font-bold hover:bg-orange-100 transition">
            <i className="fas fa-undo mr-2"></i>DESFAZER
          </button>
          <button onClick={() => bingoSync.reset(roomCode, gameState.rangeMax)} className="flex-1 min-w-[140px] bg-red-50 text-red-600 py-4 rounded-2xl font-bold hover:bg-red-100 transition">
            <i className="fas fa-trash mr-2"></i>RESETAR
          </button>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="font-black text-gray-400 uppercase tracking-widest text-xs mb-4">Grade de Números Chamados</h3>
          <div className="grid grid-cols-10 gap-2">
            {Array.from({ length: gameState.rangeMax }, (_, i) => i + 1).map(n => (
              <div 
                key={n}
                className={`aspect-square flex items-center justify-center rounded-lg text-xs font-bold transition-all ${
                  gameState.calledNumbers.includes(n) 
                    ? 'bg-blue-600 text-white scale-110 shadow-md' 
                    : 'bg-gray-50 text-gray-300 border border-gray-100'
                }`}
              >
                {n}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: AI & Secondary Controls */}
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100">
          <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
            <i className="fas fa-paint-brush text-pink-500"></i>
            Personalizar Telão (IA)
          </h3>
          <p className="text-xs text-gray-500 mb-4">Gere um fundo temático exclusivo para sua sala de bingo.</p>
          <input 
            type="text" 
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="Ex: Noite de Las Vegas, Natal, Praia..."
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl mb-3 text-sm"
          />
          <button 
            onClick={handleUpdateBackground}
            disabled={isGeneratingBg || !aiPrompt}
            className={`w-full py-3 rounded-xl font-bold transition flex items-center justify-center gap-2 ${
              isGeneratingBg ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-gray-800 text-white hover:bg-gray-900'
            }`}
          >
            {isGeneratingBg ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-magic"></i>}
            GERAR FUNDO
          </button>
        </div>

        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 rounded-3xl text-white shadow-xl">
          <h3 className="font-bold flex items-center gap-2 mb-4">
            <i className="fas fa-brain text-yellow-400"></i>
            Dicas do Mestre (Thinking Mode)
          </h3>
          <button 
            onClick={askAiAdvice}
            disabled={isThinking}
            className="w-full py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-bold mb-4 transition"
          >
            {isThinking ? 'IA Pensando...' : 'Obter Dicas de Engajamento'}
          </button>
          {aiAdvice && (
            <div className="text-xs leading-relaxed bg-black/10 p-4 rounded-xl max-h-40 overflow-y-auto whitespace-pre-wrap">
              {aiAdvice}
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <h3 className="font-black text-gray-400 uppercase tracking-widest text-xs mb-4">Configurações da Sala</h3>
          <div className="space-y-3">
             <div>
              <label className="text-xs font-bold text-gray-500">Código de Sincronização</label>
              <div className="flex gap-2 mt-1">
                <input 
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  className="flex-1 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm font-black tracking-widest text-blue-700 uppercase"
                />
              </div>
            </div>
            
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-xs font-bold text-gray-500 uppercase">Som no Telão</span>
              <button 
                onClick={handleToggleSound}
                className={`w-12 h-6 rounded-full transition-colors relative ${gameState.soundEnabled ? 'bg-blue-600' : 'bg-gray-200'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${gameState.soundEnabled ? 'left-7' : 'left-1'}`}></div>
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500">Modo de Jogo</label>
              <select 
                className="w-full mt-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                value={gameState.rangeMax}
                onChange={(e) => bingoSync.reset(roomCode, parseInt(e.target.value))}
              >
                <option value={75}>1-75 (Bingo Tradicional)</option>
                <option value={90}>1-90</option>
              </select>
            </div>
            <div className="pt-2">
              <Link 
                to={`/telao/${roomCode}`} 
                target="_blank"
                className="block text-center w-full py-2 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold hover:bg-blue-100 transition"
              >
                ABRIR TELÃO DESTA SALA <i className="fas fa-external-link-alt ml-1"></i>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
