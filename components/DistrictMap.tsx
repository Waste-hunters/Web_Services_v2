'use client';

import { useJsApiLoader, GoogleMap, Marker, InfoWindow } from '@react-google-maps/api';
import { useMemo, useState } from 'react';

export default function DistrictMap() {
  const [activeMarker, setActiveMarker] = useState<string | null>(null);

  const regions = [
    { name: 'Kigali North', waste: 45.2, status: 'good', position: { lat: -1.930, lng: 30.060 } },
    { name: 'Kigali South', waste: 38.7, status: 'good', position: { lat: -1.960, lng: 30.070 } },
    { name: 'Kigali East', waste: 52.3, status: 'warning', position: { lat: -1.950, lng: 30.120 } },
    { name: 'Kigali West', waste: 20.6, status: 'good', position: { lat: -1.950, lng: 30.040 } },
  ];

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  });

  const center = useMemo(() => ({ lat: -1.9441, lng: 30.0619 }), []); // Kigali center
  const mapContainerStyle = { width: '100%', height: '100%' };

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
      <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
        <div>
          <h2 className="text-base font-semibold text-gray-900">District Waste Map</h2>
          <p className="text-xs text-gray-500 mt-0.5">Real-time waste distribution — Kigali District</p>
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-xs font-medium text-gray-600">
            Export
          </button>
          <button className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-xs font-medium">
            Refresh
          </button>
        </div>
      </div>

      {/* Map visualization */}
      <div className="relative bg-gradient-to-br from-emerald-50 to-gray-100 mx-6 mt-4 rounded-lg h-72 overflow-hidden border border-gray-200">
        {!isLoaded ? (
            <div className="w-full h-full flex items-center justify-center text-sm text-gray-500">Loading Map...</div>
        ) : (
            <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={center}
                zoom={12}
                options={{ disableDefaultUI: true, zoomControl: true }}
            >
                {regions.map((region) => (
                    <Marker 
                        key={region.name} 
                        position={region.position}
                        onClick={() => setActiveMarker(region.name)}
                        icon={{
                            path: google.maps.SymbolPath.CIRCLE,
                            scale: 8,
                            fillColor: region.status === 'warning' ? '#FBBF24' : '#10B981',
                            fillOpacity: 1,
                            strokeWeight: 2,
                            strokeColor: '#ffffff',
                        }}
                    >
                        {activeMarker === region.name && (
                            <InfoWindow onCloseClick={() => setActiveMarker(null)}>
                                <div className="text-center p-1">
                                    <p className="font-semibold text-sm text-gray-900">{region.name}</p>
                                    <p className="text-xs text-gray-700 mt-1">{region.waste} tons pending</p>
                                </div>
                            </InfoWindow>
                        )}
                    </Marker>
                ))}
            </GoogleMap>
        )}
      </div>

      {/* Region stats */}
      <div className="grid grid-cols-4 divide-x divide-gray-100 border-t border-gray-100 mt-4">
        {regions.map((region) => (
          <div key={region.name} className="text-center py-3">
            <div className={`w-2 h-2 rounded-full mx-auto mb-1 ${region.status === 'warning' ? 'bg-yellow-400' : 'bg-emerald-500'}`} />
            <p className="text-xs font-medium text-gray-700">{region.name.replace('Kigali ', '')}</p>
            <p className="text-sm font-bold text-gray-900">{region.waste}t</p>
          </div>
        ))}
      </div>
    </div>
  );
}
