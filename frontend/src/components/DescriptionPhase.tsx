import { useGameStore } from '@/store/gameStore';
import { useSocket } from '@/lib/socket/SocketProvider';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Send, Clock } from 'lucide-react';

export default function DescriptionPhase() {
  const { gameState, playerId } = useGameStore();
  const { socket } = useSocket();
  const [text, setText] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);

  const isMyTurn = gameState?.currentTurnPlayerId === playerId;
  const currentTurnPlayer = gameState?.players.find(p => p.playerId === gameState?.currentTurnPlayerId);
  const myPlayer = gameState?.players.find(p => p.playerId === playerId);

  const isHost = gameState?.players.find(p => p.playerId === playerId)?.isHost;

  useEffect(() => {
    if (!gameState?.turnEndTime) return;
    const updateTimer = () => {
      const remaining = Math.max(0, Math.ceil((gameState.turnEndTime! - Date.now()) / 1000));
      setTimeLeft(remaining);
      
      if (remaining === 0) {
          if (gameState.currentTurnPlayerId === playerId) {
              socket?.emit('submit_description', { roomId: gameState.roomId, playerId, text: 'Skipped turn.' });
          } else if (gameState.currentTurnPlayerId === 'DONE' && isHost) {
              socket?.emit('start_voting', { roomId: gameState.roomId });
          }
      }
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [gameState?.turnEndTime, gameState?.currentTurnPlayerId, playerId, isHost, socket, gameState?.roomId]);

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!text.trim() || !isMyTurn || !socket || !gameState?.roomId) return;
    socket.emit('submit_description', { roomId: gameState.roomId, playerId, text });
    setText('');
  };

  if (!gameState) return null;

  return (
    <div className="flex flex-col items-center max-w-3xl mx-auto w-full min-h-full pt-6 pb-24 px-4 relative z-10 flex-1">
      {/* Header Info */}
      <div className="flex justify-between items-center w-full bg-white/5 border border-white/10 rounded-2xl p-4 md:px-6 mb-8 backdrop-blur-md">
        <div className="flex items-center gap-4">
           {myPlayer?.isImposter ? (
             <div className="bg-rose-500/20 text-rose-300 px-3 py-1 rounded-md text-sm font-bold border border-rose-500/30 shadow-[0_0_15px_rgba(225,29,72,0.2)]">
               IMPOSTER
             </div>
           ) : (
             <div className="bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-md text-sm font-bold border border-indigo-500/30">
               WORD: <span className="text-white ml-2 tracking-widest bg-white/10 px-2 py-0.5 rounded">{myPlayer?.word}</span>
             </div>
           )}
           <div className="hidden md:block text-zinc-500 text-sm font-medium">Round {gameState.currentRound}/{gameState.settings.totalRounds}</div>
        </div>
        <div className="flex items-center gap-2 text-indigo-400 font-mono text-xl font-bold bg-indigo-500/10 px-4 py-2 rounded-xl">
           <Clock size={20} /> {timeLeft}s
        </div>
      </div>

      <AnimatePresence mode="popLayout">
        <motion.h2 
          key={gameState.currentTurnPlayerId}
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          className="text-xl md:text-2xl font-semibold mb-6 flex gap-2 w-full text-center items-center justify-center"
        >
          {gameState.currentTurnPlayerId === 'DONE' ? (
            <span className="text-rose-300">Descriptions complete. Voting starts soon...</span>
          ) : isMyTurn ? (
            <span className="text-emerald-400 ml-2">It's your turn! Describe the word.</span>
          ) : (
            <span className="text-zinc-400">Waiting for <span className="text-white font-bold mx-1">{currentTurnPlayer?.username}</span>...</span>
          )}
        </motion.h2>
      </AnimatePresence>

      {/* Description Feed */}
      <div className="flex-1 w-full flex flex-col gap-4 overflow-y-auto custom-scrollbar pr-2 mb-4 pb-20">
        {gameState.descriptions.map((desc, idx) => {
           const p = gameState.players.find(pl => pl.playerId === desc.playerId);
           const isMe = p?.playerId === playerId;
           return (
             <motion.div initial={{opacity:0, scale:0.95, y:20}} animate={{opacity:1, scale:1, y:0}} key={idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className={`text-xs mb-1 font-medium px-2 ${isMe ? 'text-indigo-300/80' : 'text-zinc-500'}`}>{p?.username}</div>
                <div className={`px-5 py-3 rounded-2xl max-w-[85%] text-sm md:text-base shadow-xl border ${isMe ? 'bg-indigo-600 text-white rounded-tr-none border-indigo-500/50' : 'bg-white/5 text-zinc-100 rounded-tl-none border-white/10 backdrop-blur-sm'}`}>
                   {desc.text}
                </div>
             </motion.div>
           );
        })}
      </div>

      {/* Input Box fixed at bottom */}
      <div className="fixed bottom-0 left-0 w-full p-4 md:p-6 bg-gradient-to-t from-black via-black/80 to-transparent z-20">
         {gameState.currentTurnPlayerId === 'DONE' ? (
           <div className="max-w-3xl mx-auto flex flex-col items-center">
             <div className="text-zinc-300 font-medium mb-4">Voting begins in {timeLeft}s...</div>
             {isHost && (
                <button onClick={() => socket?.emit('start_voting', { roomId: gameState.roomId })} className="bg-rose-600 hover:bg-rose-500 text-white font-bold py-4 px-12 rounded-full shadow-[0_0_30px_rgba(225,29,72,0.4)] transition-all">
                  Force Start Voting
                </button>
             )}
           </div>
         ) : (
           <form onSubmit={submit} className="relative max-w-3xl mx-auto flex items-center">
              <input 
                type="text" 
                maxLength={60} 
                disabled={!isMyTurn}
                value={text} 
                onChange={e => setText(e.target.value)}
                placeholder={isMyTurn ? "Type a cryptic description..." : "Not your turn..."}
                className="w-full bg-zinc-900 border border-white/20 rounded-full px-6 py-4 md:py-5 text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium disabled:opacity-50 md:text-lg shadow-2xl"
              />
              <button 
                type="submit" 
                disabled={!isMyTurn || !text.trim()} 
                className="absolute right-2 md:right-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-700 text-white p-3 rounded-full transition-all flex items-center justify-center disabled:opacity-50 active:scale-95 shadow-[0_0_15px_rgba(79,70,229,0.5)] disabled:shadow-none"
              >
                <Send size={20} />
              </button>
           </form>
         )}
      </div>
    </div>
  );
}
