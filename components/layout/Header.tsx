'use client';

import { usePathname } from 'next/navigation';

const PAGE_TITLES: Record<string, string> = {
  '/': '개요',
  '/activities': '활동 데이터',
  '/reports': '보고서',
  '/api-docs': 'API 문서'
};

export function Header() {
  const pathname = usePathname();
  const pageTitle = PAGE_TITLES[pathname] ?? pathname;

  return (
    <header className="h-14 border-b border-border flex items-center px-6 bg-background shrink-0">
      <h1 className="text-sm font-medium text-foreground">{pageTitle}</h1>
    </header>
  );
}
