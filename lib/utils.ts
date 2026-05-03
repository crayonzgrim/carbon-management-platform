// ─── Fake Backend Utilities ───────────────────────────────────────────────────

export const delay = (ms: number = 400): Promise<void> =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

// 약 15% 확률로 실패 — write 실패 처리 검증용
export const maybeThrowError = (rate: number = 0.15) => {
  if (Math.random() < rate)
    throw new Error('서버 오류가 발생했습니다. 다시 시도해주세요.');
};

// unique id 생성
export const nextId = (prefix: string): string =>
  `${prefix}_${crypto.randomUUID()}`;
