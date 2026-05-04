'use client';

import { Tooltip } from '@/components/ui/tooltip';
import {
  ACTIVITY_TYPE_COLOR,
  ACTIVITY_TYPE_DESCRIPTION,
  ACTIVITY_TYPE_LABEL,
  CHART_COLORS
} from '@/lib/constants';
import { formatMonthShort, formatYearMonth } from '@/lib/format';
import type { ActivityType, MonthlyEmissionSummary } from '@/types/domain';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  XAxis,
  YAxis
} from 'recharts';

type Props = {
  readonly data: readonly MonthlyEmissionSummary[];
};

const STACKED_TYPES = ['electricity', 'raw_material', 'transport'] as const;

export function EmissionTrendChart({ data }: Props) {
  if (data.length === 0) {
    return (
      <div className="bg-card border border-border rounded-lg p-5 flex items-center justify-center h-72">
        <p className="text-sm text-muted-foreground">
          배출량 데이터가 없습니다
        </p>
      </div>
    );
  }

  const chartData = data.map((s) => ({
    yearMonth: s.yearMonth,
    electricity: Number((s.byType.electricity * 1000).toFixed(1)),
    raw_material: Number((s.byType.raw_material * 1000).toFixed(1)),
    transport: Number((s.byType.transport * 1000).toFixed(1))
  }));
  const monthCounts = data.reduce<Record<string, number>>((acc, s) => {
    const month = s.yearMonth.slice(5, 7);
    acc[month] = (acc[month] ?? 0) + 1;
    return acc;
  }, {});
  const formatAxisMonth = (yearMonth: string, index: number): string => {
    const month = yearMonth.slice(5, 7);
    const previousYear = data[index - 1]?.yearMonth.slice(0, 4);
    const currentYear = yearMonth.slice(0, 4);
    const shouldShowYear = index === 0 || previousYear !== currentYear;

    if (monthCounts[month] > 1) {
      return yearMonth;
    }

    return shouldShowYear
      ? `${currentYear}.${Number(month)}`
      : formatMonthShort(yearMonth);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-5">
      <h2 className="text-sm font-medium text-foreground mb-4">
        월별 배출량 추이
      </h2>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={chartData} barCategoryGap="40%">
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={CHART_COLORS.grid}
            vertical={false}
          />
          <XAxis
            dataKey="yearMonth"
            tick={{ fontSize: 12, fill: CHART_COLORS.axis }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value: string, index: number) =>
              formatAxisMonth(value, index)
            }
          />
          <YAxis
            tick={{ fontSize: 12, fill: CHART_COLORS.axis }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `${v}kg`}
            width={56}
          />
          <RechartsTooltip
            cursor={{ fill: 'oklch(0.965 0.003 90 / 60%)' }}
            contentStyle={{
              borderRadius: '6px',
              border: `1px solid ${CHART_COLORS.grid}`,
              fontSize: '12px',
              boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.08)'
            }}
            formatter={(value: unknown, name: string | number | undefined) => [
              typeof value === 'number'
                ? `${value.toLocaleString('ko-KR', {
                    maximumFractionDigits: 1
                  })} kgCO₂e`
                : '-',
              ACTIVITY_TYPE_LABEL[(name as ActivityType) ?? ''] ??
                String(name ?? '')
            ]}
            labelFormatter={(label) => {
              const yearMonth = String(label ?? '');
              return formatYearMonth(yearMonth);
            }}
          />
          {STACKED_TYPES.map((type) => (
            <Bar
              key={type}
              dataKey={type}
              stackId="stack"
              fill={ACTIVITY_TYPE_COLOR[type]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
      <ChartLegend />
    </div>
  );
}

function ChartLegend() {
  return (
    <div className="flex items-center justify-center gap-4 mt-1">
      {STACKED_TYPES.map((type) => (
        <Tooltip key={type} content={ACTIVITY_TYPE_DESCRIPTION[type]}>
          <span className="flex items-center gap-1.5 text-xs cursor-help">
            <span
              className="inline-block h-2 w-2 rounded-full shrink-0"
              style={{ backgroundColor: ACTIVITY_TYPE_COLOR[type] }}
            />
            <span className="text-muted-foreground underline decoration-dotted underline-offset-2">
              {ACTIVITY_TYPE_LABEL[type]}
            </span>
          </span>
        </Tooltip>
      ))}
    </div>
  );
}
