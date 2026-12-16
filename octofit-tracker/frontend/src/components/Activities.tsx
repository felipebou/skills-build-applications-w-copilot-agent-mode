import { getJson } from '../api/client.js';
import { useApiData } from '../hooks/useApiData.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = {
  type: string;
  minutes: number;
  points: number;
};

type ActivitiesResponse = { activities: Activity[] };

export default function Activities() {
  const { data, isLoading, hasError } = useApiData<ActivitiesResponse>('/api/activities', getJson<ActivitiesResponse>);
  const activities = data?.activities ?? [];

  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      isLoading={isLoading}
      hasError={hasError}
      isEmpty={Boolean(data && activities.length === 0)}
      emptyMessage="No activities yet."
    >
      {activities.length > 0 && (
        <ul>
          {activities.map((activity, index) => (
            <li key={`${activity.type}-${index}`}>
              {activity.type}: {activity.minutes} minutes, {activity.points} points
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
