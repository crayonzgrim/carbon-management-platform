import type {
  Activity,
  ActivityType,
  CalculatedActivity,
  EmissionFactor,
  MonthlyEmissionSummary
} from '@/types/domain';

// ─── Factor Lookup ────────────────────────────────────────────────────────────

// Activity.description 기반으로 배출계수 매핑
export function findEmissionFactor(
  activity: Activity,
  factors: readonly EmissionFactor[]
): EmissionFactor | undefined {
  return factors.find(
    (f) => f.type === activity.type && f.description === activity.description
  );
}

function getEmissionFactorKey(type: ActivityType, description: string): string {
  return `${type}::${description}`;
}

function createEmissionFactorMap(
  factors: readonly EmissionFactor[]
): ReadonlyMap<string, EmissionFactor> {
  const map = new Map<string, EmissionFactor>();

  for (const factor of factors) {
    map.set(getEmissionFactorKey(factor.type, factor.description), factor);
  }

  return map;
}

// ─── Single Activity Calculation ─────────────────────────────────────────────

// CO2e = quantity × factor → kgCO2e
export function calculateActivityCO2e(
  activity: Activity,
  factor: EmissionFactor
): number {
  return activity.quantity * factor.factor;
}

// ─── Batch Calculation ────────────────────────────────────────────────────────

export type UnmatchedActivity = {
  activity: Activity;
  reason: string;
};

export type CalculationResult = {
  calculated: CalculatedActivity[];
  unmatched: UnmatchedActivity[];
};

// Activity 배열 전체를 계산하여 CalculatedActivity[]로 변환
// 배출계수가 없는 Activity는 unmatched로 분리
export function calculateActivities(
  activities: readonly Activity[],
  factors: readonly EmissionFactor[]
): CalculationResult {
  const calculated: CalculatedActivity[] = [];
  const unmatched: UnmatchedActivity[] = [];
  const factorMap = createEmissionFactorMap(factors);

  for (const activity of activities) {
    const factor = factorMap.get(
      getEmissionFactorKey(activity.type, activity.description)
    );
    if (!factor) {
      unmatched.push({
        activity,
        reason: `배출계수 없음: type=${activity.type}, description="${activity.description}"`
      });
      continue;
    }
    calculated.push({
      ...activity,
      co2e: calculateActivityCO2e(activity, factor),
      emissionFactorId: factor.id
    });
  }

  return { calculated, unmatched };
}

// ─── Monthly Aggregation ──────────────────────────────────────────────────────

const ACTIVITY_TYPES: readonly ActivityType[] = [
  'electricity',
  'raw_material',
  'transport'
];

// CalculatedActivity[]를 월별로 집계 → MonthlyEmissionSummary[]
// 결과는 yearMonth 오름차순으로 정렬됨
export function aggregateByMonth(
  calculated: readonly CalculatedActivity[]
): MonthlyEmissionSummary[] {
  const map = new Map<string, MonthlyEmissionSummary>();

  for (const activity of calculated) {
    const { yearMonth, type, co2e } = activity;

    let entry = map.get(yearMonth);

    if (!entry) {
      entry = {
        yearMonth,
        total: 0,
        byType: {
          electricity: 0,
          raw_material: 0,
          transport: 0
        }
      };
      map.set(yearMonth, entry);
    }

    const tons = co2e / 1000;

    entry.byType[type] += tons;
    entry.total += tons;
  }

  return Array.from(map.values()).sort((a, b) =>
    a.yearMonth.localeCompare(b.yearMonth)
  );
}

// ─── Month-over-Month Change ──────────────────────────────────────────────────

export type MoMChange = {
  current: number;
  previous: number | null;
  delta: number | null; // tCO2e
  pct: number | null; // % (양수 = 증가, 음수 = 감소)
};

// 가장 최근 월과 직전 월의 증감을 계산
// 전제: summaries는 yearMonth 오름차순으로 정렬되어 있어야 함 (aggregateByMonth 반환값 기준)
// 데이터가 1개월치 이하인 경우 previous / delta / pct는 null
export function calcMonthOverMonthChange(
  summaries: readonly MonthlyEmissionSummary[]
): MoMChange {
  if (summaries.length === 0) {
    return { current: 0, previous: null, delta: null, pct: null };
  }

  const currentEntry = summaries.at(-1);
  const previousEntry = summaries.length > 1 ? summaries.at(-2) : null;

  if (!currentEntry) {
    return { current: 0, previous: null, delta: null, pct: null };
  }

  const current = currentEntry.total;
  const previous = previousEntry?.total ?? null;

  if (previous === null) {
    return { current, previous: null, delta: null, pct: null };
  }

  const delta = current - previous;
  const pct = previous !== 0 ? (delta / previous) * 100 : null;

  return { current, previous, delta, pct };
}

// ─── Total Emission ───────────────────────────────────────────────────────────

// 전체 합산 (tCO2e)
export function calcTotalEmission(summaries: MonthlyEmissionSummary[]): number {
  return summaries.reduce((sum, s) => sum + s.total, 0);
}

// ActivityType별 전체 합산 (tCO2e)
export function calcTotalByType(
  summaries: MonthlyEmissionSummary[]
): Record<ActivityType, number> {
  const result: Record<ActivityType, number> = {
    electricity: 0,
    raw_material: 0,
    transport: 0
  };

  for (const summary of summaries) {
    for (const type of ACTIVITY_TYPES) {
      result[type] += summary.byType[type];
    }
  }

  return result;
}
