'use client';

import { useCreateReport, useUpdateReport } from '@/hooks/useReports';
import type { Post } from '@/types/domain';
import { useState } from 'react';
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
  const [submitError, setSubmitError] = useState<string | null>(null);

  const createMutation = useCreateReport(companyId);
  const updateMutation = useUpdateReport(companyId);

  const isEditing = editingPost !== null;
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setValues((prev: FormValues) => ({ ...prev, [name]: value }));
    setFieldErrors((prev: FormErrors) => ({ ...prev, [name]: undefined }));
    setSubmitError(null);
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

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
      setSubmitError(
        err instanceof Error ? err.message : '저장 중 오류가 발생했습니다'
      );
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
              <label className="block text-xs text-muted-foreground mb-1">
                제목
              </label>
              <input
                name="title"
                value={values.title}
                onChange={handleChange}
                placeholder="Sustainability Report Q1"
                className="w-full rounded-md border border-border bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {fieldErrors.title && (
                <p className="mt-1 text-xs text-destructive">
                  {fieldErrors.title}
                </p>
              )}
            </div>

            {/* 날짜 */}
            <div>
              <label className="block text-xs text-muted-foreground mb-1">
                보고 기간
              </label>
              <input
                name="dateTime"
                value={values.dateTime}
                onChange={handleChange}
                placeholder="2024-03"
                maxLength={7}
                className="w-full rounded-md border border-border bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary"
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
            <label className="block text-xs text-muted-foreground mb-1">
              내용
            </label>
            <textarea
              name="content"
              value={values.content}
              onChange={handleChange}
              placeholder="보고서 내용을 입력해주세요"
              rows={4}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            />
            {fieldErrors.content && (
              <p className="mt-1 text-xs text-destructive">
                {fieldErrors.content}
              </p>
            )}
          </div>
        </div>

        {submitError && (
          <p className="mt-3 text-xs text-destructive bg-destructive/5 border border-destructive/20 rounded-md px-3 py-2">
            {submitError}
          </p>
        )}

        <div className="mt-4 flex justify-end gap-2">
          {isEditing && (
            <button
              type="button"
              onClick={onCancelAction}
              className="rounded-md border border-border px-4 py-1.5 text-xs text-muted-foreground hover:bg-muted transition-colors"
            >
              취소
            </button>
          )}
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-md bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSaving ? '저장 중...' : isEditing ? '수정' : '등록'}
          </button>
        </div>
      </form>
    </div>
  );
}
