import type { MoMChange, UnmatchedActivity } from '@/lib/calculations';
import { ACTIVITY_TYPE_LABEL } from '@/lib/constants';
import { formatEmissionShort, formatPct, formatYearMonth } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ActivityType, MonthlyEmissionSummary } from '@/types/domain';
import { AlertTriangle, Lightbulb } from 'lucide-react';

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

  if (total === 0 && unmatched.length === 0) return null;

  return (
    <div className="bg-card border border-border rounded-lg p-5">
      <div className="flex items-center gap-1.5 mb-3">
        <Lightbulb className="h-4 w-4 text-primary" />
        <h2 className="text-sm font-medium text-foreground">인사이트</h2>
      </div>

      <ul className="space-y-1.5 text-sm text-muted-foreground">
        {total > 0 && (
          <li>
            전체 배출량의{' '}
            <span className="font-medium text-foreground">
              {topPct.toFixed(1)}%
            </span>
            를 차지하는 주요 배출원은{' '}
            <span className="font-medium text-foreground">
              {ACTIVITY_TYPE_LABEL[topType]}
            </span>{' '}
            입니다.
          </li>
        )}

        {hotspotMonth !== undefined && (
          <li>
            <span className="font-medium text-foreground">
              {formatYearMonth(hotspotMonth.yearMonth)}
            </span>
            이 가장 높은 배출량(
            <span className="font-medium text-foreground tabular-nums">
              {formatEmissionShort(hotspotMonth.total)}
            </span>
            )을 기록했습니다.
          </li>
        )}

        {mom.pct !== null && (
          <li>
            전월 대비 배출량이{' '}
            <span
              className={cn(
                'font-medium tabular-nums',
                mom.pct > 0 ? 'text-red-500' : 'text-primary'
              )}
            >
              {formatPct(mom.pct)}
            </span>
            {mom.pct > 0 ? ' 증가' : ' 감소'}했습니다.
          </li>
        )}
      </ul>

      {unmatched.length > 0 && (
        <div className="mt-3 flex items-start gap-2 text-sm text-amber-600">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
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
