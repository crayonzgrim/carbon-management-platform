// ─── Emission Unit Formatting ─────────────────────────────────────────────────
// 가정: Dashboard 기준 단위는 tCO2e. 1t 미만은 kgCO2e로 자동 변환

export function formatEmission(tCO2e: number): string {
  if (!Number.isFinite(tCO2e)) return '-';

  const abs = Math.abs(tCO2e);

  if (abs < 1) {
    return `${(abs * 1000).toFixed(1)}kgCO₂e`;
  }
  return `${abs.toFixed(2)} tCO₂e`;
}

export function formatEmissionShort(tCO2e: number): string {
  if (tCO2e >= 1000) {
    return `${(tCO2e / 1000).toFixed(1)}ktCO₂e`;
  }
  if (tCO2e < 1) {
    return `${(tCO2e * 1000).toFixed(0)}kgCO₂e`;
  }
  return `${tCO2e.toFixed(1)}t`;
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
