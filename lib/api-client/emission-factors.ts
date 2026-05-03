import type { EmissionFactor } from '@/types/domain';

async function readJson<T>(response: Response): Promise<T> {
  const data = (await response.json()) as T & { message?: string };

  if (!response.ok) {
    throw new Error(data.message ?? '서버 오류');
  }

  return data;
}

export async function fetchEmissionFactors(): Promise<EmissionFactor[]> {
  const response = await fetch('/api/emission-factors');
  const data = await readJson<{ emissionFactors: EmissionFactor[] }>(response);

  return data.emissionFactors;
}
