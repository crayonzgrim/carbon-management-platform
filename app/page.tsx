'use client';

import { EmissionTrendChart } from '@/components/dashboard/EmissionTrendChart';
import { InsightPanel } from '@/components/dashboard/InsightPanel';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { SourceBreakdownChart } from '@/components/dashboard/SourceBreakdownChart';
import { Skeleton } from '@/components/ui/skeleton';
import { useDashboardData } from '@/hooks/useDashboardData';
import { formatEmission, formatEmissionShort, formatPct } from '@/lib/format';
import { useFiltersStore } from '@/store/filters';
import { useQueryClient } from '@tanstack/react-query';

export default function DashboardPage() {
  const { selectedCompanyId } = useFiltersStore();
  const { isLoading, isError, error, data } =
    useDashboardData(selectedCompanyId);
  const queryClient = useQueryClient();

  const handleRetry = () => {
    void queryClient.invalidateQueries({
      queryKey: ['activities', selectedCompanyId]
    });
    void queryClient.invalidateQueries({ queryKey: ['emissionFactors'] });
  };

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-center">
        <p className="text-sm text-destructive">
          {error?.message ?? '데이터를 불러오는 중 오류가 발생했습니다.'}
        </p>
        <button
          onClick={handleRetry}
          className="text-xs border border-border rounded-md px-3 py-1.5 hover:bg-muted transition-colors"
        >
          다시 시도
        </button>
      </div>
    );
  }

  if (isLoading || !data) {
    return <DashboardSkeleton />;
  }

  const { monthlySummaries, mom, totalEmission, totalByType, unmatched } = data;

  return (
    <div className="space-y-4 max-w-5xl">
      {/* KPI */}
      <div className="grid grid-cols-2 gap-4">
        <KpiCard
          label="총 배출량"
          value={formatEmission(totalEmission)}
          description={`${monthlySummaries.length}개월 누적`}
        />
        <KpiCard
          label="전월 대비"
          value={formatPct(mom.pct)}
          description={
            mom.previous !== null
              ? `전월 ${formatEmissionShort(mom.previous)}`
              : '비교 데이터 없음'
          }
          trend={mom.pct === null ? 'neutral' : mom.pct > 0 ? 'up' : 'down'}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-5 gap-4">
        <div className="col-span-3">
          <EmissionTrendChart data={monthlySummaries} />
        </div>
        <div className="col-span-2">
          <SourceBreakdownChart data={totalByType} />
        </div>
      </div>

      {/* Insight */}
      <InsightPanel
        monthlySummaries={monthlySummaries}
        totalByType={totalByType}
        mom={mom}
        unmatched={unmatched}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-4 max-w-5xl">
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-24 rounded-lg" />
        <Skeleton className="h-24 rounded-lg" />
      </div>
      <div className="grid grid-cols-5 gap-4">
        <Skeleton className="col-span-3 h-75 rounded-lg" />
        <Skeleton className="col-span-2 h-75 rounded-lg" />
      </div>
      <Skeleton className="h-28 rounded-lg" />
    </div>
  );
}
