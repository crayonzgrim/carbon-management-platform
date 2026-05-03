import { cn } from '@/lib/utils';
import { TrendingDown, TrendingUp } from 'lucide-react';

type KpiCardProps = {
  readonly label: string;
  readonly value: string;
  readonly description?: string;
  readonly trend?: 'up' | 'down' | 'neutral';
};

export function KpiCard({ label, value, description, trend }: KpiCardProps) {
  const trendColor =
    trend === 'up'
      ? 'text-red-500'
      : trend === 'down'
        ? 'text-primary'
        : 'text-muted-foreground';

  return (
    <div className="bg-card border border-border rounded-lg p-5">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
        {label}
      </p>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <p className="text-2xl font-semibold text-foreground tabular-nums">
          {value}
        </p>
        {trend && trend !== 'neutral' && (
          <span className={cn('flex items-center shrink-0', trendColor)}>
            {trend === 'up' ? (
              <TrendingUp className="h-4 w-4" />
            ) : (
              <TrendingDown className="h-4 w-4" />
            )}
          </span>
        )}
      </div>
      {description && (
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
