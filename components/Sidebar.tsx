'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Trash2, Users, Map,
  Building2, BarChart2,
  Settings, LogOut, Store, MessageSquare,
  Wallet, Bell, Recycle, FileCheck,
} from 'lucide-react';

interface SidebarProps {
  role: 'company' | 'district' | 'admin' | 'buyer' | 'organization' | 'developer';
}

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [orgEmail, setOrgEmail] = useState('');

  useEffect(() => {
    if (role === 'organization') {
      try {
        const profile = JSON.parse(localStorage.getItem('wastrica_org_profile') || '{}');
        setOrgEmail(profile.email || 'hotel@wastrica.io');
      } catch {
        setOrgEmail('hotel@wastrica.io');
      }
    }
  }, [role]);

  const companyMenuItems = [
    { name: 'Dashboard',   icon: LayoutDashboard, href: '/company' },
    { name: 'Collections', icon: Trash2,           href: '/company/collections' },
    { name: 'Drivers',     icon: Users,            href: '/company/drivers' },
    { name: 'Routes',      icon: Map,              href: '/company/routes' },
  ];

  const sectorMenuItems = [
    { name: 'Dashboard',      icon: LayoutDashboard, href: '/district' },
    { name: 'Payers',         icon: Wallet,          href: '/district/payers' },
    { name: 'Collections',    icon: Trash2,          href: '/district/collections' },
    { name: 'Reports',        icon: BarChart2,       href: '/district/reports' },
    { name: 'Notifications',  icon: Bell,            href: '/district/notifications' },
  ];

  const organizationMenuItems = [
    { name: 'Dashboard',   icon: LayoutDashboard, href: '/organization' },
    { name: 'Analytics',   icon: BarChart2,       href: '/organization/analytics' },
    { name: 'Sell Waste',  icon: Store,           href: '/organization/sell' },
    { name: 'My Listings', icon: Recycle,         href: '/organization/listings' },
    { name: 'Compliance',  icon: FileCheck,       href: '/organization/compliance' },
  ];

  const adminMenuItems = [
    { name: 'Dashboard',  icon: LayoutDashboard, href: '/admin' },
    { name: 'Manage Users', icon: Users,         href: '/admin/users' },
    { name: 'Manage Areas', icon: Map,           href: '/admin/areas' },
    { name: 'Manage Bins',  icon: Building2,     href: '/admin/bins' },
    { name: 'System Settings', icon: Settings,   href: '/admin/settings' },
  ];

  const buyerMenuItems = [
    { name: 'Dashboard',       icon: LayoutDashboard, href: '/buyer' },
    { name: 'Browse Sellers',  icon: Store,           href: '/buyer/companies' },
    { name: 'My Inquiries',    icon: MessageSquare,   href: '/buyer/inquiries' },
  ];

  const developerMenuItems = [
    { name: 'AI Analytics',    icon: LayoutDashboard, href: '/developer' },
    { name: 'Model Logs',      icon: BarChart2,       href: '/developer/logs' },
    { name: 'API Status',      icon: Settings,        href: '/developer/api' },
  ];

  const orgSupportItems = [
    { name: 'Settings', icon: Settings, href: '/organization/settings' },
  ];

  const sectorSupportItems = [
    { name: 'Settings', icon: Settings, href: '/district/settings' },
  ];

  const menuItems =
    role === 'admin'
      ? adminMenuItems
      : role === 'company'
        ? companyMenuItems
        : role === 'buyer'
          ? buyerMenuItems
          : role === 'organization'
            ? organizationMenuItems
            : role === 'developer'
              ? developerMenuItems
              : sectorMenuItems;

  const handleLogout = () => {
    localStorage.removeItem('wastrica_token');
    localStorage.removeItem('wastrica_role');
    router.push('/');
  };

  const roleLabel =
    role === 'admin'
      ? 'System Admin'
      : role === 'company'
        ? 'Waste Company'
        : role === 'buyer'
          ? 'Waste Buyer'
          : role === 'organization'
            ? 'Organization'
            : role === 'developer'
              ? 'AI Developer'
              : 'Sector Admin';

  const roleEmail =
    role === 'admin'
      ? 'admin@wastrica.io'
      : role === 'company'
        ? 'company@wastrica.io'
        : role === 'buyer'
          ? 'buyer@wastrica.io'
          : role === 'organization'
            ? orgEmail || 'hotel@wastrica.io'
            : role === 'developer'
              ? 'dev@wastrica.io'
              : 'district@wastrica.io';

  const roleInitials =
    role === 'admin'
      ? 'AD'
      : role === 'company'
        ? 'WC'
        : role === 'buyer'
          ? 'WB'
          : role === 'organization'
            ? 'OR'
            : role === 'developer'
              ? 'DEV'
              : 'SA';

  const portalLabel =
    role === 'district'
      ? 'Sector Portal'
      : role === 'organization'
        ? 'Organization'
        : role === 'developer'
          ? 'Developer Portal'
          : role;

  const NavLink = ({ item }: { item: { name: string; icon: React.ElementType; href: string } }) => {
    const isActive = pathname === item.href;
    const Icon = item.icon;
    return (
      <a
        href={item.href}
        className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-semibold group ${
          isActive
            ? 'text-white'
            : 'text-white/70 hover:text-white'
        }`}
      >
        {isActive && (
          <motion.div
            layoutId="activePill"
            className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-emerald-500 rounded-xl -z-10 shadow-md shadow-emerald-950/20"
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          />
        )}
        <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 duration-200 ${
          isActive ? 'text-emerald-300' : 'text-white/50 group-hover:text-white/80'
        }`} />
        <span>{item.name}</span>
      </a>
    );
  };

  return (
    <>
      <div className="fixed top-0 left-0 h-screen w-56 bg-gradient-to-b from-[#061c12] via-[#092418] to-[#0d2b1e] border-r border-white/5 flex flex-col z-40 shadow-2xl">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/5">
          <Image src="/logo-white.png" alt="Wastrica" width={40} height={40} className="shrink-0 drop-shadow-md" />
          <div>
            <span className="text-white font-extrabold text-base tracking-tight leading-none drop-shadow-sm">Wastrica</span>
            <p className="text-emerald-400 text-xs font-semibold mt-0.5 tracking-wide uppercase capitalize">{portalLabel}</p>
          </div>
        </div>

        <div className="flex-1 px-3 py-4 overflow-y-auto space-y-4">
          <div>
            <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-2 px-3">
              Navigation
            </p>
            <nav className="space-y-1">
              {menuItems.map((item) => (
                <NavLink key={item.name} item={item} />
              ))}
            </nav>
          </div>

          {(role === 'district' || role === 'organization') && (
            <div>
              <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-2 px-3">
                Support
              </p>
              <nav className="space-y-1">
                {(role === 'organization' ? orgSupportItems : sectorSupportItems).map((item) => (
                  <NavLink key={item.name} item={item} />
                ))}
              </nav>
            </div>
          )}
        </div>

        <div className="px-3 pb-5 border-t border-white/5 pt-4">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/5 border border-white/5 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white text-xs font-black shadow-inner shrink-0">
              {roleInitials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-white text-xs font-bold truncate leading-tight">{roleLabel}</p>
              <p className="text-white/40 text-[10px] truncate leading-none mt-1">{roleEmail}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-white/60 hover:bg-red-500/10 hover:text-red-400 transition-all text-sm font-semibold group duration-200"
          >
            <LogOut className="w-4 h-4 shrink-0 transition-transform group-hover:-translate-x-1 duration-200" />
            <span>Log out</span>
          </button>
        </div>
      </div>

      <div className="w-56 shrink-0" />
    </>
  );
}
