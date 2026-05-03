'use client';

import { EmptyState } from '@/components/ui/empty-state';
import { useDeleteReport } from '@/hooks/useReports';
import type { Post } from '@/types/domain';
import { useState } from 'react';

type ReportListProps = {
  readonly posts: readonly Post[];
  readonly companyId: string;
  readonly editingId: string | null;
  readonly onEditAction: (post: Post) => void;
};

export function ReportList({
  posts,
  companyId,
  editingId,
  onEditAction
}: ReportListProps) {
  const [deleteErrors, setDeleteErrors] = useState<Record<string, string>>({});
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  const deleteMutation = useDeleteReport(companyId);

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('이 보고서를 삭제할까요?');
    if (!confirmed) return;

    setDeletingIds((prev) => new Set(prev).add(id));
    setDeleteErrors((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });

    try {
      await deleteMutation.mutateAsync(id);
    } catch (err) {
      setDeleteErrors((prev) => ({
        ...prev,
        [id]: err instanceof Error ? err.message : '삭제 중 오류가 발생했습니다'
      }));
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  if (posts.length === 0) {
    return (
      <div className="bg-card border border-border rounded-lg">
        <EmptyState
          title="등록된 보고서가 없습니다"
          description="위 폼을 통해 보고서를 작성해주세요"
        />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {posts.map((post) => {
        const isDeleting = deletingIds.has(post.id);
        const isCurrentlyEditing = editingId === post.id;

        return (
          <div
            key={post.id}
            className={`bg-card border rounded-lg p-4 transition-colors ${
              isCurrentlyEditing
                ? 'border-primary/40 bg-primary/5'
                : 'border-border'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {post.dateTime}
                  </span>
                </div>
                <h3 className="text-sm font-medium text-foreground truncate">
                  {post.title}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                  {post.content}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onEditAction(post)}
                  disabled={isDeleting}
                  className="text-xs text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-40 transition-colors"
                >
                  수정
                </button>
                <button
                  onClick={() => void handleDelete(post.id)}
                  disabled={isDeleting}
                  className="text-xs text-muted-foreground hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-40 transition-colors"
                >
                  {isDeleting ? '삭제 중…' : '삭제'}
                </button>
              </div>
            </div>

            {deleteErrors[post.id] && (
              <p aria-live="polite" className="mt-2 text-xs text-destructive">
                {deleteErrors[post.id]}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
