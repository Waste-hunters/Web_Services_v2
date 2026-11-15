'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GoogleMap, InfoWindow, Marker, useJsApiLoader } from '@react-google-maps/api';
import { LocateFixed, MapPin, ZoomIn, ZoomOut } from 'lucide-react';
import { RWANDA_CENTER } from '@/lib/constants/admin';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export interface MapMarkerItem {
  id: string;
  title: string;
  subtitle?: string;
  lat: number;
  lng: number;
  tone?: 'green' | 'amber' | 'red' | 'gray';
  meta?: { label: string; value: string }[];
  actionLabel?: string;
  onAction?: () => void;
}

const PIN_FILL: Record<NonNullable<MapMarkerItem['tone']>, string> = {
  green: '#15803D',
  amber: '#EAB308',
  red: '#DC2626',
  gray: '#64748B',
};

const TILE_SIZE = 256;

// Refined geographic [lat, lng] boundary of Rwanda
const RWANDA_BORDER: [number, number][] = [
  [-1.70, 29.24],
  [-1.60, 29.32],
  [-1.50, 29.39],
  [-1.41, 29.48],
  [-1.37, 29.58],
  [-1.35, 29.69],
  [-1.41, 29.82],
  [-1.41, 29.93],
  [-1.33, 30.04],
  [-1.24, 30.15],
  [-1.12, 30.28],
  [-1.05, 30.46],
  [-1.16, 30.52],
  [-1.29, 30.59],
  [-1.41, 30.72],
  [-1.52, 30.80],
  [-1.68, 30.86],
  [-1.88, 30.87],
  [-2.04, 30.88],
  [-2.22, 30.83],
  [-2.38, 30.78],
  [-2.44, 30.63],
  [-2.43, 30.46],
  [-2.39, 30.32],
  [-2.44, 30.18],
  [-2.52, 30.06],
  [-2.64, 29.95],
  [-2.78, 29.82],
  [-2.83, 29.66],
  [-2.81, 29.48],
  [-2.76, 29.30],
  [-2.70, 29.15],
  [-2.62, 29.02],
  [-2.49, 28.88],
  [-2.39, 28.90],
  [-2.29, 28.97],
  [-2.21, 29.11],
  [-2.11, 29.22],
  [-1.99, 29.31],
  [-1.88, 29.34],
  [-1.78, 29.30],
  [-1.70, 29.24],
];

// Accurate [lat, lng] Lake Kivu polygon on the western border
const LAKE_KIVU: [number, number][] = [
  [-1.65, 29.24],
  [-1.74, 29.29],
  [-1.86, 29.33],
  [-2.01, 29.29],
  [-2.14, 29.20],
  [-2.27, 29.10],
  [-2.42, 28.94],
  [-2.47, 28.86],
  [-2.28, 28.85],
  [-2.05, 28.89],
  [-1.84, 28.97],
  [-1.68, 29.10],
  [-1.65, 29.24],
];

// Real Rwanda national highway corridors [lat, lng][]
const RWANDA_ROADS: { path: [number, number][]; code?: string; labelPos?: [number, number] }[] = [
  {
    code: 'NR2',
    labelPos: [-1.54, 29.63],
    path: [
      [-1.94, 30.06],
      [-1.73, 29.84],
      [-1.50, 29.63],
      [-1.68, 29.27],
    ],
  },
  {
    code: 'NR4',
    labelPos: [-1.95, 30.48],
    path: [
      [-1.94, 30.06],
      [-1.95, 30.44],
      [-2.16, 30.54],
      [-2.38, 30.76],
    ],
  },
  {
    code: 'NR24',
    labelPos: [-1.46, 30.22],
    path: [
      [-1.94, 30.06],
      [-1.70, 30.12],
      [-1.30, 30.33],
      [-1.08, 30.45],
    ],
  },
  {
    code: 'NR1',
    labelPos: [-2.36, 29.82],
    path: [
      [-1.94, 30.06],
      [-2.08, 29.75],
      [-2.35, 29.75],
      [-2.60, 29.74],
      [-2.78, 29.62],
    ],
  },
  {
    code: 'NR11',
    labelPos: [-2.12, 29.40],
    path: [
      [-2.08, 29.75],
      [-2.06, 29.35],
      [-2.35, 29.12],
      [-2.48, 28.91],
    ],
  },
];

