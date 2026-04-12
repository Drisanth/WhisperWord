'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSocket } from '@/lib/socket/SocketProvider';
import { useGameStore } from '@/store/gameStore';
import { motion } from 'framer-motion';
import RulesModal from '@/components/RulesModal';

export default function LandingPage() {
  const [username, setUsername] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState('');
  const [isHydrated, setIsHydrated] = useState(false);
  const [showRulesMenu, setShowRulesMenu] = useState(false);
  
  const { socket } = useSocket();
  const setPlayerInfo = useGameStore(state => state.setPlayerInfo);
  const storedUsername = useGameStore(state => state.username);
  const isConnected = useGameStore(state => state.isConnected);
  const hasSeenRules = useGameStore(state => state.hasSeenRules);
  const setHasSeenRules = useGameStore(state => state.setHasSeenRules);
  const router = useRouter();

  useEffect(() => {
     setIsHydrated(true);
     if (storedUsername && !username) setUsername(storedUsername);
  }, [storedUsername]);

  useEffect(() => {
     if (isHydrated && !hasSeenRules) {
        setShowRulesMenu(true);
     }
  }, [isHydrated, hasSeenRules]);

  const handleCreateRoom = () => {
    if (!username) return setError('Please enter a username');
    if (!socket) return setError('Disconnected from server');

    const playerId = crypto.randomUUID();
    const token = crypto.randomUUID();
    setPlayerInfo(playerId, username, 'default', token);

    socket.emit('create_room', { playerId, username, avatar: 'default' }, (response: any) => {
      if (response.success) {
        useGameStore.getState().setGameState(response.state);
        router.push(`/room/${response.state.roomId}`);
      } else {
        setError(response.error || 'Failed to create room');
      }
    });
  };

  const handleJoinRoom = () => {
    if (!username) return setError('Please enter a username');
    if (!roomCode) return setError('Please enter a room code');
    if (!socket) return setError('Disconnected from server');

    const playerId = crypto.randomUUID();
    const token = crypto.randomUUID();
    setPlayerInfo(playerId, username, 'default', token);

    socket.emit('join_room', { roomId: roomCode.toUpperCase(), playerId, username, avatar: 'default' }, (response: any) => {
      if (response.success) {
        useGameStore.getState().setGameState(response.state);
        router.push(`/room/${response.state.roomId}`);
      } else {
        setError(response.error || 'Failed to join room');
      }
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 relative bg-black font-[family-name:var(--font-geist-sans)]">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/30 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-rose-600/20 blur-[120px] rounded-full pointer-events-none" />

      <RulesModal 
         isOpen={showRulesMenu} 
         onClose={() => {
            setShowRulesMenu(false);
            setHasSeenRules(true);
         }} 
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md z-10"
      >
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl flex flex-col gap-6">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-br from-white to-white/50 bg-clip-text text-transparent">
              WhisperWord
            </h1>
            <p className="text-zinc-400 text-sm">
              The social deduction game of deception.
            </p>
          </div>

          <div className="space-y-4 mt-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider ml-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your alias"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium"
              />
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="text-rose-400 text-sm text-center font-medium bg-rose-500/10 py-2 rounded-lg"
              >
                {error}
              </motion.p>
            )}

            {!isJoining ? (
              <div className="flex flex-col gap-3 pt-2">
                <button
                  onClick={handleCreateRoom}
                  disabled={!isConnected}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 text-white font-semibold py-3.5 rounded-xl transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_30px_rgba(79,70,229,0.5)] active:scale-[0.98]"
                >
                  Create Room
                </button>
                <button
                  onClick={() => setIsJoining(true)}
                  className="w-full bg-white/5 hover:bg-white/10 text-white font-semibold py-3.5 rounded-xl border border-white/10 transition-all active:scale-[0.98]"
                >
                  Join Room
                </button>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex flex-col gap-3 pt-2"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                    placeholder="ROOM CODE"
                    maxLength={8}
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-mono tracking-widest uppercase text-center"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsJoining(false)}
                    className="w-1/3 bg-white/5 hover:bg-white/10 text-white font-medium py-3.5 rounded-xl border border-white/10 transition-all"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleJoinRoom}
                    disabled={!isConnected || !roomCode}
                    className="w-2/3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 text-white font-semibold py-3.5 rounded-xl transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] active:scale-[0.98]"
                  >
                    Join
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          <div className="text-center mt-2">
            <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${isConnected ? 'text-emerald-400' : 'text-zinc-500'}`}>
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-zinc-500 animate-pulse'}`} />
              {isConnected ? 'Connected to Server' : 'Connecting...'}
            </span>
          </div>

        </div>
      </motion.div>
    </div>
  );
}
