'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';

interface Driver {
  _id: string;
  fullName: string;
  truckPlate: string | null;
  status: string;
  phoneNumber: string;
  email: string;
  totalCollections: number;
  rating: number;
  licenseNumber: string;
}

export default function DriversPage() {
  const [selectedDriver, setSelectedDriver] = useState<string | null>(null);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [actionDriver, setActionDriver] = useState<Driver | null>(null);
  const [actionType, setActionType] = useState<'assign' | 'history' | null>(null);

  const fetchDrivers = async () => {
    try {
      const token = localStorage.getItem('greeniq_token');
      if (!token || token.startsWith('demo_')) {
        setDrivers([
          { _id: '1', fullName: 'Jean Mugabo', truckPlate: 'RW-001-A', status: 'available', phoneNumber: '+250 788 123 456', email: 'jean.mugabo@greeniq.rw', totalCollections: 247, rating: 4.8, licenseNumber: 'RW-DL-001' },
          { _id: '2', fullName: 'Marie Uwase', truckPlate: 'RW-002-B', status: 'on_route', phoneNumber: '+250 788 234 567', email: 'marie.uwase@greeniq.rw', totalCollections: 198, rating: 4.6, licenseNumber: 'RW-DL-002' },
          { _id: '3', fullName: 'Patrick Nkusi', truckPlate: 'RW-003-C', status: 'available', phoneNumber: '+250 788 345 678', email: 'patrick.nkusi@greeniq.rw', totalCollections: 312, rating: 4.9, licenseNumber: 'RW-DL-003' },
          { _id: '4', fullName: 'Grace Mukamana', truckPlate: 'RW-004-D', status: 'maintenance', phoneNumber: '+250 788 456 789', email: 'grace.mukamana@greeniq.rw', totalCollections: 156, rating: 4.5, licenseNumber: 'RW-DL-004' },
          { _id: '5', fullName: 'Eric Habimana', truckPlate: 'RW-005-E', status: 'available', phoneNumber: '+250 788 567 890', email: 'eric.habimana@greeniq.rw', totalCollections: 289, rating: 4.7, licenseNumber: 'RW-DL-005' },
        ]);
        return;
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/drivers`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setDrivers(data.drivers);
      }
    } catch {
      setDrivers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDrivers(); }, []);

  const statusStyle = (status: string) => {
    if (status === 'available') return 'bg-emerald-50 text-emerald-700';
    if (status === 'on_route' || status === 'on-route') return 'bg-blue-50 text-blue-700';
    return 'bg-gray-100 text-gray-500';
  };

  const availableCount = drivers.filter((d) => d.status === 'available').length;
  const onRouteCount = drivers.filter((d) => d.status === 'on_route' || d.status === 'on-route').length;
  const avgRating = drivers.length > 0
    ? (drivers.reduce((sum, d) => sum + d.rating, 0) / drivers.length).toFixed(1)
    : '0.0';

  return (
    <div className="h-screen bg-[#0d2b1e] flex overflow-hidden">
      <Sidebar role="company" />

      <div className="flex-1 p-4 h-full">
        <div className="bg-gray-50 rounded-2xl h-full overflow-y-auto p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Driver Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage your fleet drivers and their assignments</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
          <StatsCard title="Total Drivers" value={loading ? '...' : drivers.length.toString()} change="+1" positive={true} />
          <StatsCard title="Available" value={loading ? '...' : availableCount.toString()} change="0" positive={true} />
          <StatsCard title="On Route" value={loading ? '...' : onRouteCount.toString()} change="+1" positive={true} />
          <StatsCard title="Avg Rating" value={loading ? '...' : avgRating} change="+0.2" positive={true} />
        </div>

        {/* Driver cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {loading ? (
            <div className="col-span-2 py-12 text-center text-gray-400">Loading drivers...</div>
          ) : drivers.map((driver) => (
            <div
              key={driver._id}
              onClick={() => setSelectedDriver(driver._id)}
              className={`bg-white rounded-xl border-2 p-6 cursor-pointer transition-all shadow-sm ${
                selectedDriver === driver._id ? 'border-emerald-500' : 'border-gray-100 hover:border-emerald-200'
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-bold text-sm">
                    {driver.fullName.split(' ').map((n: string) => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{driver.fullName}</h3>
                    <p className="text-xs text-gray-500">{driver.truckPlate || 'No truck assigned'}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{driver.rating} rating · {driver.totalCollections} collections</p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusStyle(driver.status)}`}>
                  {driver.status.replace('_', ' ')}
                </span>
              </div>

              {/* Details grid */}
              <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Phone</p>
                  <p className="font-medium text-gray-800">{driver.phoneNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">License</p>
                  <p className="font-medium text-gray-800">{driver.licenseNumber}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-gray-400 mb-0.5">Email</p>
                  <p className="font-medium text-gray-800 truncate">{driver.email}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button onClick={(e) => { e.stopPropagation(); setActionDriver(driver); setActionType('history'); }} className="flex-1 py-2 px-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-xs font-medium text-gray-700">
                  View History
                </button>
                <button onClick={(e) => { e.stopPropagation(); setActionDriver(driver); setActionType('assign'); }} className="flex-1 py-2 px-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-xs font-medium">
                  Assign Task
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add driver */}
        <div className="mt-5">
          <button
            onClick={() => setShowAddModal(true)}
            className="w-full py-4 border-2 border-dashed border-gray-200 rounded-xl hover:border-emerald-400 hover:bg-emerald-50 transition-all text-gray-500 hover:text-emerald-700 font-medium text-sm"
          >
            + Add New Driver
          </button>
        </div>

        {/* Add Driver Modal */}
        {showAddModal && (
          <AddDriverModal
            onClose={() => setShowAddModal(false)}
            onSuccess={() => { setShowAddModal(false); fetchDrivers(); }}
          />
        )}

        {/* Action Modals */}
        {actionDriver && actionType === 'history' && (
           <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setActionType(null)}>
              <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-xl" onClick={e => e.stopPropagation()}>
                 <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-gray-900">{actionDriver.fullName}&apos;s Route History</h2>
                    <button onClick={() => setActionType(null)} className="text-gray-400 hover:text-gray-600">&times;</button>
                 </div>
                 <div className="p-6">
                    <ul className="space-y-4">
                       <li className="flex items-center justify-between text-sm">
                          <div><p className="font-semibold text-gray-900">Kigali North Collection</p><p className="text-xs text-gray-500">2026-04-20 14:00</p></div>
                          <span className="text-emerald-600 font-medium">Completed</span>
                       </li>
                       <li className="flex items-center justify-between text-sm">
                          <div><p className="font-semibold text-gray-900">Remera Sector Routine</p><p className="text-xs text-gray-500">2026-04-19 09:30</p></div>
                          <span className="text-emerald-600 font-medium">Completed</span>
                       </li>
                       <li className="flex items-center justify-between text-sm">
                          <div><p className="font-semibold text-gray-900">Gikondo Industrial</p><p className="text-xs text-gray-500">2026-04-18 11:15</p></div>
                          <span className="text-emerald-600 font-medium">Completed</span>
                       </li>
                    </ul>
                 </div>
              </div>
           </div>
        )}

        {actionDriver && actionType === 'assign' && (
           <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setActionType(null)}>
              <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-xl" onClick={e => e.stopPropagation()}>
                 <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-gray-900">Assign Task to {actionDriver.fullName}</h2>
                    <button onClick={() => setActionType(null)} className="text-gray-400 hover:text-gray-600">&times;</button>
                 </div>
                 <div className="p-6 space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Select Location</label>
                      <select className="w-full text-sm border-gray-200 border rounded-lg px-3 py-2 outline-none text-gray-900 bg-white">
                         <option>Gikondo Industrial</option>
                         <option>Kimironko Market</option>
                         <option>Nyabugogo Station</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Priority</label>
                      <select className="w-full text-sm border-gray-200 border rounded-lg px-3 py-2 outline-none text-gray-900 bg-white">
                         <option>Normal</option>
                         <option>Urgent</option>
                      </select>
                    </div>
                    <button onClick={() => { alert('Task assigned successfully!'); setActionType(null); }} className="w-full py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700">Assign Driver</button>
                 </div>
              </div>
           </div>
        )}

        </div>
      </div>
    </div>
  );
}

function AddDriverModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [form, setForm] = useState({
    fullName: '', email: '', phoneNumber: '', licenseNumber: '', truckPlate: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('greeniq_token');
      if (!token || token.startsWith('demo_')) {
        // Demo mode — just close
        setTimeout(onSuccess, 500);
        return;
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/drivers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to add driver');
        return;
      }

      onSuccess();
    } catch {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="px-6 py-5 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">Add New Driver</h3>
          <p className="text-sm text-gray-500 mt-0.5">Register a new driver to your fleet</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 rounded-lg text-xs text-red-600">{error}</div>
          )}

          {[
            { label: 'Full Name', key: 'fullName', type: 'text', placeholder: 'Jean Mugabo' },
            { label: 'Email', key: 'email', type: 'email', placeholder: 'jean@company.rw' },
            { label: 'Phone Number', key: 'phoneNumber', type: 'tel', placeholder: '+250 788 123 456' },
            { label: 'License Number', key: 'licenseNumber', type: 'text', placeholder: 'RW-DL-12345' },
            { label: 'Truck Plate (Optional)', key: 'truckPlate', type: 'text', placeholder: 'RW-001-A' },
          ].map(field => (
            <div key={field.key}>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">{field.label}</label>
              <input
                type={field.type}
                value={form[field.key as keyof typeof form]}
                onChange={(e) => setForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                placeholder={field.placeholder}
                required={field.key !== 'truckPlate'}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-gray-900"
              />
            </div>
          ))}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Adding...</>
              ) : 'Add Driver'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