// Real Rwanda cities & towns at their true coordinates
const RWANDA_CITIES: { name: string; lat: number; lng: number; major?: boolean }[] = [
  { name: 'Kigali', lat: -1.944, lng: 30.061, major: true },
  { name: 'Musanze', lat: -1.499, lng: 29.634 },
  { name: 'Rubavu', lat: -1.677, lng: 29.260 },
  { name: 'Byumba', lat: -1.576, lng: 30.067 },
  { name: 'Nyagatare', lat: -1.295, lng: 30.325 },
  { name: 'Rwamagana', lat: -1.949, lng: 30.435 },
  { name: 'Karongi', lat: -2.060, lng: 29.348 },
  { name: 'Muhanga', lat: -2.085, lng: 29.756 },
  { name: 'Nyanza', lat: -2.352, lng: 29.750 },
  { name: 'Butare (Huye)', lat: -2.596, lng: 29.740 },
  { name: 'Rusizi', lat: -2.482, lng: 28.907 },
  { name: 'Rusumo', lat: -2.382, lng: 30.782 },
];

function latLngToWorldPx(lat: number, lng: number, zoom: number) {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const clampedLat = Math.max(-85.05, Math.min(85.05, lat));
  const x = ((lng + 180) / 360) * scale;
  const sinLat = Math.sin((clampedLat * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return { x, y };
}

function worldPxToLatLng(px: number, py: number, zoom: number) {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const lng = (px / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * py) / scale;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat: Number(lat.toFixed(4)), lng: Number(lng.toFixed(4)) };
}

function GoogleMapInner({
  apiKey,
  markers,
  height,
  interactivePicker,
  pickerValue,
  onPickCoordinate,
}: {
  apiKey: string;
  markers: MapMarkerItem[];
  height: number;
  interactivePicker?: boolean;
  pickerValue?: { lat: number; lng: number };
  onPickCoordinate?: (coords: { lat: number; lng: number }) => void;
}) {
  const { isLoaded } = useJsApiLoader({
    id: 'wastrica-admin-google-maps',
    googleMapsApiKey: apiKey,
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = markers.find((m) => m.id === selectedId) ?? null;

  const center = useMemo(
    () => (pickerValue ? pickerValue : RWANDA_CENTER),
    [pickerValue]
  );

  if (!isLoaded) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center rounded-lg border border-[#E5ECE8] bg-[#F5F7F6] text-[13px] text-[#5A6F66] dark:border-[#1E3A2F] dark:bg-[#0A1A14]"
      >
        Loading Google Maps...
      </div>
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={{ width: '100%', height: `${height}px`, borderRadius: '8px' }}
      center={center}
      zoom={pickerValue ? 12 : 8.4}
      onClick={(e) => {
        if (interactivePicker && e.latLng && onPickCoordinate) {
          onPickCoordinate({
            lat: Number(e.latLng.lat().toFixed(4)),
            lng: Number(e.latLng.lng().toFixed(4)),
          });
        }
      }}
    >
      {pickerValue && interactivePicker && (
        <Marker
          position={pickerValue}
          draggable
          onDragEnd={(e) => {
            if (e.latLng && onPickCoordinate) {
              onPickCoordinate({
                lat: Number(e.latLng.lat().toFixed(4)),
                lng: Number(e.latLng.lng().toFixed(4)),
              });
            }
          }}
        />
      )}
      {markers.map((marker) => (
        <Marker
          key={marker.id}
          position={{ lat: marker.lat, lng: marker.lng }}
          title={marker.title}
          onClick={() => setSelectedId(marker.id)}
        />
      ))}
      {selected && (
        <InfoWindow
          position={{ lat: selected.lat, lng: selected.lng }}
          onCloseClick={() => setSelectedId(null)}
        >
          <div className="max-w-[220px] p-1 text-[#102A22]">
            <p className="text-[13px] font-semibold">{selected.title}</p>
            {selected.subtitle && <p className="text-[11.5px] text-[#5A6F66]">{selected.subtitle}</p>}
            {selected.actionLabel && selected.onAction && (
              <button
                type="button"
                onClick={selected.onAction}
                className="mt-2 text-[12px] font-semibold text-[#0E7A4F] hover:underline"
              >
                {selected.actionLabel}
              </button>
            )}
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}

export function RwandaMapPanel({
  markers,
  height = 420,
  interactivePicker = false,
  pickerValue,
  onPickCoordinate,
  showStatusLegend = false,
  emptyLabel = 'No locations match the current filters.',
}: {
  markers: MapMarkerItem[];
  height?: number;
  interactivePicker?: boolean;
  pickerValue?: { lat: number; lng: number };
  onPickCoordinate?: (coords: { lat: number; lng: number }) => void;
  showStatusLegend?: boolean;
  emptyLabel?: string;
}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    startCenterWorld: { x: number; y: number };
    moved: boolean;
  } | null>(null);

  const [size, setSize] = useState({ width: 720, height });
  const [center, setCenter] = useState<{ lat: number; lng: number }>(
    () => pickerValue ?? { lat: -1.945, lng: 29.88 }
  );
  const [zoom, setZoom] = useState<number>(() => (pickerValue ? 10.2 : 8.1));
  const [selectedId, setSelectedId] = useState<string | null>(markers[0]?.id ?? null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    };
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    Promise.resolve().then(updateSize);
    return () => ro.disconnect();
  }, []);

  if (apiKey && apiKey.trim().length > 8) {
    return (
      <GoogleMapInner
        apiKey={apiKey}
        markers={markers}
        height={height}
        interactivePicker={interactivePicker}
        pickerValue={pickerValue}
        onPickCoordinate={onPickCoordinate}
      />
    );
  }

  const centerWorld = latLngToWorldPx(center.lat, center.lng, zoom);
  const topLeftWorldX = centerWorld.x - size.width / 2;
  const topLeftWorldY = centerWorld.y - size.height / 2;

  const project = (lat: number, lng: number) => {
    const world = latLngToWorldPx(lat, lng, zoom);
    return {
      x: world.x - topLeftWorldX,
      y: world.y - topLeftWorldY,
    };
  };

  const toPath = (coords: [number, number][], close = false) =>
    coords
      .map(([lat, lng], idx) => {
        const pt = project(lat, lng);
        return `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      })
      .join(' ') + (close ? ' Z' : '');

  const nyungwePt = project(-2.48, 29.22);
  const akageraPt = project(-1.58, 30.68);
  const lakeLabelPt = project(-2.02, 29.08);
  const countryLabelPt = project(-1.75, 29.74);
  const selected = markers.find((m) => m.id === selectedId) ?? null;

  return (
    <div
      ref={containerRef}
      style={{ height }}
      className={cn(
        'relative select-none overflow-hidden rounded-lg border border-[#DCE8E1] bg-[#CFEAD9] dark:border-[#1E3A2F] dark:bg-[#081913]',
        interactivePicker ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
      )}
      onMouseDown={(e) => {
        if (e.button !== 0) return;
        dragRef.current = {
          startX: e.clientX,
          startY: e.clientY,
          startCenterWorld: centerWorld,
          moved: false,
        };
      }}
      onMouseMove={(e) => {
        const drag = dragRef.current;
        if (!drag) return;
        const dx = e.clientX - drag.startX;
        const dy = e.clientY - drag.startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
          drag.moved = true;
        }
        if (drag.moved) {
          setCenter(
            worldPxToLatLng(
              drag.startCenterWorld.x - dx,
              drag.startCenterWorld.y - dy,
              zoom
            )
          );
        }
      }}
      onMouseUp={(e) => {
        const drag = dragRef.current;
        dragRef.current = null;
        if (drag && !drag.moved && interactivePicker && onPickCoordinate && containerRef.current) {
          const rect = containerRef.current.getBoundingClientRect();
          const worldX = topLeftWorldX + (e.clientX - rect.left);
          const worldY = topLeftWorldY + (e.clientY - rect.top);
          onPickCoordinate(worldPxToLatLng(worldX, worldY, zoom));
        }
      }}
      onMouseLeave={() => {
        dragRef.current = null;
      }}
    >
      {/* Topographic Vector Rwanda Map (Mercator-projected, zero external tile dependency) */}
      <svg width={size.width} height={size.height} className="block h-full w-full">
        <defs>
          <pattern id="rw-grid" width="38" height="38" patternUnits="userSpaceOnUse">
            <path
              d="M 38 0 L 0 0 0 38"
              fill="none"
              stroke="currentColor"
              className="text-[#BCE0CC] dark:text-[#122D22]"
              strokeWidth="0.6"
            />
          </pattern>
        </defs>
        <rect width={size.width} height={size.height} fill="url(#rw-grid)" />

        {/* Lake Kivu water body */}
        <path
          d={toPath(LAKE_KIVU, true)}
          fill="#8AC9EB"
          fillOpacity={0.9}
          stroke="#67B3DC"
          strokeWidth={1}
          className="dark:fill-[#0E3A4E] dark:stroke-[#1B5773]"
        />

        {/* Rwanda national territory */}
        <path
          d={toPath(RWANDA_BORDER, true)}
          fill="#EBF8F0"
          stroke="#01402E"
          strokeOpacity={0.48}
          strokeWidth={1.6}
          className="dark:fill-[#0F271D] dark:stroke-[#10B981]/50"
        />

        {/* Nyungwe Forest & Akagera National Park reserves */}
        <ellipse
          cx={nyungwePt.x}
          cy={nyungwePt.y}
          rx={38 * Math.pow(2, zoom - 8.1)}
          ry={22 * Math.pow(2, zoom - 8.1)}
          fill="#BFE8CF"
          fillOpacity={0.7}
          className="dark:fill-[#163B2D]"
        />
        <ellipse
          cx={akageraPt.x}
          cy={akageraPt.y}
          rx={24 * Math.pow(2, zoom - 8.1)}
          ry={38 * Math.pow(2, zoom - 8.1)}
          fill="#BFE8CF"
          fillOpacity={0.7}
          className="dark:fill-[#163B2D]"
        />

        {/* National road network */}
        {RWANDA_ROADS.map((road, idx) => (
          <path
            key={idx}
            d={toPath(road.path, false)}
            fill="none"
            stroke="#94CEB0"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="dark:stroke-[#1C4D3B]"
          />
        ))}

        {/* Highway badges */}
        {RWANDA_ROADS.map((road) => {
          if (!road.code || !road.labelPos) return null;
          const pt = project(road.labelPos[0], road.labelPos[1]);
          return (
            <g key={road.code} transform={`translate(${pt.x}, ${pt.y})`}>
              <rect
                x={-13}
                y={-7}
                width={26}
                height={13}
                rx={2.5}
                fill="#DDF2A4"
                stroke="#8FB944"
                strokeWidth={0.7}
                className="dark:fill-[#1B3A2C] dark:stroke-[#2E664C]"
              />
              <text
                textAnchor="middle"
                y={2.5}
                className="fill-[#3D5B1C] text-[7.5px] font-bold dark:fill-[#A7F3D0]"
              >
                {road.code}
              </text>
            </g>
          );
        })}

        {/* Natural feature labels */}
        <text
          x={lakeLabelPt.x}
          y={lakeLabelPt.y}
          textAnchor="middle"
          className="fill-[#32789A] text-[9.5px] font-medium italic dark:fill-[#7DD3FC]"
        >
          Lake Kivu
        </text>
        <text
          x={nyungwePt.x}
          y={nyungwePt.y + 3}
          textAnchor="middle"
          className="fill-[#3D7A5B] text-[8.5px] font-medium dark:fill-[#6EE7B7]/80"
        >
          Nyungwe Park
        </text>
        <text
          x={akageraPt.x}
          y={akageraPt.y + 3}
          textAnchor="middle"
          className="fill-[#3D7A5B] text-[8.5px] font-medium dark:fill-[#6EE7B7]/80"
        >
          Akagera Park
        </text>
        <text
          x={countryLabelPt.x}
          y={countryLabelPt.y}
          textAnchor="middle"
          className="fill-[#102A22]/80 text-[13.5px] font-bold tracking-wide dark:fill-[#A7F3D0]/85"
        >
          Rwanda
        </text>

        {/* City nodes & labels */}
        {RWANDA_CITIES.map((city) => {
          const pt = project(city.lat, city.lng);
          return (
            <g key={city.name} transform={`translate(${pt.x}, ${pt.y})`}>
              <circle
                r={city.major ? 2.8 : 2}
                fill="#FFFFFF"
                stroke="#4A6B5C"
                strokeWidth={1.2}
              />
              <text
                y={-5}
                textAnchor="middle"
                className={cn(
                  'fill-[#3E5B4F] dark:fill-[#9CB2A8]',
                  city.major ? 'text-[10.5px] font-semibold' : 'text-[9px] font-medium'
                )}
              >
                {city.name}
              </text>
            </g>
          );
        })}

        {/* Coordinate picker pin */}
        {interactivePicker && pickerValue && (
          (() => {
            const pt = project(pickerValue.lat, pickerValue.lng);
            return (
              <g transform={`translate(${pt.x}, ${pt.y})`}>
                <circle r={12} fill="#01402E" fillOpacity={0.22} />
                <circle r={6.5} fill="#01402E" stroke="#FFFFFF" strokeWidth={2} />
              </g>
            );
          })()
        )}
      </svg>

      {/* Interactive Pin Markers Layer */}
      <div className="pointer-events-none absolute inset-0 z-[3]">
        {markers.slice(0, 120).map((m) => {
          const pt = project(m.lat, m.lng);
          if (pt.x < -20 || pt.x > size.width + 20 || pt.y < -20 || pt.y > size.height + 20) {
            return null;
          }
          const isSelected = selected?.id === m.id;
          const fill = PIN_FILL[m.tone ?? 'green'];
          return (
            <button
              key={m.id}
              type="button"
              title={m.title}
              aria-label={m.title}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedId(m.id);
              }}
              style={{
                left: `${pt.x}px`,
                top: `${pt.y}px`,
              }}
              className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-1 transition-transform hover:scale-125 focus:outline-none"
            >
              <span
                className={cn(
                  'block rounded-full border-[1.5px] border-white shadow-sm',
                  isSelected ? 'h-3.5 w-3.5 ring-4 ring-[#01402E]/25' : 'h-2.5 w-2.5'
                )}
                style={{ backgroundColor: fill }}
              />
            </button>
          );
        })}
      </div>

      {/* Top helper badge when picker/detail map is shown */}
      {!showStatusLegend && (
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-2 rounded-md border border-[#DCE5DF] bg-white/95 px-2.5 py-1.5 text-[11.5px] text-[#5A6F66] shadow-xs dark:border-[#1E3A2F] dark:bg-[#0D211A]/95 dark:text-[#9CB2A8]">
          <MapPin className="h-3.5 w-3.5 text-[#01402E]" aria-hidden="true" />
          <span>
            {interactivePicker
              ? 'Click anywhere on Rwanda to pick coordinates'
              : `Rwanda interactive map · ${markers.length} locations`}
          </span>
        </div>
      )}

      {/* Map zoom & recenter controls */}
      <div
        className="absolute right-3 top-3 z-10 flex flex-col gap-1"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(13, Number((z + 0.6).toFixed(1))))}
          aria-label="Zoom in map"
          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E6ECE9] bg-white/95 text-[#102A22] shadow-xs hover:bg-[#F7F9F8] dark:border-[#1E3A2F] dark:bg-[#0D211A]/95 dark:text-[#E8F1ED]"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(7, Number((z - 0.6).toFixed(1))))}
          aria-label="Zoom out map"
          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E6ECE9] bg-white/95 text-[#102A22] shadow-xs hover:bg-[#F7F9F8] dark:border-[#1E3A2F] dark:bg-[#0D211A]/95 dark:text-[#E8F1ED]"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            setCenter(pickerValue ?? { lat: -1.945, lng: 29.88 });
            setZoom(pickerValue ? 10.2 : 8.1);
          }}
          aria-label="Center on Rwanda"
          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E6ECE9] bg-white/95 text-[#102A22] shadow-xs hover:bg-[#F7F9F8] dark:border-[#1E3A2F] dark:bg-[#0D211A]/95 dark:text-[#E8F1ED]"
        >
          <LocateFixed className="h-4 w-4" />
        </button>
      </div>

      {markers.length === 0 && !interactivePicker && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <span className="rounded-md bg-white/90 px-3 py-1.5 text-[12.5px] font-medium text-[#5A6F66] shadow-xs dark:bg-[#0D211A]/90 dark:text-[#9CB2A8]">
            {emptyLabel}
          </span>
        </div>
      )}

      {/* Template Status Legend Box (bottom-left) */}
      {showStatusLegend && (
        <div className="absolute bottom-3 left-3 z-10 min-w-[132px] rounded-lg border border-[#E6ECE9] bg-white/95 p-3 shadow-md backdrop-blur-xs dark:border-[#1E3A2F] dark:bg-[#0D211A]/95">
          <p className="mb-2 text-[12.5px] font-bold text-[#111827] dark:text-[#E8F1ED]">Status</p>
          <ul className="space-y-1.5 text-[11.5px] text-[#374151] dark:text-[#CBD5D0]">
            <li className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
              <span>Overflow</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#EAB308]" />
              <span>75% Full</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#15803D]" />
              <span>Normal</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#64748B]" />
              <span>Offline</span>
            </li>
          </ul>
        </div>
      )}

      {/* Selected Info Card */}
      {selected && !interactivePicker && !showStatusLegend && (
        <div
          onMouseDown={(e) => e.stopPropagation()}
          className="absolute bottom-3 left-3 z-10 w-[260px] rounded-lg border border-[#E5ECE8] bg-white/95 p-3 shadow-lg backdrop-blur-xs dark:border-[#1E3A2F] dark:bg-[#0D211A]/95"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                {selected.title}
              </p>
              {selected.subtitle && (
                <p className="truncate text-[11.5px] text-[#5A6F66] dark:text-[#9CB2A8]">
                  {selected.subtitle}
                </p>
              )}
            </div>
            <span
              className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: PIN_FILL[selected.tone ?? 'green'] }}
            />
          </div>
          {selected.meta && selected.meta.length > 0 && (
            <dl className="mt-2 grid grid-cols-2 gap-1.5 border-t border-[#E5ECE8] pt-2 text-[11.5px] dark:border-[#1E3A2F]">
              {selected.meta.map((item) => (
                <div key={item.label}>
                  <dt className="text-[#7D9188]">{item.label}</dt>
                  <dd className="tabular-nums font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {selected.actionLabel && selected.onAction && (
            <Button size="sm" variant="secondary" onClick={selected.onAction} className="mt-2.5 w-full">
              {selected.actionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
