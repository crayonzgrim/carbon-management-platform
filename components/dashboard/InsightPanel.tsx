import type { MoMChange, UnmatchedActivity } from '@/lib/calculations';
import { ACTIVITY_TYPE_LABEL } from '@/lib/constants';
import { formatEmissionShort, formatPct, formatYearMonth } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ActivityType, MonthlyEmissionSummary } from '@/types/domain';
import { AlertTriangle, Lightbulb, Route, TrendingDown, TrendingUp } from 'lucide-react';

const ACTIVITY_TYPES: readonly ActivityType[] = [
  'electricity',
  'raw_material',
  'transport'
];

type InsightPanelProps = {
  readonly monthlySummaries: readonly MonthlyEmissionSummary[];
  readonly totalByType: Record<ActivityType, number>;
  readonly mom: MoMChange;
  readonly unmatched: readonly UnmatchedActivity[];
};

export function InsightPanel({
  monthlySummaries,
  totalByType,
  mom,
  unmatched
}: InsightPanelProps) {
  const total = ACTIVITY_TYPES.reduce((sum, t) => sum + totalByType[t], 0);

  const topType = ACTIVITY_TYPES.reduce((a, b) =>
    totalByType[a] >= totalByType[b] ? a : b
  );
  const topPct = total > 0 ? (totalByType[topType] / total) * 100 : 0;

  const hotspotMonth = monthlySummaries.reduce<
    MonthlyEmissionSummary | undefined
  >(
    (max, s) => (max === undefined || s.total > max.total ? s : max),
    undefined
  );

  const hasMoM = mom.pct !== null;
  const isIncreasing = hasMoM && mom.pct !== null && mom.pct > 0;
  const impactLabel = isIncreasing ? '증가 리스크' : '감축 신호';
  const actionLabel =
    unmatched.length > 0
      ? '배출계수 미매핑 항목을 먼저 보정하세요.'
      : `${ACTIVITY_TYPE_LABEL[topType]} 산정 근거를 우선 검토하세요.`;

  if (total === 0 && unmatched.length === 0) return null;

  return (
    <div className="bg-card border border-border rounded-lg p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <Lightbulb className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="text-sm font-medium text-foreground">운영 인사이트</h2>
        </div>
        {hasMoM && (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium',
              isIncreasing
                ? 'border-red-200 bg-red-50 text-red-600'
                : 'border-primary/20 bg-primary/5 text-primary'
            )}
          >
            {isIncreasing ? (
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {impactLabel}
          </span>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {total > 0 && (
          <InsightItem
            label="핫스팟"
            value={ACTIVITY_TYPE_LABEL[topType]}
            description={`전체 배출량의 ${topPct.toFixed(1)}%를 차지합니다.`}
          />
        )}

        {hotspotMonth !== undefined && (
          <InsightItem
            label="피크 월"
            value={formatYearMonth(hotspotMonth.yearMonth)}
            description={`${formatEmissionShort(hotspotMonth.total)}로 가장 높습니다.`}
          />
        )}

        {mom.pct !== null && (
          <InsightItem
            label="전월 대비"
            value={formatPct(mom.pct)}
            description={
              mom.pct > 0
                ? '최근 월 배출량이 증가했습니다.'
                : '최근 월 배출량이 감소했습니다.'
            }
            valueClassName={mom.pct > 0 ? 'text-red-500' : 'text-primary'}
          />
        )}
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-md border border-border bg-muted/30 px-3 py-2.5 text-sm">
        <Route className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-muted-foreground">
          다음 확인 항목:{' '}
          <span className="font-medium text-foreground">{actionLabel}</span>
        </p>
      </div>

      {unmatched.length > 0 && (
        <div className="mt-3 flex items-start gap-2 text-sm text-amber-600">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            배출계수가 없는 활동{' '}
            <span className="font-medium">{unmatched.length}건</span>이 계산에서
            제외되었습니다.
          </span>
        </div>
      )}
    </div>
  );
}

function InsightItem({
  label,
  value,
  description,
  valueClassName
}: {
  readonly label: string;
  readonly value: string;
  readonly description: string;
  readonly valueClassName?: string;
}) {
  return (
    <div className="min-w-0 rounded-md border border-border bg-background px-3 py-3">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p
        className={cn(
          'mt-1 truncate text-base font-semibold tabular-nums text-foreground',
          valueClassName
        )}
      >
        {value}
      </p>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
