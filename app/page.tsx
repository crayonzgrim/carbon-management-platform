'use client';

import { EmissionTrendChart } from '@/components/dashboard/EmissionTrendChart';
import { InsightPanel } from '@/components/dashboard/InsightPanel';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { SourceBreakdownChart } from '@/components/dashboard/SourceBreakdownChart';
import { Skeleton } from '@/components/ui/skeleton';
import { useDashboardData } from '@/hooks/useDashboardData';
import type { MoMChange, UnmatchedActivity } from '@/lib/calculations';
import { ACTIVITY_TYPE_LABEL } from '@/lib/constants';
import {
  formatEmission,
  formatEmissionShort,
  formatPct,
  formatYearMonth
} from '@/lib/format';
import { useFiltersStore } from '@/store/filters';
import type { ActivityType, MonthlyEmissionSummary } from '@/types/domain';
import { useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, ShieldCheck, Target } from 'lucide-react';

const ACTIVITY_TYPES: readonly ActivityType[] = [
  'electricity',
  'raw_material',
  'transport'
];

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
    <div className="space-y-4 max-w-6xl">
      <CarbonOperationsBrief
        monthlySummaries={monthlySummaries}
        totalByType={totalByType}
        mom={mom}
        unmatched={unmatched}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <EmissionTrendChart data={monthlySummaries} />
        </div>
        <div className="lg:col-span-2">
          <SourceBreakdownChart data={totalByType} />
        </div>
      </div>

      <InsightPanel
        monthlySummaries={monthlySummaries}
        totalByType={totalByType}
        mom={mom}
        unmatched={unmatched}
      />
    </div>
  );
}

type CarbonOperationsBriefProps = {
  readonly monthlySummaries: readonly MonthlyEmissionSummary[];
  readonly totalByType: Record<ActivityType, number>;
  readonly mom: MoMChange;
  readonly unmatched: readonly UnmatchedActivity[];
};

function CarbonOperationsBrief({
  monthlySummaries,
  totalByType,
  mom,
  unmatched
}: CarbonOperationsBriefProps) {
  const latestMonth = monthlySummaries.at(-1);
  const dominant = getDominantSource(totalByType);
  const hasUnmatched = unmatched.length > 0;
  const statusLabel = hasUnmatched ? '검증 필요' : '계산 완료';
  const statusTone = hasUnmatched
    ? 'border-amber-200 bg-amber-50 text-amber-700'
    : 'border-primary/20 bg-primary/5 text-primary';

  return (
    <section className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_2fr]">
        <div className="border-b border-border bg-muted/30 p-5 lg:border-b-0 lg:border-r">
          <p className="text-xs font-medium text-primary">
            Carbon Control Brief
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Excel 원본 활동 데이터와 배출계수 매핑 결과를 기준으로 운영자가 바로
            확인해야 할 탄소 리스크를 요약합니다.
          </p>
        </div>

        <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <BriefMetric
            icon={<Target className="h-4 w-4" aria-hidden="true" />}
            label="최근 산정 월"
            value={
              latestMonth
                ? formatYearMonth(latestMonth.yearMonth)
                : '데이터 없음'
            }
            description={
              latestMonth
                ? `${formatEmissionShort(latestMonth.total)} 산정`
                : '활동 데이터를 입력해주세요'
            }
          />
          <BriefMetric
            icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
            label="주요 배출원"
            value={
              dominant ? ACTIVITY_TYPE_LABEL[dominant.type] : '데이터 없음'
            }
            description={
              dominant
                ? `${dominant.pct.toFixed(1)}% · ${formatEmissionShort(dominant.total)}`
                : '계산 가능한 배출원이 없습니다'
            }
          />
          <BriefMetric
            icon={<AlertTriangle className="h-4 w-4" aria-hidden="true" />}
            label="데이터 검증"
            value={statusLabel}
            description={
              hasUnmatched
                ? `미매핑 활동 ${unmatched.length}건`
                : mom.pct === null
                  ? '비교 가능한 이전 월 없음'
                  : `전월 대비 ${formatPct(mom.pct)}`
            }
            toneClassName={statusTone}
          />
        </div>
      </div>
    </section>
  );
}

function BriefMetric({
  icon,
  label,
  value,
  description,
  toneClassName = 'border-border bg-background text-foreground'
}: {
  readonly icon: React.ReactNode;
  readonly label: string;
  readonly value: string;
  readonly description: string;
  readonly toneClassName?: string;
}) {
  return (
    <div className="min-w-0 p-5">
      <div
        className={`mb-3 inline-flex h-8 w-8 items-center justify-center rounded-md border ${toneClassName}`}
      >
        {icon}
      </div>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 truncate text-lg font-semibold text-foreground">
        {value}
      </p>
      <p className="mt-1 truncate text-xs text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

function getDominantSource(totalByType: Record<ActivityType, number>) {
  const total = ACTIVITY_TYPES.reduce(
    (sum, type) => sum + totalByType[type],
    0
  );

  if (total <= 0) return null;

  const type = ACTIVITY_TYPES.reduce((current, next) =>
    totalByType[current] >= totalByType[next] ? current : next
  );

  return {
    type,
    total: totalByType[type],
    pct: (totalByType[type] / total) * 100
  };
}

function DashboardSkeleton() {
  return (
    <div className="space-y-4 max-w-6xl">
      <Skeleton className="h-48 rounded-lg" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Skeleton className="h-24 rounded-lg" />
        <Skeleton className="h-24 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Skeleton className="h-75 rounded-lg lg:col-span-3" />
        <Skeleton className="h-75 rounded-lg lg:col-span-2" />
      </div>
      <Skeleton className="h-28 rounded-lg" />
    </div>
  );
}
