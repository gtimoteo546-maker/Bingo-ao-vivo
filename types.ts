
export enum GameStatus {
  RUNNING = 'running',
  ENDED = 'ended'
}

export enum BingoMode {
  B75 = 75,
  B90 = 90
}

export interface User {
  id: string;
  email: string;
}

export interface Room {
  id: string;
  code: string;
  name: string;
  rangeMax: number;
  ownerId: string;
}

export interface GameState {
  rangeMax: number;
  currentNumber: number | null;
  lastFive: number[];
  calledNumbers: number[];
  calledCount: number;
  remainingCount: number;
  status: GameStatus;
  backgroundUrl?: string;
  soundEnabled?: boolean;
}

export interface SocketMessage {
  type: 'state_sync' | 'number_called' | 'undone' | 'reset' | 'repeat' | 'error';
  payload: any;
}
