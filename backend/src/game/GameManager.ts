import redisClient from '../redis/client';
import { GameState, Player, RoomSettings, DescriptionEntry } from './types';
import crypto from 'crypto';
import { getRandomWordPair } from './constants';

const STATE_PREFIX = 'game:';

export class GameManager {
    static async getGameState(roomId: string): Promise<GameState | null> {
        const data = await redisClient.get(`${STATE_PREFIX}${roomId}`);
        if (!data) return null;
        return JSON.parse(data) as GameState;
    }

    static async saveGameState(roomId: string, state: GameState): Promise<void> {
        await redisClient.set(`${STATE_PREFIX}${roomId}`, JSON.stringify(state));
        await redisClient.expire(`${STATE_PREFIX}${roomId}`, 7200); // 2 hr expiry
    }

    static generateRoomId(): string {
        // Generates an alphanumeric code, e.g. "8F2B1A"
        return crypto.randomUUID().split('-')[0].toUpperCase();
    }

    static async createRoom(host: Partial<Player>): Promise<GameState> {
        const roomId = this.generateRoomId();
        
        const hostPlayer: Player = {
            playerId: host.playerId || crypto.randomUUID(),
            username: host.username || 'Host',
            avatar: host.avatar || 'default',
            isHost: true,
            isImposter: false,
            score: 0,
            isConnected: true,
            socketId: host.socketId
        };

        const defaultSettings: RoomSettings = {
            maxPlayers: 8,
            totalRounds: 5,
            turnTimerSeconds: 20,
            category: 'general',
            difficulty: 'medium',
            multipleImposters: false,
            fakeHintMode: false,
            voiceChatEnabled: true,
            textChatEnabled: true
        };

        const state: GameState = {
            roomId,
            players: [hostPlayer],
            settings: defaultSettings,
            phase: 'LOBBY',
            currentRound: 0,
            imposterIds: [],
            currentWord: null,
            descriptions: [],
            currentTurnPlayerId: null,
            turnEndTime: null,
            votes: {}
        };

        await this.saveGameState(roomId, state);
        return state;
    }

    static async joinRoom(roomId: string, player: Partial<Player>): Promise<GameState | null> {
        const state = await this.getGameState(roomId);
        if (!state) return null;

        const isRejoining = state.players.some(p => p.playerId === player.playerId);

        if (state.players.length >= state.settings.maxPlayers && !isRejoining) {
            throw new Error('Room is full');
        }

        const isGameActive = state.phase !== 'LOBBY' && state.phase !== 'END_GAME' && state.phase !== 'NEXT_ROUND';

        if (isRejoining) {
            const index = state.players.findIndex(p => p.playerId === player.playerId);
            state.players[index].isConnected = true;
            state.players[index].socketId = player.socketId;
            if (state.players[index].isSpectator === undefined) {
                state.players[index].isSpectator = isGameActive;
            }
        } else {
            const newPlayer: Player = {
                playerId: player.playerId || crypto.randomUUID(),
                username: player.username || `Player${state.players.length + 1}`,
                avatar: player.avatar || 'default',
                isHost: false,
                isImposter: false,
                score: 0,
                isConnected: true,
                socketId: player.socketId,
                isSpectator: isGameActive
            };
            state.players.push(newPlayer);
        }

        await this.saveGameState(roomId, state);
        return state;
    }

    static async updateSettings(roomId: string, playerId: string, newSettings: Partial<RoomSettings>): Promise<GameState | null> {
        const state = await this.getGameState(roomId);
        if (!state) return null;

        const player = state.players.find(p => p.playerId === playerId);
        if (!player || !player.isHost) throw new Error('Only host can update settings');

        state.settings = { ...state.settings, ...newSettings };
        await this.saveGameState(roomId, state);
        return state;
    }

    static async leaveRoom(roomId: string, playerId: string): Promise<GameState | null> {
        const state = await this.getGameState(roomId);
        if (!state) return null;

        const playerIndex = state.players.findIndex(p => p.playerId === playerId);
        if (playerIndex === -1) return state;

        state.players[playerIndex].isConnected = false;
        state.players[playerIndex].socketId = null;

        // Optional: If they are host, handle host migration
        if (state.players[playerIndex].isHost) {
            const newHost = state.players.find(p => p.isConnected && p.playerId !== playerId);
            if (newHost) {
                newHost.isHost = true;
                state.players[playerIndex].isHost = false;
            }
        }

        // Force evaluation of voting phase if a player abandoned the game
        if (state.phase === 'VOTING') {
            const activePlayers = state.players.filter(p => p.isConnected && !p.isSpectator);
            if (activePlayers.length > 0 && Object.keys(state.votes).length >= activePlayers.length) {
                state.phase = 'RESULT';
                this.handleScoring(state);
            }
        }

        await this.saveGameState(roomId, state);
        return state;
    }

