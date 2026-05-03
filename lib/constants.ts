import type { ActivityType } from '@/types/domain';

export const ACTIVITY_TYPE_LABEL: Record<ActivityType, string> = {
  electricity: '전력',
  raw_material: '원소재',
  transport: '운송'
};

export const ACTIVITY_TYPE_COLOR: Record<ActivityType, string> = {
  electricity: '#10b981', // emerald-500
  raw_material: '#3b82f6', // blue-500
  transport: '#f59e0b' // amber-500
};

export const ACTIVITY_TYPE_DESCRIPTION: Record<ActivityType, string> = {
  electricity: '생산 공정에서 소비된 전력 사용량',
  raw_material: '제품 제조에 투입된 원소재 사용량',
  transport: '원소재 및 완제품 운송 거리·중량'
};

// 차트 공통 색상 (라이트 테마 기준)
export const CHART_COLORS = {
  grid: '#e5e7eb',
  axis: '#9ca3af',
  tooltip: '#1f2937'
} as const;
