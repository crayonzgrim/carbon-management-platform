import type { Post } from '@/types/domain';

async function readJson<T>(response: Response): Promise<T> {
  const data = (await response.json()) as T & { message?: string };

  if (!response.ok) {
    throw new Error(data.message ?? '서버 오류');
  }

  return data;
}

export async function fetchReports(companyId: string): Promise<Post[]> {
  const params = new URLSearchParams({ companyId });
  const response = await fetch(`/api/reports?${params.toString()}`);
  const data = await readJson<{ posts: Post[] }>(response);

  return data.posts;
}

export async function createReportRequest(
  input: Omit<Post, 'id'>
): Promise<Post> {
  const response = await fetch('/api/reports', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });
  const data = await readJson<{ post: Post }>(response);

  return data.post;
}

export async function updateReportRequest(
  id: string,
  input: Partial<Omit<Post, 'id'>>
): Promise<Post> {
  const response = await fetch('/api/reports', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, ...input })
  });
  const data = await readJson<{ post: Post }>(response);

  return data.post;
}

export async function deleteReportRequest(id: string): Promise<void> {
  const params = new URLSearchParams({ id });
  const response = await fetch(`/api/reports?${params.toString()}`, {
    method: 'DELETE'
  });

  if (!response.ok) {
    const data = (await response.json()) as { message?: string };
    throw new Error(data.message ?? '서버 오류');
  }
}
