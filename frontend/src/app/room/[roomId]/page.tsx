'use client';

import { useEffect, useState, useRef } from 'react';
import { useGameStore } from '@/store/gameStore';
import { useSocket } from '@/lib/socket/SocketProvider';
import { useRouter, useParams } from 'next/navigation';
import { Mic, MicOff, Info } from 'lucide-react';
import { useVoiceChat } from '@/hooks/useVoiceChat';
import Lobby from '@/components/Lobby';
import GameBoard from '@/components/GameBoard';
import JoinModal from '@/components/JoinModal';
import RulesModal from '@/components/RulesModal';

export default function RoomPage() {
  const { gameState, playerId } = useGameStore();
  const { socket } = useSocket();
  const router = useRouter();
  const params = useParams();
  const roomId = params.roomId as string;
  const [isReady, setIsReady] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const { micEnabled, toggleMic } = useVoiceChat(socket, roomId, playerId);

  const hasReconnected = useRef(false);

  useEffect(() => {
    if (socket && playerId && !hasReconnected.current) {
        hasReconnected.current = true;
        
        if (!gameState) {
             const username = useGameStore.getState().username;
             const avatar = useGameStore.getState().avatar;
             
             socket.emit('join_room', { roomId, playerId, username, avatar }, (res: any) => {
                 if (res.success) {
                     useGameStore.getState().setGameState(res.state);
                     socket.emit('register_session', { roomId, playerId });
                 } else {
                     // If room doesn't exist or game rejected them, clear stored identity
                     useGameStore.getState().setPlayerInfo('', '', '', '');
                 }
                 setIsReady(true);
             });
        } else {
             socket.emit('register_session', { roomId, playerId });
             setIsReady(true);
        }
    } else if (!playerId && socket) {
        setIsReady(true);
    }
  }, [playerId, roomId, socket, gameState]);

  if (!isReady) {
    return <div className="flex h-screen items-center justify-center text-zinc-400 bg-black">Loading...</div>;
  }

  if (!playerId) {
      return <JoinModal roomId={roomId} onJoin={() => {}} />
  }

  if (!gameState) {
    return <div className="flex h-screen items-center justify-center text-zinc-400 bg-black">Loading Room State...</div>;
  }

  const isHost = gameState?.players.find(p => p.playerId === playerId)?.isHost;

  return (
    <div className="min-h-screen bg-black text-white relative font-[family-name:var(--font-geist-sans)] flex flex-col">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-rose-600/10 blur-[120px] rounded-full pointer-events-none" />

      <RulesModal isOpen={showRules} onClose={() => setShowRules(false)} />

      {/* Top Bar / Header */}
      <div className="flex w-full justify-between items-center p-4 md:p-6 z-50 absolute top-0 left-0 pointer-events-none">
         <div className="pointer-events-auto">
             {isHost && gameState.phase !== 'LOBBY' && gameState.phase !== 'END_GAME' && (
                <button 
                  onClick={() => socket?.emit('end_game', { roomId, playerId })}
                  className="bg-rose-600/80 hover:bg-rose-500 text-white px-4 py-2 rounded-xl font-bold backdrop-blur shadow-lg border border-rose-500/50 transition-all text-sm uppercase tracking-widest"
                >
                   End Game
                </button>
             )}
         </div>
         <div className="flex gap-3 pointer-events-auto items-center">
             <button 
                onClick={() => setShowRules(true)}
                className="p-3.5 rounded-full backdrop-blur-xl border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white transition-all"
                title="How to Play"
             >
                <Info size={24} />
             </button>
             <button 
                onClick={toggleMic} 
                className={`p-3.5 rounded-full backdrop-blur-xl border border-white/10 transition-all ${micEnabled ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 shadow-[0_0_20px_rgba(52,211,153,0.3)]' : 'bg-rose-500/20 text-rose-400 border-rose-500/30'}`}
             >
               {micEnabled ? <Mic size={24} /> : <MicOff size={24} />}
             </button>
         </div>
      </div>

      <div className="flex-1 w-full pt-20">
         {gameState.phase === 'LOBBY' && <Lobby />}
         {gameState.phase !== 'LOBBY' && <GameBoard />}
      </div>
    </div>
  );
}
