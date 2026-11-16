'use client';
import React, { useEffect, useRef, useState } from 'react';
import type * as Leaflet from 'leaflet';
import 'leaflet/dist/leaflet.css';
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

const BOUNDS: Leaflet.LatLngBoundsExpression = [[-2.85, 28.85], [-1.04, 30.9]];
export function RwandaMapPanel({ markers, height = 420, interactivePicker = false, pickerValue, onPickCoordinate, showStatusLegend = false, emptyLabel = 'No locations match the current filters.' }: {
 markers: MapMarkerItem[]; height?: number; interactivePicker?: boolean;
 pickerValue?: {lat: number; lng: number}; onPickCoordinate?: (coords: {lat: number; lng: number}) => void;
 showStatusLegend?: boolean; emptyLabel?: string;
}) {
 const container = useRef<HTMLDivElement>(null);
 const map = useRef<Leaflet.Map | null>(null);
 const [ready, setReady] = useState(false);
 const [failed, setFailed] = useState(false);
 useEffect(() => {
  let disposed = false;
  let observer: ResizeObserver | undefined;
  void import('leaflet').then(L => {
   if (disposed || !container.current) return;
   const instance = L.map(container.current, {scrollWheelZoom: false, minZoom: 6, maxZoom: 19, zoomControl: false});
   map.current = instance;
   instance.fitBounds(BOUNDS, {padding: [24, 24]});
   L.control.zoom({position: 'topright'}).addTo(instance);
   L.control.scale({position: 'bottomright', imperial: false}).addTo(instance);
   L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
   }).on('tileerror', () => setFailed(true)).addTo(instance);
   observer = new ResizeObserver(() => instance.invalidateSize());
   observer.observe(container.current);
   setReady(true);
  }).catch(() => setFailed(true));
  return () => { disposed = true; observer?.disconnect(); map.current?.remove(); map.current = null; };
 }, []);
 useEffect(() => {
  if (!ready || !map.current) return;
  const instance = map.current;
  let disposed = false;
  let group: Leaflet.LayerGroup | undefined;
  const handleClick = (e: Leaflet.LeafletMouseEvent) => {
   if (interactivePicker) onPickCoordinate?.({lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6)});
  };
  instance.on('click', handleClick);
  void import('leaflet').then(L => {
   if (disposed) return;
   group = L.layerGroup().addTo(instance);
   markers.forEach(marker => {
    if (!Number.isFinite(marker.lat) || !Number.isFinite(marker.lng)) return;
    const content = document.createElement('div');
    const title = document.createElement('strong'); title.textContent = marker.title; content.append(title);
    if (marker.subtitle) { const p = document.createElement('p'); p.textContent = marker.subtitle; content.append(p); }
    marker.meta?.forEach(item => { const p = document.createElement('div'); p.textContent = `${item.label}: ${item.value}`; content.append(p); });
    if (marker.actionLabel && marker.onAction) { const b = document.createElement('button'); b.type = 'button'; b.textContent = marker.actionLabel; b.onclick = marker.onAction; b.className = 'mt-2 font-semibold text-emerald-700'; content.append(b); }
    L.circleMarker([marker.lat, marker.lng], {radius: 7, color: '#fff', weight: 2, fillOpacity: 1, fillColor: PIN_FILL[marker.tone ?? 'green']}).addTo(group!).bindPopup(content).bindTooltip(marker.title);
   });
   if (interactivePicker && pickerValue) {
    L.circleMarker([pickerValue.lat, pickerValue.lng], {radius: 10, color: '#fff', fillColor: '#01402E', fillOpacity: 1}).addTo(group);
    instance.setView([pickerValue.lat, pickerValue.lng], 12);
   }
  });
  return () => { disposed = true; group?.remove(); instance.off('click', handleClick); };
 }, [ready, markers, interactivePicker, pickerValue, onPickCoordinate]);
 return <div className="relative isolate overflow-hidden rounded-lg border border-[#DCE8E1] bg-[#EEF3EF]" style={{height}}>
  <div ref={container} className="h-full w-full" role="region" aria-label="Interactive map of Rwanda" />
  <button type="button" onClick={() => map.current?.fitBounds(BOUNDS, {padding: [24,24]})} className="absolute left-3 top-3 z-[1000] rounded-md border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-[#102A22] shadow-sm">Reset Rwanda view</button>
  {showStatusLegend && <div className="absolute bottom-7 left-3 z-[1000] rounded-lg border border-gray-200 bg-white/95 p-3 text-xs text-[#102A22] shadow-sm"><p className="mb-2 font-semibold">Bin status</p><ul className="space-y-1.5">{([['red','Overflow'],['amber','75% full'],['green','Normal'],['gray','Offline']] as const).map(([tone,label]) => <li key={tone} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{backgroundColor: PIN_FILL[tone]}} />{label}</li>)}</ul></div>}
  {interactivePicker && <p className="pointer-events-none absolute bottom-8 left-3 z-[1000] rounded bg-white/95 p-2 text-xs text-[#102A22]">Click the map to choose coordinates</p>}
  {(!ready || failed || (!markers.length && !interactivePicker)) && <p role="status" className="pointer-events-none absolute left-1/2 top-1/2 z-[1000] max-w-[80%] -translate-x-1/2 -translate-y-1/2 rounded bg-white/95 p-3 text-center text-xs text-[#102A22]">{failed ? 'Map could not load. Check your connection and reload.' : !ready ? 'Loading Rwanda map…' : emptyLabel}</p>}
 </div>;
}