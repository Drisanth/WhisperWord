import { useGameStore } from '@/store/gameStore';
import { useSocket } from '@/lib/socket/SocketProvider';
import { motion } from 'framer-motion';
import { Users, Settings, Play, Copy, Check } from 'lucide-react';
import { useState } from 'react';

export default function Lobby() {
  const { gameState, playerId } = useGameStore();
  const { socket } = useSocket();
  const [copied, setCopied] = useState(false);

  const isHost = gameState?.players.find(p => p.playerId === playerId)?.isHost;
  const roomId = gameState?.roomId;

  const copyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/room/${roomId}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const startGame = () => {
    if (socket && roomId) {
      socket.emit('start_game', { roomId, playerId });
    }
  };

  if (!gameState) return null;

  return (
    <div className="relative z-10 px-4 py-6 md:p-8 max-w-5xl mx-auto flex flex-col md:flex-row gap-6 w-full items-center">
      <div className="flex-1 w-full bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl overflow-hidden self-stretch flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2"><Users className="text-indigo-400" /> Players {gameState.players.length}/{gameState.settings.maxPlayers}</h2>
          <button onClick={copyLink} className="flex flex-row items-center gap-2 bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/40 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors">
            {copied ? <Check size={16} /> : <Copy size={16} />}
            Room Code: {roomId}
          </button>
        </div>

        <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar">
          {gameState.players.map((p) => (
            <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} key={p.playerId} className={`p-4 rounded-xl flex items-center justify-between ${p.playerId === playerId ? 'bg-indigo-600/20 border border-indigo-500/30 shadow-[inset_0_0_15px_rgba(79,70,229,0.1)]' : 'bg-black/40 border border-white/5'}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-rose-500 flex items-center justify-center font-bold text-lg shadow-lg">
                  {p.username.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-zinc-100">{p.username} {p.playerId === playerId && <span className="text-indigo-400 text-xs ml-1">(You)</span>}</p>
                  <p className="text-xs text-zinc-500 flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${p.isConnected ? 'bg-emerald-500' : 'bg-red-500'}`} />
                    {p.isConnected ? 'Connected' : 'Disconnected'}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 items-center">
                {p.isHost && <span className="text-[10px] uppercase tracking-wider bg-yellow-500/10 text-yellow-500 px-2.5 py-1 rounded-md font-bold border border-yellow-500/20">HOST</span>}
                {isHost && !p.isHost && (
                   <button onClick={() => socket?.emit('kick_player', { roomId, playerId, targetId: p.playerId })} className="text-[10px] uppercase tracking-wider bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 px-2.5 py-1 rounded-md font-bold border border-rose-500/20 transition-all">KICK</button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="flex-1 w-full bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl flex flex-col justify-between self-stretch">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2 mb-6"><Settings className="text-rose-400" /> Settings</h2>
          <div className="space-y-4 text-zinc-300 bg-black/30 p-6 rounded-2xl border border-white/5">
             <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="font-medium text-zinc-400">Rounds</span>
                {isHost ? (
                    <select value={gameState.settings.totalRounds} onChange={e => socket?.emit('update_settings', { roomId, playerId, settings: { totalRounds: parseInt(e.target.value) } })} className="bg-zinc-800 text-white rounded p-1 text-sm border border-white/20 outline-none">
                       <option value={3}>3 Rounds</option>
                       <option value={5}>5 Rounds</option>
                       <option value={7}>7 Rounds</option>
                       <option value={10}>10 Rounds</option>
                    </select>
                ) : (
                    <span className="font-mono text-white text-lg">{gameState.settings.totalRounds}</span>
                )}
             </div>
             <div className="flex justify-between items-center border-b border-white/5 py-3">
                <span className="font-medium text-zinc-400">Turn Timer</span>
                {isHost ? (
                    <select value={gameState.settings.turnTimerSeconds} onChange={e => socket?.emit('update_settings', { roomId, playerId, settings: { turnTimerSeconds: parseInt(e.target.value) } })} className="bg-zinc-800 text-white rounded p-1 text-sm border border-white/20 outline-none">
                       <option value={15}>15s</option>
                       <option value={30}>30s</option>
                       <option value={45}>45s</option>
                       <option value={60}>60s</option>
                    </select>
                ) : (
                    <span className="font-mono text-white text-lg">{gameState.settings.turnTimerSeconds}s</span>
                )}
             </div>
             <div className="flex justify-between items-center border-b border-white/5 py-3">
                <span className="font-medium text-zinc-400">Category</span>
                {isHost ? (
                    <select value={gameState.settings.category} onChange={e => socket?.emit('update_settings', { roomId, playerId, settings: { category: e.target.value } })} className="bg-zinc-800 text-white rounded p-1 text-sm border border-white/20 outline-none">
                       <option value="general">General</option>
                       <option value="animals">Animals</option>
                       <option value="food">Food</option>
                       <option value="locations">Locations</option>
                    </select>
                ) : (
                    <span className="font-mono text-white text-lg capitalize">{gameState.settings.category}</span>
                )}
             </div>
             <div className="flex justify-between items-center border-b border-white/5 py-3">
                <span className="font-medium text-zinc-400">Difficulty</span>
                {isHost ? (
                    <select value={gameState.settings.difficulty} onChange={e => socket?.emit('update_settings', { roomId, playerId, settings: { difficulty: e.target.value } })} className="bg-zinc-800 text-white rounded p-1 text-sm border border-white/20 outline-none">
                       <option value="easy">Easy</option>
                       <option value="medium">Medium</option>
                       <option value="hard">Hard</option>
                    </select>
                ) : (
                    <span className="font-mono text-white text-lg capitalize">{gameState.settings.difficulty}</span>
                )}
             </div>
             <div className="flex justify-between items-center pt-3">
                <span className="font-medium text-zinc-400">Multiple Imposters</span>
                {isHost ? (
                    <input type="checkbox" checked={gameState.settings.multipleImposters} onChange={e => socket?.emit('update_settings', { roomId, playerId, settings: { multipleImposters: e.target.checked } })} className="w-5 h-5 accent-indigo-500 rounded cursor-pointer" />
                ) : (
                    <span className="font-mono text-white text-lg">{gameState.settings.multipleImposters ? 'Yes' : 'No'}</span>
                )}
             </div>
             <div className="flex justify-between items-center pt-3 border-t border-white/5 mt-3">
                <span className="font-medium text-zinc-400">Imposter Decoy Hint</span>
                {isHost ? (
                    <input type="checkbox" checked={gameState.settings.fakeHintMode} onChange={e => socket?.emit('update_settings', { roomId, playerId, settings: { fakeHintMode: e.target.checked } })} className="w-5 h-5 accent-rose-500 rounded cursor-pointer" />
                ) : (
                    <span className="font-mono text-white text-lg">{gameState.settings.fakeHintMode ? 'Yes' : 'No'}</span>
                )}
             </div>
          </div>
        </div>

        {isHost ? (
          <button onClick={startGame} className="mt-8 w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-xl flex justify-center items-center gap-2 shadow-[0_0_30px_rgba(79,70,229,0.3)] hover:shadow-[0_0_40px_rgba(79,70,229,0.5)] transition-all active:scale-[0.98]">
            <Play fill="currentColor" size={20} /> Start Game
          </button>
        ) : (
          <div className="mt-8 text-center text-zinc-400 p-4 border border-dashed border-white/10 rounded-xl bg-white/5">
            Waiting for host to start...
          </div>
        )}
      </div>
    </div>
  );
}
