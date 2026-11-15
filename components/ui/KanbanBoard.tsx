'use client';

import React, { useState } from 'react';
import { ArrowRight, Clock, GripVertical, MapPin, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from './Badge';
import { WASTE_TYPE_CONFIG } from '@/lib/constants/admin';
import { COLLECTION_STATUS_CONFIG, DRIVER_STATUS_CONFIG } from '@/lib/constants/company';
import type { CompanyCollection, CompanyCollectionStatus, CompanyDriverProfile } from '@/types/company';

interface KanbanColumn {
  key: 'pending' | 'in_progress' | 'completed';
  title: string;
  accent: string;
}

const COLUMNS: KanbanColumn[] = [
  { key: 'pending', title: 'Pending', accent: '#D97706' },
  { key: 'in_progress', title: 'In progress', accent: '#2563EB' },
  { key: 'completed', title: 'Completed', accent: '#16A34A' },
];

export function KanbanBoard({
  items,
  drivers,
  readOnly = false,
  onOpenCollection,
  onMoveStatus,
  onAssignDriver,
}: {
  items: CompanyCollection[];
  drivers: CompanyDriverProfile[];
  readOnly?: boolean;
  onOpenCollection: (collection: CompanyCollection) => void;
  onMoveStatus: (collection: CompanyCollection, nextStatus: CompanyCollectionStatus) => void;
  onAssignDriver: (collection: CompanyCollection, driverId: string) => void;
}) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropColumn, setDropColumn] = useState<string | null>(null);
  const [dropDriverId, setDropDriverId] = useState<string | null>(null);

  const driverMap = new Map(drivers.map((d) => [d.id, d]));
  const availableBarDrivers = drivers
    .filter((d) => d.active && (d.status === 'available' || d.status === 'on_route'))
    .slice(0, 6);

  return (
    <div className="space-y-4">
      {/* Quick driver drop bar */}
      <div className="rounded-xl border border-[#E5ECE8] bg-white p-3 dark:border-[#1E3A2F] dark:bg-[#0D211A]">
        <p className="mb-2 text-[11.5px] font-semibold uppercase tracking-wider text-[#7D9188]">
          Quick assign · drag a collection card onto a driver
        </p>
        <div className="flex flex-wrap gap-2">
          {availableBarDrivers.map((drv) => {
            const isOver = dropDriverId === drv.id;
            return (
              <div
                key={drv.id}
                onDragOver={(e) => {
                  if (readOnly) return;
                  e.preventDefault();
                  setDropDriverId(drv.id);
                }}
                onDragLeave={() => setDropDriverId(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDropDriverId(null);
                  if (readOnly || !draggingId) return;
                  const target = items.find((c) => c.id === draggingId);
                  if (target) onAssignDriver(target, drv.id);
                  setDraggingId(null);
                }}
                className={cn(
                  'flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[12px] transition-colors',
                  isOver
                    ? 'border-[#01402E] bg-[#E6F0EC] dark:border-[#6EE7B7] dark:bg-[#133829]'
                    : 'border-[#E5ECE8] bg-[#F7FAF8] dark:border-[#1E3A2F] dark:bg-[#081510]'
                )}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: DRIVER_STATUS_CONFIG[drv.status].color }}
                />
                <span className="font-medium text-[#102A22] dark:text-[#E8F1ED]">
                  {drv.name}
                </span>
                <span className="text-[11px] text-[#7D9188] tabular-nums">
                  {drv.stopsAssignedToday}/8
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3-column Kanban */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {COLUMNS.map((col) => {
          const colItems = items.filter((item) => {
            if (col.key === 'pending') {
              return item.status === 'pending' || item.status === 'delayed';
            }
            return item.status === col.key;
          });

          const isOverCol = dropColumn === col.key;

          return (
            <div
              key={col.key}
              onDragOver={(e) => {
                if (readOnly) return;
                e.preventDefault();
                setDropColumn(col.key);
              }}
              onDragLeave={() => setDropColumn(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDropColumn(null);
                if (readOnly || !draggingId) return;
                const card = items.find((c) => c.id === draggingId);
                if (card && card.status !== col.key) {
                  onMoveStatus(card, col.key);
                }
                setDraggingId(null);
              }}
              className={cn(
                'flex min-h-[380px] flex-col rounded-xl border p-3 transition-colors',
                isOverCol
                  ? 'border-[#01402E] bg-[#E6F0EC]/40 dark:border-[#6EE7B7] dark:bg-[#133829]/30'
                  : 'border-[#E5ECE8] bg-[#F7FAF8] dark:border-[#1E3A2F] dark:bg-[#081510]'
              )}
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: col.accent }}
                  />
                  <h3 className="text-[13.5px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                    {col.title}
                  </h3>
                </div>
                <span className="rounded-full bg-white px-2 py-0.5 text-[11.5px] font-semibold text-[#475E54] shadow-2xs dark:bg-[#0D211A] dark:text-[#A4B8AF]">
                  {colItems.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {colItems.length === 0 ? (
                  <p className="py-10 text-center text-[12px] text-[#7D9188]">
                    No collections in {col.title.toLowerCase()}
                  </p>
                ) : (
                  colItems.slice(0, 18).map((item) => {
                    const drv = item.driverId ? driverMap.get(item.driverId) : undefined;
                    return (
                      <div
                        key={item.id}
                        draggable={!readOnly}
                        onDragStart={() => setDraggingId(item.id)}
                        onDragEnd={() => {
                          setDraggingId(null);
                          setDropColumn(null);
                          setDropDriverId(null);
                        }}
                        className="group rounded-xl border border-[#E5ECE8] bg-white p-3 shadow-2xs transition-shadow hover:shadow-sm dark:border-[#1E3A2F] dark:bg-[#0D211A]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenCollection(item)}
                            className="min-w-0 text-left"
                          >
                            <span className="text-[11px] font-semibold text-[#01402E] dark:text-[#6EE7B7]">
                              {item.code}
                            </span>
                            <p className="truncate text-[13px] font-semibold text-[#102A22] group-hover:underline dark:text-[#E8F1ED]">
                              {item.areaName}
                            </p>
                          </button>
                          <div className="flex items-center gap-1">
                            {item.priority === 'high' && (
                              <Badge tone="red">High</Badge>
                            )}
                            {!readOnly && (
                              <GripVertical
                                className="h-4 w-4 cursor-grab text-[#7D9188]"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11.5px] text-[#7D9188]">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {item.sector}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="h-3 w-3" />
                            {item.windowStart}–{item.windowEnd}
                          </span>
                        </div>

                        <div className="mt-2 flex flex-wrap gap-1">
                          {item.wasteTypes.slice(0, 3).map((wt) => (
                            <Badge key={wt} dotColor={WASTE_TYPE_CONFIG[wt].color}>
                              {WASTE_TYPE_CONFIG[wt].label}
                            </Badge>
                          ))}
                        </div>

                        <div className="mt-2.5 flex items-center justify-between border-t border-[#F0F5F2] pt-2 dark:border-[#173127]">
                          <span className="flex items-center gap-1.5 text-[11.5px] text-[#475E54] dark:text-[#A4B8AF]">
                            <User className="h-3.5 w-3.5 text-[#7D9188]" />
                            {drv ? drv.name : <em className="text-[#D97706]">Unassigned</em>}
                          </span>
                          {!readOnly && col.key !== 'completed' && (
                            <button
                              type="button"
                              onClick={() =>
                                onMoveStatus(
                                  item,
                                  col.key === 'pending' ? 'in_progress' : 'completed'
                                )
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
                            >
                              {col.key === 'pending' ? 'Start' : 'Complete'}
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                          {item.delayedMinutes && item.status !== 'completed' && (
                            <span
                              className="text-[10.5px] font-semibold"
                              style={{ color: COLLECTION_STATUS_CONFIG.delayed.color }}
                            >
                              +{item.delayedMinutes}m
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
