import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Player {
    playerId: string;
    username: string;
    avatar: string;
    isHost: boolean;
    isImposter: boolean;
    score: number;
    word?: string;      
    fakeHint?: string;  
    isConnected: boolean;
    isSpectator?: boolean;
}

export type GamePhase = 'LOBBY' | 'ROLE_ASSIGNMENT' | 'DESCRIPTION' | 'VOTING' | 'RESULT' | 'NEXT_ROUND' | 'END_GAME';

export interface RoomSettings {
    maxPlayers: number;
    totalRounds: number;
    turnTimerSeconds: number;
    category: string;
    difficulty: 'easy' | 'medium' | 'hard';
    multipleImposters: boolean;
    fakeHintMode: boolean;
    voiceChatEnabled: boolean;
    textChatEnabled: boolean;
}

export interface GameState {
    roomId: string;
    players: Player[];
    settings: RoomSettings;
    phase: GamePhase;
    currentRound: number;
    imposterIds: string[];
    currentWord: string | null;
    descriptions: { playerId: string; text: string }[];
    currentTurnPlayerId: string | null;
    turnEndTime: number | null;
    votes: Record<string, string>; 
    pastImposters?: Record<string, number>;
    turnOrder?: string[];
}

interface GameStore {
    playerId: string | null;
    username: string | null;
    avatar: string | null;
    sessionToken: string | null;
    
    gameState: GameState | null;
    isConnected: boolean;
    socketId?: string | null;
    isSpectator?: boolean;
    hasSeenRules: boolean;

    setPlayerInfo: (id: string, name: string, avatar: string, token: string) => void;
    setGameState: (state: GameState | null) => void;
    setConnected: (status: boolean) => void;
    setHasSeenRules: (seen: boolean) => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      playerId: null,
      username: null,
      avatar: null,
      sessionToken: null,
      
      gameState: null,
      isConnected: false,
      hasSeenRules: false,

      setPlayerInfo: (id, name, avatar, token) => set({ playerId: id, username: name, avatar, sessionToken: token }),
      setGameState: (state) => set({ gameState: state }),
      setConnected: (status) => set({ isConnected: status }),
      setHasSeenRules: (seen) => set({ hasSeenRules: seen }),
    }),
    {
      name: 'whisperword-session',
      partialize: (state) => ({ 
        playerId: state.playerId, 
        username: state.username, 
        avatar: state.avatar, 
        sessionToken: state.sessionToken,
        hasSeenRules: state.hasSeenRules
      }),
    }
  )
);
