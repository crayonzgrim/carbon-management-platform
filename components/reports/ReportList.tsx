'use client';

import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogPopup,
  AlertDialogPortal,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { useDeleteReport } from '@/hooks/useReports';
import type { Post } from '@/types/domain';
import { Loader2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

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
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [reportToDelete, setReportToDelete] = useState<Post | null>(null);

  const deleteMutation = useDeleteReport(companyId);

  const handleDelete = async (post: Post) => {
    const { id } = post;

    setDeletingIds((prev) => new Set(prev).add(id));

    try {
      await deleteMutation.mutateAsync(id);
      setReportToDelete(null);
    } catch {
      toast.error('서버 오류', {
        description: '보고서를 삭제하지 못했습니다.'
      });
      setReportToDelete(null);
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

  const isConfirmingDelete =
    reportToDelete !== null && deletingIds.has(reportToDelete.id);

  return (
    <>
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
                    onClick={() => setReportToDelete(post)}
                    disabled={isDeleting}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    aria-label="보고서 삭제"
                    title="삭제"
                  >
                    {isDeleting ? (
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <AlertDialog
        open={reportToDelete !== null}
        onOpenChange={(open) => {
          if (!open && !isConfirmingDelete) {
            setReportToDelete(null);
          }
        }}
      >
        <AlertDialogPortal>
          <AlertDialogBackdrop />
          <AlertDialogPopup>
            <AlertDialogTitle>보고서를 삭제할까요?</AlertDialogTitle>
            <AlertDialogDescription>
              삭제한 보고서는 목록에서 제거되며 다시 복구할 수 없습니다.
            </AlertDialogDescription>

            {reportToDelete && (
              <div className="mt-4 rounded-md border border-border bg-muted/30 p-3 text-xs">
                <dl className="grid grid-cols-[4rem_1fr] gap-x-3 gap-y-1">
                  <dt className="text-muted-foreground">기간</dt>
                  <dd className="text-foreground tabular-nums">
                    {reportToDelete.dateTime}
                  </dd>
                  <dt className="text-muted-foreground">제목</dt>
                  <dd className="truncate text-foreground">
                    {reportToDelete.title}
                  </dd>
                </dl>
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <AlertDialogClose disabled={isConfirmingDelete}>
                취소
              </AlertDialogClose>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  if (reportToDelete) {
                    void handleDelete(reportToDelete);
                  }
                }}
                disabled={isConfirmingDelete || reportToDelete === null}
              >
                {isConfirmingDelete && (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                )}
                삭제
              </Button>
            </div>
          </AlertDialogPopup>
        </AlertDialogPortal>
      </AlertDialog>
    </>
  );
}
