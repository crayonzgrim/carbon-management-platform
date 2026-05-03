'use client';

import { EmptyState } from '@/components/ui/empty-state';
import { useDeleteActivity } from '@/hooks/useActivities';
import { ACTIVITY_TYPE_COLOR, ACTIVITY_TYPE_LABEL } from '@/lib/constants';
import type { Activity } from '@/types/domain';
import { Loader2, Trash2 } from 'lucide-react';
import { useState } from 'react';

type ActivityTableProps = {
  readonly activities: readonly Activity[];
  readonly companyId: string;
};

export function ActivityTable({ activities, companyId }: ActivityTableProps) {
  const [deleteErrors, setDeleteErrors] = useState<Record<string, string>>({});
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  const deleteMutation = useDeleteActivity(companyId);

  const handleDelete = async (id: string) => {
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

  if (activities.length === 0) {
    return (
      <div className="bg-card border border-border rounded-lg">
        <EmptyState
          title="등록된 활동 데이터가 없습니다"
          description="위 폼을 통해 활동 데이터를 추가해주세요"
        />
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full table-fixed text-xs">
          <colgroup>
            <col className="w-[16%]" />
            <col className="w-[13%]" />
            <col className="w-[16%]" />
            <col className="w-[13%]" />
            <col className="w-[22%]" />
            <col className="w-[14%]" />
            <col className="w-[6%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                일자
              </th>
              <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                유형
              </th>
              <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                제품명
              </th>
              <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                제품코드
              </th>
              <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                배출 항목
              </th>
              <th className="px-4 py-2.5 text-left font-medium text-muted-foreground whitespace-nowrap">
                수량
              </th>
              <th
                className="px-4 py-2.5 text-right font-medium text-muted-foreground w-14"
                aria-label="작업"
              />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {activities.map((activity) => {
              const isDeleting = deletingIds.has(activity.id);
              return (
                <tr
                  key={activity.id}
                  className="hover:bg-muted/20 transition-colors"
                >
                  <td className="px-4 py-2.5 text-muted-foreground tabular-nums">
                    {activity.activityDate}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="inline-flex items-center gap-1">
                      <span
                        className="inline-block h-1.5 w-1.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: ACTIVITY_TYPE_COLOR[activity.type]
                        }}
                      />
                      <span className="text-foreground">
                        {ACTIVITY_TYPE_LABEL[activity.type]}
                      </span>
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-foreground truncate">
                    {activity.productName}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground truncate">
                    {activity.productCode}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground truncate">
                    {activity.description}
                  </td>
                  <td className="px-4 py-2.5 text-left tabular-nums text-foreground whitespace-nowrap">
                    <span>{activity.quantity.toLocaleString()}</span>{' '}
                    <span className="text-muted-foreground whitespace-nowrap">
                      {activity.unit}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="flex flex-col items-end gap-1">
                      <button
                        onClick={() => void handleDelete(activity.id)}
                        disabled={isDeleting}
                        className="cursor-pointer inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        aria-label="삭제"
                        title="삭제"
                      >
                        {isDeleting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                      {deleteErrors[activity.id] && (
                        <span className="text-destructive text-xs whitespace-nowrap">
                          {deleteErrors[activity.id]}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
