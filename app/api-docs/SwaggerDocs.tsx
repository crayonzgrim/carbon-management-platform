'use client';

import dynamic from 'next/dynamic';

const SwaggerUI = dynamic(() => import('swagger-ui-react'), {
  ssr: false
});

let didInstallSwaggerWarningFilter = false;

function installSwaggerWarningFilter() {
  if (didInstallSwaggerWarningFilter) return;
  didInstallSwaggerWarningFilter = true;

  const originalError = console.error.bind(console);

  console.error = (...args: unknown[]) => {
    const message = args.map(String).join(' ');
    const isSwaggerLifecycleWarning =
      message.includes('UNSAFE_componentWillReceiveProps') &&
      message.includes('Please update the following components:');

    if (!isSwaggerLifecycleWarning) {
      originalError(...args);
    }
  };
}

export function SwaggerDocs() {
  installSwaggerWarningFilter();
  return (
    <div className="rounded-lg border border-border bg-card p-2">
      <SwaggerUI url="/api/openapi.json" docExpansion="list" />
    </div>
  );
}
