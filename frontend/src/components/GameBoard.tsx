import { useGameStore } from '@/store/gameStore';
import RoleReveal from './RoleReveal';
import DescriptionPhase from './DescriptionPhase';
import VotingPhase from './VotingPhase';
import ResultPhase from './ResultPhase';
import LeaderboardPhase from './LeaderboardPhase';

export default function GameBoard() {
  const { gameState, playerId } = useGameStore();

  if (!gameState) return null;

  const myPlayer = gameState.players.find(p => p.playerId === playerId);

  return (
    <div className="relative z-10 w-full flex flex-col min-h-screen">
      {myPlayer?.isSpectator && (
         <div className="absolute top-12 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm px-4">
             <div className="bg-amber-500/90 text-black font-black text-sm md:text-base px-6 py-3 rounded-full shadow-[0_0_30px_rgba(245,158,11,0.5)] text-center tracking-wide">
                SPECTATING UNTIL NEXT ROUND
             </div>
         </div>
      )}
      {gameState.phase === 'ROLE_ASSIGNMENT' && <RoleReveal />}
      {gameState.phase === 'DESCRIPTION' && <DescriptionPhase />}
      {gameState.phase === 'VOTING' && <VotingPhase />}
      {gameState.phase === 'RESULT' && <ResultPhase />}
      {gameState.phase === 'END_GAME' && <LeaderboardPhase />}
    </div>
  );
}
