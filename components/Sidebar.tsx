'use client';

import { usePathname } from 'next/navigation';

interface SidebarProps {
  role: 'company' | 'district';
}

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();

  const companyMenuItems = [
    { name: 'Dashboard', icon: '📊', href: '/company' },
    { name: 'Collections', icon: '🗑️', href: '/company/collections' },
    { name: 'Drivers', icon: '🚛', href: '/company/drivers' },
    { name: 'Routes', icon: '🗺️', href: '/company/routes' },
  ];

  const districtMenuItems = [
    { name: 'Dashboard', icon: '📊', href: '/district' },
    { name: 'Regions', icon: '📍', href: '/district/regions' },
    { name: 'Companies', icon: '🏢', href: '/district/companies' },
    { name: 'Reports', icon: '📈', href: '/district/reports' },
  ];

  const menuItems = role === 'company' ? companyMenuItems : districtMenuItems;

  return (
    <div className="w-64 bg-white border-r border-gray-200 p-6">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-green-700 rounded-lg flex items-center justify-center">
          <span className="text-white text-2xl">🌿</span>
        </div>
        <div>
          <h2 className="font-bold text-xl text-gray-900">GreenIQ</h2>
          <p className="text-xs text-gray-500">{role === 'company' ? 'Company' : 'District'}</p>
        </div>
      </div>

      {/* Menu Section */}
      <div className="mb-8">
        <p className="text-xs font-semibold text-gray-400 uppercase mb-3">Menu</p>
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <a
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-green-700 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="font-medium">{item.name}</span>
              </a>
            );
          })}
        </nav>
      </div>

      {/* Tools Section */}
      <div className="mb-8">
        <p className="text-xs font-semibold text-gray-400 uppercase mb-3">Tools</p>
        <nav className="space-y-1">
          <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100">
            <span className="text-xl">⚙️</span>
            <span className="font-medium">Settings</span>
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100">
            <span className="text-xl">💬</span>
            <span className="font-medium">Feedback</span>
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100">
            <span className="text-xl">❓</span>
            <span className="font-medium">Help</span>
          </a>
        </nav>
      </div>

      {/* Upgrade Section */}
      <div className="bg-gray-900 rounded-lg p-5 text-white">
        <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center mb-3">
          <span className="text-xl">⚡</span>
        </div>
        <h3 className="font-semibold mb-2">Upgrade Pro</h3>
        <p className="text-sm text-gray-300 mb-4">Discover the benefit of upgraded account</p>
        <button className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors">
          Upgrade $540
        </button>
      </div>
    </div>
  );
}
