import { useGameStore } from '@/store/gameStore';
import RoleReveal from './RoleReveal';
import DescriptionPhase from './DescriptionPhase';
import VotingPhase from './VotingPhase';
import ResultPhase from './ResultPhase';
import LeaderboardPhase from './LeaderboardPhase';

export default function GameBoard() {
  const { gameState } = useGameStore();

  if (!gameState) return null;

  return (
    <div className="relative z-10 w-full flex flex-col min-h-screen">
      {gameState.phase === 'ROLE_ASSIGNMENT' && <RoleReveal />}
      {gameState.phase === 'DESCRIPTION' && <DescriptionPhase />}
      {gameState.phase === 'VOTING' && <VotingPhase />}
      {gameState.phase === 'RESULT' && <ResultPhase />}
      {gameState.phase === 'END_GAME' && <LeaderboardPhase />}
    </div>
  );
}
