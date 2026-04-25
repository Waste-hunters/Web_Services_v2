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

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Driver Assignment</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Available Drivers */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Available Drivers</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {drivers.map((driver) => (
              <div
                key={driver.id}
                onClick={() => driver.status === 'available' && setSelectedDriver(driver.name)}
                className={`p-4 border rounded-lg cursor-pointer transition-all ${
                  selectedDriver === driver.name
                    ? 'border-green-500 bg-green-50'
                    : driver.status === 'available'
                    ? 'border-gray-200 hover:border-green-300'
                    : 'border-gray-200 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-gray-900">{driver.name}</p>
                    <p className="text-sm text-gray-600">Truck: {driver.truck}</p>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${
                      driver.status === 'available'
                        ? 'bg-green-100 text-green-700'
                        : driver.status === 'on-route'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {driver.status}
                  </span>
                </div>
                {driver.status === 'on-route' && (
                  <div className="mt-2">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Current Load</span>
                      <span>{driver.currentLoad}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div
                        className="bg-blue-600 h-1.5 rounded-full"
                        style={{ width: driver.currentLoad }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Assignment Form */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Assign Collection Task</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Selected Driver
              </label>
              <input
                type="text"
                value={selectedDriver}
                readOnly
                placeholder="Click a driver to select"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Collection Location
              </label>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">Select location</option>
                {locations.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Priority Level
              </label>
              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
                <option>Normal</option>
                <option>High</option>
                <option>Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Add any special instructions..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              ></textarea>
            </div>

            <button
              onClick={handleAssign}
              disabled={!selectedDriver || !selectedLocation}
              className="w-full bg-green-700 text-white font-medium py-3 px-4 rounded-lg hover:bg-green-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Assign Collection Task
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
