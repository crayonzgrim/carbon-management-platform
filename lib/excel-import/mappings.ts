import type { ActivityType, ActivityUnit } from '@/types/domain';

export const ACTIVITY_EXCEL_HEADER_LABELS = [
  '일자(원본)',
  '활동 유형',
  '설명',
  '량',
  '단위'
] as const;

export const ACTIVITY_TYPE_BY_EXCEL_LABEL: Record<string, ActivityType> = {
  전기: 'electricity',
  원소재: 'raw_material',
  운송: 'transport'
};

export const ACTIVITY_UNIT_BY_TYPE: Record<ActivityType, ActivityUnit> = {
  electricity: 'kWh',
  raw_material: 'kg',
  transport: 'ton-km'
};

export const ACTIVITY_DESCRIPTION_BY_EXCEL_SOURCE: Record<string, string> = {};
