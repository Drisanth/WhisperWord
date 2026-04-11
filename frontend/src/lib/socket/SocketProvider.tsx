'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useGameStore } from '@/store/gameStore';

interface SocketContextType {
    socket: Socket | null;
}

const SocketContext = createContext<SocketContextType>({ socket: null });

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
    const [socket, setSocket] = useState<Socket | null>(null);
    const setConnected = useGameStore(state => state.setConnected);
    const setGameState = useGameStore(state => state.setGameState);
    const playerId = useGameStore(state => state.playerId);
    const roomId = useGameStore(state => state.gameState?.roomId);

    useEffect(() => {
        const socketInstance = io(process.env.NEXT_PUBLIC_API_URL || 'https://whisperword-backend.onrender.com');

        socketInstance.on('connect', () => {
            setConnected(true);
            if (playerId && roomId) {
                // simple auto-rejoin on disconnect
                socketInstance.emit('join_room', { roomId, playerId, username: useGameStore.getState().username, avatar: useGameStore.getState().avatar });
            }
        });

        socketInstance.on('disconnect', () => {
            setConnected(false);
        });

        socketInstance.on('room_updated', (state) => {
            setGameState(state);
        });

        socketInstance.on('game_started', (state) => {
            setGameState(state);
        });

        socketInstance.on('results_revealed', (state) => {
            setGameState(state);
        });

        socketInstance.on('error', (err) => {
            console.error('Socket Error:', err);
        });

        setSocket(socketInstance);

        return () => {
            socketInstance.disconnect();
        };
    }, []);

    return (
        <SocketContext.Provider value={{ socket }}>
            {children}
        </SocketContext.Provider>
    );
};
