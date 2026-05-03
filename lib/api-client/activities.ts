import type { Activity } from '@/types/domain';

type ActivityInput = Omit<Activity, 'id' | 'yearMonth'>;

async function readJson<T>(response: Response): Promise<T> {
  const data = (await response.json()) as T & { message?: string };

  if (!response.ok) {
    throw new Error(data.message ?? '서버 오류');
  }

  return data;
}

export async function fetchActivities(companyId: string): Promise<Activity[]> {
  const params = new URLSearchParams({ companyId });
  const response = await fetch(`/api/activities?${params.toString()}`);
  const data = await readJson<{ activities: Activity[] }>(response);

  return data.activities;
}

export async function createActivityRequest(
  input: ActivityInput
): Promise<Activity> {
  const response = await fetch('/api/activities', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });
  const data = await readJson<{ activity: Activity }>(response);

  return data.activity;
}

export async function createActivitiesRequest(
  activities: readonly ActivityInput[]
): Promise<Activity[]> {
  const response = await fetch('/api/activities', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ activities })
  });
  const data = await readJson<{ activities: Activity[] }>(response);

  return data.activities;
}

export async function deleteActivityRequest(id: string): Promise<void> {
  const params = new URLSearchParams({ id });
  const response = await fetch(`/api/activities?${params.toString()}`, {
    method: 'DELETE'
  });

  if (!response.ok) {
    const data = (await response.json()) as { message?: string };
    throw new Error(data.message ?? '서버 오류');
  }
}
