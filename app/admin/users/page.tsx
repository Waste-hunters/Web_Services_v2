'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { Search, X, Plus } from 'lucide-react';
import { getAllUsers, createDistrictUser, createCompany, type User as ApiUser, type Company } from '@/lib/api';

interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'admin' | 'district' | 'company' | 'driver';
  status: 'active' | 'inactive' | 'suspended';
  createdAt: string;
  lastLogin: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [detailUser, setDetailUser] = useState<User | null>(null);
  const [page, setPage] = useState(1);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('wastrica_token');
      if (!token) return;

      const result = await getAllUsers(token, { page, limit: 20, role: filterRole !== 'all' ? filterRole : undefined });
      
      // Transform API users to UI format
      const transformedUsers: User[] = result.users.map((u: ApiUser) => ({
        id: u._id,
        fullName: u.fullNames,
        email: u.email,
        role: u.userRole as User['role'],
        status: u.isVerified ? 'active' : 'inactive',
        createdAt: new Date(u.createdAt).toLocaleDateString(),
        lastLogin: 'N/A'
      }));

      setUsers(transformedUsers);
      setCompanies(result.companies || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, filterRole]);

  const filtered = users.filter(u => {
    const s = searchTerm.toLowerCase();
    const matchSearch = u.fullName.toLowerCase().includes(s) || u.email.toLowerCase().includes(s);
    return matchSearch;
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

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
            <StatsCard title="Total Users" value={loading ? '...' : users.length.toString()} change="+12" positive={true} />
            <StatsCard title="Active" value={loading ? '...' : users.filter(u => u.status === 'active').length.toString()} change="+8" positive={true} />
            <StatsCard title="Companies" value={loading ? '...' : companies.length.toString()} change="+2" positive={true} />
            <StatsCard title="Districts" value={loading ? '...' : users.filter(u => u.role === 'district').length.toString()} change="+1" positive={true} />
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
                    {['User', 'Email', 'Role', 'Status', 'Created', 'Actions'].map(h => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {loading ? (
                    <tr><td colSpan={6} className="px-5 py-8 text-center text-sm text-gray-400">Loading users...</td></tr>
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={6} className="px-5 py-8 text-center text-sm text-gray-400">No users found</td></tr>
                  ) : filtered.map(user => (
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
                      <td className="px-5 py-3.5 text-sm text-gray-500">{user.createdAt}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex gap-2">
                          <button onClick={() => setDetailUser(user)} className="text-emerald-600 hover:text-emerald-700 text-sm font-medium">View</button>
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
                    <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-500 mb-1">User ID</p><p className="font-semibold text-gray-900">{detailUser.id}</p></div>
                  </div>
                  <div className="pt-2 border-t border-gray-100"><button onClick={() => setDetailUser(null)} className="w-full py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors">Close</button></div>
                </div>
              </div>
            </div>
          )}

          {/* Add Modal */}
          {showAddModal && <AddUserModal onClose={() => setShowAddModal(false)} onSuccess={fetchUsers} />}

        </div>
      </div>
    </div>
  );
}

function AddUserModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [userType, setUserType] = useState<'district' | 'company'>('district');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [formData, setFormData] = useState({
    fullNames: '',
    email: '',
    phoneNumber: '',
    userAddress: '',
    companyName: '',
    district: 'Kigali',
    sector: '',
    contactPersonalName: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setGeneratedPassword('');

    try {
      const token = localStorage.getItem('wastrica_token');
      if (!token) {
        setError('Not authenticated');
        return;
      }

      let result;
      if (userType === 'district') {
        result = await createDistrictUser(token, {
          fullNames: formData.fullNames,
          email: formData.email,
          phoneNumber: formData.phoneNumber,
          userAddress: formData.userAddress
        });
      } else {
        result = await createCompany(token, {
          companyName: formData.companyName,
          email: formData.email,
          phoneNumber: formData.phoneNumber,
          district: formData.district,
          sector: formData.sector,
          contactPersonalName: formData.contactPersonalName
        });
      }

      setGeneratedPassword(result.autoGeneratedPassword);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">Add New User</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>

        {generatedPassword ? (
          <div className="p-6 space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
              <p className="text-sm font-semibold text-emerald-900 mb-2">User Created Successfully!</p>
              <p className="text-xs text-emerald-700 mb-3">Auto-generated password:</p>
              <div className="bg-white rounded px-3 py-2 font-mono text-sm text-gray-900 border border-emerald-300">
                {generatedPassword}
              </div>
              <p className="text-xs text-emerald-600 mt-2">Please save this password. It will not be shown again.</p>
            </div>
            <button onClick={onClose} className="w-full py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && <div className="p-3 bg-red-50 rounded-lg text-xs text-red-600">{error}</div>}

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">User Type</label>
              <select value={userType} onChange={e => setUserType(e.target.value as 'district' | 'company')} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white">
                <option value="district">District User</option>
                <option value="company">Company</option>
              </select>
            </div>

            {userType === 'district' ? (
              <>
                <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Full Name</label><input value={formData.fullNames} onChange={e => setFormData(prev => ({ ...prev, fullNames: e.target.value }))} required placeholder="Murangwa Innocent" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Email</label><input type="email" value={formData.email} onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))} required placeholder="user@wastrica.io" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Phone Number</label><input value={formData.phoneNumber} onChange={e => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))} required placeholder="+250 788 598 775" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Address</label><input value={formData.userAddress} onChange={e => setFormData(prev => ({ ...prev, userAddress: e.target.value }))} required placeholder="Kigali, Rwanda" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
              </>
            ) : (
              <>
                <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Company Name</label><input value={formData.companyName} onChange={e => setFormData(prev => ({ ...prev, companyName: e.target.value }))} required placeholder="EcoClean Rwanda" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Email</label><input type="email" value={formData.email} onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))} required placeholder="company@wastrica.io" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Phone Number</label><input value={formData.phoneNumber} onChange={e => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))} required placeholder="+250 788 598 775" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">District</label><input value={formData.district} onChange={e => setFormData(prev => ({ ...prev, district: e.target.value }))} required placeholder="Kigali" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Sector</label><input value={formData.sector} onChange={e => setFormData(prev => ({ ...prev, sector: e.target.value }))} required placeholder="Kimironko" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
                <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Contact Person Name</label><input value={formData.contactPersonalName} onChange={e => setFormData(prev => ({ ...prev, contactPersonalName: e.target.value }))} required placeholder="Murangwa Innocent" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white" /></div>
              </>
            )}

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={loading} className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50">
                {loading ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
