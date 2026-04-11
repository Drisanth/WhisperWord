import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import { GameManager } from '../game/GameManager';

export function configureSockets(server: HttpServer) {
    const io = new Server(server, {
        cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:3000',
            methods: ["GET", "POST"]
        }
    });

    io.on('connection', (socket: Socket) => {
        console.log('A user connected:', socket.id);

        socket.on('create_room', async (data, callback) => {
            try {
                const state = await GameManager.createRoom({
                    playerId: data.playerId,
                    username: data.username,
                    avatar: data.avatar,
                    socketId: socket.id
                });
                socket.join(state.roomId);
                if (callback) callback({ success: true, state });
            } catch (err: any) {
                if (callback) callback({ success: false, error: err.message });
            }
        });

        socket.on('join_room', async (data, callback) => {
            try {
                const state = await GameManager.joinRoom(data.roomId, {
                    playerId: data.playerId,
                    username: data.username,
                    avatar: data.avatar,
                    socketId: socket.id
                });
                if (!state) throw new Error('Room not found');
                socket.join(state.roomId);
                io.to(state.roomId).emit('room_updated', state);
                if (callback) callback({ success: true, state });
            } catch (err: any) {
                if (callback) callback({ success: false, error: err.message });
            }
        });

        socket.on('update_settings', async (data, callback) => {
            try {
                const state = await GameManager.updateSettings(data.roomId, data.playerId, data.settings);
                if (!state) throw new Error('Room not found');
                io.to(state.roomId).emit('room_updated', state);
                if (callback) callback({ success: true });
            } catch (err: any) {
                if (callback) callback({ success: false, error: err.message });
            }
        });

        socket.on('leave_room', async (data) => {
            const state = await GameManager.leaveRoom(data.roomId, data.playerId);
            socket.leave(data.roomId);
            if (state) {
                io.to(state.roomId).emit('room_updated', state);
            }
        });

        socket.on('start_game', async (data) => {
            try {
                const state = await GameManager.startGame(data.roomId, data.playerId);
                if (state) {
                    io.to(state.roomId).emit('game_started', state);
                }
            } catch (err: any) {
                socket.emit('error', err.message);
            }
        });

        socket.on('start_description', async (data) => {
            const state = await GameManager.startDescriptionPhase(data.roomId);
            if (state) io.to(state.roomId).emit('room_updated', state);
        });

        socket.on('submit_description', async (data) => {
            try {
                const result = await GameManager.submitDescription(data.roomId, data.playerId, data.text);
                if (result) {
                    io.to(data.roomId).emit('room_updated', result.state);
                }
            } catch (err: any) {
                socket.emit('error', err.message);
            }
        });

        socket.on('start_voting', async (data) => {
             const state = await GameManager.startVotingPhase(data.roomId);
             if (state) io.to(state.roomId).emit('room_updated', state);
        });

        socket.on('end_voting', async (data) => {
             try {
                const state = await GameManager.getGameState(data.roomId);
                if (state && state.phase === 'VOTING' && state.players.find((p: any) => p.playerId === data.playerId)?.isHost) {
                    state.phase = 'RESULT';
                    GameManager.handleScoring(state);
                    await GameManager.saveGameState(data.roomId, state);
                    io.to(data.roomId).emit('room_updated', state);
                }
             } catch(err: any) {}
        });

        socket.on('kick_player', async (data) => {
            try {
                const state = await GameManager.getGameState(data.roomId);
                if (state && state.players.find((p: any) => p.playerId === data.playerId)?.isHost) {
                    const newState = await GameManager.kickPlayer(data.roomId, data.targetId);
                    if (newState) io.to(data.roomId).emit('room_updated', newState);
                }
            } catch (err: any) {}
        });

        socket.on('submit_vote', async (data) => {
            try {
                const result = await GameManager.submitVote(data.roomId, data.voterId, data.votedId);
                if (result) {
                    io.to(data.roomId).emit('room_updated', result.state);
                    if (result.isResultPhase) {
                        io.to(data.roomId).emit('results_revealed', result.state);
                    }
                }
            } catch (err: any) {
                socket.emit('error', err.message);
            }
        });

        socket.on('next_round', async (data) => {
            try {
                const state = await GameManager.nextRound(data.roomId, data.playerId);
                if (state) {
                    io.to(state.roomId).emit('room_updated', state);
                }
            } catch (err: any) {
                socket.emit('error', err.message);
            }
        });

        socket.on('end_game', async (data) => {
            try {
                const state = await GameManager.getGameState(data.roomId);
                if (state && state.players.find((p: any) => p.playerId === data.playerId)?.isHost) {
                    state.phase = 'END_GAME';
                    await GameManager.saveGameState(data.roomId, state);
                    io.to(state.roomId).emit('room_updated', state);
                }
            } catch (err: any) {}
        });

        socket.on('reset_game', async (data) => {
            try {
                const state = await GameManager.getGameState(data.roomId);
                if (state && state.players.find((p: any) => p.playerId === data.playerId)?.isHost) {
                    state.phase = 'LOBBY';
                    state.currentRound = 0;
                    state.players.forEach((p: any) => p.score = 0);
                    await GameManager.saveGameState(data.roomId, state);
                    io.to(state.roomId).emit('room_updated', state);
                }
            } catch(err: any) {}
        });

        socket.on('webrtc_signal', (data) => {
            // Forward signal to target player via their socketId
            socket.to(data.roomId).emit('webrtc_signal', {
                 fromPlayerId: data.fromPlayerId,
                 toPlayerId: data.toPlayerId,
                 signal: data.signal
            });
        });

        // We need a mapping to handle implicit disconnects
        let currentRoomId: string | null = null;
        let currentPlayerId: string | null = null;

        socket.on('register_session', (data) => {
            currentRoomId = data.roomId;
            currentPlayerId = data.playerId;
        });

        socket.on('disconnect', async () => {
            console.log('User disconnected:', socket.id);
            if (currentRoomId && currentPlayerId) {
                const state = await GameManager.leaveRoom(currentRoomId, currentPlayerId);
                if (state) {
                    io.to(state.roomId).emit('room_updated', state);
                }
            }
        });
        
    });

    return io;
}
