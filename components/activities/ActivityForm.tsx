'use client';

import { useCreateActivity } from '@/hooks/useActivities';
import { fetchEmissionFactors } from '@/lib/api-client/emission-factors';
import { ACTIVITY_TYPE_LABEL } from '@/lib/constants';
import type { ActivityType, ActivityUnit } from '@/types/domain';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { z } from 'zod';

const UNIT_BY_TYPE: Record<ActivityType, ActivityUnit> = {
  electricity: 'kWh',
  raw_material: 'kg',
  transport: 'ton-km'
};

const ACTIVITY_TYPES: readonly ActivityType[] = [
  'electricity',
  'raw_material',
  'transport'
];

const FormSchema = z.object({
  activityDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, '날짜 형식은 yyyy-MM-dd입니다'),
  type: z.enum(['electricity', 'raw_material', 'transport']),
  description: z.string().min(1, '배출 항목을 선택해주세요'),
  quantity: z
    .string()
    .min(1, '수량을 입력해주세요')
    .refine(
      (v: string) => !isNaN(Number(v)) && Number(v) > 0,
      '0보다 큰 값을 입력해주세요'
    )
});

type FormValues = {
  activityDate: string;
  type: ActivityType;
  description: string;
  quantity: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_VALUES: FormValues = {
  activityDate: '',
  type: 'electricity',
  description: '',
  quantity: ''
};

const FIELD_ID = {
  activityDate: 'activity-date',
  type: 'activity-type',
  description: 'activity-description',
  quantity: 'activity-quantity'
} as const;

const FIELD_CLASS_NAME =
  'w-full rounded-md border border-border bg-background px-3 py-1.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50';

type ActivityFormProps = {
  readonly companyId: string;
};

export function ActivityForm({ companyId }: ActivityFormProps) {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { data: factors = [] } = useQuery({
    queryKey: ['emissionFactors'],
    queryFn: fetchEmissionFactors,
    staleTime: Infinity
  });

  const createMutation = useCreateActivity(companyId);

  const descriptionOptions = factors.filter((f) => f.type === values.type);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setValues((prev: FormValues) => {
      const next: FormValues = { ...prev, [name]: value } as FormValues;
      if (name === 'type') {
        next.description = '';
      }
      return next;
    });
    setFieldErrors((prev: FormErrors) => ({ ...prev, [name]: undefined }));
    setSubmitError(null);
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    const result = FormSchema.safeParse(values);
    if (!result.success) {
      const errors: FormErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof FormValues;
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    const { activityDate, type, description, quantity } = result.data;

    const activityType = type as ActivityType;

    try {
      await createMutation.mutateAsync({
        companyId,
        activityDate,
        type: activityType,
        description,
        quantity: Number(quantity),
        unit: UNIT_BY_TYPE[activityType]
      });
      setValues(INITIAL_VALUES);
      setFieldErrors({});
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : '저장 중 오류가 발생했습니다'
      );
    }
  };

  const isSaving = createMutation.isPending;

  return (
    <div className="bg-card border border-border rounded-lg p-5">
      <h2 className="text-sm font-medium text-foreground mb-4">
        활동 데이터 입력
      </h2>

      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
          {/* 활동 일자 */}
          <div>
            <label
              htmlFor={FIELD_ID.activityDate}
              className="block text-xs text-muted-foreground mb-1"
            >
              활동 일자
            </label>
            <input
              id={FIELD_ID.activityDate}
              type="date"
              name="activityDate"
              autoComplete="off"
              value={values.activityDate}
              onChange={handleChange}
              className={FIELD_CLASS_NAME}
            />
            {fieldErrors.activityDate && (
              <p className="mt-1 text-xs text-destructive">
                {fieldErrors.activityDate}
              </p>
            )}
          </div>

          {/* 활동 유형 */}
          <div>
            <label
              htmlFor={FIELD_ID.type}
              className="block text-xs text-muted-foreground mb-1"
            >
              활동 유형
            </label>
            <select
              id={FIELD_ID.type}
              name="type"
              autoComplete="off"
              value={values.type}
              onChange={handleChange}
              className={FIELD_CLASS_NAME}
            >
              {ACTIVITY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {ACTIVITY_TYPE_LABEL[t]}
                </option>
              ))}
            </select>
          </div>

          {/* 배출 항목 */}
          <div>
            <label
              htmlFor={FIELD_ID.description}
              className="block text-xs text-muted-foreground mb-1"
            >
              배출 항목
            </label>
            <select
              id={FIELD_ID.description}
              name="description"
              autoComplete="off"
              value={values.description}
              onChange={handleChange}
              className={FIELD_CLASS_NAME}
            >
              <option value="">선택해주세요</option>
              {descriptionOptions.map((f) => (
                <option key={f.id} value={f.description}>
                  {f.description}
                </option>
              ))}
            </select>
            {fieldErrors.description && (
              <p className="mt-1 text-xs text-destructive">
                {fieldErrors.description}
              </p>
            )}
          </div>

          {/* 수량 */}
          <div>
            <label
              htmlFor={FIELD_ID.quantity}
              className="block text-xs text-muted-foreground mb-1"
            >
              수량
            </label>
            <div className="flex gap-2">
              <input
                id={FIELD_ID.quantity}
                type="number"
                name="quantity"
                autoComplete="off"
                inputMode="decimal"
                value={values.quantity}
                onChange={handleChange}
                placeholder="0…"
                min="0"
                step="any"
                className={`${FIELD_CLASS_NAME} flex-1 placeholder:text-muted-foreground/50`}
              />
              <span className="flex items-center px-3 rounded-md border border-border bg-muted text-xs text-muted-foreground whitespace-nowrap">
                {UNIT_BY_TYPE[values.type]}
              </span>
            </div>
            {fieldErrors.quantity && (
              <p className="mt-1 text-xs text-destructive">
                {fieldErrors.quantity}
              </p>
            )}
          </div>
        </div>

        {submitError && (
          <p
            aria-live="polite"
            className="mt-3 text-xs text-destructive bg-destructive/5 border border-destructive/20 rounded-md px-3 py-2"
          >
            {submitError}
          </p>
        )}

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-md bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSaving ? '저장 중…' : '추가'}
          </button>
        </div>
      </form>
    </div>
  );
}
