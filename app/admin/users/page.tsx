'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { Search, X, Plus } from 'lucide-react';

interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'admin' | 'district' | 'company' | 'driver';
  status: 'active' | 'inactive' | 'suspended';
  createdAt: string;
  lastLogin: string;
}

const DEMO_USERS: User[] = [
  { id: 'USR-001', fullName: 'System Administrator', email: 'admin@greeniq.rw', role: 'admin', status: 'active', createdAt: '2025-01-15', lastLogin: '2026-04-30' },
  { id: 'USR-002', fullName: 'Kigali District Admin', email: 'district@greeniq.rw', role: 'district', status: 'active', createdAt: '2025-03-10', lastLogin: '2026-04-29' },
  { id: 'USR-003', fullName: 'EcoClean Rwanda', email: 'company@greeniq.rw', role: 'company', status: 'active', createdAt: '2025-04-01', lastLogin: '2026-04-28' },
  { id: 'USR-004', fullName: 'Green Solutions', email: 'contact@greensolutions.rw', role: 'company', status: 'active', createdAt: '2025-04-15', lastLogin: '2026-04-27' },
  { id: 'USR-005', fullName: 'Jean Mugabo', email: 'jean.mugabo@greeniq.rw', role: 'driver', status: 'active', createdAt: '2025-06-10', lastLogin: '2026-04-30' },
  { id: 'USR-006', fullName: 'Marie Uwase', email: 'marie.uwase@greeniq.rw', role: 'driver', status: 'active', createdAt: '2025-06-15', lastLogin: '2026-04-29' },
  { id: 'USR-007', fullName: 'Patrick Nkusi', email: 'patrick.nkusi@greeniq.rw', role: 'driver', status: 'inactive', createdAt: '2025-07-01', lastLogin: '2026-03-15' },
  { id: 'USR-008', fullName: 'City Clean Co', email: 'support@cityclean.rw', role: 'company', status: 'suspended', createdAt: '2025-08-01', lastLogin: '2026-02-20' },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>(DEMO_USERS);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [detailUser, setDetailUser] = useState<User | null>(null);

  const filtered = users.filter(u => {
    const s = searchTerm.toLowerCase();
    const matchSearch = u.fullName.toLowerCase().includes(s) || u.email.toLowerCase().includes(s);
    const matchRole = filterRole === 'all' || u.role === filterRole;
    return matchSearch && matchRole;
  });

  const roleStyle = (r: string) => {
    if (r === 'admin') return 'bg-purple-50 text-purple-700';
    if (r === 'district') return 'bg-blue-50 text-blue-700';
    if (r === 'company') return 'bg-emerald-50 text-emerald-700';
    return 'bg-gray-100 text-gray-600';
  };

  const statusStyle = (s: string) => {
    if (s === 'active') return 'bg-emerald-50 text-emerald-700';
    if (s === 'suspended') return 'bg-rose-50 text-rose-700';
    return 'bg-gray-100 text-gray-500';
  };

  const toggleStatus = (id: string) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' } : u));
  };

  const addUser = (u: User) => { setUsers(prev => [u, ...prev]); setShowAddModal(false); };

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="admin" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
              <p className="text-sm text-gray-500 mt-0.5">Manage system users, roles, and access</p>
            </div>
            <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-4 py-2 bg-[#0d2b1e] text-white rounded-lg text-sm font-medium hover:bg-[#1a3d2b] transition-colors">
              <Plus className="w-4 h-4" /> Add User
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
            <StatsCard title="Total Users" value={users.length.toString()} change="+12" positive={true} />
            <StatsCard title="Active" value={users.filter(u => u.status === 'active').length.toString()} change="+8" positive={true} />
            <StatsCard title="Companies" value={users.filter(u => u.role === 'company').length.toString()} change="+2" positive={true} />
            <StatsCard title="Drivers" value={users.filter(u => u.role === 'driver').length.toString()} change="+3" positive={true} />
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-5">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" placeholder="Search by name or email..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <select value={filterRole} onChange={e => setFilterRole(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white">
                <option value="all">All Roles</option>
                <option value="admin">Admin</option>
                <option value="district">District</option>
                <option value="company">Company</option>
                <option value="driver">Driver</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['User', 'Email', 'Role', 'Status', 'Last Login', 'Actions'].map(h => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(user => (
                    <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs">
                            {user.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{user.fullName}</p>
                            <p className="text-xs text-gray-400">{user.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-700">{user.email}</td>
                      <td className="px-5 py-3.5"><span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${roleStyle(user.role)}`}>{user.role}</span></td>
                      <td className="px-5 py-3.5"><span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusStyle(user.status)}`}>{user.status}</span></td>
                      <td className="px-5 py-3.5 text-sm text-gray-500">{user.lastLogin}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex gap-2">
                          <button onClick={() => setDetailUser(user)} className="text-emerald-600 hover:text-emerald-700 text-sm font-medium">View</button>
                          <button onClick={() => toggleStatus(user.id)} className="text-gray-400 hover:text-gray-600 text-sm font-medium">{user.status === 'active' ? 'Deactivate' : 'Activate'}</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detail Modal */}
          {detailUser && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setDetailUser(null)}>
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
                  <h2 className="text-lg font-bold text-gray-900">User Details</h2>
                  <button onClick={() => setDetailUser(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-lg">
                      {detailUser.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <div><p className="text-lg font-bold text-gray-900">{detailUser.fullName}</p><p className="text-sm text-gray-500">{detailUser.email}</p></div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-500 mb-1">Role</p><p className="font-semibold text-gray-900 capitalize">{detailUser.role}</p></div>
                    <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-500 mb-1">Status</p><p className="font-semibold text-gray-900 capitalize">{detailUser.status}</p></div>
                    <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-500 mb-1">Created</p><p className="font-semibold text-gray-900">{detailUser.createdAt}</p></div>
                    <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-500 mb-1">Last Login</p><p className="font-semibold text-gray-900">{detailUser.lastLogin}</p></div>
                  </div>
                  <div className="pt-2 border-t border-gray-100"><button onClick={() => setDetailUser(null)} className="w-full py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors">Close</button></div>
                </div>
              </div>
            </div>
          )}

          {/* Add Modal */}
          {showAddModal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowAddModal(false)}>
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="text-lg font-bold text-gray-900">Add New User</h3>
                  <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                </div>
                <form onSubmit={e => { e.preventDefault(); const fd = new FormData(e.currentTarget); addUser({ id: `USR-${Date.now().toString().slice(-3)}`, fullName: fd.get('name') as string, email: fd.get('email') as string, role: fd.get('role') as User['role'], status: 'active', createdAt: new Date().toISOString().split('T')[0], lastLogin: 'Never' }); }} className="p-6 space-y-4">
                  <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Full Name</label><input name="name" required placeholder="John Doe" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                  <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Email</label><input name="email" type="email" required placeholder="user@greeniq.rw" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                  <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Role</label><select name="role" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white"><option value="company">Company</option><option value="district">District</option><option value="driver">Driver</option><option value="admin">Admin</option></select></div>
                  <div className="flex gap-3 pt-2">
                    <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
                    <button type="submit" className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">Add User</button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
