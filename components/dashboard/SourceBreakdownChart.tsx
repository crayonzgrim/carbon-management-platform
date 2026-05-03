'use client';

import {
  ACTIVITY_TYPE_COLOR,
  ACTIVITY_TYPE_DESCRIPTION,
  ACTIVITY_TYPE_LABEL
} from '@/lib/constants';
import { Tooltip } from '@/components/ui/tooltip';
import { formatEmission } from '@/lib/format';
import type { ActivityType } from '@/types/domain';

const ACTIVITY_TYPES: readonly ActivityType[] = [
  'electricity',
  'raw_material',
  'transport'
];

type Props = {
  readonly data: Record<ActivityType, number>;
};

export function SourceBreakdownChart({ data }: Props) {
  const total = ACTIVITY_TYPES.reduce((sum, t) => sum + data[t], 0);

  return (
    <div className="bg-card border border-border rounded-lg p-5 h-full flex flex-col">
      <h2 className="text-sm font-medium text-foreground mb-5">배출원 비중</h2>

      <div className="flex-1 space-y-4">
        {ACTIVITY_TYPES.map((type) => {
          const pct = total > 0 ? (data[type] / total) * 100 : 0;
          return (
            <div key={type}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <Tooltip content={ACTIVITY_TYPE_DESCRIPTION[type]}>
                  <span className="text-muted-foreground cursor-help underline decoration-dotted underline-offset-2">
                    {ACTIVITY_TYPE_LABEL[type]}
                  </span>
                </Tooltip>
                <span className="font-medium tabular-nums text-foreground">
                  {pct.toFixed(1)}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-700 ease-out"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: ACTIVITY_TYPE_COLOR[type]
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1 tabular-nums">
                {formatEmission(data[type])}
              </p>
            </div>
          );
        })}
      </div>

      {total > 0 && (
        <div className="mt-5 pt-4 border-t border-border">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">합계</span>
            <span className="font-medium tabular-nums text-foreground">
              {formatEmission(total)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
