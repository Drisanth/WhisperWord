import { useGameStore } from '@/store/gameStore';
import { useSocket } from '@/lib/socket/SocketProvider';
import { motion } from 'framer-motion';

export default function ResultPhase() {
  const { gameState, playerId } = useGameStore();
  const { socket } = useSocket();

  if (!gameState) return null;

  const isHost = gameState.players.find(p => p.playerId === playerId)?.isHost;
  const imposters = gameState.players.filter(p => gameState.imposterIds.includes(p.playerId));

  const proceedToNextRound = () => {
    if (socket && isHost) {
      socket.emit('next_round', { roomId: gameState.roomId, playerId });
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 md:p-8 relative z-10 w-full max-w-4xl mx-auto font-[family-name:var(--font-geist-sans)]">
      <motion.div initial={{opacity:0, scale:0.9, y:30}} animate={{opacity:1, scale:1, y:0}} className="w-full bg-black/60 backdrop-blur-3xl border border-white/10 rounded-[40px] p-8 md:p-12 shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col items-center">
        <h1 className="text-4xl md:text-5xl font-black mb-10 tracking-tight text-white">Round Results</h1>
        
        <div className="flex flex-col items-center gap-4 mb-12 w-full">
           <h2 className="text-sm font-black tracking-widest uppercase text-zinc-500 border-b border-white/10 pb-4 w-full text-center">The Imposter(s) were</h2>
           <div className="flex gap-4 flex-wrap justify-center mt-4">
             {imposters.map(imp => (
               <motion.div initial={{scale:0}} animate={{scale:1}} transition={{type:'spring', delay:0.5}} key={imp.playerId} className="bg-rose-500/10 text-rose-400 font-black text-3xl px-8 py-4 rounded-2xl border border-rose-500/30 shadow-[0_0_30px_rgba(225,29,72,0.2)] tracking-wide">
                 {imp.username}
               </motion.div>
             ))}
           </div>
        </div>

        <div className="w-full mb-12">
           <h3 className="text-sm font-black mb-6 text-center border-b border-white/10 pb-4 tracking-widest uppercase text-zinc-500">Leaderboard</h3>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {gameState.players.sort((a,b) => b.score - a.score).map((p, idx) => (
                <motion.div initial={{opacity:0, x:-20}} animate={{opacity:1, x:0}} transition={{delay: 1 + (idx * 0.1)}} key={p.playerId} className="flex justify-between items-center bg-white/5 p-5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
                   <div className="flex items-center gap-4">
                      <span className="text-zinc-500 font-mono font-bold text-lg w-4">{idx + 1}.</span>
                      <span className="font-bold text-lg text-white">{p.username}</span>
                   </div>
                   <span className="font-mono font-black text-indigo-400 text-xl">{p.score} <span className="text-sm text-indigo-400/50">pts</span></span>
                </motion.div>
              ))}
           </div>
        </div>

        {isHost ? (
           <button onClick={proceedToNextRound} className="bg-white text-black hover:bg-gray-200 font-black px-16 py-5 rounded-full text-lg uppercase tracking-widest shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:shadow-[0_0_60px_rgba(255,255,255,0.4)] transition-all active:scale-95">
             {gameState.currentRound >= gameState.settings.totalRounds ? 'End Game' : 'Next Round'}
           </button>
        ) : (
           <p className="text-zinc-500 font-medium mt-4 tracking-wide">Waiting for host...</p>
        )}
      </motion.div>
    </div>
  );
}
