import readXlsxFile from 'read-excel-file/browser';
import {
  findActivityHeaderRowIndex,
  parseActivityExcelRows
} from './excel-import/parser';
import type { ActivityImportResult } from './excel-import/types';

export type {
  ActivityImportInput,
  ActivityImportIssue,
  ActivityImportResult
} from './excel-import/types';

export { parseActivityExcelRows } from './excel-import/parser';

export async function parseActivityExcelFile(
  file: File,
  companyId: string
): Promise<ActivityImportResult> {
  const sheets = await readXlsxFile(file);
  const rows =
    sheets.find(({ data }) => findActivityHeaderRowIndex(data) !== -1)?.data ??
    sheets[0]?.data ??
    [];

  return parseActivityExcelRows(rows, companyId);
}
