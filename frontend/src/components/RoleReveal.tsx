import { useGameStore } from '@/store/gameStore';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useSocket } from '@/lib/socket/SocketProvider';

export default function RoleReveal() {
  const { gameState, playerId } = useGameStore();
  const { socket } = useSocket();
  const [showRole, setShowRole] = useState(false);

  const myPlayer = gameState?.players.find(p => p.playerId === playerId);
  const isHost = myPlayer?.isHost;

  useEffect(() => {
    const t = setTimeout(() => setShowRole(true), 2500);
    return () => clearTimeout(t);
  }, []);

  const proceedToGame = () => {
    if (socket && isHost && gameState?.roomId) {
      socket.emit('start_description', { roomId: gameState.roomId });
    }
  };

  if (!myPlayer) return null;

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] p-4 md:p-8 text-center relative z-10 w-full flex-1">
      <AnimatePresence mode="wait">
        {!showRole ? (
          <motion.div key="shuffling" initial={{opacity:0, scale:0.8}} animate={{opacity:1, scale:1}} exit={{opacity:0, scale:1.2}} transition={{duration: 0.5}} className="flex flex-col items-center gap-8">
            <div className="relative w-32 h-32 flex items-center justify-center">
               <div className="absolute inset-0 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
               <div className="absolute inset-4 border-4 border-rose-500/30 border-b-rose-500 rounded-full animate-spin-reverse"></div>
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-white/70 tracking-widest">ASSIGNING ROLES...</h2>
          </motion.div>
        ) : (
          <motion.div key="reveal" initial={{opacity:0, scale:0.5, y:50}} animate={{opacity:1, scale:1, y:0}} transition={{type:'spring', bounce:0.5, duration:1}} className="flex flex-col items-center gap-6 max-w-2xl w-full">
            {myPlayer.isImposter ? (
              <div className="bg-rose-600/10 border border-rose-500/30 p-10 md:p-16 rounded-[40px] w-full shadow-[0_0_120px_rgba(225,29,72,0.2)]">
                <h1 className="text-5xl md:text-8xl font-black text-rose-500 mb-4 tracking-tighter drop-shadow-2xl">IMPOSTER</h1>
                <p className="text-xl md:text-2xl text-rose-200/70 font-medium">Blend in. Don't get caught.</p>
                {myPlayer.fakeHint ? (
                  <div className="mt-10 p-6 bg-black/60 rounded-2xl border border-rose-900/50 backdrop-blur-md shadow-inner">
                     <p className="text-rose-400/80 text-sm font-bold uppercase tracking-widest mb-2">Decoy Hint Word</p>
                     <p className="text-3xl text-rose-300 font-serif italic drop-shadow">{myPlayer.fakeHint}</p>
                  </div>
                ) : (
                  <div className="mt-10 p-6 bg-black/60 rounded-2xl border border-rose-900/50 backdrop-blur-md">
                     <p className="text-rose-400/80 text-sm font-bold uppercase tracking-widest">You have no hint.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-indigo-600/10 border border-indigo-500/30 p-10 md:p-16 rounded-[40px] w-full shadow-[0_0_120px_rgba(79,70,229,0.2)]">
                <h1 className="text-lg md:text-2xl font-bold text-indigo-300 mb-8 tracking-widest uppercase">The Secret Word Is</h1>
                <p className="text-5xl md:text-7xl font-black text-white bg-gradient-to-br from-indigo-300 via-white to-cyan-300 bg-clip-text text-transparent">{myPlayer.word}</p>
              </div>
            )}

            {isHost ? (
              <motion.button initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay:2.5, duration:0.5}} onClick={proceedToGame} className="mt-8 bg-white text-black hover:bg-gray-200 font-extrabold py-4 px-12 rounded-full transition-all active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.2)] text-lg uppercase tracking-wide">
                Begin Phase
              </motion.button>
            ) : (
              <motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay:2.5}} className="mt-8 text-zinc-500 font-medium tracking-wide">
                Waiting for host to begin...
              </motion.p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
