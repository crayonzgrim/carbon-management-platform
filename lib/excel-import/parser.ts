import type { ActivityType } from '@/types/domain';
import type { SheetData } from 'read-excel-file/browser';
import { parseDateCell, parseQuantityCell, toText } from './cell';
import {
  ACTIVITY_DESCRIPTION_BY_EXCEL_SOURCE,
  ACTIVITY_EXCEL_HEADER_LABELS,
  ACTIVITY_TYPE_BY_EXCEL_LABEL,
  ACTIVITY_UNIT_BY_TYPE
} from './mappings';
import type {
  ActivityImportInput,
  ActivityImportIssue,
  ActivityImportResult
} from './types';

type ColumnIndexes = Record<string, number>;

export function parseActivityExcelRows(
  rows: SheetData,
  companyId: string
): ActivityImportResult {
  const issues: ActivityImportIssue[] = [];
  const headerRowIndex = findActivityHeaderRowIndex(rows);

  if (headerRowIndex === -1) {
    issues.push({
      row: 3,
      message: `헤더 행을 찾을 수 없습니다. 필요한 컬럼: ${ACTIVITY_EXCEL_HEADER_LABELS.join(', ')}`
    });
    return { activities: [], issues };
  }

  const columnIndexes = getColumnIndexes(rows[headerRowIndex]);
  const activities: ActivityImportInput[] = [];

  rows.slice(headerRowIndex + 1).forEach((row, offset) => {
    const excelRowNumber = headerRowIndex + offset + 2;
    const rowValues = ACTIVITY_EXCEL_HEADER_LABELS.map(
      (label) => row[columnIndexes[label]]
    );
    const hasAnyValue = rowValues.some((value) => value !== null);

    if (!hasAnyValue) return;

    const activity = parseActivityRow({
      row,
      rowNumber: excelRowNumber,
      columnIndexes,
      companyId
    });

    if ('issue' in activity) {
      issues.push(activity.issue);
      return;
    }

    activities.push(activity.value);
  });

  if (activities.length === 0 && issues.length === 0) {
    issues.push({
      row: headerRowIndex + 2,
      message: '임포트할 활동 데이터가 없습니다.'
    });
  }

  return { activities, issues };
}

export function findActivityHeaderRowIndex(rows: SheetData): number {
  return rows.findIndex((row) => {
    const labels = row.map((cell) => normalizeHeader(cell));
    return ACTIVITY_EXCEL_HEADER_LABELS.every((label) =>
      labels.includes(normalizeHeader(label))
    );
  });
}

function getColumnIndexes(row: SheetData[number]): ColumnIndexes {
  const indexes: ColumnIndexes = {};

  ACTIVITY_EXCEL_HEADER_LABELS.forEach((label) => {
    indexes[label] = row.findIndex(
      (cell) => normalizeHeader(cell) === normalizeHeader(label)
    );
  });

  return indexes;
}

function normalizeHeader(value: unknown): string {
  return String(value ?? '').replace(/\s/g, '').trim();
}

function parseActivityRow({
  row,
  rowNumber,
  columnIndexes,
  companyId
}: {
  row: SheetData[number];
  rowNumber: number;
  columnIndexes: ColumnIndexes;
  companyId: string;
}): { value: ActivityImportInput } | { issue: ActivityImportIssue } {
  const activityDate = parseDateCell(row[columnIndexes['일자(원본)']]);
  const typeLabel = toText(row[columnIndexes['활동 유형']]);
  const sourceDescription = toText(row[columnIndexes['설명']]);
  const quantity = parseQuantityCell(row[columnIndexes['량']]);
  const unit = toText(row[columnIndexes['단위']]);
  const type = ACTIVITY_TYPE_BY_EXCEL_LABEL[typeLabel];

  if (!activityDate) {
    return {
      issue: { row: rowNumber, message: '일자 형식이 올바르지 않습니다.' }
    };
  }

  if (!type) {
    return {
      issue: {
        row: rowNumber,
        message: `지원하지 않는 활동 유형입니다: ${typeLabel || '(빈 값)'}`
      }
    };
  }

  if (!sourceDescription) {
    return { issue: { row: rowNumber, message: '설명이 비어 있습니다.' } };
  }

  if (quantity === null || quantity <= 0) {
    return {
      issue: { row: rowNumber, message: '량은 0보다 큰 숫자여야 합니다.' }
    };
  }

  if (unit !== ACTIVITY_UNIT_BY_TYPE[type]) {
    return {
      issue: {
        row: rowNumber,
        message: `단위가 활동 유형과 맞지 않습니다. 기대값: ${ACTIVITY_UNIT_BY_TYPE[type]}`
      }
    };
  }

  return {
    value: {
      companyId,
      activityDate,
      type,
      description: normalizeDescription(type, sourceDescription),
      quantity,
      unit
    }
  };
}

function normalizeDescription(
  type: ActivityType,
  sourceDescription: string
): string {
  return (
    ACTIVITY_DESCRIPTION_BY_EXCEL_SOURCE[`${type}:${sourceDescription}`] ??
    sourceDescription
  );
}
