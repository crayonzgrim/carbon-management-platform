'use client';

import { ReportEditor } from '@/components/reports/ReportEditor';
import { ReportList } from '@/components/reports/ReportList';
import { Skeleton } from '@/components/ui/skeleton';
import { useReports } from '@/hooks/useReports';
import { useFiltersStore } from '@/store/filters';
import type { Post } from '@/types/domain';
import { useState } from 'react';

export default function ReportsPage() {
  const { selectedCompanyId } = useFiltersStore();
  const {
    data: posts,
    isPending,
    isError,
    error,
    refetch
  } = useReports(selectedCompanyId);
  const [editingPost, setEditingPost] = useState<Post | null>(null);

  const handleEdit = (post: Post) => {
    setEditingPost(post);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setEditingPost(null);
  };

  const handleSaved = () => {
    setEditingPost(null);
  };

  return (
    <div className="space-y-4 max-w-5xl">
      <ReportEditor
        key={editingPost?.id ?? 'new-report'}
        companyId={selectedCompanyId}
        editingPost={editingPost}
        onCancelAction={handleCancel}
        onSavedAction={handleSaved}
      />

      {isError ? (
        <div className="bg-card border border-border rounded-lg p-5 flex flex-col items-center gap-3">
          <p className="text-sm text-destructive">
            {error?.message ?? '데이터를 불러오는 중 오류가 발생했습니다.'}
          </p>
          <button
            onClick={() => void refetch()}
            className="text-xs border border-border rounded-md px-3 py-1.5 hover:bg-muted transition-colors"
          >
            다시 시도
          </button>
        </div>
      ) : isPending ? (
        <div className="space-y-2">
          <Skeleton className="h-20 rounded-lg" />
          <Skeleton className="h-20 rounded-lg" />
        </div>
      ) : (
        <ReportList
          posts={posts}
          companyId={selectedCompanyId}
          editingId={editingPost?.id ?? null}
          onEditAction={handleEdit}
        />
      )}
    </div>
  );
}
