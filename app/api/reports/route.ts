import { createPost, deletePost, getPosts, updatePost } from '@/lib/api';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const ReportInputSchema = z.object({
  title: z.string().min(1),
  resourceUid: z.string().min(1),
  dateTime: z.string().regex(/^\d{4}-\d{2}$/),
  content: z.string().min(1)
});

const ReportUpdateSchema = ReportInputSchema.partial().extend({
  id: z.string().min(1)
});

export async function GET(request: NextRequest) {
  const companyId = request.nextUrl.searchParams.get('companyId') ?? undefined;
  const posts = await getPosts(companyId);

  return NextResponse.json({ posts });
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const result = ReportInputSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: '보고서 데이터 형식이 올바르지 않습니다.' },
        { status: 400 }
      );
    }

    const post = await createPost(result.data);
    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { message: err instanceof Error ? err.message : '서버 오류' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body: unknown = await request.json();
    const result = ReportUpdateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: '보고서 데이터 형식이 올바르지 않습니다.' },
        { status: 400 }
      );
    }

    const { id, ...input } = result.data;
    const post = await updatePost(id, input);

    return NextResponse.json({ post });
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
      { message: '삭제할 보고서 ID가 필요합니다.' },
      { status: 400 }
    );
  }

  try {
    await deletePost(id);
    return new Response(null, { status: 204 });
  } catch (err) {
    return NextResponse.json(
      { message: err instanceof Error ? err.message : '서버 오류' },
      { status: 500 }
    );
  }
}