    static async kickPlayer(roomId: string, targetId: string): Promise<GameState | null> {
        const state = await this.getGameState(roomId);
        if (!state) return null;

        // Completely remove player
        state.players = state.players.filter(p => p.playerId !== targetId);
        
        if (state.turnOrder) {
            state.turnOrder = state.turnOrder.filter(id => id !== targetId);
        }

        // Auto-resolve stuck phases if they were removed
        if (state.phase === 'DESCRIPTION' && state.currentTurnPlayerId === targetId) {
             if (state.turnOrder && state.turnOrder.length > 0) {
                 state.currentTurnPlayerId = state.turnOrder[0]; // Revert to active person or next
             } else {
                 state.currentTurnPlayerId = 'DONE';
             }
        }

        if (state.phase === 'VOTING') {
            const activePlayers = state.players.filter(p => p.isConnected && !p.isSpectator);
            if (activePlayers.length > 0 && Object.keys(state.votes).length >= activePlayers.length) {
                state.phase = 'RESULT';
                this.handleScoring(state);
            }
        }

        await this.saveGameState(roomId, state);
        return state;
    }

    static async startGame(roomId: string, playerId: string): Promise<GameState | null> {
        const state = await this.getGameState(roomId);
        if (!state) return null;
        
        const player = state.players.find(p => p.playerId === playerId);
        if (!player || !player.isHost) throw new Error('Only host can start game');
        
        state.currentRound = 1;
        state.players.forEach(p => p.score = 0);
        
        return await this.setupRound(state);
    }

    static async setupRound(state: GameState): Promise<GameState> {
        state.phase = 'ROLE_ASSIGNMENT';
        state.descriptions = [];
        state.votes = {};
        state.currentTurnPlayerId = null;

        // Reset roles
        state.players.forEach(p => { 
            p.isImposter = false; 
            p.isSpectator = false; // Join the round!
            delete p.word; 
            delete p.fakeHint; 
        });

        if (!state.pastImposters) state.pastImposters = {};

        // Assign imposters heavily weighted by least times imposter
        let imposterCount = state.settings.multipleImposters ? 2 : 1;
        if (state.players.length < 4) imposterCount = 1; // Fallback
        
        let eligiblePlayers = [...state.players].sort((a,b) => (state.pastImposters![a.playerId] || 0) - (state.pastImposters![b.playerId] || 0));
        
        const imposters: string[] = [];
        for (let i = 0; i < imposterCount; i++) {
            if (eligiblePlayers.length === 0) break;
            const lowestCount = state.pastImposters![eligiblePlayers[0].playerId] || 0;
            const candidates = eligiblePlayers.filter(p => (state.pastImposters![p.playerId] || 0) === lowestCount);
            
            const index = Math.floor(Math.random() * candidates.length);
            const chosen = candidates[index];
            imposters.push(chosen.playerId);
            
            state.pastImposters![chosen.playerId] = (state.pastImposters![chosen.playerId] || 0) + 1;
            eligiblePlayers = eligiblePlayers.filter(p => p.playerId !== chosen.playerId);
        }

        if (!state.usedWords) state.usedWords = [];
        const wordPair = getRandomWordPair(state.settings.category, state.settings.difficulty, state.usedWords);
        state.usedWords.push(wordPair[0], wordPair[1]);

        state.players.forEach(p => {
            if (imposters.includes(p.playerId)) {
                p.isImposter = true;
                if (state.settings.fakeHintMode) {
                    p.fakeHint = wordPair[1];
                }
            } else {
                p.word = wordPair[0];
            }
        });

        state.imposterIds = imposters;
        state.currentWord = wordPair[0];
        
        // Randomise turn order
        let turnOrder = state.players.filter(p => p.isConnected).map(p => p.playerId);
        for (let i = turnOrder.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [turnOrder[i], turnOrder[j]] = [turnOrder[j], turnOrder[i]];
        }
        
        // Ensure imposter is not first
        if (imposters.includes(turnOrder[0])) {
            const nonImposterIndex = turnOrder.findIndex(id => !imposters.includes(id));
            if (nonImposterIndex > -1) {
                [turnOrder[0], turnOrder[nonImposterIndex]] = [turnOrder[nonImposterIndex], turnOrder[0]];
            }
        }
        state.turnOrder = turnOrder;

        await this.saveGameState(state.roomId, state);
        return state;
    }

