import {
  createActivities,
  createActivity,
  deleteActivity,
  getActivities
} from '@/lib/api';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const ActivityInputSchema = z.object({
  companyId: z.string().min(1),
  activityDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  type: z.enum(['electricity', 'raw_material', 'transport']),
  description: z.string().min(1),
  quantity: z.number().positive(),
  unit: z.enum(['kWh', 'kg', 'ton-km'])
});

const BulkActivityInputSchema = z.object({
  activities: z.array(ActivityInputSchema).min(1)
});

export async function GET(request: NextRequest) {
  const companyId = request.nextUrl.searchParams.get('companyId') ?? undefined;
  const activities = await getActivities(companyId);

  return NextResponse.json({ activities });
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const bulkResult = BulkActivityInputSchema.safeParse(body);

    if (bulkResult.success) {
      const activities = await createActivities(bulkResult.data.activities);
      return NextResponse.json({ activities }, { status: 201 });
    }

    const singleResult = ActivityInputSchema.safeParse(body);
    if (!singleResult.success) {
      return NextResponse.json(
        { message: '활동 데이터 형식이 올바르지 않습니다.' },
        { status: 400 }
      );
    }

    const activity = await createActivity(singleResult.data);
    return NextResponse.json({ activity }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { message: err instanceof Error ? err.message : '서버 오류' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('id');

  if (!id) {
    return NextResponse.json(
      { message: '삭제할 활동 ID가 필요합니다.' },
      { status: 400 }
    );
  }

  try {
    await deleteActivity(id);
    return new Response(null, { status: 204 });
  } catch (err) {
    return NextResponse.json(
      { message: err instanceof Error ? err.message : '서버 오류' },
      { status: 500 }
    );
  }
}
