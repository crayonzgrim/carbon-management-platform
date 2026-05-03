'use client';

import { cn } from '@/lib/utils';
import {
  Activity,
  BookOpen,
  ChevronLeft,
  FileText,
  LayoutDashboard,
  Leaf
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type SidebarProps = {
  readonly collapsed: boolean;
  readonly onToggleAction: () => void;
};

const NAV_ITEMS = [
  { href: '/', label: '대시보드', icon: LayoutDashboard },
  { href: '/activities', label: '활동 데이터', icon: Activity },
  { href: '/reports', label: '보고서', icon: FileText },
  { href: '/api-docs', label: 'API 문서', icon: BookOpen }
] as const;

export function Sidebar({ collapsed, onToggleAction }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        'relative flex flex-col bg-sidebar border-r border-sidebar-border h-screen top-0 shrink-0 overflow-hidden transition-[width] duration-200 ease-in-out',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      {/* Brand + collapse toggle */}
      <div
        className={cn(
          'flex items-center h-14 border-b border-sidebar-border shrink-0',
          collapsed ? 'justify-center' : 'px-4 gap-2.5'
        )}
      >
        {!collapsed && <Leaf className="h-5 w-5 text-primary shrink-0" />}
        <span
          className={cn(
            'flex-1 font-semibold text-sm tracking-tight text-sidebar-foreground whitespace-nowrap overflow-hidden',
            collapsed && 'hidden'
          )}
        >
          Carbon Management Platform
        </span>
        <button
          onClick={onToggleAction}
          aria-label={collapsed ? '사이드바 펼치기' : '사이드바 접기'}
          className="flex items-center justify-center h-7 w-7 rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors shrink-0"
        >
          <ChevronLeft
            className={cn(
              'h-4 w-4 transition-transform duration-200',
              collapsed && 'rotate-180'
            )}
          />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 space-y-0.5">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active =
            href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              className={cn(
                'flex items-center gap-3 py-2 rounded-md text-sm transition-colors',
                collapsed ? 'justify-center px-0' : 'px-3',
                active
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span
                className={cn(
                  'whitespace-nowrap transition-[opacity,width] duration-150',
                  collapsed ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'
                )}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
