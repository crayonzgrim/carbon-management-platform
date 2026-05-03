export function parseDateCell(value: unknown): string | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }

  const text = toText(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;

  return null;
}

export function parseQuantityCell(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;

  const text = toText(value).replace(/,/g, '');
  if (!text) return null;

  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : null;
}

export function toText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : String(value ?? '').trim();
}
