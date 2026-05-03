'use client';

import { EmptyState } from '@/components/ui/empty-state';
import { useDeleteActivity } from '@/hooks/useActivities';
import { ACTIVITY_TYPE_COLOR, ACTIVITY_TYPE_LABEL } from '@/lib/constants';
import type { Activity } from '@/types/domain';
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
        <table className="w-full text-xs">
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
              <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">
                수량
              </th>
              <th className="px-4 py-2.5 text-left font-medium text-muted-foreground w-8" />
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
                  <td className="px-4 py-2.5 text-foreground">
                    {activity.productName}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground">
                    {activity.productCode}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground">
                    {activity.description}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-foreground">
                    {activity.quantity.toLocaleString()}{' '}
                    <span className="text-muted-foreground">
                      {activity.unit}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex flex-col items-end gap-1">
                      <button
                        onClick={() => void handleDelete(activity.id)}
                        disabled={isDeleting}
                        className="text-muted-foreground hover:text-destructive disabled:opacity-40 transition-colors"
                        aria-label="삭제"
                      >
                        {isDeleting ? '···' : '삭제'}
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
