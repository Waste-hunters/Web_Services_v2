'use client';

import { useJsApiLoader, GoogleMap, Marker, InfoWindow } from '@react-google-maps/api';
import { useMemo, useState } from 'react';
import InteractiveKigaliMap from '@/components/InteractiveKigaliMap';

interface WasteMapProps {
  selectedRegion: string;
  onRegionSelect?: (region: string) => void;
}

export default function WasteMap({ selectedRegion, onRegionSelect }: WasteMapProps) {
  const [activeMarker, setActiveMarker] = useState<number | null>(null);

  const wastePoints = [
    { id: 1, name: 'Kimironko Market', level: 85, status: 'critical', pos: { lat: -1.935, lng: 30.122 } },
    { id: 2, name: 'Nyabugogo Station', level: 72, status: 'high', pos: { lat: -1.938, lng: 30.046 } },
    { id: 3, name: 'Remera Sector', level: 45, status: 'medium', pos: { lat: -1.958, lng: 30.110 } },
    { id: 4, name: 'Kacyiru Office', level: 28, status: 'low', pos: { lat: -1.939, lng: 30.075 } },
    { id: 5, name: 'Gikondo Industrial', level: 91, status: 'critical', pos: { lat: -1.965, lng: 30.072 } },
  ];

  const statusConfig: Record<string, { color: string; label: string; dot: string; hex: string }> = {
    critical: { color: 'bg-red-500', label: 'Critical (80%+)', dot: 'bg-red-500', hex: '#EF4444' },
    high:     { color: 'bg-orange-400', label: 'High (60–79%)', dot: 'bg-orange-400', hex: '#F97316' },
    medium:   { color: 'bg-yellow-400', label: 'Medium (40–59%)', dot: 'bg-yellow-400', hex: '#EAB308' },
    low:      { color: 'bg-emerald-500', label: 'Low (0–39%)', dot: 'bg-emerald-500', hex: '#10B981' },
  };

  const hasApiKey = !!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  });

  const center = useMemo(() => ({ lat: -1.9441, lng: 30.0619 }), []);
  const mapContainerStyle = { width: '100%', height: '100%' };

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Waste Collection Map</h2>
          <p className="text-xs text-gray-500 mt-0.5">Region: {selectedRegion}</p>
        </div>
        <button className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-xs font-medium">
          Refresh
        </button>
      </div>

      {/* Map area */}
      {!hasApiKey ? (
        <div className="mx-6 mt-4">
          <InteractiveKigaliMap 
            selectedRegion={selectedRegion} 
            onRegionSelect={onRegionSelect} 
            isDistrictView={false}
          />
        </div>
      ) : (
        <div className="relative bg-gradient-to-br from-emerald-50 to-gray-100 h-72 mx-6 mt-4 rounded-lg overflow-hidden border border-gray-200">
          {!isLoaded ? (
            <div className="w-full h-full flex items-center justify-center text-sm text-gray-500">Loading Map...</div>
          ) : (
            <GoogleMap
              mapContainerStyle={mapContainerStyle}
              center={center}
              zoom={12}
              options={{ disableDefaultUI: true, zoomControl: true }}
            >
              {wastePoints.map((point) => (
                <Marker 
                  key={point.id} 
                  position={point.pos}
                  onClick={() => setActiveMarker(point.id)}
                  icon={{
                    path: google.maps.SymbolPath.CIRCLE,
                    scale: 8,
                    fillColor: statusConfig[point.status].hex,
                    fillOpacity: 1,
                    strokeWeight: 2,
                    strokeColor: '#ffffff',
                  }}
                >
                  {activeMarker === point.id && (
                    <InfoWindow onCloseClick={() => setActiveMarker(null)}>
                      <div className="text-center p-1">
                        <p className="font-semibold text-sm text-gray-900">{point.name}</p>
                        <p className="text-xs text-gray-700 mt-1">Fill Level: {point.level}%</p>
                      </div>
                    </InfoWindow>
                  )}
                </Marker>
              ))}
            </GoogleMap>
          )}

          {/* Legend */}
          <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow text-xs pointer-events-none">
            <p className="font-semibold text-gray-700 mb-1.5">Fill Level</p>
            <div className="space-y-1">
              {Object.entries(statusConfig).map(([key, val]) => (
                <div key={key} className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${val.dot}`} />
                  <span className="text-gray-600">{val.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-0 divide-x divide-gray-100 border-t border-gray-100 mt-4">
        {[
          { label: 'Critical', value: 2, color: 'text-red-500' },
          { label: 'High', value: 1, color: 'text-orange-400' },
          { label: 'Medium', value: 1, color: 'text-yellow-500' },
          { label: 'Low', value: 1, color: 'text-emerald-500' },
        ].map((s) => (
          <div key={s.label} className="text-center py-3">
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