    static async startDescriptionPhase(roomId: string): Promise<GameState | null> {
        const state = await this.getGameState(roomId);
        if (!state) return null;
        if (state.players.length === 0) return null;

        state.phase = 'DESCRIPTION';
        state.currentTurnPlayerId = state.turnOrder![0];
        state.turnEndTime = Date.now() + (state.settings.turnTimerSeconds * 1000);
        
        await this.saveGameState(roomId, state);
        return state;
    }

    static async submitDescription(roomId: string, playerId: string, text: string): Promise<{state: GameState, isNextPhase: boolean} | null> {
        const state = await this.getGameState(roomId);
        if (!state || state.phase !== 'DESCRIPTION') return null;
        if (state.currentTurnPlayerId !== playerId) throw new Error('Not your turn');

        state.descriptions.push({ playerId, text });

        // Move to next player
        const currentIndex = state.turnOrder!.indexOf(playerId);
        if (currentIndex < state.turnOrder!.length - 1) {
            state.currentTurnPlayerId = state.turnOrder![currentIndex + 1];
            state.turnEndTime = Date.now() + (state.settings.turnTimerSeconds * 1000);
            await this.saveGameState(roomId, state);
            return { state, isNextPhase: false };
        } else {
            // All players done, go to PRE_VOTING state in DESCRIPTION phase
            state.currentTurnPlayerId = 'DONE';
            state.turnEndTime = Date.now() + 10000; // 10s delay before voting
            await this.saveGameState(roomId, state);
            return { state, isNextPhase: false };
        }
    }

    static async startVotingPhase(roomId: string): Promise<GameState | null> {
        const state = await this.getGameState(roomId);
        if (!state || state.phase !== 'DESCRIPTION') return null;
        
        state.phase = 'VOTING';
        state.currentTurnPlayerId = null;
        state.turnEndTime = Date.now() + (state.settings.turnTimerSeconds * 1000); // voting timer
        await this.saveGameState(roomId, state);
        return state;
    }

    static async submitVote(roomId: string, voterId: string, votedId: string): Promise<{state: GameState, isResultPhase: boolean} | null> {
        const state = await this.getGameState(roomId);
        if (!state || state.phase !== 'VOTING') return null;

        state.votes[voterId] = votedId;

        // Check if all voted
        const activePlayers = state.players.filter(p => p.isConnected && !p.isSpectator);
        if (Object.keys(state.votes).length >= activePlayers.length) {
            state.phase = 'RESULT';
            this.handleScoring(state);
            await this.saveGameState(roomId, state);
            return { state, isResultPhase: true };
        }

        await this.saveGameState(roomId, state);
        return { state, isResultPhase: false };
    }

    static handleScoring(state: GameState): void {
        const voteCounts: Record<string, number> = {};
        Object.values(state.votes).forEach(vid => {
            if (vid !== 'SKIP') {
               voteCounts[vid] = (voteCounts[vid] || 0) + 1;
            }
        });

        // Tally
        state.players.forEach(p => {
            if (!p.isImposter) {
                const votedFor = state.votes[p.playerId];
                if (state.imposterIds.includes(votedFor)) {
                    p.score += 10; // Correct vote
                }
            } else {
                // Imposter survival bonus
                const votesAgainst = voteCounts[p.playerId] || 0;
                // If votes against them is less than half the non-imposters? Or just say if not caught
                const isCaught = votesAgainst >= (state.players.length / 2);
                if (!isCaught) {
                    p.score += 20;
                } else if (votesAgainst <= 1) {
                    p.score += 5; // Minimal suspicion
                }
            }
        });
    }

    static async nextRound(roomId: string, playerId: string): Promise<GameState | null> {
        const state = await this.getGameState(roomId);
        if (!state) return null;

        const player = state.players.find(p => p.playerId === playerId);
        if (!player || !player.isHost) throw new Error('Only host can trigger next round');

        if (state.currentRound >= state.settings.totalRounds) {
            state.phase = 'END_GAME';
            await this.saveGameState(roomId, state);
            return state;
        }

        state.currentRound += 1;
        return await this.setupRound(state);
    }
}
