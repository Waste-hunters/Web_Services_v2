'use client';

import React, { useMemo, useState } from 'react';
import {
  Flame,
  LocateFixed,
  Navigation,
  Route as RouteIcon,
  Trash2,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { GoogleMap, InfoWindow, Marker, Polyline, useJsApiLoader } from '@react-google-maps/api';
import { cn } from '@/lib/utils';
import { DRIVER_STATUS_CONFIG, HOTSPOT_SEVERITY_CONFIG } from '@/lib/constants/company';
import { WASTE_TYPE_CONFIG } from '@/lib/constants/admin';
import type { WasteType } from '@/types/admin';
import type { CollectionRoute, CompanyDriverProfile, WasteHotspot } from '@/types/company';

export interface MapBinPoint {
  id: string;
  code: string;
  areaId: string;
  areaName: string;
  districtId: string;
  wasteType: WasteType;
  fillPct: number;
  status: string;
  lat: number;
  lng: number;
}

export interface RegionStatBubble {
  districtId: string;
  name: string;
  lat: number;
  lng: number;
  binCount: number;
  overflowCount: number;
  hotspotCount: number;
  todayCollections: number;
  activeDrivers: number;
}

type SelectedPin =
  | { kind: 'bin'; data: MapBinPoint }
  | { kind: 'hotspot'; data: WasteHotspot }
  | { kind: 'driver'; data: CompanyDriverProfile }
  | { kind: 'stop'; order: number; data: CollectionRoute['stops'][number] };

const GOOGLE_MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';

// Kigali + Bugesera SVG viewport bounds
const MIN_LAT = -2.26;
const MAX_LAT = -1.86;
const MIN_LNG = 29.96;
const MAX_LNG = 30.22;

function projectToSvg(lat: number, lng: number, w: number, h: number) {
  const x = ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * w;
  const y = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * h;
  return {
    x: Math.max(18, Math.min(w - 18, x)),
    y: Math.max(18, Math.min(h - 18, y)),
  };
}

function GoogleWasteMapView({
  apiKey,
  mode,
  centerCoord,
  visibleRoutes,
  selectedRoute,
  layers,
  hotspots,
  drivers,
  selectedPin,
  setSelectedPin,
  fallback,
}: {
  apiKey: string;
  mode: 'region' | 'route';
  centerCoord: { lat: number; lng: number };
  visibleRoutes: CollectionRoute[];
  selectedRoute?: CollectionRoute | null;
  layers: { bins: boolean; hotspots: boolean; drivers: boolean; routes: boolean };
  hotspots: WasteHotspot[];
  drivers: CompanyDriverProfile[];
  selectedPin: SelectedPin | null;
  setSelectedPin: (pin: SelectedPin | null) => void;
  fallback: React.ReactNode;
}) {
  const { isLoaded } = useJsApiLoader({
    id: 'wastrica-company-google-map',
    googleMapsApiKey: apiKey,
  });

  if (!isLoaded) return <>{fallback}</>;

  return (
    <GoogleMap
      mapContainerStyle={{ width: '100%', height: '100%' }}
      center={centerCoord}
      zoom={mode === 'route' ? 13 : 11}
    >
      {visibleRoutes.map((route) => (
        <Polyline
          key={route.id}
          path={route.stops.map((s) => ({ lat: s.lat, lng: s.lng }))}
          options={{
            strokeColor: '#01402E',
            strokeOpacity: 0.85,
            strokeWeight: 3.5,
          }}
        />
      ))}
      {mode === 'route' &&
        selectedRoute?.stops.map((stop, idx) => (
          <Marker
            key={stop.id}
            position={{ lat: stop.lat, lng: stop.lng }}
            label={`${idx + 1}`}
            onClick={() => setSelectedPin({ kind: 'stop', order: idx + 1, data: stop })}
          />
        ))}
      {mode === 'region' &&
        layers.hotspots &&
        hotspots.map((hs) => (
          <Marker
            key={hs.id}
            position={{ lat: hs.lat, lng: hs.lng }}
            title={`${hs.areaName} (${hs.avgFillPct}%)`}
            onClick={() => setSelectedPin({ kind: 'hotspot', data: hs })}
          />
        ))}
      {mode === 'region' &&
        layers.drivers &&
        drivers.map((d) => (
          <Marker
            key={d.id}
            position={{ lat: d.lat, lng: d.lng }}
            title={d.name}
            onClick={() => setSelectedPin({ kind: 'driver', data: d })}
          />
        ))}
      {selectedPin && (
        <InfoWindow
          position={{ lat: selectedPin.data.lat, lng: selectedPin.data.lng }}
          onCloseClick={() => setSelectedPin(null)}
        >
          <div className="p-1 text-xs text-[#102A22]">
            {selectedPin.kind === 'stop' && (
              <>
                <p className="font-bold">
                  Stop #{selectedPin.order} · {selectedPin.data.areaName}
                </p>
                <p>ETA {selectedPin.data.eta} · {selectedPin.data.estimatedKg} kg</p>
              </>
            )}
            {selectedPin.kind === 'hotspot' && (
              <>
                <p className="font-bold">{selectedPin.data.areaName}</p>
                <p>Avg fill {selectedPin.data.avgFillPct}% · {selectedPin.data.overflows7d} overflows</p>
              </>
            )}
            {selectedPin.kind === 'driver' && (
              <>
                <p className="font-bold">{selectedPin.data.name}</p>
                <p>{selectedPin.data.vehicle.plate} · {selectedPin.data.stopsCompletedToday}/{selectedPin.data.stopsAssignedToday} stops</p>
              </>
            )}
            {selectedPin.kind === 'bin' && (
              <>
                <p className="font-bold">{selectedPin.data.code}</p>
                <p>{selectedPin.data.areaName} · {selectedPin.data.fillPct}% full</p>
              </>
            )}
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}

export function CompanyWasteMap({
  mode = 'region',
  height = 380,
  bins = [],
  hotspots = [],
  drivers = [],
  routes = [],
  selectedRoute,
  regionStats = [],
  activeDistrictId = 'all',
  onSelectRegion,
  onSelectDriver,
  className,
}: {
  mode?: 'region' | 'route';
  height?: number;
  bins?: MapBinPoint[];
  hotspots?: WasteHotspot[];
  drivers?: CompanyDriverProfile[];
  routes?: CollectionRoute[];
  selectedRoute?: CollectionRoute | null;
  regionStats?: RegionStatBubble[];
  activeDistrictId?: string;
  onSelectRegion?: (districtId: string) => void;
  onSelectDriver?: (driverId: string) => void;
  className?: string;
}) {
  const [layers, setLayers] = useState({
    bins: true,
    hotspots: true,
    drivers: true,
    routes: mode === 'route',
  });
  const [zoom, setZoom] = useState(1);
  const [selectedPin, setSelectedPin] = useState<SelectedPin | null>(null);

  const canUseGoogle = Boolean(GOOGLE_MAPS_KEY);

  const visibleRoutes = useMemo(() => {
    if (selectedRoute) return [selectedRoute];
    if (layers.routes) return routes;
    return [];
  }, [selectedRoute, layers.routes, routes]);

  const svgW = 680;
  const svgH = height;

  const centerCoord = useMemo(() => {
    if (mode === 'route' && selectedRoute && selectedRoute.stops.length > 0) {
      return {
        lat: selectedRoute.stops[0].lat,
        lng: selectedRoute.stops[0].lng,
      };
    }
    const targetRegion = regionStats.find((r) => r.districtId === activeDistrictId);
    if (targetRegion) {
      return { lat: targetRegion.lat, lng: targetRegion.lng };
    }
    return { lat: -1.965, lng: 30.088 };
  }, [mode, selectedRoute, regionStats, activeDistrictId]);

  const toggleLayer = (key: keyof typeof layers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border border-[#E6ECE9] bg-[#F3F7F5] dark:border-[#1E3A2F] dark:bg-[#091812]',
        className
      )}
      style={{ height }}
    >
      {/* Layer toggles toolbar */}
      {mode === 'region' && (
        <div className="pointer-events-auto absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1 rounded-lg border border-[#E6ECE9] bg-white p-1 shadow-[0_1px_3px_rgba(16,42,34,0.08)] dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          {[
            { key: 'bins' as const, label: 'Bins', icon: Trash2 },
            { key: 'hotspots' as const, label: 'Hotspots', icon: Flame },
            { key: 'drivers' as const, label: 'Drivers', icon: Truck },
            { key: 'routes' as const, label: 'Routes', icon: RouteIcon },
          ].map((item) => {
            const Icon = item.icon;
            const on = layers[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleLayer(item.key)}
                className={cn(
                  'inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors',
                  on
                    ? 'bg-[#01402E] text-white dark:bg-[#10B981] dark:text-[#081510]'
                    : 'text-[#475E54] hover:bg-[#F0F5F2] dark:text-[#A4B8AF] dark:hover:bg-[#132E24]'
                )}
              >
                <Icon className="h-3 w-3" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Region quick pills on RegionMap */}
      {mode === 'region' && regionStats.length > 0 && (
        <div className="pointer-events-auto absolute bottom-3 left-3 z-20 hidden flex-wrap items-center gap-1.5 sm:flex">
          <button
            type="button"
            onClick={() => onSelectRegion?.('all')}
            className={cn(
              'rounded-md border px-2.5 py-1 text-[11.5px] font-semibold shadow-sm transition-colors',
              activeDistrictId === 'all'
                ? 'border-[#01402E] bg-[#01402E] text-white dark:border-[#10B981] dark:bg-[#10B981] dark:text-[#081510]'
                : 'border-[#E5ECE8] bg-white/95 text-[#102A22] hover:bg-[#F0F5F2] dark:border-[#1E3A2F] dark:bg-[#0D211A]/95 dark:text-[#E8F1ED]'
            )}
          >
            All regions
          </button>
          {regionStats.map((r) => (
            <button
              key={r.districtId}
              type="button"
              onClick={() => onSelectRegion?.(r.districtId)}
              className={cn(
                'rounded-md border px-2.5 py-1 text-[11.5px] font-semibold shadow-sm transition-colors',
                activeDistrictId === r.districtId
                  ? 'border-[#01402E] bg-[#01402E] text-white dark:border-[#10B981] dark:bg-[#10B981] dark:text-[#081510]'
                  : 'border-[#E5ECE8] bg-white/95 text-[#102A22] hover:bg-[#F0F5F2] dark:border-[#1E3A2F] dark:bg-[#0D211A]/95 dark:text-[#E8F1ED]'
              )}
            >
              {r.name} · {r.binCount}
            </button>
          ))}
        </div>
      )}

      {/* Zoom controls (SVG mode) */}
      {!canUseGoogle && (
        <div className="pointer-events-auto absolute top-3 right-3 z-20 flex flex-col overflow-hidden rounded-lg border border-[#E5ECE8] bg-white/95 shadow-sm dark:border-[#1E3A2F] dark:bg-[#0D211A]/95">
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.25).toFixed(2))))}
            className="p-1.5 text-[#475E54] hover:bg-[#F0F5F2] dark:text-[#A4B8AF] dark:hover:bg-[#132E24]"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.25).toFixed(2))))}
            className="border-t border-[#E5ECE8] p-1.5 text-[#475E54] hover:bg-[#F0F5F2] dark:border-[#1E3A2F] dark:text-[#A4B8AF] dark:hover:bg-[#132E24]"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Reset zoom"
            onClick={() => setZoom(1)}
            className="border-t border-[#E5ECE8] p-1.5 text-[#475E54] hover:bg-[#F0F5F2] dark:border-[#1E3A2F] dark:text-[#A4B8AF] dark:hover:bg-[#132E24]"
          >
            <LocateFixed className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Google Maps render if API key exists; clean offline SVG map otherwise */}
      {(() => {
        const svgFallback = (
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="h-full w-full"
            style={{ transform: `scale(${zoom})`, transformOrigin: 'center center', transition: 'transform 160ms ease' }}
          >
          {/* Background contours & arterial Kigali corridors */}
          <rect width={svgW} height={svgH} fill="transparent" />
          <path
            d={`M 40 ${svgH * 0.28} Q ${svgW * 0.35} ${svgH * 0.22}, ${svgW * 0.68} ${svgH * 0.32} T ${svgW - 30} ${svgH * 0.45}`}
            fill="none"
            stroke="#DCE6E0"
            strokeWidth={6}
            className="dark:stroke-[#163126]"
          />
          <path
            d={`M ${svgW * 0.22} 15 Q ${svgW * 0.42} ${svgH * 0.45}, ${svgW * 0.56} ${svgH - 20}`}
            fill="none"
            stroke="#DCE6E0"
            strokeWidth={5}
            className="dark:stroke-[#163126]"
          />
          <path
            d={`M 60 ${svgH * 0.62} Q ${svgW * 0.45} ${svgH * 0.48}, ${svgW * 0.88} ${svgH * 0.22}`}
            fill="none"
            stroke="#E5ECE8"
            strokeWidth={3}
            strokeDasharray="6 6"
            className="dark:stroke-[#1E3A2F]"
          />

          {/* Region bubbles */}
          {regionStats.map((reg) => {
            const pt = projectToSvg(reg.lat, reg.lng, svgW, svgH);
            const active = activeDistrictId === reg.districtId;
            return (
              <g
                key={reg.districtId}
                className="cursor-pointer"
                onClick={() => onSelectRegion?.(reg.districtId)}
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={active ? 34 : 26}
                  fill={active ? 'rgba(1, 64, 46, 0.14)' : 'rgba(1, 64, 46, 0.06)'}
                  stroke={active ? '#01402E' : 'rgba(1, 64, 46, 0.22)'}
                  strokeWidth={active ? 1.5 : 1}
                  strokeDasharray="4 3"
                />
                <text
                  x={pt.x}
                  y={pt.y - 30}
                  textAnchor="middle"
                  className="fill-[#475E54] text-[10px] font-semibold uppercase tracking-wider dark:fill-[#A4B8AF]"
                >
                  {reg.name}
                </text>
              </g>
            );
          })}

          {/* Route polylines */}
          {visibleRoutes.map((route, rIdx) => {
            if (route.stops.length < 2) return null;
            const pts = route.stops
              .map((s) => {
                const p = projectToSvg(s.lat, s.lng, svgW, svgH);
                return `${p.x},${p.y}`;
              })
              .join(' ');
            const stroke =
              selectedRoute?.id === route.id
                ? '#01402E'
                : rIdx % 2 === 0
                  ? '#2563EB'
                  : '#0E7A4F';
            return (
              <polyline
                key={route.id}
                points={pts}
                fill="none"
                stroke={stroke}
                strokeWidth={selectedRoute?.id === route.id ? 3.5 : 2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={route.status === 'draft' ? '5 4' : undefined}
              />
            );
          })}

          {/* Bins layer */}
          {mode === 'region' &&
            layers.bins &&
            bins.map((bin, idx) => {
              // Deterministic micro-offset so bins in same area fan cleanly
              const latJitter = ((idx % 5) - 2) * 0.0022;
              const lngJitter = ((Math.floor(idx / 5) % 5) - 2) * 0.0026;
              const pt = projectToSvg(bin.lat + latJitter, bin.lng + lngJitter, svgW, svgH);
              const fill =
                bin.fillPct >= 85
                  ? '#DC2626'
                  : bin.fillPct >= 65
                    ? '#D97706'
                    : '#16A34A';
              return (
                <circle
                  key={bin.id}
                  cx={pt.x}
                  cy={pt.y}
                  r={4.2}
                  fill={fill}
                  stroke="#FFFFFF"
                  strokeWidth={1.2}
                  className="cursor-pointer transition-transform hover:scale-125"
                  onClick={() => setSelectedPin({ kind: 'bin', data: bin })}
                />
              );
            })}

          {/* Hotspots layer */}
          {mode === 'region' &&
            layers.hotspots &&
            hotspots.map((hs) => {
              const pt = projectToSvg(hs.lat, hs.lng, svgW, svgH);
              const color = HOTSPOT_SEVERITY_CONFIG[hs.severity].color;
              return (
                <g
                  key={hs.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedPin({ kind: 'hotspot', data: hs })}
                >
                  <circle cx={pt.x} cy={pt.y} r={13} fill={color} fillOpacity={0.18} />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={6.5}
                    fill={color}
                    stroke="#FFFFFF"
                    strokeWidth={1.8}
                  />
                </g>
              );
            })}

          {/* Drivers layer */}
          {mode === 'region' &&
            layers.drivers &&
            drivers
              .filter((d) => d.status !== 'off_duty')
              .map((drv) => {
                const pt = projectToSvg(drv.lat, drv.lng, svgW, svgH);
                const color = DRIVER_STATUS_CONFIG[drv.status].color;
                return (
                  <g
                    key={drv.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedPin({ kind: 'driver', data: drv })}
                  >
                    <rect
                      x={pt.x - 7}
                      y={pt.y - 7}
                      width={14}
                      height={14}
                      rx={4}
                      fill="#01402E"
                      stroke="#FFFFFF"
                      strokeWidth={1.6}
                    />
                    <circle cx={pt.x + 6} cy={pt.y - 6} r={3.5} fill={color} />
                  </g>
                );
              })}

          {/* Numbered route stops when in route mode */}
          {mode === 'route' &&
            selectedRoute?.stops.map((stop, idx) => {
              const pt = projectToSvg(stop.lat, stop.lng, svgW, svgH);
              const bg =
                stop.status === 'completed'
                  ? '#16A34A'
                  : stop.status === 'in_progress'
                    ? '#2563EB'
                    : '#01402E';
              return (
                <g
                  key={stop.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedPin({ kind: 'stop', order: idx + 1, data: stop })}
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={11}
                    fill={bg}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  />
                  <text
                    x={pt.x}
                    y={pt.y + 3.5}
                    textAnchor="middle"
                    className="fill-white text-[10px] font-bold"
                  >
                    {idx + 1}
                  </text>
                </g>
              );
            })}
        </svg>
        );

        return canUseGoogle ? (
          <GoogleWasteMapView
            apiKey={GOOGLE_MAPS_KEY}
            mode={mode}
            centerCoord={centerCoord}
            visibleRoutes={visibleRoutes}
            selectedRoute={selectedRoute}
            layers={layers}
            hotspots={hotspots}
            drivers={drivers}
            selectedPin={selectedPin}
            setSelectedPin={setSelectedPin}
            fallback={svgFallback}
          />
        ) : (
          svgFallback
        );
      })()}

      {/* Clean Marker Info Card (SVG fallback or quick details) */}
      {selectedPin && !canUseGoogle && (
        <div className="absolute right-3 bottom-3 z-30 w-64 rounded-xl border border-[#E5ECE8] bg-white p-3 shadow-lg dark:border-[#1E3A2F] dark:bg-[#0D211A]">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              {selectedPin.kind === 'bin' && (
                <>
                  <p className="truncate text-[13px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                    {selectedPin.data.code}
                  </p>
                  <p className="text-[11.5px] text-[#7D9188]">
                    {selectedPin.data.areaName} ·{' '}
                    {WASTE_TYPE_CONFIG[selectedPin.data.wasteType].label}
                  </p>
                </>
              )}
              {selectedPin.kind === 'hotspot' && (
                <>
                  <p className="truncate text-[13px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                    {selectedPin.data.areaName}
                  </p>
                  <p className="text-[11.5px] text-[#DC2626]">
                    Hotspot · {selectedPin.data.avgFillPct}% fill · {selectedPin.data.overflows7d}{' '}
                    overflows
                  </p>
                </>
              )}
              {selectedPin.kind === 'driver' && (
                <>
                  <p className="truncate text-[13px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                    {selectedPin.data.name}
                  </p>
                  <p className="text-[11.5px] text-[#7D9188]">
                    {selectedPin.data.vehicle.plate} · {selectedPin.data.stopsCompletedToday}/
                    {selectedPin.data.stopsAssignedToday} stops
                  </p>
                </>
              )}
              {selectedPin.kind === 'stop' && (
                <>
                  <p className="truncate text-[13px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                    Stop #{selectedPin.order} · {selectedPin.data.areaName}
                  </p>
                  <p className="text-[11.5px] text-[#7D9188]">
                    ETA {selectedPin.data.eta} · ~{selectedPin.data.estimatedKg} kg
                  </p>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSelectedPin(null)}
              aria-label="Close popup"
              className="rounded p-1 text-[#7D9188] hover:bg-[#F0F5F2] dark:hover:bg-[#132E24]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          {selectedPin.kind === 'driver' && onSelectDriver && (
            <button
              type="button"
              onClick={() => onSelectDriver(selectedPin.data.id)}
              className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
            >
              <Navigation className="h-3 w-3" />
              View driver profile
            </button>
          )}
        </div>
      )}
    </div>
  );
}

