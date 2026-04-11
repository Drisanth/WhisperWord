import { useGameStore } from '@/store/gameStore';
import { useSocket } from '@/lib/socket/SocketProvider';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Clock, CheckCircle2 } from 'lucide-react';

export default function VotingPhase() {
  const { gameState, playerId } = useGameStore();
  const { socket } = useSocket();
  const [selectedPlayer, setSelectedPlayer] = useState<string | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const isHost = gameState?.players.find(p => p.playerId === playerId)?.isHost;

  useEffect(() => {
    if (!gameState?.turnEndTime || hasVoted) return;
    const updateTimer = () => {
      const remaining = Math.max(0, Math.ceil((gameState.turnEndTime! - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) {
        // Auto submit
        if (socket && gameState?.roomId) {
            socket.emit('submit_vote', { roomId: gameState.roomId, voterId: playerId, votedId: selectedPlayer || 'SKIP' });
            setHasVoted(true);
        }
      }
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [gameState?.turnEndTime, hasVoted, selectedPlayer, socket, playerId, gameState?.roomId]);

  const submitVote = () => {
    if (!selectedPlayer || hasVoted || !socket || !gameState?.roomId) return;
    socket.emit('submit_vote', { roomId: gameState.roomId, voterId: playerId, votedId: selectedPlayer });
    setHasVoted(true);
  };

  if (!gameState) return null;

  return (
    <div className="flex flex-col items-center max-w-4xl mx-auto w-full min-h-full py-8 md:py-12 px-2 md:px-4 relative z-10">
      <div className="text-center mb-8 md:mb-10">
         <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight drop-shadow-lg text-rose-50">Vote the Imposter</h1>
         <div className="inline-flex items-center gap-2 bg-indigo-600/20 text-indigo-300 font-mono text-xl font-bold px-6 py-2 rounded-full border border-indigo-500/30">
           <Clock size={20} /> {timeLeft}s remaining
         </div>
      </div>

      {!hasVoted ? (
        <div className="w-full flex flex-col items-center">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
            {gameState.players.filter(p => p.playerId !== playerId).map(p => (
              <motion.button
                 key={p.playerId}
                 whileHover={{ scale: 1.05 }}
                 whileTap={{ scale: 0.95 }}
                 onClick={() => setSelectedPlayer(p.playerId)}
                 className={`p-6 rounded-3xl flex flex-col items-center gap-4 transition-all border-2 ${selectedPlayer === p.playerId ? 'bg-indigo-600/30 border-indigo-500 shadow-[0_0_30px_rgba(79,70,229,0.5)]' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
              >
                 <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-zinc-700 to-zinc-500 flex items-center justify-center font-bold text-2xl shadow-xl">
                   {p.username.charAt(0).toUpperCase()}
                 </div>
                 <span className="font-semibold text-lg">{p.username}</span>
              </motion.button>
            ))}
            
            <motion.button
                 whileHover={{ scale: 1.05 }}
                 whileTap={{ scale: 0.95 }}
                 onClick={() => setSelectedPlayer('SKIP')}
                 className={`p-6 rounded-3xl flex flex-col items-center justify-center gap-4 transition-all border-2 ${selectedPlayer === 'SKIP' ? 'bg-amber-600/30 border-amber-500 shadow-[0_0_30px_rgba(245,158,11,0.5)]' : 'bg-white/5 border-white/10 hover:bg-white/10 text-amber-500/70 hover:text-amber-400'}`}
              >
                 <span className="font-black text-xl uppercase tracking-widest">Skip Vote</span>
            </motion.button>
          </div>

          <motion.button 
             initial={{opacity: 0, y: 20}} 
             animate={{opacity: selectedPlayer ? 1 : 0, y: selectedPlayer ? 0 : 20}}
             disabled={!selectedPlayer}
             onClick={submitVote}
             className="mt-12 bg-white text-black hover:bg-gray-200 font-black py-4 px-16 rounded-full text-lg uppercase tracking-widest shadow-[0_0_40px_rgba(255,255,255,0.3)] transition-all"
          >
             Confirm Vote
          </motion.button>
        </div>
      ) : (
        <motion.div initial={{opacity:0, scale:0.8}} animate={{opacity:1, scale:1}} className="flex flex-col items-center gap-6 mt-16 bg-white/5 border border-white/10 p-12 rounded-[40px] backdrop-blur-xl relative">
           <CheckCircle2 size={64} className="text-emerald-400" />
           <h2 className="text-2xl md:text-3xl font-bold text-white">Vote Submitted</h2>
           <p className="text-zinc-400 text-lg">Waiting for other players...</p>
        </motion.div>
      )}

      {isHost && (
         <button 
           onClick={() => socket?.emit('end_voting', { roomId: gameState.roomId, playerId })}
           className="absolute top-4 right-4 md:top-8 md:right-8 bg-rose-600/80 hover:bg-rose-500 text-white text-xs md:text-sm font-bold py-2 md:py-3 px-4 md:px-6 rounded-full border border-rose-500/50 shadow-xl transition-all"
         >
            FORCE END VOTING
         </button>
      )}
    </div>
  );
}
