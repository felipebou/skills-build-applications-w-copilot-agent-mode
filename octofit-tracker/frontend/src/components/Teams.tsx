import { getJson } from '../api/client.js';
import { useApiData } from '../hooks/useApiData.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; members: string[]; memberNames?: string[] };
type TeamsResponse = { teams: Team[] };

export default function Teams() {
  const { data, isLoading, hasError } = useApiData<TeamsResponse>('/api/teams', getJson<TeamsResponse>);
  const teams = data?.teams ?? [];

  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      isLoading={isLoading}
      hasError={hasError}
      isEmpty={Boolean(data && teams.length === 0)}
      emptyMessage="No teams yet."
    >
      {teams.length > 0 && (
        <ul>
          {teams.map((team, index) => (
            <li key={`${team.name}-${index}`}>
              <strong>{team.name}</strong>
              {(team.memberNames ?? team.members).length > 0 && (
                <span> — Members: {(team.memberNames ?? team.members).join(', ')}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
