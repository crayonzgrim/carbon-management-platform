'use client';

import { useCreateReport, useUpdateReport } from '@/hooks/useReports';
import type { Post } from '@/types/domain';
import { useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';

const ReportSchema = z.object({
  title: z.string().min(1, '제목을 입력해주세요'),
  dateTime: z.string().regex(/^\d{4}-\d{2}$/, '날짜 형식은 yyyy-MM입니다'),
  content: z.string().min(1, '내용을 입력해주세요')
});

type FormValues = {
  title: string;
  dateTime: string;
  content: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

type ReportEditorProps = {
  readonly companyId: string;
  readonly editingPost: Post | null;
  readonly onCancelAction: () => void;
  readonly onSavedAction: () => void;
};

const EMPTY_VALUES: FormValues = {
  title: '',
  dateTime: '',
  content: ''
};

const FIELD_ID = {
  title: 'report-title',
  dateTime: 'report-date-time',
  content: 'report-content'
} as const;

const FIELD_CLASS_NAME =
  'w-full rounded-md border border-border bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50';

const formatReportPeriod = (value: string): string => {
  const digits = value.replace(/\D/g, '').slice(0, 6);

  if (digits.length <= 4) {
    return digits;
  }

  return `${digits.slice(0, 4)}-${digits.slice(4)}`;
};

const getInitialValues = (editingPost: Readonly<Post> | null): FormValues => {
  if (!editingPost) {
    return EMPTY_VALUES;
  }

  return {
    title: editingPost.title,
    dateTime: editingPost.dateTime,
    content: editingPost.content
  };
};

export function ReportEditor({
  companyId,
  editingPost,
  onCancelAction,
  onSavedAction
}: ReportEditorProps) {
  const [values, setValues] = useState<FormValues>(() =>
    getInitialValues(editingPost)
  );
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});

  const createMutation = useCreateReport(companyId);
  const updateMutation = useUpdateReport(companyId);

  const isEditing = editingPost !== null;
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    const nextValue = name === 'dateTime' ? formatReportPeriod(value) : value;

    setValues((prev: FormValues) => ({ ...prev, [name]: nextValue }));
    setFieldErrors((prev: FormErrors) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const result = ReportSchema.safeParse(values);
    if (!result.success) {
      const errors: FormErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof FormValues;
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    const { title, dateTime, content } = result.data;

    try {
      if (isEditing && editingPost) {
        await updateMutation.mutateAsync({
          id: editingPost.id,
          input: { title, dateTime, content }
        });
      } else {
        await createMutation.mutateAsync({
          title,
          dateTime,
          content,
          resourceUid: companyId
        });
        setValues(EMPTY_VALUES);
      }
      onSavedAction();
    } catch (err) {
      toast.error('서버 오류', {
        description:
          err instanceof Error ? err.message : '보고서를 저장하지 못했습니다.'
      });
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-5">
      <h2 className="text-sm font-medium text-foreground mb-4">
        {isEditing ? '보고서 수정' : '보고서 작성'}
      </h2>

      <form onSubmit={handleSubmit} noValidate>
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-4">
            {/* 제목 */}
            <div className="col-span-2">
              <label
                htmlFor={FIELD_ID.title}
                className="block text-xs text-muted-foreground mb-1"
              >
                제목
              </label>
              <input
                id={FIELD_ID.title}
                name="title"
                autoComplete="off"
                value={values.title}
                onChange={handleChange}
                placeholder="Sustainability Report Q1…"
                className={FIELD_CLASS_NAME}
              />
              {fieldErrors.title && (
                <p className="mt-1 text-xs text-destructive">
                  {fieldErrors.title}
                </p>
              )}
            </div>

            {/* 날짜 */}
            <div>
              <label
                htmlFor={FIELD_ID.dateTime}
                className="block text-xs text-muted-foreground mb-1"
              >
                보고 기간
              </label>
              <input
                id={FIELD_ID.dateTime}
                name="dateTime"
                autoComplete="off"
                inputMode="numeric"
                pattern="[0-9]*"
                value={values.dateTime}
                onChange={handleChange}
                placeholder="숫자만 입력하세요 (yyyy-MM)"
                maxLength={7}
                className={FIELD_CLASS_NAME}
              />
              {fieldErrors.dateTime && (
                <p className="mt-1 text-xs text-destructive">
                  {fieldErrors.dateTime}
                </p>
              )}
            </div>
          </div>

          {/* 내용 */}
          <div>
            <label
              htmlFor={FIELD_ID.content}
              className="block text-xs text-muted-foreground mb-1"
            >
              내용
            </label>
            <textarea
              id={FIELD_ID.content}
              name="content"
              autoComplete="off"
              value={values.content}
              onChange={handleChange}
              placeholder="보고서 내용을 입력해주세요…"
              rows={4}
              className={`${FIELD_CLASS_NAME} resize-none py-2`}
            />
            {fieldErrors.content && (
              <p className="mt-1 text-xs text-destructive">
                {fieldErrors.content}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          {isEditing && (
            <button
              type="button"
              onClick={onCancelAction}
              className="rounded-md border border-border px-4 py-1.5 text-xs text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 transition-colors"
            >
              취소
            </button>
          )}
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-md bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSaving ? '저장 중…' : isEditing ? '수정' : '등록'}
          </button>
        </div>
      </form>
    </div>
  );
}
