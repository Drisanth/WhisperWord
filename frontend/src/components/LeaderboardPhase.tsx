import { useGameStore } from '@/store/gameStore';
import { useSocket } from '@/lib/socket/SocketProvider';
import { motion } from 'framer-motion';

export default function LeaderboardPhase() {
  const { gameState, playerId } = useGameStore();
  const { socket } = useSocket();

  if (!gameState) return null;

  const isHost = gameState.players.find(p => p.playerId === playerId)?.isHost;
  const sortedPlayers = [...gameState.players].sort((a,b) => b.score - a.score);
  
  const resetGame = () => {
     if (socket && isHost) socket.emit('reset_game', { roomId: gameState.roomId, playerId });
  };

  return (
     <div className="flex flex-col items-center justify-center min-h-full py-10 relative z-10 w-full max-w-5xl mx-auto px-4">
        <motion.h1 initial={{y:-50, opacity:0}} animate={{y:0, opacity:1}} className="text-5xl md:text-7xl font-black mb-16 tracking-tight text-white drop-shadow-2xl text-center">FINAL SCORES</motion.h1>
        
        {/* Podium */}
        <div className="flex items-end justify-center gap-2 md:gap-6 w-full h-80 mb-16">
            {/* 2nd Place */}
            {sortedPlayers[1] && (
               <motion.div initial={{y: 200, opacity:0}} animate={{y:0, opacity:1}} transition={{delay: 1.5, type: 'spring'}} className="flex flex-col items-center w-1/3 max-w-[150px]">
                  <div className="font-bold text-xl md:text-2xl mb-2 text-zinc-300 truncate w-full text-center px-1">{sortedPlayers[1].username}</div>
                  <div className="bg-zinc-300/20 w-full h-40 rounded-t-xl border border-zinc-300/40 flex flex-col items-center justify-end pb-4 shadow-[0_0_30px_rgba(255,255,255,0.1)]">
                     <span className="text-4xl font-black text-zinc-300">2</span>
                     <span className="text-zinc-400 font-mono text-sm mt-2 font-bold">{sortedPlayers[1].score} pts</span>
                  </div>
               </motion.div>
            )}
            
            {/* 1st Place */}
            {sortedPlayers[0] && (
               <motion.div initial={{y: 300, opacity:0}} animate={{y:0, opacity:1}} transition={{delay: 2.5, type: 'spring', bounce: 0.6}} className="flex flex-col items-center w-1/3 max-w-[180px] z-10">
                  <div className="font-black text-2xl md:text-4xl mb-4 text-yellow-400 truncate w-full text-center drop-shadow-[0_0_15px_rgba(250,204,21,0.5)] px-1">{sortedPlayers[0].username}</div>
                  <div className="bg-gradient-to-t from-yellow-600/40 to-yellow-400/20 w-full h-56 rounded-t-xl border border-yellow-400/50 flex flex-col items-center justify-end pb-6 shadow-[0_0_50px_rgba(250,204,21,0.3)]">
                     <span className="text-6xl font-black text-yellow-400">1</span>
                     <span className="text-yellow-200 font-mono text-lg mt-2 font-black">{sortedPlayers[0].score} pts</span>
                  </div>
               </motion.div>
            )}

            {/* 3rd Place */}
            {sortedPlayers[2] && (
               <motion.div initial={{y: 150, opacity:0}} animate={{y:0, opacity:1}} transition={{delay: 0.5, type: 'spring'}} className="flex flex-col items-center w-1/3 max-w-[150px]">
                  <div className="font-bold text-xl md:text-2xl mb-2 text-amber-600 truncate w-full text-center px-1">{sortedPlayers[2].username}</div>
                  <div className="bg-amber-700/20 w-full h-32 rounded-t-xl border border-amber-600/40 flex flex-col items-center justify-end pb-4 shadow-[0_0_20px_rgba(217,119,6,0.1)]">
                     <span className="text-3xl font-black text-amber-600">3</span>
                     <span className="text-amber-700 font-mono text-sm mt-2 font-bold">{sortedPlayers[2].score} pts</span>
                  </div>
               </motion.div>
            )}
        </div>

        {/* Other Players List */}
        {sortedPlayers.length > 3 && (
            <div className="w-full flex flex-col gap-3 mb-16 max-w-sm">
                {sortedPlayers.slice(3).map((p, index) => (
                   <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay: 3 + (index * 0.2)}} key={p.playerId} className="bg-white/5 border border-white/10 p-4 rounded-xl flex justify-between items-center w-full shadow-lg">
                      <span className="font-bold text-lg text-zinc-300"><span className="text-zinc-500 mr-2">#{index + 4}</span> {p.username}</span>
                      <span className="font-mono text-zinc-400 font-bold">{p.score} pts</span>
                   </motion.div>
                ))}
            </div>
        )}

        {/* Start Again button */}
        {isHost ? (
           <motion.button initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} transition={{delay: 4}} onClick={resetGame} className="bg-white text-black hover:bg-gray-200 font-black px-16 py-5 rounded-full text-xl uppercase tracking-widest shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_rgba(255,255,255,0.5)] transition-all active:scale-95">
             Start Again
           </motion.button>
        ) : (
           <motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay: 4}} className="text-zinc-500 font-medium text-lg tracking-wide uppercase">Waiting for host to restart...</motion.p>
        )}
     </div>
  )
}
