'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { Cpu, CheckCircle, XCircle, MapPin, X } from 'lucide-react';

interface BinRegistration {
  id: string;
  binId: string;
  userName: string;
  userPhone: string;
  userLocation: string; // From their profile/scan
  scannedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  assignedArea?: string;
}

const DEMO_BINS: BinRegistration[] = [
  {
    id: 'REG-001',
    binId: 'BIN-10045',
    userName: 'Jean Paul',
    userPhone: '+250 788 123 456',
    userLocation: 'Kimironko near market',
    scannedAt: '2023-10-25 14:30',
    status: 'pending',
  },
  {
    id: 'REG-002',
    binId: 'BIN-10046',
    userName: 'Alice Umutoni',
    userPhone: '+250 788 654 321',
    userLocation: 'Remera Giporoso',
    scannedAt: '2023-10-25 15:45',
    status: 'pending',
  },
  {
    id: 'REG-003',
    binId: 'BIN-09982',
    userName: 'Kagabo Eric',
    userPhone: '+250 788 111 222',
    userLocation: 'Gikondo Industrial',
    scannedAt: '2023-10-24 09:15',
    status: 'approved',
    assignedArea: 'Gikondo Industrial Zone'
  },
];

const AVAILABLE_AREAS = [
  'Kimironko Market Zone',
  'Gikondo Industrial',
  'Remera Commercial',
  'Nyabugogo Transport Hub',
  'Kacyiru Government',
  'Kicukiro Residential'
];

export default function AdminBinsPage() {
  const [registrations, setRegistrations] = useState<BinRegistration[]>(DEMO_BINS);
  const [approvingBin, setApprovingBin] = useState<BinRegistration | null>(null);

  const pendingCount = registrations.filter(r => r.status === 'pending').length;
  const approvedCount = registrations.filter(r => r.status === 'approved').length;
  const totalCount = registrations.length;

  const handleApproveSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!approvingBin) return;
    
    const formData = new FormData(e.currentTarget);
    const selectedArea = formData.get('area') as string;

    setRegistrations(prev =>
      prev.map(r => (r.id === approvingBin.id ? { ...r, status: 'approved', assignedArea: selectedArea } : r))
    );
    setApprovingBin(null);
  };

  const handleReject = (id: string) => {
    if (window.confirm('Are you sure you want to reject this bin registration?')) {
      setRegistrations(prev =>
        prev.map(r => (r.id === id ? { ...r, status: 'rejected' } : r))
      );
    }
  };

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="admin" />
      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Bin Registration Approvals</h1>
              <p className="text-sm text-gray-500 mt-0.5">Review incoming scans and assign bins to administrative sectors</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            <StatsCard title="Total Scans" value={totalCount.toString()} change="+12 this week" positive={true} />
            <StatsCard title="Pending Approvals" value={pendingCount.toString()} change="Action needed" positive={false} />
            <StatsCard title="Approved Bins" value={approvedCount.toString()} change="+8 this week" positive={true} />
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Bin Details</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Owner Info</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">User Location</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Assigned Sector</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {registrations.map((reg) => (
                    <tr key={reg.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                            <Cpu className="w-5 h-5 text-emerald-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{reg.binId}</p>
                            <p className="text-xs text-gray-500 text-nowrap">Scanned: {reg.scannedAt.split(' ')[0]}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">{reg.userName}</p>
                        <p className="text-xs text-gray-500 text-nowrap">{reg.userPhone}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-gray-600">
                          <MapPin className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span className="text-sm font-medium">{reg.userLocation}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {reg.assignedArea ? (
                          <span className="text-sm font-semibold text-gray-900">{reg.assignedArea}</span>
                        ) : (
                          <span className="text-sm text-gray-400 italic">Not assigned</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize
                          ${reg.status === 'pending' ? 'bg-amber-50 text-amber-600' : 
                            reg.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : 
                            'bg-rose-50 text-rose-600'}`}
                        >
                          {reg.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {reg.status === 'pending' ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setApprovingBin(reg)}
                              className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 transition-colors"
                            >
                              Assign Area
                            </button>
                            <button
                              onClick={() => handleReject(reg.id)}
                              className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Reject"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 italic">Processed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {registrations.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-gray-500 text-sm">
                        No bin registrations found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Approval & Assignment Modal */}
          {approvingBin && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setApprovingBin(null)}>
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="text-lg font-bold text-gray-900">Assign Sector</h3>
                  <button onClick={() => setApprovingBin(null)} className="text-gray-400 hover:text-gray-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleApproveSubmit} className="p-6 space-y-5">
                  
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                    <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
                      <div>
                        <p className="text-xs text-gray-500">Bin ID</p>
                        <p className="font-semibold text-gray-900">{approvingBin.binId}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Owner</p>
                        <p className="font-semibold text-gray-900">{approvingBin.userName}</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-xs text-gray-500">Reported Location</p>
                        <p className="font-semibold text-gray-900">{approvingBin.userLocation}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Assign to Sector/Area
                    </label>
                    <select 
                      name="area" 
                      required 
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-900 bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow outline-none"
                    >
                      <option value="">Select an area...</option>
                      {AVAILABLE_AREAS.map(area => (
                        <option key={area} value={area}>{area}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button 
                      type="button" 
                      onClick={() => setApprovingBin(null)} 
                      className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="flex-1 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 transition-colors shadow-sm"
                    >
                      Approve & Assign
                    </button>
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
