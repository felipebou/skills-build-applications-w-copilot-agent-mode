import { getJson } from '../api/client.js';
import { useApiData } from '../hooks/useApiData.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };
type LeaderboardResponse = { leaderboard: LeaderboardEntry[] };

export default function Leaderboard() {
  const { data, isLoading, hasError } = useApiData<LeaderboardResponse>('/api/leaderboard', getJson<LeaderboardResponse>);
  const leaderboard = data?.leaderboard ?? [];

  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      isLoading={isLoading}
      hasError={hasError}
      isEmpty={Boolean(data && leaderboard.length === 0)}
      emptyMessage="No leaderboard rankings yet."
    >
      {leaderboard.length > 0 && (
        <ol>
          {leaderboard.map((entry) => (
            <li key={`${entry.rank}-${entry.teamName}`}>
              {entry.teamName}: {entry.totalPoints} points
            </li>
          ))}
        </ol>
      )}
    </CapabilityCard>
  );
}
