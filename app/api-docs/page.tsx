import { SwaggerDocs } from '@/app/api-docs/SwaggerDocs';

export default function ApiDocsPage() {
  return (
    <main className="min-h-screen bg-background px-6 py-8">
      <div className="mx-auto max-w-7xl space-y-5">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          API Documentation
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-foreground">
          Swagger API 문서
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
          Next.js Route Handler로 구현한 fake backend API입니다. Network
          요청, 지연 시간, write 실패 시나리오를 확인할 수 있도록 활동 데이터와
          보고서 API를 문서화했습니다.
        </p>
      </div>

      <SwaggerDocs />
      </div>
    </main>
  );
}
