import { getEmissionFactors } from '@/lib/api';
import { NextResponse } from 'next/server';

export async function GET() {
  const emissionFactors = await getEmissionFactors();

  return NextResponse.json({ emissionFactors });
}
