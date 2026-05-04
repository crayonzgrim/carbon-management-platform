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
import { useDeleteActivity } from '@/hooks/useActivities';
import { ACTIVITY_TYPE_COLOR, ACTIVITY_TYPE_LABEL } from '@/lib/constants';
import type { Activity, ActivityType, ActivityUnit } from '@/types/domain';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  useReactTable
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown, Loader2, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

type ActivityTableProps = {
  readonly activities: readonly Activity[];
  readonly companyId: string;
};

const FILTER_FIELD_CLASS_NAME =
  'h-8 rounded-md border border-border bg-background px-2.5 text-xs text-foreground placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50';

const ACTIVITY_TYPES = Object.keys(ACTIVITY_TYPE_LABEL) as ActivityType[];

const SortIcon = ({ direction }: { direction: false | 'asc' | 'desc' }) => {
  if (direction === 'asc') {
    return <ArrowUp className="h-3 w-3" aria-hidden="true" />;
  }

  if (direction === 'desc') {
    return <ArrowDown className="h-3 w-3" aria-hidden="true" />;
  }

  return <ArrowUpDown className="h-3 w-3 opacity-50" aria-hidden="true" />;
};

export function ActivityTable({ activities, companyId }: ActivityTableProps) {
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [activityToDelete, setActivityToDelete] = useState<Activity | null>(
    null
  );
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const deleteMutation = useDeleteActivity(companyId);

  const handleDelete = async (activity: Activity) => {
    const { id } = activity;

    setDeletingIds((prev) => new Set(prev).add(id));

    try {
      await deleteMutation.mutateAsync(id);
      setActivityToDelete(null);
    } catch {
      toast.error('서버 오류', {
        description: '활동 데이터를 삭제하지 못했습니다.'
      });
      setActivityToDelete(null);
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const isConfirmingDelete =
    activityToDelete !== null && deletingIds.has(activityToDelete.id);

  const tableData = useMemo(() => [...activities], [activities]);

  const unitOptions = useMemo(
    () =>
      Array.from(new Set(activities.map((activity) => activity.unit))).sort(),
    [activities]
  );
  const hasActiveFilters = columnFilters.some(
    (filter) => String(filter.value ?? '').length > 0
  );

  const columns = useMemo<ColumnDef<Activity>[]>(
    () => [
      {
        accessorKey: 'activityDate',
        header: ({ column }) => (
          <button
            type="button"
            onClick={column.getToggleSortingHandler()}
            className="inline-flex items-center gap-1 text-left font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            일자(원본)
            <SortIcon direction={column.getIsSorted()} />
          </button>
        ),
        cell: ({ row }) => (
          <span className="text-muted-foreground tabular-nums">
            {row.original.activityDate}
          </span>
        )
      },
      {
        accessorKey: 'type',
        header: '활동 유형',
        filterFn: 'equalsString',
        cell: ({ row }) => {
          const activity = row.original;

          return (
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
          );
        }
      },
      {
        accessorKey: 'description',
        header: '설명',
        cell: ({ row }) => (
          <span className="block truncate text-muted-foreground">
            {row.original.description}
          </span>
        )
      },
      {
        accessorKey: 'quantity',
        header: ({ column }) => (
          <button
            type="button"
            onClick={column.getToggleSortingHandler()}
            className="inline-flex items-center gap-1 text-left font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            량
            <SortIcon direction={column.getIsSorted()} />
          </button>
        ),
        cell: ({ row }) => (
          <span className="tabular-nums text-foreground whitespace-nowrap">
            {row.original.quantity.toLocaleString()}
          </span>
        )
      },
      {
        accessorKey: 'unit',
        header: '단위',
        filterFn: 'equalsString',
        cell: ({ row }) => (
          <span className="text-muted-foreground whitespace-nowrap">
            {row.original.unit}
          </span>
        )
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">작업</span>,
        enableSorting: false,
        enableColumnFilter: false,
        cell: ({ row }) => {
          const activity = row.original;
          const isDeleting = deletingIds.has(activity.id);

          return (
            <div className="flex flex-col items-center gap-1">
              <button
                onClick={() => setActivityToDelete(activity)}
                disabled={isDeleting}
                className="cursor-pointer inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                aria-label="삭제"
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
          );
        }
      }
    ],
    [deletingIds]
  );

  // TanStack Table intentionally returns instance methods that React Compiler cannot memoize.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: tableData,
    columns,
    state: {
      sorting,
      columnFilters
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel()
  });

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
      <div className="grid gap-2 border-b border-border bg-muted/20 p-3 md:grid-cols-6">
        <div className="hidden md:block" aria-hidden="true" />

        <label className="sr-only" htmlFor="activity-type-filter">
          활동 유형 필터
        </label>
        <select
          id="activity-type-filter"
          value={
            (table.getColumn('type')?.getFilterValue() as
              | ActivityType
              | undefined) ?? ''
          }
          onChange={(e) =>
            table.getColumn('type')?.setFilterValue(e.target.value)
          }
          className={FILTER_FIELD_CLASS_NAME}
        >
          <option value="">전체 유형</option>
          {ACTIVITY_TYPES.map((type) => (
            <option key={type} value={type}>
              {ACTIVITY_TYPE_LABEL[type]}
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="activity-description-filter">
          설명 필터
        </label>
        <input
          id="activity-description-filter"
          value={
            (table.getColumn('description')?.getFilterValue() as
              | string
              | undefined) ?? ''
          }
          onChange={(e) =>
            table.getColumn('description')?.setFilterValue(e.target.value)
          }
          placeholder="설명 필터"
          className={FILTER_FIELD_CLASS_NAME}
        />

        <div className="hidden md:block" aria-hidden="true" />

        <label className="sr-only" htmlFor="activity-unit-filter">
          단위 필터
        </label>
        <select
          id="activity-unit-filter"
          value={
            (table.getColumn('unit')?.getFilterValue() as
              | ActivityUnit
              | undefined) ?? ''
          }
          onChange={(e) =>
            table.getColumn('unit')?.setFilterValue(e.target.value)
          }
          className={FILTER_FIELD_CLASS_NAME}
        >
          <option value="">전체 단위</option>
          {unitOptions.map((unit) => (
            <option key={unit} value={unit}>
              {unit}
            </option>
          ))}
        </select>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setColumnFilters([])}
          disabled={!hasActiveFilters}
          className="justify-self-start md:justify-self-center"
        >
          초기화
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-fixed text-xs">
          <colgroup>
            <col className="w-1/6" />
            <col className="w-1/6" />
            <col className="w-1/6" />
            <col className="w-1/6" />
            <col className="w-1/6" />
            <col className="w-1/6" />
          </colgroup>
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                className="border-b border-border bg-muted/40"
              >
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className={`px-4 py-2.5 font-medium text-muted-foreground ${
                      header.column.id === 'actions' ? 'text-center' : 'text-left'
                    }`}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-border">
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-muted/20 transition-colors"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={`px-4 py-2.5 ${
                        cell.column.id === 'actions' ? 'text-center' : 'text-left'
                      }`}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-10 text-center text-xs text-muted-foreground"
                >
                  조건에 맞는 활동 데이터가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <AlertDialog
        open={activityToDelete !== null}
        onOpenChange={(open) => {
          if (!open && !isConfirmingDelete) {
            setActivityToDelete(null);
          }
        }}
      >
        <AlertDialogPortal>
          <AlertDialogBackdrop />
          <AlertDialogPopup>
            <AlertDialogTitle>
              활동 데이터를 삭제할까요?
            </AlertDialogTitle>
            <AlertDialogDescription>
              삭제한 활동 데이터는 대시보드 집계와 배출원 비중 계산에서 제외됩니다.
            </AlertDialogDescription>

            {activityToDelete && (
              <div className="mt-4 rounded-md border border-border bg-muted/30 p-3 text-xs">
                <dl className="grid grid-cols-[4rem_1fr] gap-x-3 gap-y-1">
                  <dt className="text-muted-foreground">일자</dt>
                  <dd className="text-foreground tabular-nums">
                    {activityToDelete.activityDate}
                  </dd>
                  <dt className="text-muted-foreground">유형</dt>
                  <dd className="text-foreground">
                    {ACTIVITY_TYPE_LABEL[activityToDelete.type]}
                  </dd>
                  <dt className="text-muted-foreground">설명</dt>
                  <dd className="truncate text-foreground">
                    {activityToDelete.description}
                  </dd>
                  <dt className="text-muted-foreground">량</dt>
                  <dd className="text-foreground tabular-nums">
                    {activityToDelete.quantity.toLocaleString()}{' '}
                    {activityToDelete.unit}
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
                  if (activityToDelete) {
                    void handleDelete(activityToDelete);
                  }
                }}
                disabled={isConfirmingDelete || activityToDelete === null}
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
    </div>
  );
}
