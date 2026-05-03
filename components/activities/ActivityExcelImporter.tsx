'use client';

import { Button } from '@/components/ui/button';
import { useImportActivities } from '@/hooks/useActivities';
import {
  parseActivityExcelFile,
  type ActivityImportInput,
  type ActivityImportIssue
} from '@/lib/excel-import';
import {
  AlertTriangle,
  CalendarRange,
  CheckCircle2,
  FileSpreadsheet,
  Loader2
} from 'lucide-react';
import { useRef, useState } from 'react';

type ActivityExcelImporterProps = {
  readonly companyId: string;
};

type ImportPreview = {
  fileName: string;
  activities: ActivityImportInput[];
  issues: ActivityImportIssue[];
};

export function ActivityExcelImporter({
  companyId
}: ActivityExcelImporterProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const importMutation = useImportActivities(companyId);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    setPreview(null);
    setParseError(null);
    setSuccessMessage(null);
    importMutation.reset();

    try {
      const result = await parseActivityExcelFile(file, companyId);
      setPreview({
        fileName: file.name,
        activities: result.activities,
        issues: result.issues
      });
    } catch (err) {
      setParseError(
        err instanceof Error ? err.message : 'Excel 파일을 읽지 못했습니다.'
      );
    } finally {
      setIsParsing(false);
      e.target.value = '';
    }
  };

  const handleImport = async () => {
    if (!preview || preview.activities.length === 0) return;

    setSuccessMessage(null);

    try {
      const created = await importMutation.mutateAsync(preview.activities);
      setSuccessMessage(`${created.length}개 활동 데이터를 가져왔습니다.`);
      setPreview(null);
    } catch {
      // mutation.error를 화면에서 직접 표시합니다.
    }
  };

  const canImport =
    !!preview && preview.activities.length > 0 && preview.issues.length === 0;
  const isBusy = isParsing || importMutation.isPending;

  return (
    <section className="bg-card border border-border rounded-lg p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-primary">
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-medium text-foreground">
              Excel 활동 데이터 가져오기
            </h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              제공된 원본 Excel 파일을 그대로 선택하면 일자, 활동 유형, 설명,
              량, 단위 컬럼을 자동으로 읽습니다.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 gap-2">
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx"
            className="sr-only"
            onChange={(e) => void handleFileChange(e)}
          />
          <Button
            type="button"
            variant="outline"
            disabled={isBusy}
            onClick={() => inputRef.current?.click()}
          >
            {isParsing ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <FileSpreadsheet aria-hidden="true" />
            )}
            파일 업로드
          </Button>
          <Button
            type="button"
            disabled={!canImport || isBusy}
            onClick={() => void handleImport()}
          >
            {importMutation.isPending ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <CheckCircle2 aria-hidden="true" />
            )}
            테이블에 추가
          </Button>
        </div>
      </div>

      {preview && (
        <div className="mt-4 rounded-md border border-border bg-background px-3 py-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className="font-medium text-foreground">
              {preview.fileName}
            </span>
            <span className="text-muted-foreground">
              인식된 데이터 {preview.activities.length}건
            </span>
            {preview.issues.length > 0 && (
              <span className="inline-flex items-center gap-1 text-destructive">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                확인 필요 {preview.issues.length}건
              </span>
            )}
          </div>

          {preview.activities.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              <Metric label="컬럼" value="일자, 활동 유형, 설명, 량, 단위" />
              <Metric
                label="시작일"
                value={preview.activities[0].activityDate}
              />
              <Metric
                label="종료일"
                value={
                  preview.activities[preview.activities.length - 1].activityDate
                }
              />
            </div>
          )}

          {preview.issues.length > 0 && (
            <ul className="mt-3 max-h-28 space-y-1 overflow-auto rounded-md bg-destructive/5 px-3 py-2 text-xs text-destructive">
              {preview.issues.slice(0, 5).map((issue) => (
                <li key={`${issue.row}-${issue.message}`}>
                  {issue.row}행: {issue.message}
                </li>
              ))}
              {preview.issues.length > 5 && (
                <li>외 {preview.issues.length - 5}건</li>
              )}
            </ul>
          )}
        </div>
      )}

      {parseError && (
        <p
          aria-live="polite"
          className="mt-3 rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive"
        >
          {parseError}
        </p>
      )}

      {importMutation.error && (
        <p
          aria-live="polite"
          className="mt-3 rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive"
        >
          {importMutation.error.message}
        </p>
      )}

      {successMessage && (
        <p
          aria-live="polite"
          className="mt-3 rounded-md border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-primary"
        >
          {successMessage}
        </p>
      )}
    </section>
  );
}

function Metric({
  label,
  value
}: {
  readonly label: string;
  readonly value: string;
}) {
  return (
    <div className="min-w-0 rounded-md bg-muted px-3 py-2">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="mt-1 truncate text-xs font-medium text-foreground">
        {label === '컬럼' && (
          <CalendarRange
            className="mr-1 inline h-3 w-3 text-muted-foreground"
            aria-hidden="true"
          />
        )}
        {value}
      </p>
    </div>
  );
}
