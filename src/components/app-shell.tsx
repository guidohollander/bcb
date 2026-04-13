'use client';

// CHG-0073: Surface app-wide active case context
/**
 * AppShell - Clinical Coagulation Workflow Portal
 * Contains: LeftNav (primary/secondary distinction), TopBar, MainContentFrame
 */

import type { ReactNode } from 'react';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ActiveCaseBanner } from '@/components/cases/active-case-banner';
import { appRoles, canAccessConfig, type AppRole } from '@/lib/auth/roles';
import { useI18n } from './providers/i18n-provider';
import { useRole } from './providers/role-provider';

type NavigationItem = {
  href: string;
  label: string;
  category: 'operational' | 'reference' | 'admin';
  icon?: string;
  isVisible: (role: AppRole) => boolean;
};

const navigationItems: NavigationItem[] = [
  { href: '/', label: 'Dashboard', category: 'operational', isVisible: () => true },
  { href: '/cases', label: 'Cases', category: 'operational', isVisible: () => true },
  { href: '/workflows', label: 'Workflows', category: 'operational', isVisible: () => true },
  { href: '/docs', label: 'Docs', category: 'reference', isVisible: () => true },
  { href: '/config', label: 'Config', category: 'admin', isVisible: canAccessConfig },
];

const isActiveLink = (pathname: string, href: string) => {
  if (href === '/') {
    return pathname === '/';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
};

// TopBar Component - compact, low dominance
function TopBar({ 
  role, 
  setRole, 
  locale, 
  setLocale 
}: { 
  role: AppRole; 
  setRole: (role: AppRole) => void;
  locale: 'en' | 'nl';
  setLocale: (locale: 'en' | 'nl') => void;
}) {
  return (
    <div className="flex items-center gap-4">
      {/* Role Selector */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-slate-500">Role</span>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as AppRole)}
          className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700"
        >
          {appRoles.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      {/* Language Selector */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-slate-500">Lang</span>
        <select
          value={locale}
          onChange={(e) => setLocale(e.target.value as 'en' | 'nl')}
          className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700"
        >
          <option value="en">EN</option>
          <option value="nl">NL</option>
        </select>
      </div>

      {/* Environment Badge */}
      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
        Clinical
      </span>
    </div>
  );
}

// LeftNav Component - with primary/secondary visual distinction
function LeftNav({ 
  pathname, 
  role, 
  t,
  isCollapsed = false
}: { 
  pathname: string; 
  role: AppRole;
  t: (key: "dashboard" | "cases" | "docs" | "workflows") => string;
  isCollapsed?: boolean;
}) {
  const operationalItems = navigationItems.filter(item => item.category === 'operational' && item.isVisible(role));
  const secondaryItems = navigationItems.filter(item => (item.category === 'reference' || item.category === 'admin') && item.isVisible(role));

  return (
    <nav aria-label="Primary" className="space-y-1">
      {/* Operational Items - Primary visual weight */}
      <div className="space-y-0.5">
        {operationalItems.map((item) => {
          const active = isActiveLink(pathname, item.href);
          const label = t(item.label.toLowerCase() as "dashboard" | "cases" | "docs" | "workflows") || item.label;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              title={isCollapsed ? label : undefined}
              className={[
                'flex items-center rounded-md transition',
                isCollapsed ? 'justify-center px-2 py-2' : 'gap-2 px-3 py-2',
                active
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900',
                isCollapsed ? 'text-sm' : 'text-sm font-medium'
              ].join(' ')}
            >
              {item.label === 'Dashboard' && (
                <svg className={isCollapsed ? "h-5 w-5" : "h-4 w-4"} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              )}
              {item.label === 'Cases' && (
                <svg className={isCollapsed ? "h-5 w-5" : "h-4 w-4"} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              )}
              {item.label === 'Workflows' && (
                <svg className={isCollapsed ? "h-5 w-5" : "h-4 w-4"} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
              )}
              {!isCollapsed && (
                <>
                  <span>{label}</span>
                  {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-current" />}
                </>
              )}
            </Link>
          );
        })}
      </div>

      {/* Divider - only show when not collapsed */}
      {!isCollapsed && <div className="my-2 border-t border-slate-200" />}

      {/* Secondary Items - Lighter visual weight */}
      <div className="space-y-0.5">
        {secondaryItems.map((item) => {
          const active = isActiveLink(pathname, item.href);
          const label = t(item.label.toLowerCase() as "dashboard" | "cases" | "docs" | "workflows") || item.label;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              title={isCollapsed ? label : undefined}
              className={[
                'flex items-center rounded-md transition',
                isCollapsed ? 'justify-center px-2 py-1.5' : 'gap-2 px-3 py-1.5',
                active
                  ? 'bg-slate-100 text-slate-800 font-medium'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700',
                isCollapsed ? 'text-xs' : 'text-xs'
              ].join(' ')}
            >
              {item.label === 'Docs' && (
                <svg className={isCollapsed ? "h-4 w-4" : "h-3.5 w-3.5"} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              )}
              {item.label === 'Config' && (
                <svg className={isCollapsed ? "h-4 w-4" : "h-3.5 w-3.5"} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94-1.543-.826-3.31-2.37-2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              )}
              {!isCollapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { role, setRole } = useRole();
  const { locale, setLocale, t } = useI18n();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      {/* Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:shadow"
      >
        Skip to main content
      </a>

      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="flex h-14 items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-slate-800 text-white">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Coagulation Portal</p>
              <p className="text-xs text-slate-500">Clinical Interpretation Workstation</p>
            </div>
          </div>

          {/* TopBar */}
          <TopBar 
            role={role} 
            setRole={setRole} 
            locale={locale} 
            setLocale={setLocale}
          />
        </div>
      </header>

      {/* Main Layout - Full width with sidebar outside max-width constraint */}
      <div className="flex">
        {/* LeftNav Sidebar - Collapsible on desktop (lg+) */}
        <aside 
          className={`hidden flex-shrink-0 border-r border-slate-200 bg-white transition-all duration-300 ease-in-out lg:block ${
            isSidebarCollapsed ? 'w-14' : 'w-48'
          }`}
        >
          <div className="sticky top-0 p-2">
            {/* Collapse button inside sidebar */}
            <div className="mb-2 flex justify-end">
              <button
                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                className="flex h-6 w-6 items-center justify-center rounded hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
                aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {isSidebarCollapsed ? (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                )}
              </button>
            </div>
            <LeftNav 
              pathname={pathname} 
              role={role} 
              t={t} 
              isCollapsed={isSidebarCollapsed}
            />
          </div>
        </aside>

        {/* Content area with mobile nav, active case banner, and main content */}
        <div className="flex-1 min-w-0">
          {/* Mobile Nav - shown on small screens only */}
          <nav className="border-b border-slate-200 bg-white p-2 lg:hidden">
            <div className="flex gap-1 overflow-x-auto">
              {navigationItems.filter(item => item.isVisible(role)).map((item) => {
                const active = isActiveLink(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={[
                      'whitespace-nowrap rounded px-3 py-1.5 text-sm',
                      active
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-600 hover:bg-slate-100',
                    ].join(' ')}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Active Case Banner - now inside content area, to the right of sidebar */}
          <ActiveCaseBanner />

          {/* Main Content Frame - Constrained width for readability */}
          <main id="main-content" className="mx-auto max-w-7xl p-4 sm:p-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
