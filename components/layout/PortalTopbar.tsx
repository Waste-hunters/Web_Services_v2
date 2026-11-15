'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bell,
  CheckCheck,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatRelativeTime } from '@/lib/format';
import { useI18n } from '@/providers/I18nProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { Avatar } from '@/components/ui/Avatar';
import { IconButton } from '@/components/ui/IconButton';
import { Popover } from '@/components/ui/Popover';
import { DropdownMenu, type DropdownMenuItem } from '@/components/ui/DropdownMenu';

export interface PortalSearchItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
}

export interface PortalSearchGroup {
  key: string;
  label: string;
  icon: LucideIcon;
  items: PortalSearchItem[];
}

export interface PortalNotificationItem {
  id: string;
  title: string;
  subtitle?: string;
  createdAt: string;
  unread: boolean;
  tone?: 'critical' | 'warning' | 'info';
  href: string;
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded-xs bg-[#E6F0EC] px-0.5 font-semibold text-[#01402E] dark:bg-[#10B981]/25 dark:text-[#6EE7B7]">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

export interface PortalTopbarProps {
  pageTitle: string;
  portalCaption?: string;
  onOpenMobileMenu: () => void;
  sidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  searchPlaceholder?: string;
  runSearch?: (query: string) => PortalSearchGroup[];
  notifications?: PortalNotificationItem[];
  unreadCount?: number;
  onMarkAllRead?: () => void;
  notificationsFooterLabel?: string;
  notificationsFooterHref?: string;
  userName?: string;
  userMenuItems?: DropdownMenuItem[];
}

export function PortalTopbar({
  pageTitle,
  portalCaption,
  onOpenMobileMenu,
  sidebarCollapsed = false,
  onToggleSidebar,
  searchPlaceholder = 'Search...',
  runSearch = () => [],
  notifications = [],
  unreadCount = 0,
  onMarkAllRead = () => {},
  notificationsFooterLabel = 'View all notifications',
  notificationsFooterHref = '#',
  userName = 'User',
  userMenuItems = [],
}: PortalTopbarProps) {
  const router = useRouter();
  const { language, setLanguage, t } = useI18n();
  const { resolvedTheme, toggleTheme } = useTheme();

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [alertsOpen, setAlertsOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      const isInput = tag === 'input' || tag === 'textarea' || tag === 'select';
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !isInput)) {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, []);

  const searchGroups = useMemo(() => runSearch(query), [runSearch, query]);
  const flatResults = useMemo<PortalSearchItem[]>(
    () => searchGroups.flatMap((g) => g.items),
    [searchGroups]
  );

  const navigateResult = (href: string) => {
    setSearchOpen(false);
    setQuery('');
    router.push(href);
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#E6ECE9] bg-white px-5 sm:px-7 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
      {/* Left: mobile menu + icon-only sidebar toggle + bold page title */}
      <div className="flex min-w-0 items-center gap-3">
        <IconButton
          label={t('nav.openMenu')}
          onClick={onOpenMobileMenu}
          className="lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </IconButton>
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={sidebarCollapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E6ECE9] bg-[#F7F9F8] text-[#4A5E56] transition-colors hover:border-[#01402E]/40 hover:bg-[#E6F0EC] hover:text-[#01402E] lg:inline-flex dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#9CB2A8]"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
        <div className="min-w-0">
          {portalCaption && (
            <p className="text-[10.5px] font-medium uppercase tracking-wider text-[#7D9188] leading-none mb-0.5">
              {portalCaption}
            </p>
          )}
          <h1 className="truncate text-[18px] font-bold tracking-tight text-[#111827] sm:text-[20px] dark:text-[#E8F1ED]">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        <div ref={searchBoxRef} className="relative hidden w-[240px] lg:block xl:w-[290px]">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[#7D9188]" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIdx(0);
                setSearchOpen(true);
              }}
              onKeyDown={(e) => {
                if (!searchOpen || flatResults.length === 0) {
                  if (e.key === 'Escape') setSearchOpen(false);
                  return;
                }
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setActiveIdx((prev) => (prev + 1) % flatResults.length);
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setActiveIdx((prev) => (prev - 1 + flatResults.length) % flatResults.length);
                } else if (e.key === 'Enter' && flatResults[activeIdx]) {
                  e.preventDefault();
                  navigateResult(flatResults[activeIdx].href);
                } else if (e.key === 'Escape') {
                  setSearchOpen(false);
                }
              }}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-9 w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] pl-9 pr-8 text-[13px] text-[#102A22] transition-colors focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED] dark:focus:border-[#10B981] dark:focus:bg-[#0D211A]"
            />
            <kbd className="pointer-events-none absolute right-2.5 rounded border border-[#E6ECE9] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#7D9188] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
              /
            </kbd>
          </div>

          {searchOpen && query.trim().length > 0 && (
            <div
              role="listbox"
              aria-label="Search results"
              className="absolute right-0 top-full z-50 mt-2 max-h-[420px] w-[390px] overflow-y-auto rounded-md border border-[#E6ECE9] bg-white p-2 shadow-xl dark:border-[#1E3A2F] dark:bg-[#0D211A]"
            >
              {flatResults.length === 0 ? (
                <div className="px-4 py-8 text-center text-[13px] text-[#7D9188]">
                  {t('topbar.noResultsFor', { query })}
                </div>
              ) : (
                searchGroups
                  .filter((g) => g.items.length > 0)
                  .map((group) => {
                    const GroupIcon = group.icon;
                    return (
                      <div key={group.key} className="mb-2 last:mb-0">
                        <p className="px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#7D9188]">
                          {group.label}
                        </p>
                        {group.items.map((item) => {
                          const globalIdx = flatResults.findIndex((f) => f.id === item.id);
                          const active = globalIdx === activeIdx;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => navigateResult(item.href)}
                              className={cn(
                                'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors',
                                active
                                  ? 'bg-[#E6F0EC] dark:bg-[#10B981]/15'
                                  : 'hover:bg-[#F7F9F8] dark:hover:bg-[#122B22]'
                              )}
                            >
                              <GroupIcon className="h-4 w-4 shrink-0 text-[#01402E] dark:text-[#6EE7B7]" />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[13px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
                                  <HighlightMatch text={item.title} query={query} />
                                </p>
                                <p className="truncate text-[11.5px] text-[#7D9188]">
                                  <HighlightMatch text={item.subtitle} query={query} />
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })
              )}
            </div>
          )}
        </div>

        {/* Language switcher (EN / KIN) */}
        <div
          role="group"
          aria-label={t('nav.language')}
          className="inline-flex h-8 items-center rounded-md border border-[#E6ECE9] bg-[#F7F9F8] p-0.5 text-[11px] font-semibold dark:border-[#1E3A2F] dark:bg-[#081510]"
        >
          {(
            [
              { value: 'en', label: 'EN' },
              { value: 'rw', label: 'KIN' },
            ] as const
          ).map((item) => {
            const active = language === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setLanguage(item.value)}
                className={cn(
                  'rounded px-2 py-1 tracking-wide transition-colors',
                  active
                    ? 'bg-white text-[#01402E] shadow-2xs dark:bg-[#122B22] dark:text-[#6EE7B7]'
                    : 'text-[#64746E] hover:text-[#102A22] dark:text-[#9CB2A8] dark:hover:text-[#E8F1ED]'
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <IconButton
          label={t('topbar.toggleDarkMode')}
          onClick={toggleTheme}
          variant="ghost"
          size="sm"
          className="rounded-md"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="h-[17px] w-[17px]" />
          ) : (
            <Moon className="h-[17px] w-[17px]" />
          )}
        </IconButton>

        <Popover
          open={alertsOpen}
          onClose={() => setAlertsOpen(false)}
          className="w-[360px] rounded-md p-0"
          trigger={
            <button
              type="button"
              aria-label={t('topbar.notifications')}
              onClick={() => setAlertsOpen((v) => !v)}
              className="relative flex h-8 w-8 items-center justify-center rounded-md text-[#01402E] transition-colors hover:bg-[#E6F0EC] dark:text-[#6EE7B7] dark:hover:bg-[#122B22]"
            >
              <Bell className="h-[18px] w-[18px] fill-current" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#DC2626] ring-2 ring-white dark:ring-[#0D211A]" />
              )}
            </button>
          }
        >
          <div className="flex items-center justify-between border-b border-[#E6ECE9] px-4 py-3 dark:border-[#1E3A2F]">
            <span className="text-[13px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              {t('topbar.notifications')}
            </span>
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#01402E] hover:underline dark:text-[#6EE7B7]"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              {t('topbar.markAllRead')}
            </button>
          </div>
          <div className="max-h-[300px] divide-y divide-[#EFF4F1] overflow-y-auto dark:divide-[#152D24]">
            {notifications.length === 0 ? (
              <div className="px-4 py-6 text-center text-[12.5px] text-[#7D9188]">
                {t('topbar.noUnreadAlerts')}
              </div>
            ) : (
              notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setAlertsOpen(false);
                    router.push(item.href);
                  }}
                  className={cn(
                    'flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-[#F7F9F8] dark:hover:bg-[#122B22]',
                    item.unread && 'bg-[#FAFDFB] dark:bg-[#10261E]'
                  )}
                >
                  <span
                    className={cn(
                      'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                      item.tone === 'critical'
                        ? 'bg-[#DC2626]'
                        : item.tone === 'warning'
                          ? 'bg-[#D97706]'
                          : 'bg-[#0284C7]'
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
                      {item.title}
                    </p>
                    {item.subtitle && (
                      <p className="mt-0.5 line-clamp-1 text-[11.5px] text-[#5F6F68] dark:text-[#9CB2A8]">
                        {item.subtitle}
                      </p>
                    )}
                    <p className="text-[11px] text-[#7D9188]">
                      {formatRelativeTime(item.createdAt)}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
          <div className="border-t border-[#E6ECE9] px-4 py-2.5 text-center dark:border-[#1E3A2F]">
            <button
              type="button"
              onClick={() => {
                setAlertsOpen(false);
                router.push(notificationsFooterHref);
              }}
              className="text-[12px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
            >
              {notificationsFooterLabel}
            </button>
          </div>
        </Popover>

        <DropdownMenu
          align="right"
          trigger={
            <button
              type="button"
              className="flex items-center gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-[#F7F9F8] dark:hover:bg-[#122B22]"
            >
              <Avatar name={userName} size="sm" />
              <span className="hidden text-[13px] font-medium text-[#111827] sm:inline dark:text-[#E8F1ED]">
                {userName}
              </span>
            </button>
          }
          items={userMenuItems}
        />
      </div>
    </header>
  );
}

