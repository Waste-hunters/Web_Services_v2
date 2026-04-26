'use client';

import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Trash2, Users, Map,
  Globe, Building2, BarChart2,
  Settings, MessageSquare, HelpCircle, Leaf
} from 'lucide-react';

interface SidebarProps {
  role: 'company' | 'district';
}

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();

  const companyMenuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/company' },
    { name: 'Collections', icon: Trash2, href: '/company/collections' },
    { name: 'Drivers', icon: Users, href: '/company/drivers' },
    { name: 'Routes', icon: Map, href: '/company/routes' },
  ];

  const districtMenuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/district' },
    { name: 'Regions', icon: Globe, href: '/district/regions' },
    { name: 'Companies', icon: Building2, href: '/district/companies' },
    { name: 'Reports', icon: BarChart2, href: '/district/reports' },
  ];

  const menuItems = role === 'company' ? companyMenuItems : districtMenuItems;

  return (
    <>
      {/* Fixed sidebar */}
      <div className="fixed top-0 left-0 h-screen w-60 bg-[#0d2b1e] flex flex-col z-40">
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-6 border-b border-white/10">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shrink-0">
            <Leaf className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="text-white font-bold text-lg leading-none">GreenIQ</span>
            <p className="text-emerald-400 text-xs mt-0.5">{role === 'company' ? 'Company' : 'District'}</p>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 px-4 py-6 overflow-y-auto">
          <p className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-3 px-2">Navigation</p>
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <a
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium ${
                    isActive
                      ? 'bg-emerald-600 text-white'
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </a>
              );
            })}
          </nav>

          <p className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-3 px-2 mt-8">Support</p>
          <nav className="space-y-1">
            <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-white hover:bg-white/10 transition-colors text-sm font-medium">
              <Settings className="w-4 h-4 shrink-0" />
              <span>Settings</span>
            </a>
            <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-white hover:bg-white/10 transition-colors text-sm font-medium">
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>Feedback</span>
            </a>
            <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-white hover:bg-white/10 transition-colors text-sm font-medium">
              <HelpCircle className="w-4 h-4 shrink-0" />
              <span>Help</span>
            </a>
          </nav>
        </div>

        {/* User Account */}
        <div className="px-4 py-4 border-t border-white/10">
          <p className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-3 px-2">User Account</p>
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
              {role === 'company' ? 'WC' : 'DA'}
            </div>
            <div className="min-w-0">
              <p className="text-white text-sm font-medium truncate">
                {role === 'company' ? 'Waste Company' : 'District Admin'}
              </p>
              <p className="text-white/50 text-xs truncate">
                {role === 'company' ? 'company@greeniq.rw' : 'district@greeniq.rw'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Spacer so content doesn't go under the fixed sidebar */}
      <div className="w-60 shrink-0" />
    </>
  );
}
