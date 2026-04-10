import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '@/lib/socket/SocketProvider';
import { useGameStore } from '@/store/gameStore';

export default function JoinModal({ roomId, onJoin }: { roomId: string, onJoin: () => void }) {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const { socket } = useSocket();

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !socket) return;
    
    setIsJoining(true);
    const playerId = `p_${Math.random().toString(36).substring(2, 9)}`;
    
    socket.emit('join_room', { roomId: roomId.toUpperCase(), playerId, username, avatar: 'default' }, (response: any) => {
      if (response.success) {
        useGameStore.setState({ playerId, username, gameState: response.state });
        onJoin();
      } else {
        setError(response.error || 'Failed to join room');
        setIsJoining(false);
      }
    });
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/30 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-rose-600/20 blur-[120px] rounded-full pointer-events-none" />

      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-white/10 backdrop-blur-2xl border border-white/20 p-8 rounded-[40px] max-w-md w-full shadow-2xl relative z-10">
        <h1 className="text-3xl font-black mb-2 text-center text-white drop-shadow-lg tracking-tight">WhisperWord</h1>
        <p className="text-zinc-400 text-center mb-8 font-medium">Join Room <span className="text-indigo-400 font-mono">#{roomId}</span></p>

        <form onSubmit={handleJoin} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-zinc-300 mb-2 uppercase tracking-wider ml-2">Alias / Nickname</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. ShadowHunter"
              maxLength={15}
              className="w-full bg-black/50 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium text-lg shadow-inner"
            />
          </div>

          <AnimatePresence>
            {error && (
              <motion.p initial={{opacity:0, height:0}} animate={{opacity:1, height:'auto'}} exit={{opacity:0, height:0}} className="text-rose-400 text-sm text-center font-medium bg-rose-500/10 py-2 rounded-lg">
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <button 
            type="submit" 
            disabled={!username.trim() || isJoining}
            className="w-full bg-white hover:bg-gray-200 text-black font-black py-4 rounded-2xl transition-all shadow-[0_0_40px_rgba(255,255,255,0.2)] disabled:opacity-50 disabled:shadow-none hover:shadow-[0_0_50px_rgba(255,255,255,0.4)] active:scale-95 text-lg"
          >
            {isJoining ? 'Joining...' : 'Jump In'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
