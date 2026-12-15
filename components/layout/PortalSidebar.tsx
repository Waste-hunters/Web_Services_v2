'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { ChevronsUpDown, HelpCircle, X, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { Dialog } from '@/components/ui/Dialog';
import { DropdownMenu, type DropdownMenuItem } from '@/components/ui/DropdownMenu';

export interface PortalNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  badge?: number;
}

export interface PortalHelpFaq {
  question: string;
  answer: React.ReactNode;
}

export interface PortalSidebarProps {
  ariaLabel?: string;
  homeHref?: string;
  rolePill?: string;
  navItems?: PortalNavItem[];
  collapsed?: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  helpTitle?: string;
  helpSubtitle?: string;
  helpFaqs?: PortalHelpFaq[];
  userName?: string;
  userSubtitle?: string;
  userMenuItems?: DropdownMenuItem[];
}

export function PortalSidebar({
  ariaLabel = 'Portal navigation',
  homeHref = '/',
  rolePill,
  navItems = [],
  collapsed = false,
  mobileOpen,
  onCloseMobile,
  helpTitle = 'Help & FAQ',
  helpSubtitle = 'Support and operational guide',
  helpFaqs = [],
  userName = 'User',
  userSubtitle = '',
  userMenuItems = [],
}: PortalSidebarProps) {
  const pathname = usePathname();
  const [helpOpen, setHelpOpen] = useState(false);

  const isActive = (href: string, exact = false) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const sidebarContent = (
    <aside
      aria-label={ariaLabel}
      className={cn(
        'flex h-full flex-col border-r border-[#012E21] bg-[#01402E] text-white transition-[width] duration-200 dark:border-[#013B2A] dark:bg-[#01291D]',
        collapsed ? 'w-[72px]' : 'w-[280px]'
      )}
    >
      {/* Top Wastenet brand */}
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-white/[0.08]',
          collapsed ? 'justify-center px-2' : 'justify-between px-3.5'
        )}
      >
        <Link
          href={homeHref}
          className={cn('flex items-center min-w-0', collapsed ? 'justify-center' : 'gap-2')}
          onClick={onCloseMobile}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center">
            <Image
              src="/logo_main.png"
              alt="Wastenet"
              width={28}
              height={28}
              style={{ width: 'auto', height: 'auto' }}
              className="h-7 w-auto object-contain brightness-0 invert"
              priority
            />
          </span>
          {!collapsed && (
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[17px] font-bold tracking-tight text-white shrink-0">
                Wastenet
              </span>
              {rolePill && (
                <span className="rounded bg-white/15 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-white/95 uppercase shrink-0">
                  {rolePill}
                </span>
              )}
            </div>
          )}
        </Link>

        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-md p-1.5 text-white/80 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation items */}
      <nav className={cn('flex-1 space-y-1 overflow-y-auto pt-5 pb-3', collapsed ? 'px-2.5' : 'px-3')}>
        {navItems.map((item) => {
          const active = isActive(item.href, item.exact);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              onClick={onCloseMobile}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'group relative flex h-[42px] w-full items-center rounded-md border text-[13.5px] transition-all duration-150',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70',
                collapsed ? 'justify-center px-0' : 'gap-3 px-3.5',
                active
                  ? 'border-transparent font-semibold text-white'
                  : 'border-transparent font-medium text-white/75 hover:bg-white/[0.08] hover:text-white hover:translate-x-0.5'
              )}
            >
              {active && (
                <motion.span
                  layoutId={`sidebar-active-${rolePill || 'portal'}`}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 -z-0 rounded-md border border-white/25 bg-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-md"
                />
              )}
              <Icon
                className={cn(
                  'relative z-10 h-[17px] w-[17px] shrink-0 transition-transform duration-200 group-hover:scale-110',
                  active ? 'text-white' : 'text-white/60 group-hover:text-white'
                )}
                aria-hidden="true"
              />
              {!collapsed && <span className="relative z-10 flex-1 truncate">{item.label}</span>}
              {!collapsed && typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  className={cn(
                    'relative z-10 tabular-nums inline-flex h-5 min-w-5 items-center justify-center rounded px-1.5 text-[11px] font-semibold',
                    active ? 'bg-white/25 text-white' : 'bg-white/15 text-white/90'
                  )}
                >
                  {item.badge}
                </span>
              )}
              {collapsed && typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  className={cn(
                    'absolute right-2.5 top-2 z-10 h-2 w-2 rounded-full',
                    active ? 'bg-white' : 'bg-[#6EE7B7]'
                  )}
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom utilities */}
      <div className={cn('space-y-1 border-t border-white/[0.08] py-3', collapsed ? 'px-2.5' : 'px-3')}>
        <button
          type="button"
          title={collapsed ? helpTitle : undefined}
          onClick={() => setHelpOpen(true)}
          className={cn(
            'group flex h-9 w-full items-center rounded-md text-[13px] font-medium text-[#C3DFD4] transition-colors hover:bg-white/[0.08] hover:text-white',
            collapsed ? 'justify-center px-0' : 'gap-2.5 px-3.5'
          )}
        >
          <HelpCircle
            className="h-4 w-4 shrink-0 text-[#9BC7B6] transition-colors group-hover:text-white"
            aria-hidden="true"
          />
          {!collapsed && <span className="truncate">{helpTitle}</span>}
        </button>

        {/* User profile card */}
        <DropdownMenu
          align="left"
          placement="top"
          className="block w-full"
          trigger={
            <button
              type="button"
              title={collapsed ? userName : undefined}
              className={cn(
                'flex w-full items-center rounded-md py-2 text-left transition-colors hover:bg-white/[0.08]',
                collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5'
              )}
            >
              <Avatar name={userName} size="sm" className="ring-1 ring-white/25" />
              {!collapsed && (
                <>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-white">{userName}</p>
                    <p className="truncate text-[11px] text-[#A9D1C1]">{userSubtitle}</p>
                  </div>
                  <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-[#9BC7B6]" aria-hidden="true" />
                </>
              )}
            </button>
          }
          items={userMenuItems}
        />
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden h-full shrink-0 lg:block">{sidebarContent}</div>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-[#06140F]/50 lg:hidden"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onCloseMobile();
          }}
        >
          <div className="h-full">{sidebarContent}</div>
        </div>
      )}

      <Dialog
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title={helpTitle}
        subtitle={helpSubtitle}
        maxWidth="max-w-md"
      >
        <div className="space-y-3 text-[13px] text-[#5A6F66] dark:text-[#9CB2A8]">
          {(helpFaqs ?? []).map((faq) => (
            <div key={faq.question} className="rounded-xl border border-[#E5ECE8] p-3 dark:border-[#1E3A2F]">
              <p className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">{faq.question}</p>
              <p className="mt-1">{faq.answer}</p>
            </div>
          ))}
        </div>
      </Dialog>
    </>
  );
}

