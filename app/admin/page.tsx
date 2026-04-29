'use client';

import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';

export default function AdminDashboard() {
  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="admin" />

      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-sm text-gray-500 mt-0.5">System Overview and Management</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
            <StatsCard
              title="Total Users"
              value="156"
              change="+12"
              positive={true}
            />
            <StatsCard
              title="Active Companies"
              value="24"
              change="+2"
              positive={true}
            />
            <StatsCard
              title="District Portals"
              value="5"
              change="0"
              positive={true}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
            <StatsCard
              title="Total Bin Areas"
              value="42"
              change="+3"
              positive={true}
            />
            <StatsCard
              title="System Alerts"
              value="0"
              change="Stable"
              positive={true}
            />
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h2>
            <div className="flex gap-4">
               <a href="/admin/users" className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition">Manage Users</a>
               <a href="/admin/areas" className="px-4 py-2 bg-emerald-100 text-emerald-800 rounded-lg text-sm font-medium hover:bg-emerald-200 transition">Manage Bin Areas</a>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
