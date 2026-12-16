import { getJson } from '../api/client.js';
import { useApiData } from '../hooks/useApiData.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = { title: string; focus?: string; reason: string };
type WorkoutSuggestionsResponse = { suggestions: WorkoutSuggestion[] };

export default function Workouts() {
  const path = `/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`;
  const { data, isLoading, hasError } = useApiData<WorkoutSuggestionsResponse>(path, getJson<WorkoutSuggestionsResponse>);
  const suggestions = data?.suggestions ?? [];

  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      isLoading={isLoading}
      hasError={hasError}
      isEmpty={Boolean(data && suggestions.length === 0)}
      emptyMessage="No workout suggestions yet."
    >
      {suggestions.length > 0 && (
        <ul>
          {suggestions.map((suggestion, index) => (
            <li key={`${suggestion.title}-${index}`}>
              <strong>{suggestion.title}</strong>
              {suggestion.focus && <span> — {suggestion.focus}</span>}
              <p>{suggestion.reason}</p>
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
