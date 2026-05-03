'use client';

import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { getCompanies } from '@/lib/api';
import { useFiltersStore } from '@/store/filters';

const PAGE_TITLES: Record<string, string> = {
  '/': '개요',
  '/activities': '활동 데이터',
  '/reports': '보고서'
};

export function Header() {
  const pathname = usePathname();
  const pageTitle = PAGE_TITLES[pathname] ?? pathname;

  const { selectedCompanyId, setSelectedCompanyId } = useFiltersStore();

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: getCompanies,
    staleTime: Infinity
  });

  return (
    <header className="h-14 border-b border-border flex items-center justify-between px-6 bg-background shrink-0">
      <h1 className="text-sm font-medium text-foreground">{pageTitle}</h1>

      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">Company</span>
        <select
          value={selectedCompanyId}
          onChange={(e) => setSelectedCompanyId(e.target.value)}
          className="text-sm border border-input rounded-md px-2 py-1 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 cursor-pointer"
        >
          {(companies ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
    </header>
  );
}
