import type { Activity } from '@/types/domain';

export type ActivityImportInput = Omit<Activity, 'id' | 'yearMonth'>;

export type ActivityImportIssue = {
  row: number;
  message: string;
};

export type ActivityImportResult = {
  activities: ActivityImportInput[];
  issues: ActivityImportIssue[];
};
