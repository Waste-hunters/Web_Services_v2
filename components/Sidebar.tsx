'use client';

import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  LayoutDashboard, Trash2, Users, Map,
  Building2, BarChart2,
  Settings, LogOut, Store, MessageSquare,
  Wallet, Bell,
} from 'lucide-react';

interface SidebarProps {
  role: 'company' | 'district' | 'admin' | 'buyer';
}

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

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

  const supportItems = [
    { name: 'Settings', icon: Settings, href: '/district/settings' },
  ];

  const menuItems =
    role === 'admin'
      ? adminMenuItems
      : role === 'company'
        ? companyMenuItems
        : role === 'buyer'
          ? buyerMenuItems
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
          : 'Sector Admin';

  const roleEmail =
    role === 'admin'
      ? 'admin@wastrica.io'
      : role === 'company'
        ? 'company@wastrica.io'
        : role === 'buyer'
          ? 'buyer@wastrica.io'
          : 'district@wastrica.io';

  const roleInitials =
    role === 'admin' ? 'AD' : role === 'company' ? 'WC' : role === 'buyer' ? 'WB' : 'SA';

  const NavLink = ({ item }: { item: { name: string; icon: React.ElementType; href: string } }) => {
    const isActive = pathname === item.href;
    const Icon = item.icon;
    return (
      <a
        href={item.href}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium ${
          isActive
            ? 'bg-emerald-600 text-white'
            : 'text-white/80 hover:bg-white/10 hover:text-white'
        }`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span>{item.name}</span>
      </a>
    );
  };

  return (
    <>
      <div className="fixed top-0 left-0 h-screen w-56 bg-[#0d2b1e] flex flex-col z-40">
        <div className="flex items-center gap-3 px-5 py-5">
          <Image
            src="/logo-white.png"
            alt="Wastrica"
            width={40}
            height={40}
            className="shrink-0"
          />
          <div>
            <span className="text-white font-bold text-base leading-none">Wastrica</span>
            <p className="text-emerald-400 text-xs mt-0.5">
              {role === 'district' ? 'Sector Portal' : role}
            </p>
          </div>
        </div>

        <div className="flex-1 px-3 overflow-y-auto">
          <p className="text-xs font-semibold text-white/30 uppercase tracking-widest mb-2 px-2 mt-1">
            Navigation
          </p>
          <nav className="space-y-0.5">
            {menuItems.map((item) => (
              <NavLink key={item.name} item={item} />
            ))}
          </nav>

          {role === 'district' && (
            <>
              <p className="text-xs font-semibold text-white/30 uppercase tracking-widest mb-2 px-2 mt-6">
                Support
              </p>
              <nav className="space-y-0.5">
                {supportItems.map((item) => (
                  <NavLink key={item.name} item={item} />
                ))}
              </nav>
            </>
          )}
        </div>

        <div className="px-3 pb-4">
          <div className="flex items-center gap-3 px-2 py-3">
            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
              {roleInitials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-white text-xs font-semibold truncate">{roleLabel}</p>
              <p className="text-white/40 text-xs truncate">{roleEmail}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-colors text-sm font-medium mt-1"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Log out</span>
          </button>
        </div>
      </div>

      <div className="w-56 shrink-0" />
    </>
  );
}
