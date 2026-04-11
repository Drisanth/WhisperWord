export interface Player {
    playerId: string;
    username: string;
    avatar: string;
    isHost: boolean;
    isImposter: boolean;
    score: number;
    word?: string;      // The actual word (only for normal players)
    fakeHint?: string;  // Hint for imposters if enabled
    isConnected: boolean;
    socketId?: string | null;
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

export interface DescriptionEntry {
    playerId: string;
    text: string;
}

export interface GameState {
    roomId: string;
    players: Player[];
    settings: RoomSettings;
    phase: GamePhase;
    currentRound: number;
    imposterIds: string[];
    currentWord: string | null;
    descriptions: DescriptionEntry[];
    currentTurnPlayerId: string | null;
    turnEndTime: number | null;
    votes: Record<string, string>; // { voterPlayerId: votedPlayerId }
    pastImposters?: Record<string, number>;
    turnOrder?: string[];
    usedWords?: string[];
}
