// ─── Emission Unit Formatting ─────────────────────────────────────────────────
// 내부 집계값은 tCO2e지만, 화면에는 Excel 배출계수 기준인 kgCO2e로 표시

export function formatEmission(tCO2e: number): string {
  if (!Number.isFinite(tCO2e)) return '-';

  return `${(tCO2e * 1000).toLocaleString('ko-KR', {
    maximumFractionDigits: 1
  })} kgCO₂e`;
}

export function formatEmissionShort(tCO2e: number): string {
  if (!Number.isFinite(tCO2e)) return '-';

  return `${(tCO2e * 1000).toLocaleString('ko-KR', {
    maximumFractionDigits: 0
  })} kgCO₂e`;
}

// ─── Change Formatting ────────────────────────────────────────────────────────

export function formatPct(pct: number | null): string {
  if (pct === null || !Number.isFinite(pct)) return '-';

  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct.toFixed(1)}%`;
}

// ─── Date Formatting ──────────────────────────────────────────────────────────

// "yyyy-MM" → "2024년 3월"
export function formatYearMonth(yearMonth: string): string {
  const [year, month] = yearMonth.split('-');
  if (!year || !month) return yearMonth;

  return `${year}년 ${Number(month)}월`;
}

// "yyyy-MM" → "3월"
export function formatMonthShort(yearMonth: string): string {
  const month = yearMonth.split('-')[1];
  if (!month) return yearMonth;

  return `${Number(month)}월`;
}
