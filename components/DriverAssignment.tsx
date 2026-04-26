'use client';

import { useState } from 'react';

export default function DriverAssignment() {
  const [selectedDriver, setSelectedDriver] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');

  const drivers = [
    { id: 1, name: 'Jean Mugabo', truck: 'RW-001-A', status: 'available', currentLoad: '0%' },
    { id: 2, name: 'Marie Uwase', truck: 'RW-002-B', status: 'on-route', currentLoad: '65%' },
    { id: 3, name: 'Patrick Nkusi', truck: 'RW-003-C', status: 'available', currentLoad: '0%' },
    { id: 4, name: 'Grace Mukamana', truck: 'RW-004-D', status: 'maintenance', currentLoad: '0%' },
    { id: 5, name: 'Eric Habimana', truck: 'RW-005-E', status: 'available', currentLoad: '0%' },
  ];

  const locations = [
    'Gikondo Industrial',
    'Kimironko Market',
    'Nyabugogo Station',
    'Remera Sector',
    'Kacyiru Office',
  ];

  const handleAssign = () => {
    if (selectedDriver && selectedLocation) {
      alert(`Assigned ${selectedDriver} to ${selectedLocation}`);
      setSelectedDriver('');
      setSelectedLocation('');
    }
  };

  const statusStyle = (status: string) => {
    if (status === 'available') return 'bg-emerald-50 text-emerald-700';
    if (status === 'on-route') return 'bg-blue-50 text-blue-700';
    return 'bg-gray-100 text-gray-500';
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-900">Driver Assignment</h2>
        <p className="text-xs text-gray-500 mt-0.5">Assign available drivers to collection tasks</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
        {/* Driver list */}
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Available Drivers</p>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {drivers.map((driver) => (
              <div
                key={driver.id}
                onClick={() => driver.status === 'available' && setSelectedDriver(driver.name)}
                className={`p-3 border rounded-lg transition-all ${
                  selectedDriver === driver.name
                    ? 'border-emerald-500 bg-emerald-50'
                    : driver.status === 'available'
                    ? 'border-gray-200 hover:border-emerald-300 cursor-pointer'
                    : 'border-gray-100 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{driver.name}</p>
                    <p className="text-xs text-gray-500">{driver.truck}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusStyle(driver.status)}`}>
                    {driver.status}
                  </span>
                </div>
                {driver.status === 'on-route' && (
                  <div className="mt-2">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Load</span>
                      <span>{driver.currentLoad}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1">
                      <div className="bg-blue-500 h-1 rounded-full" style={{ width: driver.currentLoad }} />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Assignment form */}
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Assign Task</p>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Selected Driver</label>
              <input
                type="text"
                value={selectedDriver}
                readOnly
                placeholder="Click a driver to select"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-sm text-gray-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Collection Location</label>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-gray-900"
              >
                <option value="">Select location</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Priority Level</label>
              <select className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-gray-900">
                <option>Normal</option>
                <option>High</option>
                <option>Urgent</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Notes (Optional)</label>
              <textarea
                rows={3}
                placeholder="Add any special instructions..."
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-gray-900 resize-none"
              />
            </div>
            <button
              onClick={handleAssign}
              disabled={!selectedDriver || !selectedLocation}
              className="w-full bg-emerald-600 text-white font-medium py-2.5 px-4 rounded-lg hover:bg-emerald-700 transition-colors disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed text-sm"
            >
              Assign Collection Task
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
