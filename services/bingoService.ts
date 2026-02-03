
import { GameState, GameStatus } from '../types';
import { supabase } from './supabase';

const INITIAL_STATE = (range: number): GameState => ({
  rangeMax: range,
  currentNumber: null,
  lastFive: [],
  calledNumbers: [],
  calledCount: 0,
  remainingCount: range,
  status: GameStatus.RUNNING,
  soundEnabled: true,
});

export const bingoSync = {
  subscribe: (roomCode: string, callback: (state: any) => void) => {
    const channel = supabase.channel(`room_${roomCode}`, {
      config: {
        broadcast: { self: true },
      },
    });

    channel
      .on('broadcast', { event: 'state_sync' }, (payload) => {
        callback(payload.payload);
      })
      .on('broadcast', { event: 'effect' }, (payload) => {
        callback({ type: 'EFFECT', ...payload.payload });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  publish: (roomCode: string, state: GameState) => {
    localStorage.setItem(`bingo_state_${roomCode}`, JSON.stringify(state));
    
    const channel = supabase.channel(`room_${roomCode}`);
    channel.send({
      type: 'broadcast',
      event: 'state_sync',
      payload: state,
    });
  },

  getState: (roomCode: string, rangeMax: number = 75): GameState => {
    const saved = localStorage.getItem(`bingo_state_${roomCode}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.rangeMax === rangeMax) return parsed;
    }
    return INITIAL_STATE(rangeMax);
  },

  callNumber: (roomCode: string, n: number, currentState: GameState): GameState => {
    if (currentState.calledNumbers.includes(n)) return currentState;
    
    const newCalled = [n, ...currentState.calledNumbers];
    const newLastFive = newCalled.slice(1, 6);
    
    const newState: GameState = {
      ...currentState,
      currentNumber: n,
      calledNumbers: newCalled,
      lastFive: newLastFive,
      calledCount: newCalled.length,
      remainingCount: currentState.rangeMax - newCalled.length,
    };
    
    bingoSync.publish(roomCode, newState);
    return newState;
  },

  undoLast: (roomCode: string, currentState: GameState): GameState => {
    if (currentState.calledNumbers.length === 0) return currentState;
    
    const [, ...remainingCalled] = currentState.calledNumbers;
    const newCurrent = remainingCalled.length > 0 ? remainingCalled[0] : null;
    const newLastFive = remainingCalled.slice(1, 6);
    
    const newState: GameState = {
      ...currentState,
      currentNumber: newCurrent,
      calledNumbers: remainingCalled,
      lastFive: newLastFive,
      calledCount: remainingCalled.length,
      remainingCount: currentState.rangeMax - remainingCalled.length,
    };
    
    bingoSync.publish(roomCode, newState);
    return newState;
  },

  reset: (roomCode: string, range: number): GameState => {
    const newState = INITIAL_STATE(range);
    bingoSync.publish(roomCode, newState);
    return newState;
  },

  repeat: (roomCode: string, n: number | null) => {
    if (n !== null) {
      const channel = supabase.channel(`room_${roomCode}`);
      channel.send({
        type: 'broadcast',
        event: 'effect',
        payload: { type: 'REPEAT_EFFECT', number: n },
      });
    }
  },

  toggleSound: (roomCode: string, currentState: GameState) => {
    const newState = { ...currentState, soundEnabled: !currentState.soundEnabled };
    bingoSync.publish(roomCode, newState);
    return newState;
  }
};
