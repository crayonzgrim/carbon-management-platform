'use client';

import { ActivityForm } from '@/components/activities/ActivityForm';
import { ActivityExcelImporter } from '@/components/activities/ActivityExcelImporter';
import { ActivityTable } from '@/components/activities/ActivityTable';
import { EmissionFactorTable } from '@/components/activities/EmissionFactorTable';
import { Skeleton } from '@/components/ui/skeleton';
import { useActivities } from '@/hooks/useActivities';
import { useFiltersStore } from '@/store/filters';

export default function ActivitiesPage() {
  const { selectedCompanyId } = useFiltersStore();
  const {
    data: activities,
    isPending,
    isError,
    error,
    refetch
  } = useActivities(selectedCompanyId);

  return (
    <div className="space-y-4 max-w-5xl">
      <ActivityExcelImporter companyId={selectedCompanyId} />
      <ActivityForm companyId={selectedCompanyId} />
      <EmissionFactorTable />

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
        <Skeleton className="h-48 rounded-lg" />
      ) : (
        <ActivityTable activities={activities} companyId={selectedCompanyId} />
      )}
    </div>
  );
}
