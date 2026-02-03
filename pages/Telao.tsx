
import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bingoSync } from '../services/bingoService';
import { GameState } from '../types';

const Telao: React.FC = () => {
  const { roomCode } = useParams<{ roomCode: string }>();
  const effectiveCode = roomCode || 'SALA777';
  
  const [gameState, setGameState] = useState<GameState>(() => bingoSync.getState(effectiveCode));
  const [isConnected, setIsConnected] = useState(true);
  const [showAnimation, setShowAnimation] = useState(false);
  const lastNumberRef = useRef<number | null>(null);

  useEffect(() => {
    // Initial sync from local storage for the specific room
    setGameState(bingoSync.getState(effectiveCode));

    const unsub = bingoSync.subscribe(effectiveCode, (data: any) => {
      // Supabase payload handling
      if (data.type === 'EFFECT' || data.type === 'REPEAT_EFFECT') {
        triggerEffect();
        return;
      }

      // If it's a full state object
      if (data.rangeMax !== undefined) {
        if (data.currentNumber !== lastNumberRef.current) {
          if (data.currentNumber !== null) {
            triggerEffect(data.soundEnabled);
          }
          lastNumberRef.current = data.currentNumber;
        }
        setGameState(data);
      }
    });

    const checkConn = setInterval(() => setIsConnected(navigator.onLine), 5000);

    return () => {
      unsub();
      clearInterval(checkConn);
    };
  }, [effectiveCode]);

  const triggerEffect = (forceSound?: boolean) => {
    setShowAnimation(false);
    setTimeout(() => {
      setShowAnimation(true);
      const isSoundOn = forceSound !== undefined ? forceSound : gameState.soundEnabled;
      if (isSoundOn) {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3');
        audio.play().catch(e => console.log("Som requer interação inicial do usuário"));
      }
    }, 10);
  };

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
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

  const bgStyle = gameState.backgroundUrl 
    ? { backgroundImage: `url(${gameState.backgroundUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : {};

  return (
    <div 
      className={`fixed inset-0 flex flex-col items-center justify-between p-10 transition-all duration-1000 ${gameState.backgroundUrl ? 'text-white' : 'bg-white text-gray-900'}`}
      style={bgStyle}
    >
      {/* Header */}
      <div className="w-full flex justify-between items-start z-10">
        <div>
          <h1 className="text-2xl font-black tracking-tighter flex items-center gap-2">
            <span className="bg-blue-600 text-white p-2 rounded-lg">BINGO</span>
            <span className={gameState.backgroundUrl ? 'text-white' : 'text-gray-400'}>AO VIVO</span>
          </h1>
          <p className={`text-xs font-black mt-1 uppercase tracking-widest ${gameState.backgroundUrl ? 'text-white/70' : 'text-gray-300'}`}>
            SALA: <span className="text-blue-500">{effectiveCode}</span>
          </p>
        </div>
        <div className="flex gap-4 items-center">
          <div className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 ${isConnected ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600 animate-pulse'}`}>
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            {isConnected ? 'SINCRO OK' : 'SEM CONEXÃO'}
          </div>
          <div className="w-10 h-10 flex items-center justify-center bg-gray-100/20 backdrop-blur text-gray-600 rounded-full">
            <i className={`fas ${gameState.soundEnabled ? 'fa-volume-up' : 'fa-volume-mute'}`}></i>
          </div>
          <button onClick={toggleFullScreen} className="w-10 h-10 flex items-center justify-center bg-gray-100/20 backdrop-blur text-gray-600 rounded-full hover:bg-gray-200 transition">
            <i className="fas fa-expand"></i>
          </button>
        </div>
      </div>

      {/* Main Number Display */}
      <div className="flex-1 flex flex-col items-center justify-center w-full relative">
        {gameState.currentNumber ? (
          <div className={`relative flex flex-col items-center ${showAnimation ? 'number-animation' : ''}`}>
             <div className="absolute -top-10 text-4xl font-black text-blue-500 tracking-[1em] opacity-50">
                {getLetter(gameState.currentNumber)}
             </div>
             <div className={`text-[40vh] md:text-[55vh] font-black leading-none drop-shadow-2xl flex items-center transition-colors duration-500 ${gameState.backgroundUrl ? 'text-white' : 'text-blue-600'}`}>
                {gameState.currentNumber}
             </div>
             <div className="mt-4 text-3xl font-black opacity-40 uppercase tracking-widest">
                Chamado #{gameState.calledCount}
             </div>
          </div>
        ) : (
          <div className="text-center opacity-10">
            <div className="text-[30vh] font-black italic">BINGO</div>
            <p className="text-2xl font-bold uppercase tracking-widest">Aguardando sorteio na sala {effectiveCode}...</p>
          </div>
        )}

        {/* Flash Effect Layer */}
        {showAnimation && <div className="fixed inset-0 flash-effect pointer-events-none z-0"></div>}
      </div>

      {/* Footer: Last 5 & Counter */}
      <div className="w-full flex flex-col md:flex-row justify-between items-end gap-10 z-10">
        <div className="flex flex-col gap-2">
          <h3 className={`text-xs font-black uppercase tracking-widest ${gameState.backgroundUrl ? 'text-white/60' : 'text-gray-400'}`}>Últimos Chamados</h3>
          <div className="flex gap-4">
            {gameState.lastFive.length > 0 ? (
              gameState.lastFive.map((n, i) => (
                <div key={`${n}-${i}`} className={`w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-black shadow-lg border ${gameState.backgroundUrl ? 'bg-white/10 backdrop-blur-md border-white/20 text-white' : 'bg-white border-gray-100 text-gray-400'}`}>
                  {n}
                </div>
              ))
            ) : (
              <div className="h-16 flex items-center text-gray-300 italic font-medium">Nenhum número anterior</div>
            )}
          </div>
        </div>

        <div className="flex gap-12">
           <div className="text-right">
              <h3 className={`text-xs font-black uppercase tracking-widest ${gameState.backgroundUrl ? 'text-white/60' : 'text-gray-400'}`}>Restantes</h3>
              <div className="text-5xl font-black">{gameState.remainingCount}</div>
           </div>
           <div className="text-right">
              <h3 className={`text-xs font-black uppercase tracking-widest ${gameState.backgroundUrl ? 'text-white/60' : 'text-gray-400'}`}>Total</h3>
              <div className="text-5xl font-black text-blue-500">{gameState.calledCount}</div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Telao;
